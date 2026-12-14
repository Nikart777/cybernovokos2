"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowLeft, Play, Rotate3D, X } from "lucide-react";
import { cardEffect, GiftConfig } from "./model";
import HoloCard, { CardLogo } from "./HoloCard";
import s from "./viewer.module.css";

type Props = {cfg: GiftConfig; onOpening: () => void; paused: boolean; onClose: () => void};

export default function CardViewer({ cfg, paused, onOpening, onClose }: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const reduced = useReducedMotion();
    const still = paused || reduced;
    const turn = useMotionValue(0);
    const drag = useRef<{ id: number; x: number; start: number }>();
    const [back, setBack] = useState(false);
    const color = cardEffect(cfg.effect, cfg.nominal)?.color ?? "#ff2e63";

    useEffect(() => {
        const el = dialog.current!;
        const old = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        el.showModal();
        return () => { el.close(); document.body.style.overflow = old; };
    }, []);

    useEffect(() => {
        if (still) return;
        const animation = animate(turn, [-375, -344, -185, -166, 9, 0], {
            duration: 2.85, times: [0, .16, .43, .56, .9, 1],
            ease: [.45,.08,.28,.98],
        });
        return () => animation.stop();
    }, [turn, still]);

    const flipTo = (angle: number) => {
        const target = Math.round(angle / 180) * 180;
        setBack(Math.abs(target % 360) === 180);
        if (still) turn.set(target);
        else animate(turn, target, {type:"spring", stiffness:86, damping:15, mass:.85});
    };
    const flip = () => flipTo(back ? 0 : -180);
    const release = (e: React.PointerEvent<HTMLDivElement>) => {
        const start = drag.current;
        if (!start || e.pointerId !== start.id) return;
        drag.current = undefined;
        if (Math.abs(e.clientX - start.x) < 6 && e.type === "pointerup") flip();
        else flipTo(turn.get());
    };
    const resume = () => {
        onClose();
        requestAnimationFrame(() => {
            const studio = document.getElementById("studio");
            studio?.focus({preventScroll:true});
            studio?.scrollIntoView({block:"start",behavior:"instant"});
        });
    };
    return <dialog ref={dialog} className={s.viewer} aria-label="Просмотр сертификата" onCancel={onClose}
        style={{"--glow":color} as React.CSSProperties}>
        <button type="button" className={s.close} aria-label="Закрыть" onClick={onClose}><X /></button>
        <div className={s.scene}>
            <div className={s.halo} aria-hidden />
            <div className={s.rig}>
                <div className={s.orbit} aria-hidden />
                <div className={s.swivel}
                    onPointerDown={e => {
                        if (!e.isPrimary || e.button !== 0) return;
                        e.currentTarget.setPointerCapture(e.pointerId);
                        turn.stop();
                        drag.current = { id:e.pointerId, x:e.clientX, start:turn.get() };
                    }}
                    onPointerMove={e => {
                        const source = drag.current;
                        if (!source || e.pointerId !== source.id || still) return;
                        turn.set(source.start + 260 * (e.clientX - source.x) / e.currentTarget.offsetWidth);
                    }}
                    onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
                    <motion.div className={s.card} style={{ rotateY:turn }}>
                        <div className={s.edge} aria-hidden />
                        <div className={s.front}>
                            <HoloCard cfg={cfg} idle={false} tilt={false}/>
                        </div>
                        <div className={s.back} aria-hidden>
                            <CardLogo />
                            <div className={s.stamp} />
                            <span>Новокосино</span>
                        </div>
                    </motion.div>
                </div>
            </div>
            <div className={s.choices}>
            <button type="button" className={s.play} onClick={onOpening}><Play size={18} />Как получатель откроет подарок</button>
            <div className={s.controls}>
                <button type="button" className={s.resume} onClick={resume}><ArrowLeft />Вернуться в конструктор</button>
                <button type="button" className={s.turn} onClick={flip} aria-pressed={back}
                    aria-label="Перевернуть сертификат"><Rotate3D /></button>
            </div>
            </div>
        </div>
    </dialog>;
}
