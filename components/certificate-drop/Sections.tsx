"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import css from "./gift.module.css";
import s from "./ideas.module.css";
import { FAQ, formatRub, GiftConfig, MAPS_URL, PHONE, PHONE_HUMAN, Rates, telegramHelpUrl } from "./model";

export const HOLIDAYS = [
    ["День рождения", "С днём рождения!"],
    ["Любимому", "Люблю тебя!"],
    ["Свидание", "У нас свидание!"],
    ["Новый год", "С Новым годом!"],
    ["14 февраля", "С Днём всех влюблённых!"],
    ["23 февраля", "С 23 Февраля!"],
    ["8 марта", "С 8 Марта!"],
    ["Годовщина", "С годовщиной!"],
    ["Выпускной", "С выпускным!"],
    ["Просто так", ""],
];
export const greeting = (i: number): Partial<GiftConfig> => {
    const occasionText = HOLIDAYS[i][1];
    if (i === 0) return { occasion: "bday", occasionText: "" };
    return { occasion: occasionText ? "custom" : "just", occasionText };
};

export type GiftIdea = {
    id: string;
    title: string;
    text: string;
    amount: number;
    rate: number;
    hours: number;
    label: string;
    img: string;
    mood?: string;
};
type Choice = (patch: Partial<GiftConfig>, place: string, idea?: GiftIdea) => void;

function Slider({ name, title, children }: { name: "ideas" | "holidays"; title: string; children: React.ReactNode }) {
    const rail = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const [ends, setEnds] = useState({start:true, end:false});
    useEffect(() => {
        const node = rail.current!;
        const sync = () => {
            const start = node.scrollLeft < 2;
            const end = node.scrollLeft + node.clientWidth >= node.scrollWidth - 2;
            setEnds(prev => prev.start === start && prev.end === end ? prev : {start, end});
        };
        const resize = new ResizeObserver(sync);
        resize.observe(node);
        for (const card of Array.from(node.children)) resize.observe(card);
        node.addEventListener("scroll", sync, {passive:true});
        sync();
        return () => { resize.disconnect(); node.removeEventListener("scroll", sync); };
    }, []);
    const shift = (dir: number) => {
        const node = rail.current!;
        const positions = Array.from(node.children, el => (el as HTMLElement).offsetLeft);
        const point = dir > 0 ? positions.find(p => p > node.scrollLeft + 3) : positions.reverse().find(p => p < node.scrollLeft - 3);
        node.scrollTo({left: point ?? (dir > 0 ? node.scrollWidth : 0), behavior: reduce || node.closest("[data-paused]") ? "instant" : "smooth"});
    };
    return <div className={s.slider} role="group" aria-label={title} aria-roledescription="Карусель">
        <div className={s.head}>
            {name === "ideas" ? <h2>{title}</h2> : <h3>{title}</h3>}
            {!(ends.start && ends.end) && <div className={s.arrows}>
                <button type="button" onClick={() => shift(-1)} disabled={ends.start} aria-label={name === "ideas" ? "Предыдущая идея" : "Предыдущий повод"}><ChevronLeft /></button>
                <button type="button" onClick={() => shift(1)} disabled={ends.end} aria-label={name === "ideas" ? "Следующая идея" : "Следующий повод"}><ChevronRight /></button>
            </div>}
        </div>
        <div ref={rail} data-slider={name} className={s.rail} onKeyDown={e => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            const from = (e.target as HTMLElement).closest<HTMLElement>("[data-slider] > *");
            if (!from) return;
            const next = e.key === "ArrowRight" ? from.nextElementSibling : from.previousElementSibling;
            if (!(next instanceof HTMLElement)) return;
            e.preventDefault();
            (next.matches("button") ? next : next.querySelector("button"))?.focus({preventScroll:true});
            next.scrollIntoView({block:"nearest", inline:"nearest", behavior:"instant"});
        }}>{children}</div>
    </div>;
}

