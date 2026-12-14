"use client";

import React, { useEffect, useRef, useState } from "react";
import {
    animate,
    motion,
    useAnimationFrame,
    useInView,
    useMotionTemplate,
    useMotionValue,
    useReducedMotion,
    useSpring,
    useTransform,
} from "framer-motion";
import s from "./drop.module.css";
import { Lock } from "lucide-react";
import { CardMotif } from "./GiftEffects";
import { EffectId, cardEffect, CODE_MASK, digitGroups, GiftConfig, imageUrl, occasionLine, rarityOf, SkinId } from "./model";

/** Vector wordmark. Keep the same proportions as the original 505 × 97 logo. */
export function CardLogo({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 1010 194" role="img" aria-label="CyberX Community">
            <path fill="#fa0010" d="M296 29h61l32 29 30-29h48l-4 9 14-10-1 5 10-5-7 12 12-5-3 8-57 60 41 41-35-29 54 46-10-4 10 14-7-3 1 8h-66l-31-31-35 31h-5l26-28-34 28h-47l5-8-13 8 11-16-11 7 3-10 56-55-64-60 16 6-14-12 18 7-14-15 17 10Z"/>
            <path fill="#fff" fillRule="evenodd" d="M26 66h57l-2 20H41l-3 31h40l-2 20H18Zm63 0h17l-5 51h26l6-51h18l-8 71-24 32 6-32H81Zm68 0 23-29-6 29h44l-8 71h-61Zm15 20-3 31h26l3-31Zm53-20h62l-2 20h-62Zm-3 25h62l-2 20h-62Zm-3 26h62l-2 20h-62Zm75-51h35l-2 20h-18l-8 73-15-22Zm169-1h54l-2 20h-40l-3 31h40l-2 20h-45l-10-10Zm60 0h57l-7 71h-57Zm15 20-3 31h24l3-31Zm49-20h56l-7 71h-16l5-51h-4l-5 51h-16l5-51h-4l-5 51h-17Zm63 0h56l-7 71h-16l5-51h-4l-5 51h-16l5-51h-4l-5 51h-17Zm62 0h17l-5 51h24l5-51h16l-7 71h-57Zm65-15 35 51 4-36h16l-9 85-35-50-3 36h-16Zm62 15h16l-2 20h-16Zm-3 25h16l-4 46h-17Zm25-25h57l-2 20h-20l-5 51h-17l5-51h-20Zm64 0h16l-5 50h24l5-50h16l-7 70-21 32 5-32h-40Z"/>
        </svg>
    );
}

function CardLayers() {
    return <>
        <span className={`${s.layer} ${s.skinBg}`} aria-hidden />
        <span className={`${s.layer} ${s.pattern}`} aria-hidden />
        <span className={`${s.layer} ${s.foil}`} aria-hidden />
    </>;
}

/* ── Rolling number: each digit is a 0–9 column that slides into place ── */

export function RollingNumber({ value }: { value: number }) {
    const groups = digitGroups(value);
    return (
        <span className={s.roll}>
            <span className="sr-only">{groups.join(" ")}</span>
            {groups.map((g, gi) => (
                <span className={s.rollGroup} key={`${groups.length - gi}`} aria-hidden>
                    {Array.from(g).map((ch, ci) => (
                        <span className={s.digit} key={`${g.length - ci}`}>
                            {/* The 0–9 strip is CSS content, so robots read the number once, not "0123456789" per digit. */}
                            <span className={s.digitCol} style={{ transform: `translateY(${-Number(ch) * 10}%)` }} />
                        </span>
                    ))}
                </span>
            ))}
        </span>
    );
}

/* ── Typed line: only newly typed letters animate in ─────────────────── */

