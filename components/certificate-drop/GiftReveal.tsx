"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import action from "./action.module.css";
import { ArrowRight, CalendarCheck, Check, Copy, Lock, RotateCcw } from "lucide-react";
import s from "./drop.module.css";
import HoloCard from "./HoloCard";
import { Celebration } from "./GiftEffects";
import CaseReel from "./CaseReel";
import ActivationGuide from "./ActivationGuide";
import { GiftHeader } from "./DropFooter";
import { Burst, CONFETTI } from "./ui";
import { configToQuery, formatRub, GiftConfig, PAGE_PATH, Rates, rarityOf, spendOf, track } from "./model";

type Stage = "closed" | "spinning" | "open";

export function CodeBox({ code }: { code: string }) {
    const [done, setDone] = useState(false);
    const copy = async () => {
        track("cert_drop_gift_copy_code");
        try {
            await navigator.clipboard.writeText(code);
            setDone(true);
            window.setTimeout(() => setDone(false), 2000);
        } catch {
            window.prompt("Скопируйте промокод", code);
        }
    };
    return (
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/20 bg-[#141419] py-2.5 pl-4 pr-2.5">
            <div className="min-w-0 flex-1 text-left">
                <div className="font-inter text-xs font-semibold uppercase tracking-[0.06em] text-[#00F0FF]">Промокод</div>
                <div className="select-all font-mono text-[clamp(1.3rem,4vw,1.75rem)] font-medium leading-tight tracking-[0.08em] text-white">
                    {code}
                </div>
            </div>
            <button
                type="button"
                onClick={copy}
                aria-label={done ? "Промокод скопирован" : "Скопировать промокод"}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FF2E63] px-4 font-inter text-sm font-bold text-[#07070a] hover:bg-[#ff5981] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
                {done ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
                <span aria-live="polite" className="max-[400px]:sr-only">{done ? "Скопирован" : "Скопировать"}</span>
            </button>
        </div>
    );
}

/**
 * What the recipient sees. With `code` it is a paid gift (the code is revealed
 * inside the case); without it, a preview where the code stays locked.
 */
export default function GiftReveal({ cfg, rates, code }: { cfg: GiftConfig; rates: Rates; code: string | null }) {
    const reduce = useReducedMotion();
    const [stage, setStage] = useState<Stage>("closed");
    const rarity = rarityOf(cfg.nominal);
    const from = cfg.from.trim();
    const hall = spendOf(cfg.nominal, rates).find((x) => x.id === "hall");
    const remaining = hall ? cfg.nominal - hall.value * rates.hall : 0;
    const preview = !code;
    const container = useRef<HTMLElement>(null);

    useEffect(() => {
        if (stage === "closed") return;
        // On short screens or when replaying below the fold the spinning
        // strip and then the winner must return to the visible area.
        const el = container.current;
        if (!el) return;
        const top = el.getBoundingClientRect().top;
        if (top < 0 || window.innerHeight < 600) {
            window.scrollTo({ top: window.scrollY + top, behavior: "instant" });
        }
    }, [stage]);

    const open = () => {
        track(preview ? "cert_drop_preview_open" : "cert_drop_gift_open");
        setStage(reduce ? "open" : "spinning");
    };

    const book = () => window.dispatchEvent(new CustomEvent("open-booking"));

    return (
        <div className={`${s.root} min-h-[100svh] selection:bg-[#FF2E63] selection:text-[#07070a]`} style={{ "--rar": "#FF2E63" } as React.CSSProperties}>
            <div className={s.grain} aria-hidden />

            {preview && (
                <div className="relative z-[3] flex flex-wrap items-center justify-center gap-x-3 border-b border-white/10 bg-[#141419] px-4 py-1 text-center text-sm text-white">
                    <span className="pt-2 sm:pt-0">Предпросмотр. Промокод появится после оплаты.</span>
                    <a href={`${PAGE_PATH}?${configToQuery(cfg)}#studio`} className="inline-flex min-h-11 items-center gap-1 font-semibold text-[#00F0FF] underline underline-offset-4">
                        Вернуться к оформлению <ArrowRight size={16} aria-hidden />
                    </a>
                </div>
            )}

            <GiftHeader />
            <main ref={container}>
                <AnimatePresence mode="wait">
                    {stage === "closed" && (
                        <motion.section
                            key="closed"
                            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.055 }}
                            transition={{ duration: reduce ? 0 : 0.35 }}
                            className={s.surprise}
                        >
                            <div className={s.rings} aria-hidden />
                            <p className="relative max-w-full break-words font-inter text-[16px] font-semibold leading-snug text-[#00F0FF]">
                                {from ? `${from} дарит тебе подарок` : "Тебе прислали подарок"}
                            </p>
                            <h1 className={`${s.display} relative mt-5 max-w-[18ch] text-balance font-tactic text-[clamp(1.6rem,6.8vw,3.65rem)] font-black uppercase italic leading-[1.02] text-white`}>
                                Что в кейсе?
                            </h1>

                            <button type="button" onClick={open} aria-label="Открыть кейс с подарком" className={s.caseButton}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/certificate-drop/case.webp" width="1260" height="630" alt="" fetchPriority="high" />
                            </button>

                            <button
                                type="button"
                                onClick={open}
                                className={`${action.primary} min-w-[min(100%,240px)]`}
                            >
                                Открыть кейс
                                <ArrowRight size={21} aria-hidden />
                            </button>
                        </motion.section>
                    )}

                    {stage === "spinning" && (
                        <motion.section
                            key="spinning"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: .14 }}
                            className={s.spinStage}
                        >
                            <h1 className={`${s.display} mb-8 px-4 text-balance text-center font-tactic text-[clamp(1.5rem,6.6vw,3rem)] font-black uppercase italic leading-[1.06] text-white`} aria-live="polite">Открываем кейс…</h1>
                            <CaseReel cfg={cfg} autoStart onDone={() => setStage("open")} place={preview ? "preview" : "gift"} showButton={false} />
                            <button type="button" onClick={() => setStage("open")} className="mx-auto mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#00F0FF] underline underline-offset-4">
                                Пропустить анимацию <ArrowRight size={16} aria-hidden />
                            </button>
                        </motion.section>
                    )}

                    {stage === "open" && (
                        <motion.section key="open" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-[2]">
                            <div className="relative overflow-hidden px-[max(18px,5vw)] pb-12 pt-6 sm:py-16 lg:py-24">
                                <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-40" aria-hidden>
                                    <div className={s.rays} style={{ top: "38%", left: "25%" }} />
                                </div>
                                <div className="relative mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] md:gap-[6vw]">
                                    <motion.div
                                        initial={reduce ? false : { scale: 0.5, y: 80, opacity: 0 }}
                                        animate={{ scale: 1, y: 0, opacity: 1 }}
                                        transition={{ type: "spring", stiffness: 160, damping: 15 }}
                                        className="relative mx-auto w-[min(60vw,290px)] md:w-full md:max-w-[360px]"
                                    >
                                        <Burst colors={[rarity.color, ...CONFETTI]} seed={cfg.nominal + 3} />
                                        <HoloCard cfg={cfg} code={code} />
                                        <Celebration cfg={cfg} />
                                    </motion.div>

                                    <motion.div
                                        initial={reduce ? false : { opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: reduce ? 0 : 0.5, duration: 0.5 }}
                                        className="mx-auto w-full max-w-[600px] text-center md:text-left"
                                    >
                                        <h1 aria-live="polite" className={`${s.display} mt-3 text-balance font-tactic text-[clamp(1.55rem,7.1vw,2.4rem)] font-black uppercase italic leading-[1.05] md:text-[clamp(1.85rem,3.8vw,3rem)] text-white`}>
                                            <span className="whitespace-nowrap text-[#ff5981]">{formatRub(cfg.nominal).slice(0, -1)}<span className="font-inter text-[0.78em]">₽</span></span> в CyberX Новокосино
                                        </h1>
                                        {cfg.message.trim() && (
                                            <blockquote className="mt-5 break-words border-l-2 border-[#FF2E63] pl-4 text-left text-[18px] leading-snug text-white">
                                                {cfg.message}
                                                {from && <footer className="mt-2 text-sm text-[#b5b5c3]">{from}</footer>}
                                            </blockquote>
                                        )}
                                        <p className="mt-4 text-pretty text-[16px] leading-snug tracking-[-0.02em] text-[#d3d3de] sm:text-lg">
                                            Трать баланс частями на игровые ПК, PS5, автосимуляторы и бар. Сертификат действует год со дня покупки.
                                        </p>
                                        {code ? (
                                            <CodeBox code={code} />
                                        ) : (
                                            <p className="mt-5 flex items-center justify-center gap-2 md:justify-start text-left text-sm text-[#d3d3de]">
                                                <Lock size={16} className="shrink-0" aria-hidden />
                                                Промокод появится здесь после оплаты
                                            </p>
                                        )}
                                        {!reduce && <button className={s.replay} type="button" onClick={open}>
                                            <RotateCcw size={16} aria-hidden /> Открыть ещё раз
                                        </button>}
                                        {hall && hall.value > 0 && (
                                            <p className="mt-4 text-pretty text-sm leading-relaxed text-[#b5b5c3]">
                                                Например, {hall.value} ч за ПК в общем зале по {formatRub(rates.hall)} в час. {remaining > 0 && <>Останется {formatRub(remaining)} на бар или следующую игру.</>}
                                            </p>
                                        )}
                                    </motion.div>
                                </div>
                            </div>

                            <ActivationGuide title={code ? "Как забрать подарок" : "Как активировать после оплаты"} forRecipient />
                            <div className="relative mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-5 px-5 py-10 xl:px-0">
                                <button
                                    type="button"
                                    onClick={book}
                                    className={`${s.buy} inline-flex min-h-14 items-center justify-center gap-3 rounded-xl px-5 py-3 text-[16px] font-bold`}
                                >
                                    <CalendarCheck size={19} className="shrink-0" aria-hidden />
                                    Забронировать место
                                </button>
                                <a
                                    href={PAGE_PATH}
                                    onClick={() => track("cert_drop_regift")}
                                    className="inline-flex min-h-11 items-center gap-2 text-[16px] font-medium text-[#00F0FF] underline underline-offset-4 hover:text-white"
                                >
                                    Собери свой сертификат <ArrowRight size={18} aria-hidden />
                                </a>
                            </div>
                        </motion.section>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}
