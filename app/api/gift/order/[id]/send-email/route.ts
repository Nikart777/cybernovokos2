import { createHash, randomBytes, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { deliverMail, recipientMessage } from "@/lib/gift-drop/notify";
import { recipientEmailState } from "@/lib/gift-drop/orders";
import { AppError, clientIp, rateLimit, readOrder, saveOrder, UUID_RE, withOrderLock } from "@/lib/gift-drop/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 15 * 60_000;
const headers = { "Cache-Control": "no-store" };
const digest = (value: string) => createHash("sha256").update(value).digest();

// A single mailbox only. No display names, recipient lists or header characters.
function mailbox(value: unknown): string {
    if (typeof value !== "string" || value.length > 254 || /[\r\n]/.test(value)) return "";
    const email = value.trim();
    const [user, domain, extra] = email.split("@");
    if (extra !== undefined || !domain || user.length > 64 || !/^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/i.test(user)) return "";
    if (user.startsWith(".") || user.endsWith(".") || user.includes("..")) return "";
    const labels = domain.split(".");
    if (labels.length < 2 || !/^[a-z]{2,63}$/i.test(labels[labels.length - 1])) return "";
    return labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)) ? email : "";
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
    try {
        const { id } = params;
        rateLimit(`gift-email:${clientIp(req)}`, 20, WINDOW_MS);
        if (!UUID_RE.test(id)) throw new AppError("Заказ не найден", 404);
        if (req.headers.get("sec-fetch-site") === "cross-site" || !req.headers.get("content-type")?.startsWith("application/json")) {
            throw new AppError("Откройте форму на странице заказа.", 403);
        }
        const body = await req.json().catch(() => null);
        const preview = body?.action === "preview";
        if (!preview && (body?.action !== "send" || body.confirmed !== true)) {
            throw new AppError("Проверьте адрес и подтвердите отправку.");
        }
        const buyer = mailbox(body.buyerEmail);
        const recipient = mailbox(body.recipientEmail);
        if (!buyer || !recipient) throw new AppError("Проверьте оба адреса электронной почты.");

        const result = await withOrderLock(id, async () => {
            const order = readOrder(id);
            if (!order || recipientEmailState(order) === "unavailable") {
                throw new AppError("Отправка недоступна для этого заказа.", 403);
            }
            if (order.recipientEmail) {
                return { already: true, sent: order.recipientEmail === "sent", unconfirmed: order.recipientEmail === "unconfirmed" };
            }

            // The UUID is shared with the recipient. Verify the buyer separately on BOTH requests.
            const now = Date.now();
            const attempts = (order.recipientAttempts ?? []).filter(time => time > now - WINDOW_MS);
            if (attempts.length >= 10) throw new AppError("Слишком много попыток. Попробуйте через 15 минут.", 429);
            order.recipientAttempts = [...attempts, now];
            saveOrder(order);
            if (!timingSafeEqual(digest(order.email.toLowerCase()), digest(buyer.toLowerCase()))) {
                throw new AppError("Введите адрес покупателя, который вы указали при оплате.", 403);
            }

            const message = recipientMessage(id, preview);
            if (preview) {
                const token = randomBytes(32).toString("hex");
                saveOrder({
                    ...order,
                    recipientPreview: { digest: digest(token + recipient).toString("hex"), expires: now + WINDOW_MS },
                });
                return { token, subject: message.subject, html: message.html };
            }

            // Only the exact address reviewed in the preview can receive this gift.
            const proof = order.recipientPreview;
            if (!proof || proof.expires <= now || typeof body.token !== "string" || !/^[a-f0-9]{64}$/.test(body.token)
                || !timingSafeEqual(digest(body.token + recipient), Buffer.from(proof.digest, "hex"))) {
                throw new AppError("Предпросмотр устарел. Проверьте адреса ещё раз.", 410);
            }
            rateLimit(`gift-email-recipient:${digest(recipient.toLowerCase()).toString("hex")}`, 3, 60 * 60_000);

            // Reserve before contacting the relay. A crash or timeout cannot trigger a duplicate delivery.
            saveOrder({ ...order, recipientEmail: "unconfirmed", recipientPreview: undefined });
            const outcome = await deliverMail(recipient, message);
            if (outcome === "rejected") {
                saveOrder(order);
                throw new AppError("Почтовый сервис отклонил письмо. Проверьте адрес или отправьте ссылку лично.", 503);
            }
            if (outcome === "unknown") return { unconfirmed: true };
            saveOrder({ ...order, recipientEmail: "sent", recipientPreview: undefined });
            return { sent: true };
        });
        if (!result) throw new AppError("Заказ ещё обрабатывается. Попробуйте через несколько секунд.", 409);
        return NextResponse.json(result, { headers, status: "already" in result ? 409 : 200 });
    } catch (error) {
        const known = error instanceof AppError;
        return NextResponse.json(
            { error: known ? error.message : "Не удалось проверить отправку. Обновите страницу заказа." },
            { status: known ? error.status : 500, headers },
        );
    }
}
