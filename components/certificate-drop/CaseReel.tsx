"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Package } from "lucide-react";
import { MiniCert } from "./HoloCard";
import ReelArt from "./ReelArt";
import { formatRub, GiftConfig, track } from "./model";
import s from "./reel.module.css";

// Only show ways to spend the gift. The one certificate on the strip is the real one.
const ZONES = [
    ["hall", "Общий зал"],
    ["ps5", "PlayStation 5"],
    ["duo", "Duo"],
    ["sim", "Симрейсинг"],
    ["solo", "Solo"],
    ["bootcamp", "Bootcamp"],
    ["bar", "Бар"],
    ["vip", "VIP Bootcamp"],
] as const;

const START = 9;
const GIFT = START + 24;
const STRIP = Array.from({ length: GIFT + START + 1 }, (_, index) => ZONES[index % ZONES.length]);

// The track itself is exactly one slot wide and anchored at 50% of the window.
// Percent translations follow the live slot size even when a phone is rotated.
const position = (index: number) => `translate3d(${-100 * (index + 0.5)}%, 0, 0)`;
const ROLL: Keyframe[] = [
    { offset: 0, transform: position(START), easing: "cubic-bezier(.45,0,.78,.47)" },
    { offset: 0.13, transform: position(START + 3), easing: "cubic-bezier(.28,.45,.62,.84)" },
    { offset: 0.64, transform: position(GIFT - 2.6), easing: "cubic-bezier(.32,.54,.64,.83)" },
    { offset: 0.87, transform: position(GIFT - 0.48), easing: "cubic-bezier(.38,.24,.52,1)" },
    { offset: 0.965, transform: position(GIFT + 0.035), easing: "ease-out" },
    { offset: 1, transform: position(GIFT) },
];

type Props = {
    cfg: GiftConfig;
    trigger?: number;
    onStart?: () => void;
    onWin?: () => void;
    onDone: () => void;
    place: string;
    showButton?: boolean;
    autoStart?: boolean;
};

export default function CaseReel({ cfg, trigger = 0, onStart, onWin, onDone, place, showButton = true, autoStart = false }: Props) {
    const reduce = useReducedMotion();
    const art = "reel-" + useId().replace(/:/g, "");
    const strip = useRef<HTMLDivElement>(null);
    const [phase, setPhase] = useState<"idle" | "spinning" | "won">(autoStart ? "spinning" : "idle");
    const [run, setRun] = useState(autoStart ? 1 : 0);
    const started = useRef(0);
    const completed = useRef(0);
    const previous = useRef({ autoStart, trigger });
    const callbacks = useRef({ onStart, onWin, onDone, place });

    // A rerender of the dialog should neither rewind the reel nor use a stale callback.
    useEffect(() => {
        callbacks.current = { onStart, onWin, onDone, place };
    }, [onStart, onWin, onDone, place]);

    const replay = useCallback(() => {
        setRun((n) => n + 1);
        setPhase("spinning");
    }, []);

    useEffect(() => {
        if (trigger !== previous.current.trigger || (autoStart && !previous.current.autoStart)) replay();
        previous.current = { autoStart, trigger };
    }, [autoStart, trigger, replay]);

    useEffect(() => {
        if (phase !== "spinning") return;
        if (started.current !== run) {
            started.current = run;
            callbacks.current.onStart?.();
            track("cert_drop_case_open", { place: callbacks.current.place, spin: run });
        }

        const el = strip.current;
        if (reduce || !el?.animate) {
            setPhase("won");
            return;
        }

        const roll = el.animate(ROLL, { duration: 3660, fill: "forwards" });
        roll.onfinish = () => { callbacks.current.onWin?.(); setPhase("won"); };
        return () => {
            roll.onfinish = null;
            roll.cancel();
        };
    }, [phase, run, reduce]);

    useEffect(() => {
        if (phase !== "won" || completed.current === run) return;
        const id = window.setTimeout(() => {
            completed.current = run;
            callbacks.current.onDone();
        }, reduce ? 0 : 660);
        return () => window.clearTimeout(id);
    }, [phase, run, reduce]);

    const spinning = phase === "spinning";
    return (
        <div className={s.root} data-reel-state={phase}>
            <div className={s.window} aria-hidden>
                <ReelArt prefix={art} />
                <div ref={strip} className={s.strip} style={{ transform: position(phase === "won" ? GIFT : START) }}>
                    {STRIP.map(([id, title], index) => (
                        <div key={index} className={s.slot}>
                            {index === GIFT ? (
                                <div className={s.gift} data-reel-winner="true">
                                    <MiniCert skin={cfg.skin} image={cfg.image} nominal={cfg.nominal} effect={cfg.effect} className={s.cert} />
                                </div>
                            ) : (
                                <div className={s.zone}>
                                    <svg viewBox="0 0 200 264" preserveAspectRatio="none">
                                        <use href={`#${art}-${id}`} />
                                    </svg>
                                    <span>{title}</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <div className={s.focus} />
                {phase === "won" && !reduce && (
                    <div className={s.finish}>
                        {Array.from({ length: 20 }, (_, i) => (
                            <i key={i} style={{
                                "--turn": `${(i % 2 ? 0 : 180) + (i % 5 - 2) * 18}deg`,
                                "--reach": `${64 + (i * 43) % 106}px`,
                                top: `${16 + (i * 19) % 68}%`,
                                animationDelay: `${(i * 17) % 100}ms`,
                            } as React.CSSProperties} />
                        ))}
                    </div>
                )}
            </div>

            {showButton && (
                <button type="button" onClick={replay} disabled={spinning} className={s.open}>
                    <Package size={20} aria-hidden />
                    {spinning ? "Открываем…" : phase === "won" ? "Открыть ещё раз" : "Открыть кейс"}
                </button>
            )}
            <p className="sr-only" role="status">
                {spinning ? "Открываем подарок" : phase === "won" ? `Сертификат на ${formatRub(cfg.nominal)}` : ""}
            </p>
        </div>
    );
}
