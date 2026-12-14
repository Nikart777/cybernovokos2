import nodemailer from "nodemailer";
import { CLUB_ADDRESS, CLUB_NAME, formatRub, giftPath, occasionLabel, orderPath, SITE_URL, skinName } from "@/components/certificate-drop/model";
import type { GiftOrder } from "./store";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The club creates the promo code in Langame by hand, so the admin chat must get every paid order. */
export async function notifyAdmin(o: GiftOrder): Promise<boolean> {
    const c = o.cfg;
    const lines = [
        o.trial
            ? "🧪 <b>Тестовая оплата сертификата прошла</b>"
            : `🎁 <b>Оплачен подарочный сертификат${o.mode === "mock" ? " (ТЕСТ, без оплаты)" : ""}</b>`,
        `Номинал: <b>${formatRub(o.amount)}</b>`,
        `Промокод: <code>${esc(o.code || "")}</code>`,
        o.trial
            ? "⚠️ Это проверка оплаты на 1 ₽: промокод в Langame НЕ заводить."
            : `👉 Создайте этот промокод в Langame на ${formatRub(o.amount)}.`,
        o.bonus && !o.trial ? `ℹ️ На странице обещаны ${o.bonus} приветственных бонусов: они начисляются автоматически при регистрации, вручную ничего начислять не нужно.` : "",
        "",
        c.to.trim() && `Кому: ${esc(c.to.trim())}`,
        c.from.trim() && `От кого: ${esc(c.from.trim())}`,
        `Повод: ${esc(occasionLabel(c))}`,
        `Дизайн: ${esc(skinName(c.skin))}`,
        c.message.trim() && `Пожелание: «${esc(c.message.trim())}»`,
        `Покупатель: ${esc(o.email)}`,
        `Заказ: ${o.baseUrl}${orderPath(o.id)}`,
    ].filter(Boolean);
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chat = process.env.GIFT_TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID;
    if (!token || !chat) return false;
    try {
        // Paid orders contain personal details and a redeemable code.
        // Never forward these over HTTP or log the full API response.
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chat, text: lines.join("\n"), parse_mode: "HTML" }),
            redirect: "error",
            signal: AbortSignal.timeout(8000),
        });
        return res.ok && (await res.json()).ok === true;
    } catch {
        return false;
    }
}

/** The buyer gets the code and a link to the order. The recipient gets a separate surprise. */
export async function emailBuyer(o: GiftOrder) {
    const gift = `${o.baseUrl}${giftPath(o.id)}`;
    const order = `${o.baseUrl}${orderPath(o.id)}`;
    const subject = `${o.trial ? "Тест: " : ""}Ваш подарочный сертификат CyberX на ${formatRub(o.amount)}`;
    const text = [
        "Спасибо за покупку!",
        `Сертификат: ${formatRub(o.amount)} в CyberX Новокосино.`,
        `Промокод: ${o.code}`,
        o.bonus ? `Плюс ${o.bonus} бонусов в подарок: начислятся при регистрации в приложении CyberX.` : "",
        "",
        `Ссылка-сюрприз: ${gift}`,
        "Отправьте её тому, кому дарите: по ней откроется кейс с вашим сертификатом и промокодом.",
        "",
        "Промокод можно активировать после подтверждения клуба.",
        "",
        "Онлайн, в приложении:",
        "1. Скачайте приложение CyberX.",
        `2. Найдите в нём клуб ${CLUB_NAME}.`,
        "3. Зарегистрируйтесь по своему номеру телефона.",
        "4. Активируйте промокод: баланс можно тратить на онлайн-бронирование.",
        "",
        "Лично в клубе:",
        `1. Приходите в клуб (${CLUB_ADDRESS}) и садитесь за любой компьютер.`,
        "2. Зарегистрируйтесь по номеру телефона.",
        "3. Введите промокод, и баланс активируется.",
        "",
        `Страница заказа: ${order}`,
    ].join("\n");
    const html = `<!doctype html><html><body style="margin:0;background:#0d0a1c;font-family:Arial,sans-serif;color:#f1eeff">
<div style="max-width:520px;margin:0 auto;padding:32px 20px">
<p style="color:#a39cc4;margin:0 0 8px">CyberX Новокосино</p>
<h1 style="margin:0 0 20px;font-size:26px;color:#fff">Сертификат на ${esc(formatRub(o.amount))} готов</h1>
<p style="margin:0 0 6px;color:#a39cc4">Промокод</p>
<p style="margin:0 0 ${o.bonus ? 8 : 24}px;font-size:28px;font-weight:bold;letter-spacing:3px;color:#fff">${esc(o.code || "")}</p>
${o.bonus ? `<p style="margin:0 0 24px;color:#ffe68a;font-weight:bold">+${o.bonus} бонусов в подарок: начислятся при регистрации в приложении CyberX</p>` : ""}
<p style="margin:0 0 16px;line-height:1.5">На странице заказа можно отправить подарок по почте или скопировать ссылку. Промокод можно активировать после подтверждения клуба.</p>
<p style="margin:0 0 28px"><a href="${esc(order)}" style="display:inline-block;background:#ff3969;color:#07070a;text-decoration:none;font-weight:bold;padding:16px 24px;border-radius:30px">Перейти к заказу</a></p>
<h2 style="margin:0 0 10px;font-size:18px;color:#fff">Как активировать промокод</h2>
<p style="margin:0 0 6px;font-weight:bold;color:#7cf5ff">Онлайн, в приложении</p>
<ol style="margin:0 0 18px;padding-left:20px;line-height:1.6">
<li>Скачайте приложение CyberX.</li>
<li>Найдите в нём клуб ${esc(CLUB_NAME)}.</li>
<li>Зарегистрируйтесь по своему номеру телефона.</li>
<li>Активируйте промокод: баланс можно тратить на онлайн-бронирование.</li>
</ol>
<p style="margin:0 0 6px;font-weight:bold;color:#ffe68a">Лично в клубе</p>
<ol style="margin:0 0 24px;padding-left:20px;line-height:1.6">
<li>Приходите в клуб (${esc(CLUB_ADDRESS)}) и садитесь за любой компьютер.</li>
<li>Зарегистрируйтесь по номеру телефона.</li>
<li>Введите промокод, и баланс активируется.</li>
</ol>
<p style="margin:0;color:#a39cc4;font-size:13px;line-height:1.5">Страница заказа: <a href="${order}" style="color:#7cf5ff">${order}</a></p>
</div></body></html>`;
    return deliverMail(o.email, { subject, text, html });
}