export function Ideas({ rates, choose }: { rates: Rates; choose: Choice }) {
    const ideas: GiftIdea[] = [
        { id:"son", mood:"son", title:"Сыну на день рождения", text:"Подарите сыну матч на PS5 и сыграйте вместе. Пусть сам выберет команды и научит вас забивать с пенальти.", amount:2000, rate:rates.ps5, hours:3, label:"на PS5", img:"gamepad" },
        { id:"keyboard", title:"Парню-геймеру", text:"Подарите несколько вечеров в Solo за любимой игрой. А на обложку поставьте любимое фото, где вы смеётесь вдвоём.", amount:3000, rate:rates.solo, hours:8, label:"в Solo", img:"keyboard" },
        { id:"brother", mood:"brother", title:"Младшему брату", text:"Сыграйте в гонщиков. Засеките время его первого круга на автосимуляторе и попробуйте побить рекорд к концу заезда.", amount:2000, rate:rates.sim, hours:2, label:"за рулём", img:"wheel" },
        { id:"gamepad", title:"На свидание вдвоём", text:"На 14 февраля или годовщину договоритесь о реванше на PS5. Проигравший выбирает игру на следующий вечер.", amount:1500, rate:rates.ps5, hours:3, label:"на PS5", img:"gamepad" },
        { id:"wheel", title:"Другу, который любит гонки", text:"На Новый год или 23 февраля подарите ему несколько заездов. Сегодня можно учиться дрифту, в выходные — ставить рекорды.", amount:3000, rate:rates.sim, hours:3, label:"за рулём", img:"wheel" },
        { id:"bar", title:"Коллеге или одногруппнику", text:"Для выпускного или Тайного Санты подойдёт несколько матчей в общем зале с перерывом на перекус.", amount:1000, rate:rates.hall, hours:3, label:"в общем зале", img:"bar" },
    ];
    return <section id="ideas" className={s.ideas} aria-label="Идеи подарков">
        <div className={css.wrap}>
            <Slider name="ideas" title="Кому дарим?">
                {ideas.map(card => {
                    const hours = Math.min(card.hours, Math.floor(card.amount / card.rate));
                    const rest = card.amount - card.rate * hours;
                    return <article key={card.id} className={s.idea}>
                        <div className={s.image}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/certificate-drop/${card.img}-small.webp`} alt="" loading="lazy" decoding="async" />
                        </div>
                        <h3>{card.title}</h3>
                        <p>{card.text}</p>
                        <div className={s.balance}>{hours} ч {card.label}{rest > 0 && <> + {formatRub(rest)} на бар</>}</div>
                        <button className={css.action} type="button" onClick={() => choose({nominal: card.amount}, card.id, card)}>Выбрать {formatRub(card.amount)} <ArrowRight /></button>
                    </article>;
                })}
            </Slider>
            <p className={s.rate}>Примеры по <a href="/prices">вечерним тарифам выходного дня</a>. Сумму можно изменить.</p>
            <div className={s.guides}>
                <a href="/blog/chto-podarit-synu-ili-mladshemu-bratu">Что подарить сыну или младшему брату <ArrowUpRight /></a>
                <a href="/blog/chto-podarit-parnyu-geymeru">Как выбрать подарок парню-геймеру <ArrowUpRight /></a>
            </div>
            <Slider name="holidays" title="Выберите повод">
                {HOLIDAYS.map(([name], i) => <button key={name} onClick={() => choose(greeting(i), "holiday_" + i)} type="button">{name}<ArrowUpRight /></button>)}
            </Slider>
        </div>
    </section>;
}

export function Faq() {
    return <section id="faq" className={css.paper}>
        <div className={css.wrap + " " + css.faq}>
            <div>
                <h2>Вопросы <br/>о подарке</h2>
                <a className={css.simpleLink} href={telegramHelpUrl()} target="_blank" rel="noopener noreferrer">Спросить у администратора <ArrowUpRight /></a>
            </div>
            <div>{FAQ.map(({q, a}) => <details key={q}>
                <summary>{q}<Plus /></summary>
                <p>{a}</p>
            </details>)}</div>
        </div>
    </section>;
}

export function Club() {
    return <footer className={css.club} id="club">
        <div className={css.wrap}>
            <div className={css.contact}>
                <div>
                    <h2>CyberX Новокосино</h2>
                    <p>Москва, Новокосинская, 32, второй этаж<br/>Метро Новокосино, вход рядом с DNS<br/>Круглосуточно</p>
                    <a className={css.action} href="https://yandex.ru/maps/?rtext=~55.742007,37.867178&rtt=auto"
                        rel="noreferrer" target="_blank">Построить маршрут <ArrowUpRight /></a>
                </div>
                <iframe title="CyberX Новокосино на Яндекс Картах" loading="lazy"
                    src="https://yandex.ru/map-widget/v1/?ll=37.867178%2C55.742007&z=17&pt=37.867178,55.742007,pm2rdm"
                    referrerPolicy="no-referrer" allowFullScreen />
            </div>
            <nav aria-label="Клуб">
                <a href={MAPS_URL} rel="noreferrer" target="_blank">Яндекс Карты ↗</a>
                <a href={`tel:${PHONE}`}>{PHONE_HUMAN}</a>
                <a href="/contacts">Контакты</a>
                <a href="/prices">Цены</a>
                <a href="/legal/rules">Правила клуба</a>
                <a href="/legal/offer">Оферта</a>
                <a href="/legal/privacy">Конфиденциальность</a>
            </nav>
            <a href="/" className={css.wordmark} aria-label="На главную CyberX">CYBERX</a>
        </div>
    </footer>;
}
