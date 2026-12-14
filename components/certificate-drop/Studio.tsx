"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link2, Pencil, ArrowRight, Rotate3D, Play, PartyPopper, Sparkles, Check, ChevronLeft, ImagePlus, Loader2, Shuffle, CreditCard, UserRound, Images, MessageSquareText } from "lucide-react";
import s from "./drop.module.css";
import HoloCard, { MiniCert } from "./HoloCard";
import css from "./gift.module.css";
import { Celebration } from "./GiftEffects";
import EffectPicker from "./EffectPicker";
import { HOLIDAYS, greeting, type GiftIdea } from "./Sections";
import { WISH_GROUPS } from "./wishes";
import { pickWish } from "./wish-picker";
import {
    GiftConfig,
    cardEffect,
    configToQuery,
    occasionLabel,
    skinName,
    MESSAGE_MAX,
    NAME_MAX,
    formatRub,
    NOMINAL_MAX,
    NOMINAL_MIN,
    NOMINAL_PRESETS,
    NOMINAL_SLIDER_STEP,
    OCCASION_MAX,
    Rates,
    SKINS,
    track,
    WISH_PRESETS,
} from "./model";

type Update = (patch: Partial<GiftConfig>) => void;


/* ── Small controls ──────────────────────────────────────────────────── */

const input =
    "h-12 w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 font-inter text-[16px] text-white placeholder:text-[#8b8da0] transition-colors focus:border-white/40 focus:bg-white/[0.07] focus:outline-none";

function FieldLabel({ children, htmlFor, aside }: { children: React.ReactNode; htmlFor?: string; aside?: React.ReactNode }) {
    return (
        <div className="mb-2.5 flex items-baseline justify-between gap-3">
            <label htmlFor={htmlFor} className="font-inter text-[16px] font-semibold text-[#e5e6f1]">
                {children}
            </label>
            {aside}
        </div>
    );
}

/* ── Panels ──────────────────────────────────────────────────────────── */

function WhoPanel({ cfg, update, idp }: { cfg: GiftConfig; update: Update; idp: string }) {
    return (
        <div className={css.recipientForm}>
            <div className={css.names}>
                <div>
                    <FieldLabel htmlFor={`${idp}-to`}>Кому</FieldLabel>
                    <input
                        id={`${idp}-to`}
                        className={input}
                        value={cfg.to}
                        maxLength={NAME_MAX}
                        autoComplete="off"
                        placeholder="Например, Максим"
                        onChange={(e) => update({ to: e.target.value })}
                    />
                </div>
                <div>
                    <FieldLabel htmlFor={`${idp}-from`}>От кого</FieldLabel>
                    <input
                        id={`${idp}-from`}
                        className={input}
                        value={cfg.from}
                        maxLength={NAME_MAX}
                        autoComplete="given-name"
                        placeholder="Ваше имя"
                        onChange={(e) => update({ from: e.target.value })}
                    />
                </div>
            </div>
        </div>
    );
}

function OccasionPanel({cfg, update}: {cfg: GiftConfig; update: Update}) {
    return (
        <div>
            <div className={css.occasion} role="group" aria-label="Повод">
                    {HOLIDAYS.map(([name, text], i) => <button key={name} type="button"
                        aria-pressed={cfg.occasion === "custom" ? !!text && text === cfg.occasionText : cfg.occasion === greeting(i).occasion}
                        onClick={() => update(greeting(i))}>{name}</button>)}
                    <button type="button" aria-pressed={cfg.occasion === "custom" && !HOLIDAYS.some(([, text]) => !!text && text === cfg.occasionText)}
                        onClick={() => update({occasion:"custom", occasionText:""})}>Свой повод</button>
                </div>
                <AnimatePresence initial={false}>
                    {cfg.occasion === "custom" && !HOLIDAYS.some(([, text]) => !!text && text === cfg.occasionText) && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                        >
                            <input
                                aria-label="Свой повод"
                                className={`${input} mt-3`}
                                value={cfg.occasionText}
                                maxLength={OCCASION_MAX}
                                autoComplete="off"
                                placeholder="Например: С защитой диплома!"
                                onChange={(e) => update({ occasionText: e.target.value })}
                            />
                        </motion.div>
                    )}
            </AnimatePresence>
        </div>
    );
}