/** Fixed editorial content only. Names, wishes, prices, promo codes and checkout URLs stay out of this email. */
export function recipientMessage(id: string, preview = false) {
    const gift = `${SITE_URL}${giftPath(id)}`;
    const button = preview ? 'aria-disabled="true"' : `href="${esc(gift)}"`;
    const subject = "Тебе подарок в CyberX Новокосино";
    const preheader = "Открой свой кейс на сайте клуба и узнай, что внутри.";
    const text = [
        subject,
        "",
        "Тебе прислали электронный сертификат. Перейди по ссылке и нажми «Открыть кейс».",
        gift,
        "",
        "Появятся поздравление, сумма подарка и промокод. После подтверждения клуба активируй код в приложении CyberX или в клубе.",
        "Сохрани письмо и не пересылай ссылку другим. По ней открывается твой подарок.",
        "",
        `${CLUB_NAME} · ${CLUB_ADDRESS}, 2-й этаж`,
    ].join("\n");
    const html = `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<title>${subject}</title>
<style>
@media only screen and (max-width:500px){
  .outer{padding:10px!important}.pad{padding:24px 18px!important}
  .headline{font-size:36px!important;letter-spacing:-1.6px!important}
  .city{font-size:11px!important}.brand{font-size:20px!important}
  .copy{font-size:16px!important;line-height:23px!important}
}
</style>
</head>
<body style="margin:0;padding:0;background:#07070a;color:#fff;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:#07070a;mso-hide:all">${preheader}${"&zwnj;&nbsp;".repeat(55)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#07070a"><tr>
<td class="outer" align="center" style="padding:28px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
<tr><td style="padding:8px 4px 20px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td class="brand" style="font:italic 900 25px/1 Arial,Helvetica,sans-serif;letter-spacing:-1px;color:#fff">CYBER<span style="color:#ff2e63">X</span></td>
    <td class="city" align="right" style="font:700 13px/18px Arial,Helvetica,sans-serif;color:#00f0ff;letter-spacing:1px">НОВОКОСИНО</td>
  </tr></table>
</td></tr>
<tr><td class="pad" bgcolor="#141419" style="padding:36px;background-color:#141419;background-image:linear-gradient(120deg,#141419 62%,#29131f 100%);border-top:4px solid #ff2e63;border-radius:14px">
  <h1 class="headline" style="margin:0 0 20px;color:#fff;font:italic 900 52px/1 Arial,Helvetica,sans-serif;letter-spacing:-2px">ТЕБЕ<br><span style="color:#ff5981">ПОДАРОК!</span></h1>
  <img src="${preview ? "" : SITE_URL}/certificate-drop/case.png" width="420" alt="Подарок в CyberX" style="display:block;width:100%;max-width:420px;height:auto;margin:0 auto 20px;border:0;color:#ff5981;font:16px/22px Arial,Helvetica,sans-serif">
  <p class="copy" style="margin:0 0 24px;font:18px/26px Arial,Helvetica,sans-serif;color:#fff">Тебе прислали электронный сертификат в CyberX. Перейди на сайт клуба и нажми «Открыть кейс».</p>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
    <td align="center" bgcolor="#ff2e63" style="border-radius:12px;mso-padding-alt:18px 14px">
      <a ${button} style="display:block;padding:18px 14px;color:#07070a;font:700 17px/22px Arial,Helvetica,sans-serif;text-decoration:none">Открыть подарок&nbsp; →</a>
    </td>
  </tr></table>
  <p style="margin:24px 0 0;font:16px/23px Arial,Helvetica,sans-serif;color:#d3d3de">Внутри — поздравление, сумма и промокод. После подтверждения клуба активируй код в приложении CyberX или в клубе.</p>
</td></tr>
<tr><td style="padding:20px 4px 10px">
  <p style="margin:0 0 14px;color:#b5b5c3;font:14px/21px Arial,Helvetica,sans-serif">Сохрани письмо и не пересылай ссылку другим. По ней открывается твой подарок.</p>
  <p style="margin:0;color:#b5b5c3;font:14px/21px Arial,Helvetica,sans-serif"><b style="color:#fff">${CLUB_NAME}</b><br>${CLUB_ADDRESS}, 2-й этаж</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
    return { subject, text, html };
}

/** A lost response is not a rejection. Never automatically repeat a recipient delivery. */
export async function deliverMail(to: string, message: ReturnType<typeof recipientMessage>): Promise<"accepted" | "rejected" | "unknown"> {
    // A dedicated gift mailbox never shares its credentials with other site forms or their relay.
    const { GIFT_SMTP_HOST, GIFT_SMTP_PORT, GIFT_SMTP_USER, GIFT_SMTP_PASS, GIFT_SMTP_SECURE } = process.env;
    const dedicated = [GIFT_SMTP_HOST, GIFT_SMTP_PORT, GIFT_SMTP_USER, GIFT_SMTP_PASS, GIFT_SMTP_SECURE].some(v => v !== undefined);
    const host = dedicated ? GIFT_SMTP_HOST : process.env.SMTP_HOST;
    const user = dedicated ? GIFT_SMTP_USER : process.env.SMTP_USER;
    const pass = dedicated ? GIFT_SMTP_PASS : process.env.SMTP_PASS;
    if (!host || !user || !pass) return "rejected";
    const port = Number(dedicated ? GIFT_SMTP_PORT : process.env.SMTP_PORT) || 465;
    const tls = dedicated ? GIFT_SMTP_SECURE : process.env.SMTP_SECURE;
    const secure = tls ? tls !== "false" : port === 465;
    const relay = dedicated ? undefined : process.env.MAIL_RELAY_URL;
    if (!relay) {
        const transport = nodemailer.createTransport({
            host, port, secure, requireTLS: true, auth: { user, pass },
            dnsTimeout: 5000, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
            disableFileAccess: true, disableUrlAccess: true,
        });
        try {
            const result = await transport.sendMail({
                from: { name: CLUB_NAME, address: user }, to: { name: "", address: to }, ...message,
            });
            return result.accepted.length ? "accepted" : "rejected";
        } catch (error) {
            const { code, responseCode } = error as { code?: string; responseCode?: number };
            if ((responseCode && responseCode >= 400) || code === "EAUTH" || code === "EENVELOPE" || code === "EDNS" || code === "ECONNREFUSED") return "rejected";
            return "unknown";
        } finally {
            transport.close();
        }
    }
    try {
        const endpoint = new URL(relay);
        const local = ["127.0.0.1", "[::1]", "localhost"].includes(endpoint.hostname);
        if (endpoint.protocol !== "https:" && !(local && endpoint.protocol === "http:")) return "rejected";
        const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                host, port, secure, user, pass,
                to,
                ...message,
            }),
            signal: AbortSignal.timeout(15000),
            redirect: "error",
        });
        if (res.ok) return "accepted";
        return res.status >= 400 && res.status < 500 && res.status !== 408 ? "rejected" : "unknown";
    } catch {
        return "unknown";
    }
}
