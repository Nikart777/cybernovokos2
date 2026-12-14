"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import action from "./action.module.css";
import { ArrowLeft, ArrowRight, CalendarCheck, Check, Copy, Lock, Maximize, Minimize, RotateCcw, Volume2, VolumeX } from "lucide-react";
import s from "./drop.module.css";
import HoloCard, {CardLogo} from "./HoloCard";
import CaseModel from "./CaseModel";
import { Celebration } from "./GiftEffects";
import CaseReel from "./CaseReel";
import ActivationGuide from "./ActivationGuide";
import RevealBurst from "./RevealBurst";
import { useRevealFoley } from "./useRevealFoley";
import r from "./reveal.module.css";
import { cardEffect, configToQuery, formatRub, GiftConfig, occasionLine, PAGE_PATH, Rates, spendOf, track } from "./model";

type Stage = "closed" | "unlock" | "spinning" | "open";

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
        <div className={s.voucher} data-copied={done || undefined}>
            <div className="min-w-0 flex-1 text-left">
                <div className="font-inter text-xs font-extrabold uppercase italic tracking-[0.06em] text-[#51e6ff]">Промокод</div>
                <div className="select-all font-mono text-[clamp(1.3rem,4vw,1.75rem)] font-bold leading-tight tracking-[0.08em] text-white">
                    {code}
                </div>
            </div>
            <button
                type="button"
                onClick={copy}
                aria-label={done ? "Промокод скопирован" : "Скопировать промокод"}
                className={`${action.secondary} ${s.copyCode}`}
            >
                {done ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
                <span aria-live="polite" className="max-[400px]:sr-only">{done ? "Скопирован" : "Скопировать"}</span>
            </button>
        </div>
    );
}

type Props = {
    cfg: GiftConfig;
    rates: Rates;
    code: string | null;
    onReturn?: () => void;
    returnLabel?: string;
    paused?: boolean;
};

function Case({ open, unlocked }: {open: () => void; unlocked: boolean}) {
    return <button type="button" onClick={open} aria-disabled={unlocked} aria-label="Открыть кейс с подарком"
        className={r.present} data-unlock={unlocked || undefined}>
        <span className={r.flare} aria-hidden />
        <CaseModel unlocked={unlocked} />
        {unlocked && <span className={r.radiance} aria-hidden />}
    </button>;
}

function Streaks() {
    return <div aria-hidden className={r.streaks}>
        {Array.from({ length: 28 }, (_, i) =>
            <i key={i} style={{
                "--turn": (i * 360 / 28) + "deg", "--delay": -(i % 7) * .17 + "s",
                "--length": (i % 3 + 1) * 6 + "vmax",
            } as React.CSSProperties} />
        )}
    </div>;
}

