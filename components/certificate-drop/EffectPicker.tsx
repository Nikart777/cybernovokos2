"use client";

import { useState } from "react";
import { ArrowUpRight, Check, LockKeyhole, X } from "lucide-react";
import { CARD_EFFECTS, EffectId, formatRub, GiftConfig, track } from "./model";
import { Emblem } from "./GiftEffects";
import s from "./effects.module.css";

type Props = {
    cfg: GiftConfig;
    update: (patch: Partial<GiftConfig>) => void;
};

export default function EffectPicker({ cfg, update }: Props) {
    const [inspect, setInspect] = useState<EffectId>();
    const selected = CARD_EFFECTS.find(item => item.id === cfg.effect);
    const next = CARD_EFFECTS.find(item => item.min > cfg.nominal);
    const offer = CARD_EFFECTS.find(item => item.id === inspect && item.min > cfg.nominal) ?? next;
    const select = (effect?: EffectId, nominal = cfg.nominal) => {
        setInspect(undefined);
        track("cert_drop_effect", { effect: effect || "none", nominal, upgraded: nominal > cfg.nominal });
        update({ effect, nominal });
    };
    return (
        <div className={s.picker}>
            <div className={s.options} role="group" aria-label="Эффект на карте">
                {CARD_EFFECTS.map(item => {
                    const locked = cfg.nominal < item.min;
                    const active = selected === item;
                    return <button key={item.id} type="button" aria-pressed={active}
                        aria-label={item.name + (locked ? " от " + formatRub(item.min) : "")}
                        data-effect-choice={item.id} data-locked={locked} data-inspect={locked && inspect === item.id}
                        style={{ "--tint": item.color } as React.CSSProperties}
                        onClick={() => {
                            if (locked) {
                                setInspect(item.id);
                                track("cert_drop_effect_info", { effect: item.id });
                            } else select(active ? undefined : item.id);
                        }}>
                        <Emblem id={item.id} />
                        <strong>{item.name}</strong>
                        {locked ? <small><LockKeyhole size={11}/>{formatRub(item.min)}</small> :
                            <small>{active ? <><Check size={12}/> Выбрано</> : "Открыто"}</small>}
                    </button>;
                })}
            </div>
            <div className={s.upgrade} aria-live="polite">
                {offer ? <>
                    <span>{offer.name} от <b>{formatRub(offer.min)}</b></span>
                    <button type="button" onClick={() => select(offer.id, offer.min)} data-unlock={offer.id}>
                        Добавить {formatRub(offer.min - cfg.nominal)} <ArrowUpRight size={15}/>
                    </button>
                </> : <span>{selected?.hint ?? "Доступны все эффекты"}</span>}
            </div>
            {selected && <div className={s.heading}><button type="button" onClick={() => select()}>Без эффекта <X size={14} /></button></div>}
        </div>
    );
}
