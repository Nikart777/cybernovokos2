"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Cue = "unlock" | "spin" | "win";

// Each half-slot boundary crossing in CaseReel's 3660 ms ROLL, in milliseconds.
const TICKS = [
    211, 352, 441, 508, 573, 639, 709, 780, 854, 930, 1010, 1093,
    1180, 1272, 1369, 1471, 1582, 1701, 1832, 1980, 2152, 2366, 2655, 3168,
];

function render(ctx: AudioContext, cue: Cue | "test") {
    const ms = ctx.sampleRate / 1000;
    const duration = { unlock: 1170, spin: 3660, win: 480, test: 45 }[cue];
    const buffer = ctx.createBuffer(1, Math.ceil(duration * ms), ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Shape short bursts of low-pass filtered noise directly into one mono buffer.
    function burst(start: number, length: number, level: number, brightness: number, attack = .4) {
        const offset = Math.floor(start * ms);
        const count = Math.floor(length * ms);
        const rise = attack * ms;
        const mix = 1 - (1 - brightness) ** (48 / ms);
        let noise = 0;
        for (let i = 0; i < count; i++) {
            noise += (Math.random() * 2 - 1 - noise) * mix;
            const envelope = i < rise ? i / rise : ((count - i) / (count - rise)) ** 2;
            data[offset + i] += noise * level * envelope;
        }
    }

    if (cue === "spin") {
        for (const t of TICKS) {
            burst(t, 12, .13, .78);
            burst(t + 3, 26, .21, .12);
        }
        burst(3610, 50, .32, .09);
    } else if (cue === "unlock") {
        burst(0, 24, .19, .74);
        burst(32, 85, .3, .15);
        burst(116, 22, .21, .54);
        burst(120, 110, .54, .06);
        burst(251, 880, .1, .14, 220);
        burst(892, 40, .16, .08);
    } else if (cue === "win") {
        burst(0, 125, .58, .06, 2);
        burst(2, 42, .24, .84);
        burst(12, 468, .085, .54, 28);
        for (let i = 0; i < 32; i++) {
            const delay = Math.random();
            burst(30 + delay * 400, 9 + Math.random() * 30, .11 * (1 - delay), .74);
        }
    } else {
        burst(0, 17, .14, .75);
        burst(3, 42, .24, .14);
    }
    return buffer;
}

export function useRevealFoley() {
    const [enabled, setEnabled] = useState(false);
    const context = useRef<AudioContext | null>(null);
    const sources = useRef(new Set<AudioBufferSourceNode>());

    const stop = useCallback(() => {
        sources.current.forEach((source) => {
            source.stop();
            source.disconnect();
        });
        sources.current.clear();
    }, []);

    const dispose = useCallback(() => {
        stop();
        const ctx = context.current;
        context.current = null;
        if (ctx && ctx.state !== "closed") void ctx.close().catch(() => {});
    }, [stop]);

    useEffect(() => {
        const onVisibility = () => { if (document.hidden) stop(); };
        document.addEventListener("visibilitychange", onVisibility);
        return () => {
            document.removeEventListener("visibilitychange", onVisibility);
            dispose();
        };
    }, [dispose, stop]);

    const trigger = useCallback((cue: Cue | "test" | "stop") => {
        const ctx = context.current;
        if (!ctx) return;
        if (cue !== "spin") stop();
        if (cue === "stop" || document.hidden) return;
        const fail = () => {
            if (context.current !== ctx) return;
            dispose();
            setEnabled(false);
        };
        try {
            if (ctx.state !== "running") void ctx.resume().catch(fail);
            const source = ctx.createBufferSource();
            source.buffer = render(ctx, cue);
            source.connect(ctx.destination);
            source.onended = () => sources.current.delete(source);
            source.start();
            sources.current.add(source);
        } catch { fail(); }
    }, [dispose, stop]);

    const toggle = useCallback(() => {
        if (context.current) {
            dispose();
            setEnabled(false);
            return;
        }
        try {
            context.current = new AudioContext({ latencyHint: "interactive" });
        } catch { return; }
        setEnabled(true);
        trigger("test");
    }, [dispose, trigger]);

    const play: (cue: Cue | "stop") => void = trigger;
    return { enabled, toggle, play };
}