function suggestedMood(cfg: GiftConfig) {
    if (cfg.occasion === "bday") return "birthday";
    if (cfg.occasion !== "custom") return "all";
    if (["Люблю тебя!", "С Днём всех влюблённых!", "С годовщиной!"].includes(cfg.occasionText)) return "romantic";
    return cfg.occasionText === "У нас свидание!" ? "together" : "all";
}

function NominalPanel({ cfg, update, rates, idea }: {cfg: GiftConfig; update: Update; rates: Rates; idea?: GiftIdea}) {
    const [amount, setAmount] = useState(String(cfg.nominal));
    useEffect(() => setAmount(String(cfg.nominal)), [cfg.nominal]);
    const invalid = !Number.isInteger(Number(amount)) || Number(amount) < NOMINAL_MIN || Number(amount) > NOMINAL_MAX;
    const pick = (nominal: number) => {
        setAmount(String(nominal));
        update({ nominal });
    };
    const date = ["romantic","together"].includes(suggestedMood(cfg));
    const rate = idea?.rate ?? (date ? rates.ps5 : rates.solo);
    const hours = Math.min(Math.floor(cfg.nominal / rate), idea?.amount === cfg.nominal ? idea.hours : Infinity);
    const rest = cfg.nominal - hours * rate;
    const fill = (cfg.nominal - NOMINAL_MIN) / (NOMINAL_MAX - NOMINAL_MIN) * 100;
    return (
        <div className={css.nominalBody}>
            <div className={css.presets} role="group" aria-label="Выберите сумму">
                {NOMINAL_PRESETS.map(n => <button type="button" key={n} aria-pressed={!invalid && cfg.nominal === n} onClick={() => pick(n)}>{formatRub(n)}</button>)}
            </div>
            <div className={css.amount}>
                <label htmlFor="cd-amount">Своя сумма, ₽</label>
                <input id="cd-amount" data-gift-nominal type="number" inputMode="numeric"
                    min={NOMINAL_MIN} max={NOMINAL_MAX} step={1} required value={amount}
                    aria-invalid={invalid || undefined} aria-describedby="cd-amount-help"
                    onChange={e => {
                        setAmount(e.target.value);
                        if (e.target.validity.valid) update({ nominal: e.target.valueAsNumber });
                    }} />
            </div>
            <input id="cd-nominal" aria-label="Номинал сертификата" type="range" min={NOMINAL_MIN} max={NOMINAL_MAX} step={NOMINAL_SLIDER_STEP}
                className={s.range} value={cfg.nominal} aria-valuetext={cfg.nominal + " рублей"} onChange={e => pick(Number(e.target.value))}
                style={{ "--fill": fill + "%", "--rar": "#ff2e63" } as React.CSSProperties} />
            <p className={invalid ? css.help : "sr-only"} id="cd-amount-help" role="status" data-error={invalid || undefined}>
                {invalid ? "Введите целое число от 1 000 до 20 000 ₽" : "Любая сумма от 1 000 до 20 000 ₽ без копеек"}
            </p>
            {!invalid && hours > 0 && <div className={css.example} aria-live="polite">
                <p>{idea ? "Например, " : "До "}<b>{hours} ч</b> {idea?.label ?? (date ? "вдвоём на PS5" : "в отдельной комнате Solo")}.{(rest >= 150 || (idea && rest > 0)) && <> Ещё {formatRub(rest)} останется на бар.</>} Можно разделить на несколько визитов.</p>
                <a href="/prices" target="_blank" rel="noreferrer">Тарифы выходного дня ↗</a>
            </div>}
        </div>
    );
}

