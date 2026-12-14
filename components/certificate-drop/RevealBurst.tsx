"use client";

import { useEffect, useRef } from "react";
import { cardEffect, type EffectId, type GiftConfig } from "./model";

const duration = 4.6;
const tau = Math.PI * 2;
const palettes = {
    plain: ["#12e6ff", "#ff245b", "#4bfaff", "#ff77ab"],
    hearts: ["#ff174d", "#ff4e98", "#e60455", "#ff83ba"],
    bolt: ["#00bfff", "#76fff4", "#446dff", "#94faff"],
    fireworks: ["#b56bff", "#fa41d0", "#6debff", "#ff8ff0"],
    crown: ["#ffa11b", "#fff195", "#f67b0a", "#ffcd48"],
};

const random = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const clamp = (n: number) => Math.min(1, Math.max(0, n));

// Draw in units relative to the card. Resizing changes the camera, not the trajectories.
function makeScene(ctx: CanvasRenderingContext2D, effect: EffectId | undefined, small: boolean) {
    const palette = palettes[effect ?? "plain"];
    const color = () => palette[Math.floor(Math.random() * palette.length)];
    const rayCount = small ? 48 : 79;
    const rays = Array.from({ length: rayCount }, (_, i) => ({
        angle: (i + Math.random()) * tau / rayCount,
        width: i % 5 === 0 ? random(10, 23) : random(1.1, 5),
        reach: random(270, 640),
        hue: color(),
        delay: random(0, .13),
    }));

    // Impulse, then shells above and to either side of the recipient's card.
    const intensity = effect === "fireworks" ? 1.5 : 1;
    const spread = small ? 184 : 195;
    const bursts = [
        { x: 0, y: 0, start: 0, radius: 400, count: 210, hue: palette[0] },
        { x: -spread, y: -120, start: .83, radius: 160, count: 52 * intensity, hue: palette[1] },
        { x: spread, y: -143, start: 1.31, radius: 184, count: 64 * intensity, hue: palette[0] },
        { x: spread, y: 99, start: 2.12, radius: 131, count: 46 * intensity, hue: palette[3] },
        { x: -spread, y: 145, start: 2.64, radius: 124, count: 38 * intensity, hue: palette[2] },
    ];
    const sparks = bursts.flatMap(b => {
        const count = Math.floor(b.count * (small ? .56 : 1));
        return Array.from({ length: count }, (_, i) => {
            const angle = tau * (i + Math.random()) / count;
            const reach = b.radius * (b.start ? random(.49, 1.1) : random(.42, 1.36));
            const drag = random(1.4, 3.2);
            return {
                x: b.x, y: b.y,
                vx: Math.cos(angle) * reach,
                vy: Math.sin(angle) * reach - random(0, 62),
                drag, gravity: random(23, 72),
                start: b.start + random(0, b.start ? .06 : .23),
                life: Math.min(duration - b.start - .09, random(.95, 2.38)),
                trail: b.start && effect === "fireworks" ? .13 : .058,
                hue: b.start && i % 4 ? b.hue : color(),
                size: i % 8 ? random(.8, 2.1) : random(2.4, 4),
            };
        });
    });

    const heart = new Path2D("M0 1C-.32 .65-1 .26-1-.29-1-1-.29-1.11 0-.56.29-1.11 1-1 1-.29 1 .26 .32 .65 0 1Z");
    const glint = new Path2D("M-.84-.26Q-.83-.79-.36-.71Q-.61-.61-.69-.26Z");
    const crown = new Path2D("M-1-.64-.48-.2 0-1 .48-.2 1-.64 .77 .46H-.77ZM-.77 .57H.77V.8H-.77Z");
    const star = new Path2D("M0-1.45Q.13-.1 1 0Q.13 .1 0 1.45Q-.13 .1-1 0Q-.13-.1 0-1.45Z");
    const flecks = Array.from({ length: small ? 46 : 72 }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const angle = random(-1, .63), reach = random(194, 410);
        return {
            x: side * (small ? random(159, 223) : Math.cos(angle) * reach),
            y: Math.sin(angle) * (small ? 238 : reach) - 103,
            start: random(.05, 2.13), life: random(1.56, 3),
            size: random(small ? 8 : 5, 15), phase: random(-3, 3),
            spin: random(1.8, 4.8) * side, gravity: random(36, 112), hue: color(),
        };
    });

    // Precompute the branches so a bolt unfolds along one continuous path.
    const bolts = effect === "bolt" ? Array.from({ length: 8 }, (_, i) => {
        const path = new Path2D();
        path.moveTo(70, 0);
        for (let j = 1; j <= 13; j++) {
            const x = 70 + j * 26, y = random(-27, 24);
            path.lineTo(x, y);
            if (j === 5 || j === 9) {
                path.lineTo(x + 25, y - 34);
                path.lineTo(x + 30, y - 24);
                path.lineTo(x + 79, y - 55);
                path.moveTo(x, y);
            }
        }
        return { path, angle: i * tau / 8 + random(-.23, .23), start: .16 + i * .29 };
    }) : [];

    function glow(x: number, y: number, radius: number, hue: string, alpha: number) {
        const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
        light.addColorStop(0, hue);
        light.addColorStop(1, hue + "00");
        ctx.fillStyle = light;
        ctx.globalAlpha = alpha;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    return (t: number) => {
        ctx.globalCompositeOperation = "lighter";
        if (t < 1.45) {
            const fade = (1 - t / 1.45) ** 2;
            glow(0, -70, 466, palette[0], fade * .48);
            glow(58, 84, 432, palette[1], fade * .59);
            for (const ray of rays) {
                const age = t - ray.delay;
                if (age <= 0) continue;
                const r = ray.reach * (1 - Math.exp(-7 * age));
                const width = ray.width * fade;
                ctx.save();
                ctx.rotate(ray.angle);
                ctx.fillStyle = ray.hue;
                ctx.globalAlpha = fade * .77;
                ctx.beginPath();
                ctx.moveTo(46 + age * 140, 0);
                ctx.lineTo(r * .74, -width);
                ctx.lineTo(r, 0);
                ctx.lineTo(r * .74, width * .44);
                ctx.fill();
                ctx.restore();
            }
        }
        for (const b of bursts) {
            const age = t - b.start;
            if (age < 0 || age > .97) continue;
            const fade = (1 - age / .97) ** 2;
            const r = b.radius * (1 - Math.exp(-4.2 * age));
            glow(b.x, b.y, r + 28, b.hue, fade * .87);
            ctx.beginPath();
            ctx.arc(b.x, b.y, r, 0, tau);
            ctx.lineWidth = b.start ? 7 : 20;
            ctx.strokeStyle = b.hue;
            ctx.globalAlpha = fade * .39;
            ctx.stroke();
            ctx.lineWidth = b.start ? 1 : 3;
            ctx.globalAlpha = fade;
            ctx.strokeStyle = "#fff9ff";
            ctx.stroke();
        }
        for (const bolt of bolts) {
            const age = t - bolt.start;
            if (age < 0 || age > .77) continue;
            ctx.save();
            ctx.rotate(bolt.angle);
            ctx.scale(.5 + .55 * clamp(age * 5), 1);
            const power = clamp(age * 10) * (1 - age / .77);
            ctx.lineJoin = "bevel";
            ctx.strokeStyle = "#18cfff";
            ctx.globalAlpha = power * .24;
            ctx.lineWidth = 19;
            ctx.stroke(bolt.path);
            ctx.globalAlpha = power;
            ctx.lineWidth = 6;
            ctx.stroke(bolt.path);
            ctx.lineWidth = 2.3;
            ctx.strokeStyle = "white";
            ctx.stroke(bolt.path);
            ctx.restore();
        }
        for (const p of sparks) {
            const age = t - p.start;
            if (age < 0 || age > p.life) continue;
            // Analytic drag and ballistic fall. Both ends of the trail are sampled in time.
            const tail = Math.max(0, age - p.trail);
            const head = 1 - Math.exp(-p.drag * age);
            const prev = 1 - Math.exp(-p.drag * tail);
            const x = p.x + p.vx * head, y = p.y + p.vy * head + p.gravity * age * age;
            ctx.globalAlpha = clamp((1 - age / p.life) * 1.55);
            ctx.lineWidth = p.size;
            ctx.strokeStyle = p.hue;
            ctx.beginPath();
            ctx.moveTo(p.x + p.vx * prev, p.y + p.vy * prev + p.gravity * tail * tail);
            ctx.lineTo(x, y);
            ctx.stroke();
            ctx.fillStyle = p.size > 2 ? "white" : p.hue;
            ctx.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size);
        }
        ctx.globalCompositeOperation = "source-over";
        flecks.forEach((f, index) => {
            const age = t - f.start;
            if (age < 0 || age > f.life) return;
            const force = 1 - Math.exp(-2.6 * age);
            const spin = f.phase + age * f.spin;
            const size = f.size * (.75 + .25 * force);
            ctx.save();
            ctx.translate(f.x * force + 11 * Math.sin(spin), f.y * force + f.gravity * age * age);
            ctx.globalAlpha = clamp(age * 5) * clamp((f.life - age) * 2.3) * clamp((duration - t) * 2);
            ctx.fillStyle = f.hue;
            if ((effect === "hearts" && index % 3 !== 0) || (effect === "crown" && index % 5 === 0)) {
                ctx.rotate(.55 * Math.sin(spin));
                ctx.scale(size * (.85 + .15 * Math.cos(spin)), size);
                ctx.fill(effect === "hearts" ? heart : crown);
                ctx.fillStyle = "#fff1df";
                if (effect === "hearts") ctx.fill(glint);
                else ctx.fillRect(-.71, .59, 1.42, .08);
            } else if (index % 3 === 0) {
                ctx.rotate(spin * .22);
                ctx.scale(size * .58, size * .58);
                ctx.fill(star);
                ctx.scale(.46, .46);
                ctx.fillStyle = "white";
                ctx.fill(star);
            } else {
                ctx.rotate(spin);
                ctx.scale(size * (.42 + .24 * Math.sin(spin)), size);
                ctx.beginPath();
                ctx.moveTo(-.5, -1);
                ctx.lineTo(.9, -.47);
                ctx.lineTo(.36, 1);
                ctx.lineTo(-.9, .4);
                ctx.fill();
                ctx.fillStyle = "#fff6cf";
                ctx.fillRect(-.48, -.7, .23, 1.15);
            }
            ctx.restore();
        });
    };
}

