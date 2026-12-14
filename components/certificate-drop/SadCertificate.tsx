"use client";

import { useId } from "react";
import s from "./sad-certificate.module.css";

export default function SadCertificate({ paused, cheer }: { paused: boolean; cheer: boolean }) {
    const id = useId();
    const paint = (name: string) => `url(#${id}-${name})`;
    const spark = `#${id}-spark`;

    function eye(x: number) {
        return (
            <g transform={`translate(${x} 230)`}>
                <path d="M-52 2Q-53 54 0 57Q45 57 53 5Z" fill="#030109" />
                <g className={s.lid}>
                    <ellipse rx="51" ry="49" fill={paint("white")} stroke="#020209" strokeWidth="6" />
                    <g className={s.pupil}>
                        <circle cy="-4" r="39" fill={paint("iris")} stroke="#020109" strokeWidth="4" />
                        <circle cy="-10" r="30" fill="#04040d" />
                        <path d="M-30 13Q-5 45 29 12Q4 54-30 13Z" fill="#56f5fa" />
                        <path d="M-28-28Q-7-51 26-28Q-5-41-28-22Z" fill="#7fa7ec" />
                        <ellipse cx="-13" cy="-19" rx="13" ry="10" transform="rotate(-25 -13 -19)" fill="white" />
                        <circle cx="16" cy="10" r="6" fill="white" />
                        <circle cx="25" cy="1" r="2" fill="#defaff" />
                    </g>
                    <g className={s.sad}>
                        <path d="M-41 22Q-26 16-6 28T39 25Q-4 67-41 22Z" fill={paint("water")} opacity=".9" />
                        <path d="M-41 22Q-26 16-6 28T39 25" stroke="#beffff" strokeWidth="2.8" fill="none" />
                        <ellipse cx="-24" cy="28" rx="8" ry="3" transform="rotate(18 -24 28)" fill="white" />
                    </g>
                </g>
            </g>
        );
    }

    return (
        <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 460 510"
            className={s.scene}
            data-paused={paused}
            data-cheer={cheer}
        >
            <defs>
                <linearGradient id={`${id}-foil`} x2=".76" y2="1">
                    <stop stopColor="#0d0a11" />
                    <stop offset=".18" stopColor="#393747" />
                    <stop offset=".31" stopColor="#18151f" />
                    <stop offset=".68" stopColor="#08070e" />
                    <stop offset=".9" stopColor="#24202d" />
                    <stop offset="1" stopColor="#0b0910" />
                </linearGradient>
                <linearGradient id={`${id}-edge`} x2="1" y2=".6">
                    <stop stopColor="#66f8ff" />
                    <stop offset=".24" stopColor="#263a56" />
                    <stop offset=".52" stopColor="#f4ebff" />
                    <stop offset=".8" stopColor="#542e48" />
                    <stop offset="1" stopColor="#ff275f" />
                </linearGradient>
                <linearGradient id={`${id}-red`} x2=".52" y2="1">
                    <stop stopColor="#ff8aa5" />
                    <stop offset=".25" stopColor="#ff1044" />
                    <stop offset=".48" stopColor="#7b002f" />
                    <stop offset=".84" stopColor="#fa0745" />
                    <stop offset="1" stopColor="#ff487a" />
                </linearGradient>
                <radialGradient id={`${id}-shadow`}>
                    <stop stopColor="#000" stopOpacity=".92" />
                    <stop offset="1" stopColor="#000" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`${id}-white`} cx=".4" cy=".45" r=".57">
                    <stop offset=".67" stopColor="white" />
                    <stop offset=".88" stopColor="#d2e9ff" />
                    <stop offset="1" stopColor="#707a96" />
                </radialGradient>
                <linearGradient id={`${id}-iris`} x2=".08" y2="1">
                    <stop stopColor="#101129" />
                    <stop offset=".64" stopColor="#231953" />
                    <stop offset=".96" stopColor="#037ba8" />
                </linearGradient>
                <linearGradient id={`${id}-water`} x1=".2" y1=".1" x2=".58" y2="1">
                    <stop stopColor="#aeffff" />
                    <stop offset=".31" stopColor="#06eafa" />
                    <stop offset=".78" stopColor="#008dda" />
                    <stop offset="1" stopColor="#92fffa" />
                </linearGradient>
                <pattern id={`${id}-raster`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(23)">
                    <circle cx="3" cy="3" r="2" fill="#06020e" />
                </pattern>
                <clipPath id={`${id}-bounds`}>
                    <rect x="89" y="31" width="282" height="395" rx="21" />
                </clipPath>
                <path id={`${id}-spark`} d="M0-24Q2-3 19 0Q2 3 0 24Q-2 3-19 0Q-2-3 0-24Z" />
            </defs>
            <ellipse cx="227" cy="470" rx="191" ry="24" fill={paint("shadow")} />
            <g className={s.lift}>
                <g className={s.float}>
                    <g transform="rotate(-7 230 226)">
                        <rect x="82" y="34" width="292" height="402" rx="24" fill="#040209" stroke="#060309" strokeWidth="8" />
                        <rect x="84" y="34" width="285" height="396" rx="23" fill="none" stroke={paint("edge")} strokeWidth="4" />
                        <rect x="89" y="31" width="282" height="395" rx="21" fill={paint("foil")} stroke={paint("edge")} strokeWidth="3" />
                        <g clipPath={paint("bounds")}>
                            <path fill={paint("red")} d="M31 108H147L237 211 335 108H434L292 251 442 433H312L215 310 103 433H-12L166 244Z" />
                            <path fill="#480422" d="M89 118 188 249 89 399V345L148 248Zm266-10-88 144 106 140-4-79-61-68Z" />
                            <path fill={paint("raster")} d="M78 132 219 236 361 103l28 22v231L298 281l6 88-79-63-90 56 24-141Z" />
                            <path fill="#05020e" d="m93 169 56 41-21-46 93 23L317 142l-6 33 55-13-41 72 38 81-43-8 12 23-61-15-69 42-69-30 9-27-48 12 40-67Z" />
                            <ellipse cx="230" cy="240" rx="178" ry="139" fill={paint("shadow")} />
                            <path fill="white" opacity=".14" d="M80 16h236L92 179Zm13 180L304 56l-61 48Zm137 236 153-104v43Z" />
                            <path fill="none" stroke="#fcf9ff" strokeOpacity=".7" strokeWidth="2" d="M96 124V51Q96 38 109 38h141m114 277v87q0 17-17 17H230" />
                            <path fill="#ffb5c7" d="M90 108h57l38 43-41-39Zm245 0-34 40 36-36h34v-4Zm-82 238 67 72h21l-18 2Z" />
                            <path fill="#02040e" d="m98 343 33-38-33 48Zm0 17 42-48-42 62Zm272-233-29 28 29-19Zm-1 20-31 20 31-13Z" />
                        </g>
                        <image href="/logo new.png" x="143" y="61" width="174" height="27" />
                        {eye(169)}
                        {eye(291)}
                        <g className={s.sad}>
                            <path fill="#08050d" stroke="#020107" strokeWidth="9" strokeLinejoin="round" d="M114 176Q166 174 200 130Q216 126 210 144Q173 189 114 176ZM346 176Q294 174 260 130Q244 126 250 144Q287 189 346 176Z" />
                            <path fill="#f3f5ff" d="M114 176Q166 174 200 130Q216 126 210 144Q173 189 114 176ZM346 176Q294 174 260 130Q244 126 250 144Q287 189 346 176Z" />
                            <path fill="#08050e" stroke="#020107" strokeWidth="9" d="M195 318q35-45 70 0-34-12-70 0Z" />
                            <path fill="white" d="M195 318q35-45 70 0-34-12-70 0Z" />
                            <path fill="#93789c" d="M214 327q15-9 31 0-14-2-31 0Z" />
                        </g>
                        <g className={s.joy}>
                            <path fill="white" stroke="#080613" strokeLinejoin="round" strokeWidth="5" d="M119 169q25-52 82-21-43-3-82 21Zm222 0q-25-52-82-21 43-3 82 21Z" />
                            <path fill="#31091f" stroke="#02010a" strokeWidth="10" d="M176 286q53 21 108 0c-5 68-96 68-108 0Z" />
                            <path fill="white" d="M176 286q53 21 108 0l-7 14q-50 13-94 0Z" />
                            <path fill="#ff3969" d="M198 323q28-29 66-1-30 28-66 1Z" />
                        </g>
                    </g>
                </g>
            </g>
            <g className={s.sad}>
                <g transform="translate(152 271)">
                    <g className={s.drop}>
                        <path fill={paint("water")} stroke="#031427" strokeWidth="3" d="M0-2C-4 14-20 23-20 35a20 20 0 0 0 40 0C20 22 5 15 0-2Z" />
                        <path fill="#98faff" d="M-17 36q1 23 25 14-19 2-25-14Z" />
                        <path fill="white" d="M-2 9c-10 13-17 21-12 26 6 3 5-12 12-26Z" />
                        <circle cx="10" cy="40" r="3" fill="white" />
                    </g>
                </g>
                <g transform="translate(152 467)" fill="#54f4ff">
                    <ellipse rx="51" ry="4" opacity=".48" />
                    <g className={s.splash}>
                        <ellipse rx="48" ry="8" fill="none" stroke="#7cfaff" strokeWidth="2" />
                        <path d="M-22 0q-7-23-23-28 25 2 38 27Zm31 0q25-40 40-32-14 3-24 32Z" />
                        <circle cx="-52" cy="-31" r="4" />
                        <circle cx="54" cy="-40" r="5" />
                    </g>
                </g>
            </g>
            <g className={s.joy} fill="#fff">
                <use href={spark} transform="translate(61 160)" />
                <use href={spark} transform="translate(399 275) scale(1.4)" />
                <use href={spark} fill="#76faff" transform="translate(423 232) scale(.6)" />
                <use href={spark} fill="#ff3768" transform="translate(42 203) scale(.5)" />
            </g>
        </svg>
    );
}