/** Phones hand over 5–12 MB photos; shrink before upload, the server does the real optimisation. */
async function shrink(file: File): Promise<Blob> {
    if (file.size < 2_500_000 || typeof createImageBitmap !== "function") return file;
    try {
        const bmp = await createImageBitmap(file);
        const k = Math.min(1, 2200 / Math.max(bmp.width, bmp.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bmp.width * k);
        canvas.height = Math.round(bmp.height * k);
        canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
        return await new Promise<Blob>((res) => canvas.toBlob((b) => res(b || file), "image/jpeg", 0.9));
    } catch {
        return file;
    }
}

function PhotoTile({ cfg, update, setUploading }: { cfg: GiftConfig; update: Update; setUploading: (v: boolean) => void }) {
    const fileRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const on = cfg.skin === "photo";

    const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        setUploading(true);
        setBusy(true);
        setError(null);
        try {
            const fd = new FormData();
            fd.append("file", await shrink(file), file.name || "photo.jpg");
            const res = await fetch("/api/gift/upload", { method: "POST", body: fd });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.id) throw new Error(data.error || "Не получилось загрузить фото");
            update({ skin: "photo", image: data.id });
            track("cert_drop_photo");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Не получилось загрузить фото");
        } finally {
            setUploading(false);
            setBusy(false);
        }
    };

    const onClick = () => {
        if (busy) return;
        if (cfg.image && !on) update({ skin: "photo" });
        else fileRef.current?.click();
    };

    const hint = busy
        ? "Загружаем и подгоняем под сертификат…"
        : error
          ? error
          : cfg.image
            ? on
                ? "Заменить фото"
                : "Вернуть фото"
            : "JPG, PNG, WebP · до 15 МБ";

    return (
        <div className={css.photoTile}>
            <button
                type="button"
                role="radio"
                aria-checked={on}
                aria-busy={busy}
                disabled={busy}
                onClick={onClick}
                className={`group flex w-full items-center gap-4 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    on ? "border-[#ff2e63] bg-white/[0.07]" : "border-white/15 bg-white/[0.04] hover:border-white/35"
                }`}
            >
                <span className={`relative block w-[46px] shrink-0 rounded-[10px] p-[2px] transition-colors ${on ? "bg-white" : "bg-white/10 group-hover:bg-white/30"}`}>
                    {cfg.image ? (
                        <MiniCert skin="photo" image={cfg.image} label={false} className="aspect-[5/7] w-full rounded-[8px]" />
                    ) : (
                        <span className="grid aspect-[5/7] w-full place-items-center rounded-[8px] border border-dashed border-white/30 bg-[#20212e]">
                            <ImagePlus className="h-5 w-5 text-[#e5e6f1]" aria-hidden />
                        </span>
                    )}
                    {busy && (
                        <span className="absolute inset-[2px] grid place-items-center rounded-[8px] bg-black/60">
                            <Loader2 className="h-5 w-5 animate-spin text-white" aria-hidden />
                        </span>
                    )}
                </span>
                <span className="min-w-0">
                    <span className="block font-inter text-[15px] font-bold leading-snug text-white">{cfg.image ? "Своё фото" : "Свой дизайн"}</span>
                    <span className={`mt-1 block font-inter text-[15px] leading-snug ${error ? "text-[#ff8aa8]" : "text-[#bfc1d1]"}`} aria-live="polite">
                        {hint}
                    </span>
                </span>
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
        </div>
    );
}

function SkinPanel({ cfg, update, uploading, setUploading }: { cfg: GiftConfig; update: Update; uploading: boolean; setUploading: (v: boolean) => void }) {
    return (
        <div>
            <div role="radiogroup" aria-label="Дизайн" aria-busy={uploading}>
                <PhotoTile cfg={cfg} update={update} setUploading={setUploading} />
                <div className={css.skins}>
                {SKINS.map((sk) => {
                    const on = cfg.skin === sk.id;
                    return (
                        <button
                            key={sk.id}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            aria-label={sk.name} title={sk.name}
                            disabled={uploading}
                            onClick={() => update({ skin: sk.id })}
                            className="group flex flex-col items-center gap-1.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <span
                                className={`block w-full rounded-[10px] p-[2px] transition-[background-color,transform] duration-150 group-active:scale-95 ${on ? "bg-white" : "bg-white/10 group-hover:bg-white/30"}`}
                            >
                                <MiniCert skin={sk.id} label={false} className="aspect-[4/5] w-full rounded-[8px]" />
                                {on && <i className={css.tick}><Check size={14} /></i>}
                            </span>

                        </button>
                    );
                })}
                </div>
            </div>
        </div>
    );
}

