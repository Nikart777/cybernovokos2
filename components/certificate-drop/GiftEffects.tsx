import type { CSSProperties } from "react";
import { CARD_EFFECTS, cardEffect, EffectId, GiftConfig } from "./model";
import fx from "./effects.module.css";

type StyleVars = CSSProperties & Record<`--${string}`, number | string>;

export function Emblem({ id }: { id: EffectId }) {
    return <span aria-hidden className={fx.emblem} style={{ backgroundImage: `url(/certificate-drop/effects/${id}.svg)` }} />;
}

// The ornament and the opening animation are independent of the selected
// background, so a custom photograph keeps all the same presentation options.
export function CardMotif({ id, mini = false }: { id: EffectId; mini?: boolean }) {
    const color = CARD_EFFECTS.find(item => item.id === id)?.color;
    return <span className={fx.motif} data-effect={id} data-mini={mini || undefined} aria-hidden
        style={{ "--tint": color } as CSSProperties}>
        <span className={fx.gem}><Emblem id={id} /></span>
        {!mini && <>
            <span className={fx.trail} />
            {[0,1,2,3,4,5].map(i => <span className={fx.particle} key={i} style={{ "--i": i } as StyleVars}>
                {id === "hearts" || id === "bolt" ? <Emblem id={id} /> : <i/>}
            </span>)}
        </>}
    </span>;
}

// A short, one-shot celebration around the winning card. All the movement
// is compositor-friendly and adds nothing to the time before the code appears.
export function Celebration({ cfg }: { cfg: GiftConfig }) {
    const choice = cardEffect(cfg.effect, cfg.nominal);
    if (!choice) return null;
    const count = choice.id === "fireworks" ? 36 : 20;
    return <span className={fx.show} data-celebration={choice.id} style={{ "--tint": choice.color } as CSSProperties} aria-hidden>
        {Array.from({ length: count }, (_, i) => {
            const a = i * (2 * Math.PI / count);
            const reach = 58 + i % 5 * 9;
            const style: StyleVars = {
                "--x": (Math.cos(a) * reach).toFixed(2) + "cqw",
                "--y": (Math.sin(a) * reach * 1.15 - 10).toFixed(2) + "cqw",
                "--r": (i % 2 ? -1 : 1) * (15 + i % 4 * 13) + "deg",
                "--delay": 40 * (i % 8) + "ms",
                "--size": (i % 3 === 0 ? 11 : 6) + "cqw",
            };
            return <span key={i} className={fx.spark} style={style}>
                {choice.id === "crown" || choice.id === "fireworks" && i % 3 ? <i/> : <Emblem id={choice.id} />}
            </span>;
        })}
    </span>;
}