function TypedLine({ text, className }: { text: string; className: string }) {
    // Server-rendered letters show as-is; only letters typed later animate in.
    const mounted = useRef(false);
    useEffect(() => {
        mounted.current = true;
    }, []);
    const words = text.split(" ");
    let offset = 0;
    return (
        <span className={className} aria-label={text}>
            {words.map((w, wi) => {
                const start = offset;
                offset += w.length + 1;
                return (
                    <React.Fragment key={wi}>
                        <span className={s.word} aria-hidden>
                            {Array.from(w).map((ch, ci) => (
                                <motion.span
                                    key={`${start + ci}-${ch}`}
                                    style={{ display: "inline-block" }}
                                    initial={mounted.current ? { opacity: 0, y: "0.4em", filter: "blur(6px)" } : false}
                                    animate={{ opacity: 1, y: "0em", filter: "blur(0px)", transitionEnd: { filter: "none" } }}
                                    transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
                                >
                                    {ch}
                                </motion.span>
                            ))}
                        </span>
                        {wi < words.length - 1 ? " " : null}
                    </React.Fragment>
                );
            })}
        </span>
    );
}

/* ── The certificate ─────────────────────────────────────────────────── */

type Props = {
    cfg: GiftConfig;
    /** Follow the pointer with tilt + foil. */
    tilt?: boolean;
    /** Gentle sway when nobody is touching it (also makes the foil shimmer on phones). */
    idle?: boolean;
    className?: string;
    /** The real promo code once paid; until then a locked placeholder is printed. */
    code?: string | null;
};

