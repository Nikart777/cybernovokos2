"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useInView } from "framer-motion";
import { track } from "./model";
import { PLACES, type Place } from "./places";
import css from "./gift.module.css";
import s from "./scenes.module.css";

// A few long brush marks and groups of finer hatching converge on the action.
function Ink() {
    return <svg viewBox="0 0 640 400" preserveAspectRatio="none" aria-hidden className={s.ink}>
        <use href="#comic-lines" />
        <use href="#comic-lines" transform="translate(640 0) scale(-1 1)" />
        <use href="#comic-lines" transform="translate(0 400) scale(1 -1)" />
        <use href="#comic-lines" transform="translate(640 400) scale(-1 -1)" />
    </svg>;
}

function Gallery({ place, close }: { place: Place; close: () => void }) {
    const ref = useRef<HTMLDialogElement>(null);
    const swipe = useRef<[number,number]>();
    const [frame, setFrame] = useState(0);
    const count = place.photos.length;
    const move = (delta: number) => setFrame(i => (i + delta + count) % count);
    const [src, alt] = place.photos[frame];

    useEffect(() => {
        const dialog = ref.current!;
        const original = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialog.showModal();
        return () => { dialog.close(); document.body.style.overflow = original; };
    }, []);

    return <dialog ref={ref} className={s.gallery} aria-labelledby="zone-title" onCancel={close}
        onClick={e => { if (e.target === e.currentTarget) close(); }}
        onKeyDown={e => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                move(e.key === "ArrowRight" ? 1 : -1);
            }
        }}>
        <div className={s.spread}>
            <button type="button" className={s.close} aria-label="Закрыть" onClick={close}><X /></button>
            <div className={s.frame} onTouchStart={e => {
                const t = e.touches[0];
                swipe.current = e.touches.length === 1 ? [t.clientX,t.clientY] : undefined;
            }} onTouchCancel={() => {swipe.current = undefined;}} onTouchEnd={e => {
                if (!swipe.current) return;
                const t = e.changedTouches[0];
                const dx = t.clientX - swipe.current[0], dy = t.clientY - swipe.current[1];
                swipe.current = undefined;
                if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) move(dx > 0 ? -1 : 1);
            }}>
                <img key={src} src={src} alt={alt} decoding="async" />
                <div className={s.pager}>
                    <button type="button" onClick={() => move(-1)} aria-label="Предыдущая фотография"><ChevronLeft /></button>
                    <span aria-live="polite">{frame+1} / {count}</span>
                    <button type="button" onClick={() => move(1)} aria-label="Следующая фотография"><ChevronRight /></button>
                </div>
            </div>
            <div className={s.description}>
                <h3 id="zone-title">{place.title}</h3>
                <p>{place.detail}</p>
                <a className={css.simpleLink} href={place.href}>{place.link} <ArrowUpRight /></a>
                <a href="#studio" className={css.action} onClick={close}>К конструктору <ArrowRight /></a>
            </div>
        </div>
    </dialog>;
}

function Scene({ place, open }: { place: Place; open: () => void }) {
    const panel = useRef<HTMLElement>(null);
    const entered = useInView(panel, {once:true, amount:.16});
    const split = !!place.voice || place.id === "bootcamp";
    const [main, inset] = place.photos;
    return <article ref={panel} data-enter={entered || undefined} className={s.panel} data-zone={place.id} data-split={split || undefined}>
        <div className={s.window}>
            <div className={s.art}>
                <img src={main[0]} alt={main[1]} loading="lazy" decoding="async" />
                {split && <div className={s.inset}>
                    <img src={inset[0]} alt={inset[1]} loading="lazy" decoding="async" />
                </div>}
                <Ink />
            </div>
        </div>
        {place.voice && <span className={s.bubble} aria-hidden>{place.voice}</span>}
        {place.prop && <img className={s.prop} src={`/certificate-drop/${place.prop}-small.webp`} loading="lazy" decoding="async" alt="" />}
        <div className={s.caption}>
            <span className={s.label}>{place.label}</span>
            <h3>{place.title}</h3>
            <p>{place.text}</p>
        </div>
        <button type="button" aria-label={`Посмотреть фото — ${place.title}`} aria-haspopup="dialog" className={s.expand} onClick={open}>
            <span><Maximize2 aria-hidden /></span>
        </button>
    </article>;
}

export default function ClubScenes() {
    const [view, setView] = useState<Place | null>(null);
    return <section className={s.scenes} id="places" aria-labelledby="club-scenes">
        <svg width="0" height="0" aria-hidden>
            <defs>
                <path id="comic-lines" d="M-5 8L137 86 -5 19ZM-3 27L81 72 -4 30ZM-2 48L103 100 -2 54ZM-3 100L58 118 -2 103ZM-9 111L30 123 -2 115ZM0 0L110 64 7 0ZM15 0L84 41 18 0ZM37 0L108 54 43 0ZM48 0L89 33 51 0ZM59 0L121 57 60 0ZM91 0L137 40 95 0ZM109 0L183 77 117 0ZM119 0L153 36 122 0ZM148 0L170 28 151 0Z" />
            </defs>
        </svg>
        <div className={css.wrap}>
            <div className={s.intro}>
                <h2 id="club-scenes">Весь клуб на&nbsp;одной карте</h2>
                <p>Не нужно угадывать, во что он играет. Сегодня он может позвать друзей на гонку, а через неделю прийти с вами на матч. Баланс действует год и тратится по частям.</p>
            </div>
            <div className={s.panels}>
                {PLACES.map(place => <Scene key={place.id} place={place} open={() => {
                    setView(place);
                    track("cert_drop_zone", {zone: place.id});
                }}/>)}
            </div>
        </div>
        {view && <Gallery place={view} close={() => setView(null)} />}
    </section>;
}