export default function RevealBurst({ cfg }: { cfg: GiftConfig }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const effect = cardEffect(cfg.effect, cfg.nominal)?.id;

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext("2d");
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        if (!canvas || !ctx || motion.matches) return;

        let frame = 0, elapsed = 0, last = 0, next = 0;
        let small = false, scale = 0, cx = 0, cy = 0;
        let draw: ReturnType<typeof makeScene> | undefined;
        const resize = () => {
            const w = canvas.clientWidth, h = canvas.clientHeight;
            if (!w || !h) {
                scale = 0;
                cancelAnimationFrame(frame);
                return;
            }
            const resume = !scale;
            small = w <= 760;
            const ratio = Math.min(window.devicePixelRatio || 1, 1.65, Math.sqrt(1_600_000 / (w * h)));
            canvas.width = Math.round(w * ratio);
            canvas.height = Math.round(h * ratio);
            scale = Math.min(w * (small ? .6 : .29), h * .64) * ratio / 256;
            cx = canvas.width * (small ? .5 : .27);
            cy = canvas.height * (small ? .3 : .5);
            canvas.style.maskImage = small
                ? "linear-gradient(black 49%, transparent 69%)"
                : "linear-gradient(90deg, black 42%, transparent 59%)";
            draw ??= makeScene(ctx, effect, small);
            if (resume) visibility();
        };
        const stop = () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            motion.removeEventListener("change", stop);
            document.removeEventListener("visibilitychange", visibility);
            canvas.width = canvas.height = 1;
        };
        const tick = (now: number) => {
            if (draw && last) elapsed += (now - last) / 1000;
            last = now;
            if (elapsed >= duration) return stop();
            if (draw && elapsed >= next) {
                next = elapsed + (small ? 1 / 32 : 1 / 65);
                ctx.resetTransform();
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.setTransform(scale, 0, 0, scale, cx, cy);
                draw(elapsed);
            }
            frame = requestAnimationFrame(tick);
        };
        const visibility = () => {
            cancelAnimationFrame(frame);
            last = 0;
            if (!document.hidden && scale) frame = requestAnimationFrame(tick);
        };
        const observer = new ResizeObserver(resize);
        observer.observe(canvas);
        resize();
        motion.addEventListener("change", stop);
        document.addEventListener("visibilitychange", visibility);
        return stop;
    }, [effect]);

    return <canvas ref={ref} aria-hidden="true" style={{
        position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none",
    }} />;
}
