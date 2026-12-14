"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, Mail, Pencil, X } from "lucide-react";
import type { PublicOrder } from "@/lib/gift-drop/orders";
import { track } from "./model";
import s from "./recipient-email.module.css";
import action from "./action.module.css";

type Preview = { subject: string; html: string; token: string };
type Props = { orderId: string; initial: PublicOrder["recipientEmailState"] };

export default function RecipientEmail({ orderId, initial }: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const title = useRef<HTMLHeadingElement>(null);
    const [buyer, setBuyer] = useState("");
    const [recipient, setRecipient] = useState("");
    const [preview, setPreview] = useState<Preview | null>(null);
    const [confirmed, setConfirmed] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [status, setStatus] = useState(initial);

    if (initial === "unavailable") return null;
    const complete = status === "sent" || status === "unconfirmed";

    const resetView = () => {
        setError("");
        setPreview(null);
        setConfirmed(false);
    };

    const focusHeading = () => requestAnimationFrame(() => {
        if (!dialog.current?.open) return;
        dialog.current.scrollTop = 0;
        title.current?.focus({ preventScroll: true });
    });

    const close = () => {
        if (busy) return;
        dialog.current?.close();
        resetView();
    };

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (busy || complete || (preview && !confirmed)) return;
        setBusy(true);
        setError("");
        try {
            const response = await fetch(`/api/gift/order/${orderId}/send-email`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    buyerEmail: buyer.trim(),
                    recipientEmail: recipient.trim(),
                    ...(preview ? { action: "send", token: preview.token, confirmed } : { action: "preview" }),
                }),
                signal: AbortSignal.timeout(25000),
                referrerPolicy: "no-referrer",
            });
            const data = await response.json();
            if (data.sent || data.unconfirmed) {
                setStatus(data.sent ? "sent" : "unconfirmed");
                if (data.sent && !data.already) track("cert_drop_share_email");
                resetView();
                setBuyer("");
                setRecipient("");
                focusHeading();
            } else if (response.ok && !preview && data.token && data.html && data.subject) {
                setPreview(data);
                focusHeading();
            } else {
                if (response.status === 410) resetView();
                setError(data.error || "Не удалось выполнить запрос. Попробуйте ещё раз.");
                setConfirmed(false);
            }
        } catch {
            setConfirmed(false);
            setError(preview
                ? "Не удалось проверить отправку. Обновите страницу заказа, чтобы узнать статус письма."
                : "Не удалось загрузить письмо. Проверьте подключение и повторите попытку.");
        } finally {
            setBusy(false);
        }
    };

    const label = status === "sent" ? "Письмо отправлено" : status === "unconfirmed" ? "Статус письма" : "Отправить на почту";

    return (
        <>
            <button type="button" className={action.secondary} aria-haspopup="dialog" onClick={() => {
                dialog.current?.showModal();
                focusHeading();
            }}>
                {status === "sent" ? <Check size={18} aria-hidden /> : <Mail size={18} aria-hidden />}
                {label}
            </button>
            <dialog
                ref={dialog}
                className={s.dialog}
                aria-labelledby="gift-email-title"
                data-preview={preview ? "true" : undefined}
                onCancel={(event) => {
                    event.preventDefault();
                    close();
                }}
                onClick={(event) => { if (event.target === event.currentTarget) close(); }}
            >
                <form onSubmit={submit} className={s.form}>
                    <button type="button" className={`${action.icon} ${s.close}`} aria-label="Закрыть" onClick={close} disabled={busy}>
                        <X size={20} aria-hidden />
                    </button>
                    <p className={s.marker}>
                        {complete ? "Статус отправки" : preview ? "Шаг 2 из 2" : "Шаг 1 из 2"}
                    </p>
                    <h2 id="gift-email-title" ref={title} tabIndex={-1} className={s.title}>
                        {complete ? label : preview ? "Проверьте письмо" : "Подарок на почту"}
                    </h2>
                    {complete ? (
                        <>
                            <p role="status" className={s.note}>
                                {status === "sent"
                                    ? "Письмо с личной ссылкой передано почтовому сервису. Если оно не появится во входящих, попросите получателя проверить папку «Спам»."
                                    : "Не удалось подтвердить отправку. Чтобы не отправить два письма, мы остановили повторную отправку. Уточните у получателя, пришло ли письмо."}
                                {" "}Вы также можете скопировать ссылку и передать её лично.
                            </p>
                            <button type="button" className={`${action.primary} ${s.submit}`} onClick={close}>
                                Готово <Check size={20} aria-hidden />
                            </button>
                        </>
                    ) : (
                        <div className={s.content}>
                            {preview && (
                                <div className={s.preview}>
                                    <p className={s.subject}>Тема письма</p>
                                    <p className={s.address}>{preview.subject}</p>
                                    <iframe title="Предпросмотр письма" sandbox="" referrerPolicy="no-referrer" srcDoc={preview.html} />
                                </div>
                            )}
                            <div className={s.fields}>
                                {preview ? (
                                    <>
                                        <p className={s.subject}>Адрес получателя</p>
                                        <p className={s.address}>{recipient.trim()}</p>
                                        <button className={s.edit} type="button" disabled={busy} onClick={() => { resetView(); focusHeading(); }}>
                                            <Pencil size={15} aria-hidden /> Исправить адрес
                                        </button>
                                        <p className={s.note}>
                                            Письмо с личной ссылкой на подарок уйдёт сразу. После отправки исправить адрес или отозвать письмо нельзя.
                                        </p>
                                        <label className={s.confirm}>
                                            <input id="gift-email-confirm" type="checkbox" required disabled={busy} checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
                                            Адрес верный. Подтверждаю отправку подарка.
                                        </label>
                                    </>
                                ) : (
                                    <>
                                        <p className={s.note}>
                                            На следующем шаге вы увидите письмо. Сумму и промокод получатель узнает, когда откроет кейс.
                                        </p>
                                        <label htmlFor="gift-email-recipient">Почта получателя</label>
                                        <input id="gift-email-recipient" type="email" placeholder="friend@example.com" autoComplete="off"
                                            required maxLength={254} readOnly={busy} value={recipient} onChange={(event) => { setRecipient(event.target.value); setError(""); }} />
                                        <label htmlFor="gift-email-buyer">Ваша почта при оплате</label>
                                        <input id="gift-email-buyer" type="email" placeholder="you@example.com" autoComplete="email"
                                            required maxLength={254} readOnly={busy} value={buyer} onChange={(event) => { setBuyer(event.target.value); setError(""); }} />
                                        <p className={s.help}>Так мы проверим, что подарок отправляет покупатель.</p>
                                    </>
                                )}
                                {error && <p className={s.error} role="alert">{error}</p>}
                                <button className={`${action.primary} ${s.submit}`} type="submit" disabled={busy || (!!preview && !confirmed)}>
                                    <span aria-live="polite">
                                        {busy
                                            ? preview ? "Отправляем…" : "Проверяем…"
                                            : preview ? "Отправить подарок" : "Проверить и посмотреть письмо"}
                                    </span>
                                    <ArrowRight size={19} aria-hidden />
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            </dialog>
        </>
    );
}
