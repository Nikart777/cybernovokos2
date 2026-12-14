"use client";

import { useRef, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import css from "./gift.module.css";
import { PLACES } from "./places";
import { FAQ, formatRub, GiftConfig, MAPS_URL, PHONE, PHONE_HUMAN, Rates, telegramHelpUrl, track } from "./model";

const steps = [
    ["Соберите подарок", "Выберите повод и сумму от 1 000 до 20 000 ₽. Добавьте фото и пожелание."],
    ["Получите ссылку", "Оплатите картой или через СБП. Ссылка и промокод появятся на экране и придут на вашу почту."],
    ["Вручите сюрприз", "Отправьте подарок по почте или ссылкой. Получатель откроет кейс и увидит код. Активировать его можно после подтверждения клуба."],
];

export function Steps() {
    return <section id="how" className={css.paper}>
        <div className={css.wrap}>
            <div className={css.rowHeading}>
                <h2>Как подарить сертификат</h2>
                <a className={css.simpleLink} href="#studio">К конструктору <ArrowDownRight /></a>
            </div>
            <ol className={css.steps}>
                {steps.map(([title, text], i) => <li key={title}>
                    <motion.span initial={false} whileInView={{ scale: [0.85, 1.08, 1] }} transition={{ duration: 0.55, delay: i * 0.1 }} viewport={{ once: true }}>0{i+1}</motion.span>
                    <div><h3>{title}</h3><p>{text}</p></div>
                </li>)}
            </ol>
        </div>
    </section>;
}

export function Places() {
    const rail = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const reduce = useReducedMotion();
    const jump = (index: number) => {
        const container = rail.current;
        if (!container) return;
        const el = container.children[index] as HTMLElement;
        container.scrollTo({ left: el.offsetLeft - (container.children[0] as HTMLElement).offsetLeft, behavior: reduce ? "instant" : "smooth" });
        track("cert_drop_zone", { zone: PLACES[index].id });
    };
    return <section className={css.paper} id="places">
        <div className={css.wrap}>
            <div className={css.rowHeading}>
                <h2>Весь клуб на одной карте</h2>
                <div className={css.controls}>
                    <span>0{active + 1} / 08</span>
                    <button type="button" onClick={() => jump((active + 7) % 8)} aria-label="Предыдущая зона"><ChevronLeft /></button>
                    <button type="button" onClick={() => jump((active + 1) % 8)} aria-label="Следующая зона"><ChevronRight /></button>
                </div>
            </div>
            <p className={css.lead}>Баланс можно тратить частями в течение года.</p>
            <div className={css.placeMenu} aria-label="Перейти к зоне" role="group">
                {PLACES.map((place, i) => <button key={place.id} type="button" aria-pressed={i === active} onClick={() => jump(i)}>{place.title}</button>)}
            </div>
            <div className={css.rail} ref={rail} onScroll={e => {
                const el = e.currentTarget;
                const distance = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
                setActive(Math.min(PLACES.length - 1, Math.max(0, Math.round(el.scrollLeft / distance))));
            }}>
                {PLACES.map((place, i) => <article key={place.id} data-current={i === active}>
                    <div className={css.photo}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={place.image} alt={place.alt} decoding="async" loading="lazy" />
                        <span className={css.tag}>{place.fact}</span>
                    </div>
                    <h3>{place.title}</h3>
                    <p>{place.text}</p>
                    <a className={css.simpleLink} href={place.href}>{place.link} <ArrowUpRight /></a>
                </article>)}
            </div>
        </div>
    </section>;
}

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

type Choice = (patch: Partial<GiftConfig>, place: string) => void;

export function Ideas({ rates, choose }: { rates: Rates; choose: Choice }) {
    const ideas = [
        { title: "Парню-геймеру", text: "Подарите ему вечер в отдельной комнате Solo. Игру и удобный день для визита он выберет сам.", amount: 2000, rate: rates.solo, hours: 5, label: "Solo", img: "keyboard" },
        { title: "Другу, который любит гонки", text: "Необычный подарок на Новый год или 23 февраля. У друга будет время освоить трассу, а потом побить свой рекорд.", amount: 2000, rate: rates.sim, hours: 2, label: "За рулём", img: "wheel" },
        { title: "На свидание вдвоём", text: "На 14 февраля или годовщину договоритесь о матче на PS5. Проигравший выбирает игру на следующий вечер.", amount: 1500, rate: rates.ps5, hours: 3, label: "PS5", img: "gamepad" },
        { title: "Коллеге или одногруппнику", text: "На выпускной или для Тайного Санты подарите пару матчей в общем зале. На остаток можно взять напиток и перекус.", amount: 1000, rate: rates.hall, hours: 3, label: "Общий зал", img: "bar" },
    ];
    return <section id="ideas" className={css.ideas}>
        <div className={css.wrap}>
            <div className={css.rowHeading}>
                <h2>Что подарить геймеру?</h2>
                <a href="/blog/chto-podarit-parnyu-geymeru" className={css.simpleLink}>Гид по выбору подарка <ArrowUpRight /></a>
            </div>
            <p className={css.lead}>Примеры по вечерним тарифам выходного дня.</p>
            <div className={css.budgets}>
                {ideas.map(card => {
                    const hours = Math.min(card.hours, Math.floor(card.amount / card.rate));
                    const rest = card.amount - card.rate * hours;
                    return <article key={card.img}>
                        <div className={css.miniScene}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/certificate-drop/${card.img}-small.webp`} alt="" loading="lazy" decoding="async" />
                        </div>
                        <h3>{card.title}</h3><p>{card.text}</p>
                        <div className={css.calculation}>{card.label} · {hours} ч × {formatRub(card.rate)}<br/>На бар останется {formatRub(rest)}</div>
                        <button className={css.action} type="button" onClick={() => choose({nominal: card.amount}, card.img)}>Выбрать {formatRub(card.amount)} <ArrowUpRight /></button>
                    </article>;
                })}
            </div>
            <div className={css.holidays}>
                <div><h3>Поздравление к празднику</h3></div>
                <div>{HOLIDAYS.map(([name], i) => <button key={name} onClick={() => choose(greeting(i), "holiday_" + i)} type="button">{name}<ArrowUpRight /></button>)}</div>
            </div>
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