function WishPanel({
    cfg,
    update,
    idp,
    seen,
    group,
    onGroup,
}: {
    cfg: GiftConfig;
    update: Update;
    idp: string;
    /** Wishes already shown in this constructor, so the generator does not repeat itself. */
    seen: Set<string>;
    group: string;
    onGroup: (group: string) => void;
}) {
    const [announcement, setAnnouncement] = useState("");
    const mood = WISH_GROUPS.find((item) => item.id === group);
    const put = (message: string) => {
        update({ message });
        setAnnouncement(`Добавлено пожелание: ${message}`);
    };
    const generate = () => {
        put(pickWish(mood?.wishes ?? WISH_PRESETS, seen, cfg.message.trim()));
        track("cert_drop_wish_generate", { mood: group });
    };
    return (
        <div>
            <FieldLabel
                htmlFor={`${idp}-msg`}
                aside={
                    <span className="font-inter text-[15px] tabular-nums text-[#8b8da0]">
                        {cfg.message.length}/{MESSAGE_MAX}
                    </span>
                }
            >
                Сообщение
            </FieldLabel>
            <textarea
                id={`${idp}-msg`}
                rows={3}
                maxLength={MESSAGE_MAX}
                value={cfg.message}
                placeholder="В этот раз я зову тебя на свидание. Игру выбираешь ты."
                onChange={(e) => update({ message: e.target.value })}
                className={`${input} h-auto resize-none py-3 leading-snug`}
            />
            <div className="mt-3 flex items-center gap-3">
                <label htmlFor={`${idp}-wish-group`} className="font-inter text-[14px] font-semibold text-[#e5e6f1]">
                    Тема
                </label>
                <select id={`${idp}-wish-group`} value={group} onChange={(e) => onGroup(e.target.value)} className={`${input} min-w-0 flex-1 !px-3`}>
                    <option value="all" className="bg-[#13131b]">
                        Все варианты
                    </option>
                    {WISH_GROUPS.map((item) => (
                        <option key={item.id} value={item.id} className="bg-[#13131b]">
                            {item.label}
                        </option>
                    ))}
                </select>
            </div>
            <button type="button" onClick={generate} aria-controls={`${idp}-msg`} className={`${secondaryBtn} mt-2.5 min-h-12 w-full gap-2 px-3 text-[15px]`}>
                <Shuffle className="h-4 w-4 shrink-0" aria-hidden />
                Подобрать пожелание
            </button>
            <span className="sr-only" role="status">
                {announcement}
            </span>
            <details className={css.prewritten}>
                <summary className="cursor-pointer rounded-md py-3 text-[#e5e6f1] underline decoration-white/25 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                    Все пожелания
                </summary>
                <div className="max-h-64 overflow-y-auto overscroll-contain pb-1">
                    {(mood ? [mood] : WISH_GROUPS).map((item) => (
                        <details key={item.id} open={!!mood}>
                            <summary className="cursor-pointer py-3 font-semibold text-white">{item.label}</summary>
                            <div className="grid gap-2 pb-2">
                                {item.wishes.map((w) => {
                                    const on = cfg.message === w;
                                    return (
                                        <button
                                            key={w}
                                            type="button"
                                            onClick={() => {
                                                seen.add(w);
                                                put(w);
                                            }}
                                            aria-pressed={on}
                                            className={`min-h-11 rounded-xl border px-3 py-2.5 text-left text-[15px] font-medium leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                                                on ? "border-transparent bg-[#ff2e63] text-[#09090c]" : "border-white/12 bg-white/[0.03] text-[#e5e6f1] hover:border-white/30"
                                            }`}
                                        >
                                            {w}
                                        </button>
                                    );
                                })}
                            </div>
                        </details>
                    ))}
                </div>
            </details>
        </div>
    );
}


