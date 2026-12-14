"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, CreditCard, ExternalLink, Loader2, Mail, RotateCcw, Send } from "lucide-react";
import s from "./drop.module.css";
import HoloCard from "./HoloCard";
import { CodeBox } from "./GiftReveal";
import ActivationGuide from "./ActivationGuide";
import RecipientEmail from "./RecipientEmail";
import mailStyles from "./recipient-email.module.css";
import { Burst, CONFETTI, CopyLink } from "./ui";
import { configToQuery, formatRub, PAGE_PATH, PHONE, PHONE_HUMAN, rarityOf, SITE_URL, telegramHelpUrl, track } from "./model";
import type { PublicOrder } from "@/lib/gift-drop/orders";

const POLL_MS = 2500;
const POLL_WINDOW_MS = 3 * 60_000;
const heading = `${s.display} mt-4 text-balance text-[clamp(1.55rem,7.1vw,2.4rem)] font-black uppercase italic leading-[1.05] md:text-[clamp(1.85rem,3.8vw,3rem)] text-white`;
const summary = "mt-4 text-pretty text-[17px] leading-snug tracking-[-0.02em] text-[#d3d3de]";
const action = "inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-5 py-3 text-[16px] font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const secondary = `${action} bg-white/[0.08] hover:bg-white/[0.14] hover:text-[#00F0FF]`;
const plainLink = "inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-[#00F0FF] underline underline-offset-4 hover:text-white";

