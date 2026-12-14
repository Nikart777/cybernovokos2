"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2, ShieldCheck, X } from "lucide-react";
import action from "./action.module.css";
import { MiniCert } from "./HoloCard";
import { cardEffect, BONUS_AMOUNT, CLUB_ADDRESS, CLUB_NAME, formatRub, GiftConfig, occasionLabel, skinName, telegramHelpUrl, track } from "./model";
import { useBonusDeadline } from "./bonus";

type Props = { cfg: GiftConfig; open: boolean; place: string; onClose: () => void };

export default function Checkout({ cfg, open, place, onClose }: Props) {
    const effect = cardEffect(cfg.effect, cfg.nominal);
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
            aria-describedby="cd-checkout-club"
            onCancel={(event) => {
                event.preventDefault();
                close();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) close();
            }}
            className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%_-_24px)] max-w-[500px] overflow-y-auto overscroll-contain rounded-[26px] border border-white/15 bg-[#141419] p-0 text-left font-inter text-white backdrop:bg-black/70 backdrop:backdrop-blur-sm"
        >
            <form onSubmit={submit} className="relative p-5 sm:p-7">
                <button
                    type="button"
                    onClick={close}
                    disabled={busy}
                    aria-label="Закрыть"
                    className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-xl text-[#d3d3de] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00F0FF] sm:right-4 sm:top-4"
                >
                    <X className="h-5 w-5" aria-hidden />
                </button>

                <h2
                    ref={titleRef}
                    id="cd-checkout-title"
                    tabIndex={-1}
                    className="pr-9 font-tactic text-[clamp(1.125rem,5.4vw,1.65rem)] font-black uppercase italic leading-[1.12] tracking-[-0.025em] outline-none"
                >
                    {trial ? "Тестовая оплата" : "Оформление сертификата"}
                </h2>
                <p id="cd-checkout-club" className="mt-3 text-sm leading-snug text-[#d3d3de]">
                    {trial ? "Проверка платежа за 1 ₽. Такой код не действует в клубе." : `Только в ${CLUB_NAME} · ${CLUB_ADDRESS}`}
                </p>

                <div className="my-5 flex items-center gap-4 border-y border-white/20 py-4">
                    <MiniCert effect={cfg.effect} skin={cfg.skin} image={cfg.image} nominal={cfg.nominal} label={false} className="h-[78px] w-[56px] shrink-0 rounded-md" />
                    <div className="min-w-0 break-words text-sm leading-snug">
                        <p className="text-[26px] font-bold leading-none tracking-[-0.03em]">{formatRub(cfg.nominal)}</p>
                        <p className="mt-1.5">{skinName(cfg.skin)}{effect ? " · " + effect.name : ""} · {occasionLabel(cfg)}</p>
                        <p className="text-[#d3d3de]">{cfg.to.trim() ? `Кому: ${cfg.to.trim()}` : "Без имени"}</p>
                        {bonus.active && !trial && (
                            <p className="mt-1 text-[13px] text-[#00F0FF]">+{BONUS_AMOUNT} бонусов при регистрации в приложении</p>
                        )}
                    </div>
                </div>

                <label htmlFor="cd-email" className="block text-[15px] font-medium">
                    Ваш email для чека и промокода
                </label>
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
                    className="mt-2 h-[52px] w-full rounded-xl border border-white/35 bg-[#07070a] px-4 text-base text-white placeholder:text-white/60 focus:border-[#00F0FF] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#00F0FF]"
                />
                <p id="cd-email-hint" className="mt-2 text-sm leading-snug text-[#d3d3de]">
                    Получателю можно отправить письмо или ссылку со страницы заказа.
                </p>

                {error && (
                    <p role="alert" className="mt-4 rounded-xl border border-[#ff5981]/60 bg-[#FF2E63]/10 p-3 text-sm text-[#ffd5df]">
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

                <p className="mt-5 flex items-center gap-2 text-sm">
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

                <p className="mt-3 text-[13px] leading-relaxed text-white/75">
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