const steps = ["Дизайн", "Повод", "Сумма", "Эффекты", "Кому", "Текст"];
const titles = ["Выберите обложку", "Какой повод?", "Сколько подарить?", "Эффекты на карте", "Кому дарите?", "Ваше пожелание", "Ваш сертификат"];
const stepIcons = [Images, PartyPopper, CreditCard, Sparkles, UserRound, MessageSquareText];
const ids = ["skin", "occasion", "nominal", "effects", "who", "wish", "review"];
const nextLabel = ["Выбрать повод","Выбрать сумму","Выбрать эффекты","Указать имена","Добавить пожелание","Проверить подарок"];
const secondaryBtn = "inline-flex items-center justify-center rounded-full bg-white/[0.065] text-[#e5e6f1] hover:bg-white/10";

type StudioProps = {
    idea?: GiftIdea;
    cfg: GiftConfig;
    update: Update;
    rates: Rates;
    step: number;
    paused: boolean;
    setStep: (n: number) => void;
    completed: number;
    setCompleted: (mask: number) => void;
    editing: boolean;
    setEditing: (value: boolean) => void;
    onPreview: () => void;
    onOpening: () => void;
    onBuy: (place: string) => void;
};

export default function Studio({idea, cfg, update, rates, step, setStep, completed, setCompleted, editing, setEditing, paused, onPreview, onOpening, onBuy}: StudioProps) {
    const effect = cardEffect(cfg.effect, cfg.nominal);
    const [wishGroup, setWishGroup] = useState<string>();
    const wishHistory = useRef(new Set<string>());
    const box = useRef<HTMLDivElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const [direction, setDirection] = useState(1);
    const [uploading, setUploading] = useState(false);

    const [copied, setCopied] = useState(false);
    const [fallback, setFallback] = useState("");
    const review = step === steps.length;
    const confirmed = (i: number) => !!(completed & (1 << i));
    const summary = [
        skinName(cfg.skin),
        occasionLabel(cfg),
        formatRub(cfg.nominal),
        effect?.name ?? "Без эффекта",
        [cfg.to.trim(), cfg.from.trim()].filter(Boolean).join(" · ") || "Без имён",
        cfg.message.trim() || "Без пожелания",
    ];
    const saveDraft = async () => {
        const url = new URL(location.pathname, location.origin);
        url.search = configToQuery(cfg, {draft:`6.${completed}.0`});
        url.hash = "studio";
        try {
            await navigator.clipboard.writeText(url.href);
            setCopied(true);
        } catch { setFallback(url.href); }
    };

    const valid = () => {
        if (box.current?.querySelector('[aria-busy="true"]')) return false;
        const field = box.current?.querySelector<HTMLInputElement>("[data-gift-nominal]");
        return !field || field.reportValidity();
    };

    const go = (n: number, skip = false, change = false) => {
        if (uploading || (!skip && !valid())) return;
        setCopied(false);
        setFallback("");
        setEditing(change);
        if (!review && (skip || n > step)) {
            setCompleted(skip ? completed & ~(1 << step) : completed | (1 << step));
        }
        track("cert_drop_step", {step: ids[step], next: ids[n]});
        setDirection(n > step ? 1 : -1);
        setStep(n);
        requestAnimationFrame(() => {
            heading.current?.focus({preventScroll: true});
            const el = box.current;
            if (!el) return;
            if (window.innerWidth <= 760 && window.innerHeight > 520) {
                el.closest("section")?.scrollIntoView({block:"start",behavior:"instant"});
            } else if (el.getBoundingClientRect().top < 0 || el.getBoundingClientRect().bottom > window.innerHeight) {
                el.scrollIntoView({block: "start", behavior: "instant"});
            }
        });
    };
    const advance = (skip = false) => go(editing ? steps.length : step + 1, skip);
    const order = () => {
        if (!confirmed(2)) go(2, false, true);
        else if (valid()) onBuy("wizard");
    };
    return (
        <section id="studio" className={css.studio} tabIndex={-1} aria-labelledby="gift-build">
            <div className={css.wrap}>
                <div className={css.builderTitle}>
                    <h2 id="gift-build">Соберите <em>подарок</em></h2>
                </div>
                <div className={css.stage} data-phase={ids[step]} style={{ "--tint": effect?.color ?? "#ff3368" } as React.CSSProperties}>
                    <div className={css.pow} key={cfg.skin + (cfg.effect || "")} aria-hidden />
                    <div className={css.live}>
                        <HoloCard cfg={cfg} idle={!paused} tilt={!paused} />
                        {step === 3 && !paused && <Celebration key={cfg.effect} cfg={cfg} />}
                    </div>
                    <div className={css.previews}>
                        <button type="button" className={css.simpleLink} onClick={() => { if (valid()) onPreview(); }}>
                            <Rotate3D aria-hidden /> Посмотреть сертификат
                        </button>
                        <button type="button" className={css.opening} onClick={() => { if (valid()) onOpening(); }}>
                            <Play size={18} aria-hidden /> Как получатель откроет подарок
                        </button>
                    </div>
                </div>
                <div className={css.editor} ref={box} data-step={ids[step]}>
                    <div className={css.meter} aria-hidden><span style={{transform: "scaleX(" + Math.min(1, (step + 1) / steps.length) + ")"}} /></div>
                    {!review && <nav aria-label="Настроить сертификат">
                        {steps.map((text, i) => {
                            const Icon = stepIcons[i];
                            return <button type="button" key={text} aria-label={text} disabled={uploading} data-completed={confirmed(i)} aria-current={step === i ? "step" : undefined} onClick={() => go(i)}>
                                <Icon aria-hidden /> <span>{text}</span>
                            </button>;
                        })}
                    </nav>}
                    <div className={css.fields} key={step} data-back={direction < 0}>
                        <div className={css.prompt} data-editing={editing}>
                            <h3 ref={heading} tabIndex={-1}>{titles[step]}</h3>
                            {!review && <span aria-live="polite">{step + 1} / {steps.length}</span>}
                        </div>
                        {!review && !editing && <button className={css.skip} type="button" disabled={uploading}
                            onClick={() => advance(true)}>Пропустить пока <ArrowRight size={17}/></button>}
                        {step === 0 && <SkinPanel cfg={cfg} update={update} uploading={uploading} setUploading={setUploading} />}
                        {step === 1 && <OccasionPanel cfg={cfg} update={update} />}
                        {step === 2 && <NominalPanel idea={idea} cfg={cfg} update={update} rates={rates} />}
                        {step === 3 && <EffectPicker cfg={cfg} update={update} />}
                        {step === 4 && <WhoPanel cfg={cfg} update={update} idp="cd" />}
                        {step === 5 && <WishPanel cfg={cfg} update={update} idp="cd" seen={wishHistory.current} group={wishGroup ?? idea?.mood ?? suggestedMood(cfg)} onGroup={setWishGroup} />}
                        {review && <div className={css.review}>
                            {steps.map((label, i) => <button key={ids[i]} type="button" onClick={() => go(i, false, true)}>
                                <span>{label}</span>
                                <b>{summary[i]}</b>
                                <span>{confirmed(i) ? <Pencil size={17} aria-label="Изменить" /> :
                                    i === 2 ? "Выбрать" : "Дополнить"}</span>
                            </button>)}
                            <button type="button" onClick={saveDraft} className={css.saveDraft} aria-live="polite">
                                <Link2 size={20} /> {copied ? "Ссылка на черновик скопирована" : "Скопировать ссылку на черновик"}
                            </button>
                            {fallback && <input readOnly aria-label="Ссылка на черновик" value={fallback} onFocus={e => e.currentTarget.select()} />}
                        </div>}
                    </div>
                    <div className={css.actions}>
                        {step > 0 && !editing && <button className={css.back} disabled={uploading} onClick={() => go(step - 1)} type="button" aria-label="Назад"><ChevronLeft /></button>}
                        {!review ?
                            <button className={css.action} type="button" disabled={uploading} onClick={() => advance()}>{uploading ? "Загрузка…" : editing ? (step === 2 ? `Подтвердить ${formatRub(cfg.nominal)}` : "Вернуться к итогу") : nextLabel[step]} <ArrowRight /></button> :
                            <button className={css.action} type="button" onClick={order}>{confirmed(2) ? "Оформить за " + formatRub(cfg.nominal) : "Выбрать сумму"} <ArrowRight /></button>}
                    </div>
                </div>
            </div>
        </section>
    );
}
