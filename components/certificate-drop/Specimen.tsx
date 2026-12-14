"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import css from "./gift.module.css";

// Small, beveled keycaps. The layers are projected through the same local axes
// as the glyph. Drawing back to front keeps the side walls solid at any tilt.
function keycap(ctx: CanvasRenderingContext2D, label: string, light: boolean, pitch: number, yaw: number) {
    const cx = Math.cos(pitch), sx = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
    ctx.save();
    ctx.transform(cy, sx * sy, 0, cx, 0, 0);
    const dx = sy / cy, dy = -sx / (cx * cy);
    for (let i = -16; i <= 16; i++) {
        const bevel = i > 12 ? (i - 12) ** 2 * 0.18 : 0;
        const w = 44 - (i + 16) * 0.26 - bevel - (i < -13 ? -13 - i : 0);
        const sheen = ctx.createLinearGradient(-w, -w, w, w);
        const level = i > 12 ? 10 - bevel * 5 : i < -12 ? -8 : i / 3;
        const base = light ? 58 : 19;
        for (const [stop, change] of [[0, 31], [0.44, 1], [0.51, 9], [0.57, -6], [1, -17]]) {
            sheen.addColorStop(stop, "hsl(" + (light ? 344 : 230) + " " + (light ? 85 : 12) + "% " + (base + level + change) + "%)");
        }
        ctx.fillStyle = sheen;
        ctx.beginPath();
        ctx.roundRect(dx * i - w, dy * i - w, 2 * w, 2 * w, 10);
        ctx.fill();
    }
    ctx.translate(dx * 16, dy * 16);
    const face = ctx.createLinearGradient(24, -40, -8, 40);
    face.addColorStop(0, light ? "#ff80af" : "#49516a");
    face.addColorStop(0.55, light ? "#ff205b" : "#1a1b25");
    face.addColorStop(1, light ? "#ff6789" : "#222737");
    ctx.fillStyle = face;
    ctx.fill();
    ctx.strokeStyle = "#f4f3ff88";
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.font = "500 " + (label === "Esc" ? 22 : 34) + "px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = light ? "#160617" : "#6ae8ff";
    ctx.fillText(label, 0, 2);
    ctx.restore();
}

// Tiny droplets rise around the refreshments. The racing dial is drawn
// from real angular increments; only its decorative needle sweeps.
function garnish(ctx: CanvasRenderingContext2D, image: string, t: number) {
    if (image === "bar") {
        for (let i = 0; i < 40; i++) {
            const life = (i * .618 + t * (.1 + .02 * (i % 5))) % 1;
            const r = 2 + i % 8;
            const x = 400 + (i % 2 ? 1 : -1) * (290 + Math.cos(i * 35 + life * 3) * 55);
            const y = 735 - 645 * life;
            const shine = ctx.createRadialGradient(x - r / 3, y - r / 3, 0, x, y, r);
            shine.addColorStop(0, "#ffffffd0");
            shine.addColorStop(.4, "#00f0ff16");
            shine.addColorStop(1, "#00f0ff80");
            ctx.fillStyle = shine;
            ctx.globalAlpha = Math.sin(life * Math.PI);
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
    } else if (image === "wheel") {
        ctx.save();
        ctx.translate(400, 400);
        const speed = .53 + .22 * Math.sin(t * 2) + .1 * Math.sin(t * 4);
        for (let i = 0; i <= 80; i++) {
            ctx.save();
            ctx.rotate((i / 80 - .5) * 4.6);
            ctx.fillStyle = i / 80 < speed ? (i > 59 ? "#ff2e63" : "#00f0ff") : "#f5f4f24d";
            ctx.fillRect(-2, -368, 4, i % 5 ? 7 : 20);
            ctx.restore();
        }
        ctx.rotate((speed - .5) * 4.6);
        ctx.fillStyle = "#ff2e63";
        ctx.fillRect(-3, -383, 6, 48);
        ctx.restore();
    }
}

export default function Specimen({ paused, image }: { paused: boolean; image: string }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const reduce = useReducedMotion();
    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext("2d");
        if (!ctx || !canvas || !ctx.roundRect) return;
        let visible = false, frame = 0, last = 0, t = 0;
        let x = 0, y = 0, vx = 0, vy = 0, aimX = 0, aimY = 0;
        const still = paused || reduce;
        const move = (e: PointerEvent) => {
            if (e.pointerType === "touch") return;
            aimX = e.clientX / window.innerWidth * 2 - 1;
            aimY = e.clientY / window.innerHeight * 2 - 1;
        };
        function draw(now: number) {
            if (!ctx || !canvas) return;
            if (now - last >= 1000 / 32 || !last) {
                const dt = Math.min((now - last) / 1000, 0.048);
                last = now;
                t += dt;
                vx += (70 * (aimX - x) - 13 * vx) * dt;
                vy += (70 * (aimY - y) - 13 * vy) * dt;
                x += vx * dt;
                y += vy * dt;
                ctx.setTransform(canvas.width / 800, 0, 0, canvas.height / 800, 0, 0);
                ctx.clearRect(0, 0, 800, 800);
                const shift = still ? 0 : Math.min(1, Math.max(0, -canvas.getBoundingClientRect().top / canvas.clientHeight));
                garnish(ctx, image, t);
                if (image === "keyboard" || image === "gamepad") [[176, 67, 0.76, -0.48], [766, 117, 0.60, 0.56], [606, 748, 0.95, 0.37]].forEach(([px, py, size, angle], i) => {
                    const phase = i * 2 + t * 0.68;
                    ctx.save();
                    ctx.translate(px + Math.cos(phase) * 13 + x * 25 * size, py + Math.sin(phase) * 16 + y * 24 - shift * size * 135);
                    ctx.scale(size, size);
                    ctx.rotate(angle + 0.16 * Math.sin(phase) + x * 0.25 + shift * size * 1.9);
                    keycap(ctx, (image === "keyboard" ? ["Esc", "W", "X"] : ["△", "○", "×"])[i], i === 1, 0.54 + 0.27 * Math.sin(phase) + y * 0.16, -0.44 + 0.21 * Math.cos(phase) + x * 0.24);
                    ctx.restore();
                });
            }
            if (!still && visible && !document.hidden) frame = requestAnimationFrame(draw);
        }
        const start = () => {
            cancelAnimationFrame(frame);
            last = 0;
            if (visible && !document.hidden) draw(performance.now());
        };
        const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); });
        observer.observe(canvas);
        document.addEventListener("visibilitychange", start);
        if (!still) window.addEventListener("pointermove", move, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener("pointermove", move);
            document.removeEventListener("visibilitychange", start);
        };
    }, [paused, reduce, image]);

    return (
        <div className={css.art} aria-hidden="true">
            <div className={css.streaks} />
            <div className={css.sweep} key={"cut-" + image}><i/><i/><i/></div>
            {/* The browser selects one transparent WebP at the physical display size. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={image} className={css.pad} src={`/certificate-drop/${image}.webp`}
                srcSet={`/certificate-drop/${image}-small.webp 650w, /certificate-drop/${image}.webp 1250w`}
                sizes="(max-width: 760px) 76vw, (max-width: 1520px) 42vw, 644px"
                width="1254" height="1254" alt="" fetchPriority="high" />
            <canvas width="1120" height="1120" ref={ref} />
        </div>
    );
}
