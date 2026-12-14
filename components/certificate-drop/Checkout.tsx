"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2, Play, ShieldCheck, X } from "lucide-react";
import action from "./action.module.css";
import HoloCard from "./HoloCard";
import { BONUS_AMOUNT, formatRub, GiftConfig, occasionLine, telegramHelpUrl, track } from "./model";
import { useBonusDeadline } from "./bonus";

type Props = { cfg: GiftConfig; open: boolean; place: string; onOpening: () => void; onClose: () => void };

export default function Checkout({ cfg, open, place, onOpening, onClose }: Props) {
    const [email, setEmail] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<{ text: string; offline?: boolean } | null>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const emailRef = useRef<HTMLInputElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const bonus = useBonusDeadline();
    // Read once, before the studio updates the address. Even an empty test key must fail closed.
    const [testKey, setTestKey] = useState<string | null>(null);
    useEffect(() => setTestKey(new URLSearchParams(window.location.search).get("test")), []);
    const trial = testKey !== null;
    const price = trial ? "1 ₽ (тест)" : formatRub(cfg.nominal);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!open || !dialog) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        // showModal makes the background inert and returns focus to the opener on close.
        dialog.showModal();
        dialog.scrollTop = 0;
        const focusTarget = window.matchMedia("(pointer: coarse)").matches ? titleRef.current : emailRef.current;
        focusTarget?.focus({ preventScroll: true });
        const onReturn = (event: PageTransitionEvent) => {
            if (event.persisted) setBusy(false);
        };
        window.addEventListener("pageshow", onReturn);
        return () => {
            window.removeEventListener("pageshow", onReturn);
            dialog.close();
            document.body.style.overflow = previousOverflow;
        };
    }, [open]);

    const close = () => {
        if (busy) return;
        setError(null);
        onClose();
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError(null);
        if (!trial) track("cert_drop_pay", { place, nominal: cfg.nominal, skin: cfg.skin });
        try {
            const res = await fetch("/api/gift/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    cfg,
                    email: email.trim(),
                    consent: true,
                    bonusUntil: bonus.active && !trial ? bonus.until : null,
                    testKey: testKey ?? undefined,
                }),
                signal: AbortSignal.timeout(30000),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.confirmationUrl) {
                setError({ text: data.error || "Не получилось оформить заказ. Попробуйте ещё раз.", offline: res.status >= 500 });
                setBusy(false);
                return;
            }
            window.location.assign(data.confirmationUrl);
        } catch {
            setError({ text: "Не удалось получить ссылку на оплату. Проверьте подключение и попробуйте ещё раз.", offline: true });
            setBusy(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="cd-checkout-title"
            aria-describedby="cd-summary"
            onCancel={(event) => {
                event.preventDefault();
                close();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) close();
            }}
            className={action.checkout}
        >
            <form onSubmit={submit}>
                <div className={action.titleBar}>
                    <h2 ref={titleRef} id="cd-checkout-title" tabIndex={-1}>
                        {trial ? "Тестовая оплата" : "Ваш подарок"}
                    </h2>
                    <button type="button" onClick={close} disabled={busy} aria-label="Закрыть" className={action.dismiss}>
                        <X aria-hidden />
                    </button>
                </div>
                {trial && <p className="mb-2">Проверка платежа за 1 ₽. Такой код не действует в клубе.</p>}

                <div className={action.summary} id="cd-summary">
                    {open && <div className={action.sample} aria-hidden>
                        <HoloCard cfg={cfg} tilt={false} idle={false} />
                    </div>}
                    <p className={action.greeting}>{occasionLine({...cfg, to:""})}</p>
                    {cfg.to.trim() && <p>Кому <strong>{cfg.to.trim()}</strong></p>}
                    {cfg.from.trim() && <p>От кого <strong>{cfg.from.trim()}</strong></p>}
                    {cfg.message.trim() && <p className={action.note}>«{cfg.message.trim()}»</p>}
                    <p className={action.total}>{formatRub(cfg.nominal)}</p>
                    {bonus.active && !trial && <p className={action.bonus}>+{BONUS_AMOUNT} бонусов в подарок</p>}
                </div>

                <button type="button" onClick={onOpening} disabled={busy} className={action.movie}>
                    <Play size={18} aria-hidden /> Как получатель откроет подарок
                </button>
                <label htmlFor="cd-email" className="block text-base font-semibold">Ваш email для чека</label>
                <input
                    ref={emailRef}
                    id="cd-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    readOnly={busy}
                    aria-describedby="cd-email-hint"
                    maxLength={254}
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setError(null);
                    }}
                    placeholder="you@mail.ru"
                    className="mt-2 h-[52px] w-full rounded border border-white/35 bg-[#07070a] px-4 text-base text-white placeholder:text-white/60 focus:border-[#00F0FF] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#00F0FF]"
                />
                <p id="cd-email-hint" className="mt-2 text-[15px] leading-snug text-[#d3d3de]">
                    После оплаты вы сможете отправить подарок получателю по почте или поделиться ссылкой.
                </p>

                {error && (
                    <p role="alert" className="mt-4 rounded-xl border border-[#ff5981]/60 bg-[#FF2E63]/10 p-3 text-[15px] text-[#ffd5df]">
                        {error.text}
                        {error.offline && (
                            <>
                                {" "}
                                <a href={telegramHelpUrl()} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
                                    Написать в Telegram
                                </a>
                            </>
                        )}
                    </p>
                )}

                <p className="mt-3 flex items-center gap-2 text-[15px]">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-[#00F0FF]" aria-hidden />
                    Картой или через СБП на странице ЮKassa
                </p>
                <button
                    type="submit"
                    disabled={busy}
                    className={`${action.primary} mt-3 w-full`}
                >
                    <span aria-live="polite">{busy ? "Переходим к оплате…" : `Оплатить ${price}`}</span>
                    {busy ? <Loader2 className="h-5 w-5 shrink-0 motion-safe:animate-spin" aria-hidden /> : <ArrowRight size={20} aria-hidden />}
                </button>

                <p className="mt-4 text-[15px] leading-snug text-white/75">
                    Нажимая «Оплатить», вы принимаете{" "}
                    <a href="/legal/offer" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
                        оферту
                    </a>{" "}
                    и{" "}
                    <a href="/legal/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
                        политику конфиденциальности
                    </a>
                    .
                </p>
            </form>
        </dialog>
    );
}