export default function OrderView({ initial, mock }: { initial: PublicOrder; mock: boolean }) {
    const reduce = useReducedMotion();
    const [order, setOrder] = useState(initial);
    const [justPaid, setJustPaid] = useState(false);
    const [busy, setBusy] = useState(false);
    const [origin, setOrigin] = useState(SITE_URL);
    useEffect(() => setOrigin(window.location.origin), []);
    const [paused, setPaused] = useState(false);
    const tracked = useRef(false);
    const rarity = rarityOf(order.amount);
    const paid = order.status === "paid" && !!order.code;

    // Both the return page and polling can be the first to observe payment.
    // Keep a partial identifier locally to deduplicate refreshes without storing the secret order URL.
    useEffect(() => {
        if (!paid || order.mode === "mock" || order.amount !== order.cfg.nominal || tracked.current) return;
        const recordPayment = () => {
            if (tracked.current) return;
            tracked.current = true;
            const key = `cx-gift-paid-${order.id.slice(0, 8)}${order.id.slice(-8)}`;
            try {
                if (window.localStorage.getItem(key)) return;
                window.localStorage.setItem(key, "1");
            } catch {
                // Storage blocked: the ref still deduplicates this page's renders.
            }
            track("cert_drop_paid", { nominal: order.amount });
        };
        if (document.readyState === "complete") recordPayment();
        else window.addEventListener("load", recordPayment, { once: true });
        return () => window.removeEventListener("load", recordPayment);
    }, [paid, order.mode, order.amount, order.cfg.nominal, order.id]);

    useEffect(() => {
        if (mock || paused || (order.status !== "pending" && order.status !== "creating")) return;
        const controller = new AbortController();
        let retry: number;
        let failures = 0;
        const limit = window.setTimeout(() => setPaused(true), POLL_WINDOW_MS);
        const refresh = async () => {
            try {
                const res = await fetch(`/api/gift/order/${order.id}`, { cache: "no-store", signal: controller.signal });
                if (!res.ok) throw new Error("Order status unavailable");
                const next: PublicOrder = await res.json();
                if (controller.signal.aborted) return;
                failures = 0;
                setOrder(next);
                if (next.status === "paid") setJustPaid(true);
                if (next.status !== "pending" && next.status !== "creating") return;
            } catch {
                if (controller.signal.aborted) return;
                if (++failures >= 3) {
                    setPaused(true);
                    return;
                }
            }
            // A slow payment provider must not cause overlapping polls.
            retry = window.setTimeout(refresh, POLL_MS);
        };
        void refresh();
        return () => {
            controller.abort();
            window.clearTimeout(limit);
            window.clearTimeout(retry);
        };
    }, [order.id, order.status, mock, paused]);

    const mockPay = async () => {
        setBusy(true);
        const res = await fetch(`/api/gift/order/${order.id}/mock-pay`, { method: "POST" }).catch(() => null);
        if (res?.ok) {
            setOrder(await res.json());
            setJustPaid(true);
        }
        setBusy(false);
    };

    const giftUrl = order.giftPath ?? "";
    const tgShare = paid
        ? `https://t.me/share/url?url=${encodeURIComponent(`${origin}${giftUrl}`)}&text=${encodeURIComponent("Тебе подарок! Открой кейс 🎁")}`
        : "";

    const failed = order.status === "canceled" || order.status === "failed";

    return (
        <main className={`${s.root} relative overflow-hidden`} style={{ "--rar": "#FF2E63" } as React.CSSProperties}>
            <div className={s.grain} aria-hidden />
            <div className="relative overflow-hidden px-[max(18px,5vw)] py-10 sm:py-16 lg:py-24">
                {paid && (
                    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-40" aria-hidden>
                        <div className={s.rays} style={{ top: "38%", left: "25%" }} />
                    </div>
                )}
                <div className="relative z-[2] mx-auto grid min-h-[62svh] max-w-[1120px] grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] md:gap-[6vw]">
                    <motion.div
                        key={paid ? "paid" : "wait"}
                        initial={reduce || !justPaid ? false : { scale: 0.6, rotateY: -90, opacity: 0 }}
                        animate={{ scale: 1, rotateY: 0, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 150, damping: 15 }}
                        className="relative order-2 mx-auto w-[min(62vw,300px)] md:order-1 md:w-full md:max-w-[360px]"
                    >
                        {paid && <Burst colors={[rarity.color, ...CONFETTI]} seed={order.amount + 9} />}
                        <HoloCard cfg={order.cfg} code={paid ? order.code : null} />
                    </motion.div>

                    <div className="relative order-1 mx-auto w-full max-w-[600px] md:order-2">
                        <p aria-live="polite" className="inline-flex items-center gap-2 font-inter text-[13px] font-semibold uppercase tracking-[0.07em] text-[#00F0FF]">
                            {paid ? <><Check size={16} aria-hidden /> Оплата прошла</> : "CyberX Новокосино"}
                        </p>
                        {paid ? (
                            <>
                                <h1 className={heading}>Сертификат на <span className="whitespace-nowrap text-[#ff5981]">{formatRub(order.amount).slice(0, -1)}<span className="font-inter text-[0.78em]">₽</span></span> готов</h1>
                                {order.amount !== order.cfg.nominal && (
                                    <p className={summary}>Это проверка оплаты. Тестовый код не действует в клубе.</p>
                                )}
                                <h2 className="mt-7 text-balance text-[clamp(1.4rem,2.1vw,1.8rem)] font-bold leading-tight tracking-[-0.035em]">Отправьте ссылку на подарок</h2>
                                <p className="mt-2 text-pretty leading-snug tracking-[-0.02em] text-[#d3d3de]">
                                    Получатель откроет кейс и увидит ваше поздравление, сумму и промокод. Отправьте ссылку лично или письмом от CyberX.
                                </p>
                                <div className={mailStyles.share} data-email={order.recipientEmailState !== "unavailable" || undefined}>
                                    <CopyLink
                                        url={giftUrl}
                                        icon="copy"
                                        label="Скопировать ссылку"
                                        goal="cert_drop_copy_link"
                                        className="!h-14 !rounded-xl !border-transparent !bg-[#FF2E63] !text-[16px] !font-bold !text-[#07070a] hover:!bg-[#ff5981] [&_svg]:!text-[#07070a]"
                                    />
                                    <a
                                        href={tgShare}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => track("cert_drop_share_tg")}
                                        className={secondary}
                                    >
                                        <Send size={17} aria-hidden />
                                        Отправить в Telegram
                                    </a>
                                    <RecipientEmail orderId={order.id} initial={order.recipientEmailState} buttonClass={secondary} />
                                </div>
                                <a href={giftUrl} target="_blank" rel="noopener noreferrer" className={`${plainLink} mt-2`}>
                                    Посмотреть, как откроется подарок
                                    <ExternalLink size={16} className="shrink-0" aria-hidden />
                                </a>
                                <CodeBox code={order.code!} />
                                {order.bonus > 0 && (
                                    <p className="mt-3 text-[15px] font-semibold text-[#ff5981]">
                                        +{order.bonus} бонусов при регистрации в приложении CyberX
                                    </p>
                                )}
                                <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-[#b5b5c3]">
                                    <Mail size={17} className="mt-0.5 shrink-0" aria-hidden />
                                    <span className="min-w-0 [overflow-wrap:anywhere]">
                                        {order.emailed ? "Код и ссылку отправили на" : "Сохраните эту страницу. Мы ещё не подтвердили отправку письма на"}{" "}
                                        <span className="text-white">{order.email}</span>.
                                    </span>
                                </p>
                            </>
                        ) : failed ? (
                            <>
                                <h1 className={heading}>Оплата не прошла</h1>
                                <p className={summary}>
                                    Макет сохранён. Если банк уже списал деньги, свяжитесь с клубом перед повторной оплатой.
                                </p>
                                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                                    <a href={`${PAGE_PATH}?${configToQuery(order.cfg)}#studio`} className={`${s.buy} ${action}`}>
                                        <RotateCcw size={17} aria-hidden />
                                        Вернуться к макету
                                    </a>
                                    <a href={telegramHelpUrl()} target="_blank" rel="noopener noreferrer" className={secondary}>
                                        <Send size={17} aria-hidden />
                                        Написать в Telegram
                                    </a>
                                </div>
                            </>
                        ) : (
                            <>
                                <h1 aria-live="polite" className={heading}>
                                    {mock ? "Тестовая оплата" : paused ? "Платёж пока не подтверждён" : "Проверяем оплату"}
                                </h1>
                                {mock ? (
                                    <>
                                        <p className={summary}>
                                            Это тест оформления. Нажатие на кнопку имитирует оплату без списания денег.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={mockPay}
                                            disabled={busy}
                                            className={`${s.buy} ${action} mt-7 disabled:opacity-70`}
                                        >
                                            {busy ? <Loader2 className="h-5 w-5 motion-safe:animate-spin" aria-hidden /> : <CreditCard size={19} aria-hidden />}
                                            Оплатить {formatRub(order.amount)} (тест)
                                        </button>
                                    </>
                                ) : paused ? (
                                    <>
                                        <p className={summary}>
                                            Проверьте статус ещё раз. Если банк уже списал деньги, не платите повторно. Администратор поможет проверить заказ.
                                        </p>
                                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                                            <button type="button" onClick={() => setPaused(false)} className={`${s.buy} ${action}`}>
                                                <RotateCcw size={17} aria-hidden />
                                                Проверить оплату
                                            </button>
                                            <a href={telegramHelpUrl()} target="_blank" rel="noopener noreferrer" className={secondary}>
                                                <Send size={17} aria-hidden />
                                                Написать в Telegram
                                            </a>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <p className={`${summary} inline-flex items-center gap-2`}>
                                            <Loader2 className="h-5 w-5 shrink-0 text-[#00F0FF] motion-safe:animate-spin" aria-hidden />
                                            Обычно это занимает несколько секунд
                                        </p>
                                        {order.confirmationUrl && (
                                            <p className="mt-5 text-[#b5b5c3]">
                                                Не успели оплатить?{" "}
                                                <a href={order.confirmationUrl} className={plainLink}>Вернуться к оплате</a>
                                            </p>
                                        )}
                                    </>
                                )}
                            </>
                        )}
                        {!paid && (paused || failed) && (
                            <a className={`${plainLink} mt-3`} href={`tel:${PHONE}`}>{PHONE_HUMAN}</a>
                        )}
                    </div>
                </div>
            </div>
            {paid && <ActivationGuide />}
        </main>
    );
}