export default function GiftReveal({ cfg, rates, code, onReturn, returnLabel = "В конструктор", paused = false }: Props) {
    const reduceMotion = useReducedMotion();
    const reduce = paused || reduceMotion;
    const [stage, setStage] = useState<Stage>("closed");
    const [theatre, setTheatre] = useState(false);
    const [expandable, setExpandable] = useState(false);
    const {enabled, toggle, play} = useRevealFoley();
    const root = useRef<HTMLDivElement>(null);
    const strip = useRef<HTMLDivElement>(null);
    const winner = useRef<DOMRect>();
    const card = useRef<HTMLDivElement>(null);
    const skipMotion = useRef(false);
    const preview = !code;
    const from = cfg.from.trim(), to = cfg.to.trim();
    const hall = spendOf(cfg.nominal, rates).find(x => x.id === "hall");
    const remaining = hall ? cfg.nominal - hall.value * rates.hall : 0;
    const color = cardEffect(cfg.effect, cfg.nominal)?.color ?? "#ff4276";

    useEffect(() => {
        setExpandable(!onReturn && !!document.fullscreenEnabled);
        const change = () => setTheatre(document.fullscreenElement === root.current);
        document.addEventListener("fullscreenchange", change);
        return () => document.removeEventListener("fullscreenchange", change);
    }, [onReturn]);

    const expand = async () => {
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await root.current?.requestFullscreen();
        } catch { setExpandable(false); }
    };

    const toTop = () => {
        const dialog = root.current?.closest("dialog");
        if (dialog) dialog.scrollTop = 0;
        else if (document.fullscreenElement === root.current) root.current?.scrollTo({top:0, behavior:"instant"});
        else window.scrollTo({top:0, behavior:"instant"});
    };

    const open = () => {
        if (stage !== "closed") return;
        track(preview ? "cert_drop_preview_open" : "cert_drop_gift_open");
        toTop();
        skipMotion.current = !!reduce;
        if (!reduce) play("unlock");
        setStage(reduce ? "open" : "unlock");
    };
    useEffect(() => {
        if (stage !== "unlock") return;
        const id = window.setTimeout(() => setStage("spinning"), 1440);
        return () => window.clearTimeout(id);
    }, [stage]);

    const deliver = (skip = false) => {
        if (skip) play("stop");
        skipMotion.current = skip || !!reduce;
        winner.current = skip ? undefined : strip.current?.querySelector("[data-reel-winner]")?.getBoundingClientRect();
        toTop();
        setStage("open");
    };
    const again = () => {
        play("stop");
        winner.current = undefined;
        toTop();
        setStage("closed");
    };

    // Match the stopped reel slot to the real, responsive card using viewport coordinates.
    useEffect(() => {
        const el = card.current;
        if (stage !== "open" || !el) return;
        const start = winner.current;
        if (!start || skipMotion.current || reduce || !el.animate) return;
        const end = el.getBoundingClientRect();
        const dx = start.left + start.width / 2 - end.left - end.width / 2;
        const dy = start.top + start.height / 2 - end.top - end.height / 2;
        const turn = el.animate([
            { transform:`perspective(1200px) translate3d(${dx}px,${dy}px,0) scale(${start.width/end.width})`, offset:0 },
            { transform:`perspective(1200px) translate3d(${dx*.62}px,${dy*.6-23}px,55px) rotateY(-62deg) rotateZ(-8deg) scale(.8)`, offset:.34 },
            { transform:"perspective(1200px) translate3d(0,-7px,25px) rotateY(12deg) rotateZ(3deg) scale(1.05)", offset:.77 },
            { transform:"perspective(1200px) translate3d(0,0,0) rotateY(0deg) rotateZ(0deg) scale(1)", offset:1 },
        ], {duration:980, easing:"cubic-bezier(.22,.75,.32,1)"});
        return () => turn.cancel();
    }, [stage, reduce]);

    const instant = reduce || (stage === "open" && skipMotion.current);
    const Content = onReturn ? "div" : "main";
    return <div className={`${s.root} ${r.world}`} ref={root} data-scene={stage} data-still={instant || undefined}
        style={{"--reveal":color, "--rar":color} as React.CSSProperties}>
        <header className={r.top}>
            {onReturn ? <button type="button" className={r.back} onClick={onReturn}><ArrowLeft size={19} />{returnLabel}</button> :
                preview ? <a className={r.back} href={`${PAGE_PATH}?${configToQuery(cfg)}#studio`}><ArrowLeft size={19} />К оформлению</a> :
                <div className={r.logo}>
                    <CardLogo/>
                </div>}
            {preview && <span className={r.preview}>Предпросмотр</span>}
            <div className={r.tools}>
                <button type="button" aria-label={enabled ? "Выключить звук" : "Включить звук"} title={enabled ? "Выключить звук" : "Включить звук"}
                    aria-pressed={enabled} onClick={toggle} className={action.icon}>{enabled ? <Volume2/> : <VolumeX/>}</button>
                {expandable && <button type="button" aria-label={theatre ? "Выйти из полноэкранного режима" : "На весь экран"} onClick={expand} className={action.icon}>
                    {theatre ? <Minimize/> : <Maximize/>}
                </button>}
            </div>
        </header>
        <Content className={r.content}>
            {(stage === "closed" || stage === "unlock") && <section className={r.locked}>
                <div className={r.sun} aria-hidden />
                <Streaks />
                <div className={r.address}>
                    <p className={r.sender}>{from ? `Дарит ${from}` : "Для тебя"}</p>
                    <h1 className={r.headline}>{to ? <><span>{to},</span>{" "}это тебе!</> : "Тебе подарок!"}</h1>
                </div>
                <Case open={open} unlocked={stage === "unlock"}/>
                <button type="button" onClick={open} aria-disabled={stage !== "closed"} className={`${action.primary} ${r.go}`}>
                    Открыть кейс <ArrowRight size={24} aria-hidden />
                </button>
                {stage === "unlock" && <div className={r.cut} aria-hidden />}
            </section>}

            {stage === "spinning" && <section className={r.rolling}>
                <div className={r.sun} aria-hidden />
                <Streaks />
                <h1 className={r.rollingTitle} aria-live="polite">Лови подарок!</h1>
                <div ref={strip}>
                    <CaseReel cfg={cfg} autoStart onStart={() => play("spin")} onWin={() => play("win")}
                        onDone={() => deliver()} place={preview ? "preview" : "gift"} showButton={false} />
                </div>
                <button type="button" onClick={() => deliver(true)} className={r.skip}>Пропустить анимацию <ArrowRight size={18}/></button>
            </section>}

            {stage === "open" && <section className={r.opened}>
                <div className={r.finale}>
                    <div className={r.sky} aria-hidden>{!instant && <RevealBurst cfg={cfg}/>}</div>
                    <div className={r.grid}>
                        <div ref={card} className={r.card}>
                            <HoloCard cfg={cfg} code={code} idle={!instant} tilt={!instant}/>
                            {!instant && <Celebration cfg={cfg} />}
                        </div>
                        <div className={r.letter}>
                            <h1 className={r.wish} data-long={occasionLine(cfg).length > 24 || undefined} aria-live="polite">{occasionLine(cfg)}</h1>
                            {(cfg.message.trim() || from) && <blockquote className={r.note}>
                                {cfg.message.trim()}
                                {from && <footer>{cfg.message.trim() ? from : `Дарит ${from}`}</footer>}
                            </blockquote>}
                            <div className={r.prize}>
                                <strong>{formatRub(cfg.nominal)}</strong><span>в CyberX Новокосино</span>
                            </div>
                            {code ? <CodeBox code={code}/> : <p className={r.lock}><Lock size={16}/>Промокод появится после оплаты</p>}
                            <div className={r.links}>
                                {!reduce && <button type="button" className={action.secondary} onClick={again}>
                                    <RotateCcw size={18}/> Открыть ещё раз
                                </button>}
                                {onReturn && <button type="button" onClick={onReturn} className={action.primary}>{returnLabel} <ArrowRight/></button>}
                                {!preview && <a className={s.inlineLink} href="#redeem">Как активировать <ArrowRight size={18}/></a>}
                            </div>
                        </div>
                    </div>
                </div>
                <div className={r.info} id="redeem">
                    <p>Трать баланс частями на игровые ПК, PS5, автосимуляторы и бар. Сертификат действует год со дня покупки.</p>
                    {hall && hall.value > 0 && <p>Например, {hall.value} ч за ПК в общем зале по {formatRub(rates.hall)} в час. {remaining > 0 && <>Останется {formatRub(remaining)} на бар или следующую игру.</>}</p>}
                </div>
                {!onReturn && <>
                    <ActivationGuide title={code ? "Как забрать подарок" : "Как активировать после оплаты"} forRecipient />
                    <div className="relative mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-5 px-5 py-10 xl:px-0">
                        <button type="button" onClick={async () => {
                            if (document.fullscreenElement) await document.exitFullscreen();
                            window.dispatchEvent(new CustomEvent("open-booking"));
                        }} className={action.primary}>Забронировать место <CalendarCheck size={19} aria-hidden /></button>
                        <a href={PAGE_PATH} onClick={() => track("cert_drop_regift")} className={s.inlineLink}>
                            Собери свой сертификат <ArrowRight size={18} aria-hidden />
                        </a>
                    </div>
                </>}
            </section>}
        </Content>
    </div>;
}