export default function HoloCard({ cfg, tilt = true, idle = true, className = "", code = null }: Props) {
    const reduce = useReducedMotion();
    const wrapRef = useRef<HTMLDivElement>(null);
    const inView = useInView(wrapRef, { margin: "120px" });
    const hovering = useRef(false);

    const rx = useMotionValue(0);
    const ry = useMotionValue(0);
    const mx = useMotionValue(50);
    const my = useMotionValue(40);
    const spin = useMotionValue(0);
    const srx = useSpring(rx, { stiffness: 140, damping: 16 });
    const sry = useSpring(ry, { stiffness: 140, damping: 16 });
    const smx = useSpring(mx, { stiffness: 110, damping: 20 });
    const smy = useSpring(my, { stiffness: 110, damping: 20 });
    const rotateY = useTransform([sry, spin], ([a, b]: number[]) => a + b);
    const mxs = useMotionTemplate`${smx}%`;
    const mys = useMotionTemplate`${smy}%`;

    // Skin swap happens edge-on, mid-flip, so the new face "turns in".
    const [skin, setSkin] = useState<SkinId>(cfg.skin);
    useEffect(() => {
        if (cfg.skin === skin) {
            spin.stop();
            spin.set(0);
            return;
        }
        if (reduce) {
            setSkin(cfg.skin);
            return;
        }
        let alive = true;
        (async () => {
            await animate(spin, 90, { duration: 0.2, ease: "easeIn" });
            if (!alive) return;
            setSkin(cfg.skin);
            spin.set(-90);
            await animate(spin, 0, { type: "spring", stiffness: 190, damping: 15 });
        })();
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cfg.skin]);

    useAnimationFrame((t) => {
        if (!idle || reduce || hovering.current || !inView) return;
        rx.set(Math.sin(t / 1700) * 5);
        ry.set(Math.cos(t / 2300) * 9);
        mx.set(50 + Math.sin(t / 1900) * 38);
        my.set(45 + Math.cos(t / 2600) * 28);
    });

    const onMove = (e: React.PointerEvent) => {
        if (!tilt || reduce || e.pointerType === "touch") return;
        const r = wrapRef.current?.getBoundingClientRect();
        if (!r) return;
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        hovering.current = true;
        ry.set((px - 0.5) * 26);
        rx.set((0.5 - py) * 20);
        mx.set(px * 100);
        my.set(py * 100);
    };
    const onLeave = () => {
        hovering.current = false;
        if (!idle) {
            rx.set(0);
            ry.set(0);
            mx.set(50);
            my.set(40);
        }
    };

    const rarity = rarityOf(cfg.nominal);
    const effect = cardEffect(cfg.effect, cfg.nominal);
    const from = cfg.from.trim();
    const compact = occasionLine(cfg).length > 24 || cfg.message.length > 78;

    return (
        <div ref={wrapRef} className={`${s.cardWrap} ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
            <motion.div
                className={`${s.card} ${s.skin}`}
                data-skin={skin}
                data-compact={compact || undefined}
                style={
                    {
                        rotateX: srx,
                        rotateY,
                        "--mx": mxs,
                        "--my": mys,
                        "--rar": rarity.color,
                        "--photo": skin === "photo" && cfg.image ? `url(${imageUrl(cfg.image)})` : undefined,
                    } as unknown as React.CSSProperties
                }
            >
                <CardLayers />

                {effect && <CardMotif id={effect.id} />}
                <div className={s.cardBody}>
                    <div className={s.cardTop}>
                        <div className={s.cardBrand}>
                            <CardLogo className={s.cardLogo} />
                            <span className={s.cardClub}>Новокосино</span>
                        </div>
                    </div>

                    <div className={s.cardMid}>
                        <div className={s.cardKicker}>Подарочный сертификат</div>
                        <TypedLine className={s.cardOccasion} text={occasionLine(cfg)} />
                        <div className={s.cardNominal}>
                            <RollingNumber value={cfg.nominal} />
                            <span className={s.rub}>₽</span>
                        </div>
                        {cfg.message.trim() && <p className={s.cardMsg}>«{cfg.message.trim()}»</p>}
                        {from && (
                            <p className={s.cardFrom}>
                                Дарит <b>{from}</b>
                            </p>
                        )}
                    </div>

                    <div className={s.cardFoot}>
                        <div className={s.cardValid}>Действует<br/>один год</div>
                        <div className={s.cardCode}>
                            <span>Код активации</span>
                            {code ? (
                                <b className={s.codeReal}>{code}</b>
                            ) : (
                                <b className={s.codeLock} title="Код появится после оплаты">
                                    <Lock aria-hidden />
                                    {CODE_MASK}
                                </b>
                            )}
                        </div>
                    </div>
                </div>

                <div className={s.rarityBar} aria-hidden />
                <div className={`${s.layer} ${s.glare}`} aria-hidden />
            </motion.div>
        </div>
    );
}

/* ── Tiny static certificate for swatches, reel slots and the buy bar ── */

export function MiniCert({
    skin,
    effect,
    nominal,
    image,
    className = "",
    label = true,
}: {
    skin: SkinId;
    effect?: EffectId;
    nominal?: number;
    image?: string;
    className?: string;
    label?: boolean;
}) {
    const rarity = rarityOf(nominal ?? 0);
    return (
        <span
            className={`${s.skin} relative block overflow-hidden ${className}`}
            data-skin={skin}
            style={{ "--rar": rarity.color, "--photo": skin === "photo" && image ? `url(${imageUrl(image)})` : undefined } as React.CSSProperties}
        >
            <CardLayers />
            {effect && <CardMotif id={effect} mini />}
            {!label && nominal ? <span className="absolute inset-x-0 bottom-0 z-[1] h-[3px]" style={{ background: rarity.color }} aria-hidden /> : null}
            {label && nominal ? (
                <span
                    className="relative z-[1] flex h-full flex-col items-center justify-center text-center"
                    style={{ color: "var(--card-fg)" }}
                >
                    <span className="font-inter text-[10px] font-medium opacity-75">Сертификат</span>
                    <span className="font-tactic text-[22px] font-black leading-none" style={{ textShadow: "var(--nominal-shadow)" }}>
                        {digitGroups(nominal).join(" ")}
                        <span className="font-inter text-[13px] font-extrabold" style={{ color: "var(--card-accent)" }}>
                            {" "}₽
                        </span>
                    </span>
                </span>
            ) : null}
        </span>
    );
}
