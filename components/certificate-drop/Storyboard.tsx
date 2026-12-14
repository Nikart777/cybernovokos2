"use client";

import { ArrowUpRight } from "lucide-react";
import { useInView } from "framer-motion";
import { useRef } from "react";
import actions from "./action.module.css";
import css from "./gift.module.css";
import s from "./storyboard.module.css";

const frames = [
    { title:"Соберите подарок", text:"Выберите обложку и сумму от 1 000 до 20 000 ₽. Добавьте любимое фото и пару слов от себя." },
    { title:"Получите ссылку", text:"Оплатите картой или через СБП. Ссылка и промокод появятся на экране и придут на вашу почту." },
    { title:"Вручите сюрприз", text:"Отправьте подарок по почте или ссылкой. Получатель откроет кейс и увидит код. Активировать его можно после подтверждения клуба." },
];

function Lettering({ frame }: { frame: number }) {
    return <svg viewBox="0 0 400 225" className={s.draw} aria-hidden fill="none" stroke="#090913" strokeLinejoin="round" strokeLinecap="round">
        <defs>
            <pattern id={`gift-speckle-${frame}`} width="6" height="6" patternUnits="userSpaceOnUse">
                <circle fill="#16121f" stroke="none" cx="3" cy="3" r="1.25" />
            </pattern>
        </defs>
        <g className={s.pop}>
            <path fill="white" strokeWidth="5" d="m93 147-50-38 66 8-38-68 69 37-3-69 45 39 40-47 8 44 85-46-29 69 90-14-55 44 61 24-76 9 23 62-55-23-8 39-41-34-31 31-23-41-75 38 22-46-77 9Z" />
            <path fill={`url(#gift-speckle-${frame})`} stroke="none" d="m105 151-21-26 48 2-23-46 60 34L149 51l51 26 74-43-19 60 85-12-66 37 60 10-49 14 29 44-103-27-33 42-15-41-60 32 21-45Z" />
        </g>
        <g className={s.wind} stroke="#fff" strokeWidth="4">
            <path d="m5 74 68 13M360 37l38-26M31 38l54 35M315 166l84 29M0 192l96-21M356 158l30 9" />
        </g>
        {frame === 0 && <g className={s.main}>
            <g transform="rotate(12 200 112) translate(34 0)" strokeWidth="5">
                <rect x="139" y="33" width="116" height="152" rx="8" fill="#54e9ff"/>
                <rect x="149" y="43" width="96" height="132" rx="4" fill="url(#gift-speckle-0)" strokeWidth="2"/>
            </g>
            <g transform="rotate(-13 192 115)" strokeWidth="5">
                <rect x="125" y="37" width="122" height="160" rx="8" fill="#080810"/>
                <rect x="125" y="30" width="122" height="160" rx="8" fill="#ff4576"/>
                <path d="M127 124 243 83v96q0 8-8 8H132q-5 0-5-8Z" fill="url(#gift-speckle-0)" stroke="none" />
                <path fill="white" d="m143 69 28-4 19 24 24-31 19-1-30 47 29 32-32 6-16-21-23 27-21 2 31-42Z"/>
                <path d="m148 168 75-6" strokeWidth="6"/>
            </g>
        </g>}
        {frame === 1 && <g transform="rotate(-8 205 113)">
            <g className={s.main} strokeWidth="5">
                <path d="M104 79 199 21l101 62v94H104Z" fill="#090912" />
                <g className={s.mail}>
                    <rect x="141" y="25" width="133" height="124" rx="7" fill="white"/>
                    <path d="M174 47h66m-78 16h92m-92 16h50" strokeWidth="6" />
                    <path d="M232 80h22v22h-22z" fill="#ff4879" strokeWidth="3" />
                </g>
                <path d="M104 81 201 138l99-55v101H104Z" fill="#5be8fc"/>
                <path d="M104 81 201 138l99-55v101H104Z" fill="url(#gift-speckle-1)" />
                <path d="M104 184 200 120l100 64Z" fill="#51e6ff" />
                <path d="M102 187h201" strokeWidth="8" />
            </g>
            <g className={s.seal}>
                <path fill="#ff4879" strokeWidth="5" d="M203 157c-15-13-42-34-32-48 7-11 21-11 31 1 12-15 26-10 31 0 9 17-11 30-30 47Z" />
            </g>
        </g>}
        {frame === 2 && <g transform="rotate(8 200 114)" strokeWidth="5">
            <g className={s.main}>
                <path d="m117 91 175-13-1 102-172 13Z" fill="#0b0913"/>
                <path d="m124 108 161-12v72l-159 14Z" fill="#ff497a"/>
                <path d="m128 113 154-13v67l-154 12Z" fill="url(#gift-speckle-2)" stroke="none"/>
                <path d="m184 103 34-4v77l-33 3Z" fill="white"/>
                <g className={s.lid}>
                    <path d="m105 76 189-15 4 43-190 16Z" fill="#ff4879" />
                    <path d="m182 71 33-4 5 43-35 2Z" fill="white"/>
                    <path d="M201 70C122 76 121 18 153 25c15 4 33 17 48 45 13-38 52-74 62-43 9 22-29 37-62 43Z" fill="#ff4879"/>
                    <path d="M180 63c-33-2-42-22-29-21 8 0 24 12 29 21M221 58c10-21 27-32 29-24s-14 19-29 24Z" fill="#fff"/>
                    <rect x="184" y="51" width="34" height="27" rx="8" fill="#ff749d"/>
                </g>
            </g>
        </g>}
        <g className={s.stars} fill="#fff" strokeWidth="3.5">
            <path d="m91 26 7 15 15 4-15 7-7 15-6-15-17-7 17-5Zm217 108 7 18 20 5-18 8-6 21-9-19-19-5 19-9Z"/>
            <path d="m314 3 6 16 16 3-16 7-5 15-7-16-16-4 15-6ZM85 158l5 14 16 5-15 7-3 15-7-15-15-4 13-7Z"/>
        </g>
    </svg>;
}

function Frame({ index }: { index: number }) {
    const ref = useRef<HTMLLIElement>(null);
    const entered = useInView(ref, { once:true, amount:.25 });
    return <li ref={ref} data-live={entered || undefined}>
        <div className={s.scene}>
            <Lettering frame={index} />
            <span className={s.number} aria-hidden>0{index+1}</span>
        </div>
        <h3>{frames[index].title}</h3>
        <p>{frames[index].text}</p>
    </li>;
}

export default function Storyboard() {
    return <section id="how" className={s.story} aria-labelledby="how-title">
        <div className={css.wrap}>
            <div className={css.rowHeading}>
                <h2 id="how-title">Как подарить сертификат</h2>
                <a className={actions.secondary} href="#studio">К конструктору <ArrowUpRight /></a>
            </div>
            <ol className={s.frames}>
                {frames.map((frame, i) => <Frame key={frame.title} index={i} />)}
            </ol>
        </div>
    </section>;
}
