"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { BONUS_AMOUNT, formatRub, GiftConfig } from "./model";
import { MiniCert } from "./HoloCard";
import SadCertificate from "./SadCertificate";
import css from "./gift.module.css";
import s from "./finish.module.css";

type Props = {
    cfg: GiftConfig;
    started: boolean;
    paused: boolean;
    modal: boolean;
    preview: () => void;
};

export default function GiftFinish({cfg, started, paused, modal, preview}: Props) {
    const end = useRef<HTMLElement>(null);
    const [dock, setDock] = useState(false);
    const [cheer, setCheer] = useState(false);
    useEffect(() => {
        const studio = document.getElementById("studio");
        const finish = end.current;
        if (!studio || !finish) return;
        const update = () => setDock(studio.getBoundingClientRect().bottom <= 0 &&
            finish.getBoundingClientRect().top >= window.innerHeight);
        const observer = new IntersectionObserver(update);
        observer.observe(studio);
        observer.observe(finish);
        update();
        return () => observer.disconnect();
    }, []);

    return <>
        {dock && !modal && <aside className={s.dock} aria-label="Ваш сертификат">
            <button type="button" onClick={preview} aria-label="Посмотреть сертификат">
                <MiniCert skin={cfg.skin} image={cfg.image} nominal={cfg.nominal} effect={cfg.effect} label={false} className={s.thumb}/>
                {formatRub(cfg.nominal)}
            </button>
            <a className={css.action} href="#studio">{started ? "Продолжить" : "Собрать"} <ArrowRight /></a>
        </aside>}
        <section id="finish" ref={end} className={s.finish} aria-labelledby="gift-finish">
            <div className={css.wrap}>
                <div className={s.character}>
                    <SadCertificate paused={paused} cheer={cheer} />
                </div>
                <div className={s.copy}>
                    <h2 id="gift-finish">Уже уходите?</h2>
                    <p><strong>{BONUS_AMOUNT} бонусов</strong> в подарок</p>
                    <a className={css.action} href="#studio"
                        onPointerEnter={() => setCheer(true)} onPointerLeave={() => setCheer(false)}
                        onFocus={() => setCheer(true)} onBlur={() => setCheer(false)}>
                        Продолжить оформление <ArrowRight aria-hidden />
                    </a>
                </div>
            </div>
        </section>
    </>;
}
