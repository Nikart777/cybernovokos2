"use client";

import { useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, Rotate3D, Coffee, Gamepad2, Monitor, Pause, Play, Send } from "lucide-react";
import { telegramHelpUrl, track } from "./model";
import Specimen from "./Specimen";
import css from "./gift.module.css";

const exhibits = [
    { title: "Игровые ПК", image: "keyboard", Icon: Monitor },
    { title: "Автосимуляторы", image: "wheel", Icon: SteeringWheel },
    { title: "PS5", image: "gamepad", Icon: Gamepad2 },
    { title: "Бар", image: "bar", Icon: Coffee },
];

function SteeringWheel() {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
        <circle cx="12" cy="12" r="9.5" /><circle cx="12" cy="12" r="2" />
        <path d="M3 10Q12 7 21 10M3 12Q10 13 10 21M21 12Q14 13 14 21" />
    </svg>;
}

export default function Intro({ paused, setPaused, preview }: {paused: boolean; setPaused: (p: boolean) => void; preview: () => void}) {
    const [index, setIndex] = useState(0);
    const section = useRef<HTMLElement>(null);
    const inView = useInView(section, { amount: .45 });
    const [manual, setManual] = useState(false);
    const reduce = useReducedMotion();
    const auto = !reduce && !manual && !paused && inView;
    const chosen = exhibits[index];
    return (
        <section ref={section} className={css.hero} id="top" aria-labelledby="gift-head" data-slide={chosen.image}>
            <div className={css.wrap}>
                <header className={css.header}>
                    <a href="/" aria-label="CyberX Новокосино, главная">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/logo new.png" className={css.logo} alt="CyberX Community" />
                    </a>
                    <nav aria-label="О сертификате">
                        <a href="#studio">Конструктор</a>
                        <a href="#how">Как подарить</a>
                        <a href="#places">Зоны клуба</a>
                        <a href="#ideas">Идеи подарков</a>
                        <a href="#faq">Вопросы</a>
                        <a href="#club">Адрес</a>
                    </nav>
                    <a href={telegramHelpUrl()} className={css.chat} target="_blank" rel="noopener noreferrer">
                        <Send size={16}/> Написать в клуб
                    </a>
                </header>
                <div className={css.heroGrid}>
                    <div className={css.headline}>
                        <h1 id="gift-head">
                            <span>Подарочный</span>{" "}<span>сертификат</span>
                            <span className={css.subtitle}> в компьютерный клуб CyberX Новокосино</span>
                        </h1>
                        <p>От 1 000 ₽ на ПК, комнаты, автосимуляторы, PS5 и бар.</p>
                    </div>
                    <Specimen paused={paused} image={chosen.image} />
                    <div className={css.heroActions}>
                        <a className={css.action} href="#studio" data-track="cert_drop_start">Собрать сертификат <ArrowRight /></a>
                        <button className={css.watch} type="button" onClick={preview}><Rotate3D aria-hidden /> Посмотреть сертификат</button>
                    </div>
                </div>
                <div className={css.switcher}>
                    <div role="group" aria-label="Что входит в сертификат" className={css.exhibits}>
                        {exhibits.map(({title, image, Icon}, i) => <button key={image} type="button" aria-pressed={i === index}
                            onClick={() => {setManual(true); setIndex(i); track("cert_drop_showcase", { zone: image });}}>
                            <Icon aria-hidden />{title}
                            {i === index && auto && <i className={css.progress} aria-hidden onAnimationEnd={() => setIndex(value => (value + 1) % exhibits.length)} />}
                        </button>)}
                    </div>
                    <button className={css.pause} aria-label={paused ? "Включить анимацию" : "Приостановить анимацию"}
                        type="button" onClick={() => {if (paused) setManual(false); setPaused(!paused);}}>
                        {paused ? <Play size={16} /> : <Pause size={16} />}
                    </button>
                </div>
            </div>
        </section>
    );
}
