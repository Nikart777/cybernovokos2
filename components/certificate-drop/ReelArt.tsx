import { memo, type ReactNode } from "react";

const ink = "#0b091b";
const white = "#fffcf4";
const ice = "#53f7ff";
const pink = "#ff397b";
const gold = "#ffda39";

// Draw each panel once. The moving strip only carries local <use> references.
export default memo(function ReelArt({ prefix }: { prefix: string }) {
    const key = (name: string) => prefix + "-" + name;
    const ref = (name: string) => "#" + key(name);
    const dots = "url(" + ref("dots") + ")";
    const panel = (name: string, base: string, light: string, scene: ReactNode) => (
        <g id={key(name)}>
            <path fill={base} d="M0 0H200V264H0z" />
            <use href={ref("rays")} fill={light} />
            <path fill={dots} d="M0 0H200V30L0 109ZM0 162L200 85V264H0Z" />
            <g stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{scene}</g>
            <path fill={ink} d="M0 216L200 198V264H0z" />
            <path fill={light} d="M0 213L118 204L0 219ZM0 255L200 250V264H0z" />
            <path fill={ink} d="M134 264L145 250H152L141 264ZM147 264L158 250H165L154 264ZM160 264L171 250H184L173 264Z" />
        </g>
    );

    return (
        <svg width="0" height="0" aria-hidden focusable="false" style={{ position: "absolute" }}>
            <defs>
                <pattern id={key("dots")} width="9" height="9" patternUnits="userSpaceOnUse" fill={ink} opacity=".45">
                    <circle cx="2" cy="2" r="1.65" /><circle cx="6.5" cy="6.5" r="1.65" />
                </pattern>
                <path id={key("rays")} d="M97 107L-10 43V12L88 89L41 0H70L97 85L104 0H118L106 89L166 0H205L116 95L205 49V71L109 106L205 105V149L116 116L201 183V215L106 125L127 222H79L93 127L0 208V178L84 119L0 151V126L84 110L0 98V71Z" />
                <path id={key("shine")} fill={white} stroke={ink} strokeWidth="2.5" d="M0-19L4-4L15 0L4 4L0 19L-4 4L-15 0L-4-4Z" />
                <g id={key("screen")}>
                    <path fill={ink} d="M-7 16H7L9 32L27 36H-27L-9 32Z" />
                    <rect x="-45" y="-32" width="90" height="55" rx="4" fill="currentColor" />
                    <path fill={ink} stroke="none" d="M-41 17L-23-6L-14 3L6-23L31 7L42-4V19H-41Z" />
                    <path fill={white} stroke="none" d="M-38-25H-17L-38-4ZM-13-25H-7L-29-3Z" />
                </g>
                <g id={key("pad")}>
                    <path fill="currentColor" d="M-52-30Q-73-28-76 25Q-77 53-61 47L-34 19H34L61 47Q78 52 76 25Q73-28 52-30Z" />
                    <path fill={ink} stroke="none" d="M-38-30H38L29-14L40 11L61 47L30 21H-30L-61 47L-40 11L-29-14Z" />
                    <path fill="#38315d" d="M-29-28H29L22-6H-22Z" />
                    <path fill={ink} strokeWidth="2" d="M-54-16H-47V-9H-40V-2H-47V5H-54V-2H-61V-9H-54Z" />
                    <g strokeWidth="2">
                        <circle cx="51" cy="-15" r="4" fill={pink} /><circle cx="61" cy="-5" r="4" fill={ice} />
                        <circle cx="41" cy="-5" r="4" fill={gold} /><circle cx="51" cy="5" r="4" fill={pink} />
                        {[-21, 21].map(x => <circle key={x} cx={x} cy="10" r="9" fill="#534d78" stroke={ice} />)}
                    </g>
                    <path stroke={white} strokeWidth="3" d="M-68 3L-65-9M51-24L61-21" />
                </g>
                <g id={key("fist")}>
                    <path fill="currentColor" d="M-14 107L36 91L54 69L83 67L96 78L98 117L70 135L45 133L-8 177Z" />
                    <path fill={ink} d="M-8 91L37 85L58 140L-8 201Z" />
                    <path fill="currentColor" d="M16 91L35 87L53 139L40 152Z" />
                    <path fill="none" d="M69 85L94 84M74 101L96 99M76 116L94 114M48 99L58 86L70 85L58 109" />
                    <path fill={white} stroke="none" d="M57 74H80L86 79H55ZM25 94L32 92L40 117Z" />
                </g>
                <g id={key("player")}>
                    <path fill={ink} d="M-14 13Q-26 8-21-19L-28-21L-15-29L-19-37L-6-33L5-42L7-34L24-37L20-24Q28-1 14 13L16 23H-16Z" />
                    <path fill="currentColor" d="M-50 86L-45 38L-37 27L-15 19L0 25L15 19L37 27L45 38L50 86Z" />
                    <path fill={ink} stroke="none" d="M-44 36L-21 56L-26 86H-50ZM44 36L21 56L26 86H50ZM-19 31L0 39L19 31L0 54Z" />
                    <path fill="none" stroke="currentColor" strokeWidth="4" d="M-22-5C-22-43 22-43 22-5" />
                    <path stroke="currentColor" strokeWidth="8" d="M-23-6V6M23-6V6" />
                    <path stroke={white} strokeWidth="3" d="M-33 32L-23 37M33 32L23 37" />
                </g>

                {panel("hall", "#1748e2", ice, <>
                    <path fill={ink} d="M0 0L77 50L-4 13ZM108-3L126 53L121-2ZM200 7L149 50L200 25ZM0 137L200 124V223H0Z" />
                    <use href={ref("screen")} color={pink} transform="translate(171 105) rotate(5) scale(1.05)" />
                    <use href={ref("screen")} color={ice} transform="translate(74 93) rotate(-8) scale(1.69)" />
                    <path fill={gold} d="M95 27L52 86H78L59 128L119 66H89L115 27Z" />
                    <path fill="#5447aa" d="M4 169L132 150L166 180L4 209Z" />
                    <path fill="none" stroke={ice} strokeWidth="5" strokeDasharray="7 6" d="M16 176L125 159M17 187L136 168M19 198L147 176" />
                    <path fill={pink} d="M164 151C176 132 190 139 196 160Q201 182 181 181Q162 177 164 151Z" />
                    <path fill="none" d="M165 160L194 154M177 152L175 143" />
                    <use href={ref("shine")} transform="translate(158 36)" />
                </>)}

                {panel("ps5", "#6c28ce", "#f169ff", <>
                    <path fill={ink} d="M0 128L82 81L78 111L200 68V99L114 136L119 109L0 163Z" />
                    <path fill={gold} d="M-5 135L93 90L92 113L209 66L110 132L112 108Z" />
                    <use href={ref("pad")} color={ice} transform="translate(80 58) rotate(-19) scale(.9)" />
                    <use href={ref("pad")} color={white} transform="translate(113 145) rotate(14) scale(1.05)" />
                    <use href={ref("shine")} transform="translate(174 41) scale(1.25)" />
                    <use href={ref("shine")} transform="translate(23 169)" />
                </>)}

                {panel("duo", "#c52c80", "#ff76a0", <>
                    <path fill="#1146ad" stroke="none" d="M135 0H200V222H80L108 155L90 159L112 78L90 80Z" />
                    <path fill={ice} stroke="none" d="M140 0L101 90L200 32V57L128 94L200 78V102L127 109L200 183V213L112 128L139 218H82Z" />
                    <use href={ref("screen")} color={pink} transform="translate(29 170) rotate(12) scale(1.4)" />
                    <use href={ref("screen")} color={ice} transform="translate(171 170) rotate(-12) scale(1.4)" />
                    <path fill={gold} d="M98 54L121 15L117 65L154 49L133 96L164 123L125 124L124 170L100 136L69 178L79 119L32 122L69 89L34 44L85 64L79 34Z" />
                    <use href={ref("fist")} color={pink} />
                    <use href={ref("fist")} color={ice} transform="translate(200 0) scale(-1 1)" />
                    <use href={ref("shine")} transform="translate(99 78) scale(.92)" />
                </>)}

                {panel("sim", "#fb3b42", "#ff9635", <>
                    <circle cx="122" cy="68" r="47" fill={gold} />
                    <path fill={ink} d="M0 26L26 55V40H42V63H64V72H82V89H128V74H146V57H161V36H182V14H201V103H0Z" />
                    <path fill={white} stroke="none" d="M7 68H21V74H7ZM7 82H21V87H7ZM165 48H174V62H165ZM151 66H157V78H151Z" />
                    <path fill="#30274c" d="M-10 211L89 89H128L208 172V221Z" />
                    <path fill={white} stroke="none" d="M0 150L89 90L0 178ZM200 147L128 90L200 166ZM113 95H118L115 108H107ZM102 116H116L108 153H80Z" />
                    <g transform="translate(102 170) rotate(-18)">
                        <circle r="65" fill="none" strokeWidth="27" /><circle r="65" fill="none" stroke="#514568" strokeWidth="11" />
                        <path stroke={gold} strokeWidth="18" d="M0-65H3" />
                        <path fill={ink} d="M-62-19L0-10L60-19L64 6L20 14L10 65H-10L-20 14L-64 6Z" />
                        <circle r="23" fill="#e8394e" /><circle r="13" fill={ink} />
                        <path stroke={ice} strokeWidth="7" d="M-44-4H-39M39-4H44" />
                    </g>
                    <path stroke={white} strokeWidth="3" d="M4 115L66 91M145 90L200 108" />
                </>)}

                {panel("solo", "#00ab95", "#66ffc3", <>
                    <circle cx="100" cy="103" r="77" fill="#6337b6" />
                    <path stroke="#b48bff" strokeWidth="7" d="M68 100V123M82 86V136M96 70V149M110 91V127M124 79V140" />
                    <g transform="rotate(-13 100 110)">
                        <path d="M26 126V93C26-1 174-1 174 93V126" fill="none" strokeWidth="25" />
                        <path d="M26 96V88C26 6 174 6 174 88V96" fill="none" stroke={white} strokeWidth="12" />
                        {[false, true].map(mirror => (
                            <g key={String(mirror)} transform={mirror ? "translate(200 0) scale(-1 1)" : undefined}>
                                <path fill={ice} d="M13 104L34 88L55 162L35 171Q5 168 13 104Z" />
                                <path fill={ink} d="M26 106L39 104L49 146L29 149Z" />
                                <rect x="34" y="92" width="29" height="78" rx="12" fill="#282343" transform="rotate(-10 48 131)" />
                                <path stroke={pink} d="M41 103L52 157" />
                            </g>
                        ))}
                        <path fill="none" strokeWidth="8" d="M167 145Q163 193 106 188" />
                        <rect x="75" y="175" width="44" height="20" rx="10" fill={pink} />
                    </g>
                    <use href={ref("shine")} transform="translate(27 37)" />
                    <use href={ref("shine")} transform="translate(181 160) scale(.8)" />
                </>)}

                {panel("bootcamp", "#ff6525", "#ffe34a", <>
                    <path fill={ink} d="M0 10L50 65L0 35ZM200 10L150 65L200 35ZM62 0L90 57L80 0ZM138 0L111 57L121 0Z" />
                    <use href={ref("screen")} color={ice} transform="translate(100 80) scale(1.65)" />
                    <use href={ref("player")} color={pink} transform="translate(13 101) scale(.72)" />
                    <use href={ref("player")} color={pink} transform="translate(187 101) scale(.72)" />
                    <use href={ref("player")} color={gold} transform="translate(49 125) scale(.94)" />
                    <use href={ref("player")} color={gold} transform="translate(151 125) scale(.94)" />
                    <use href={ref("player")} color={ice} transform="translate(100 132) scale(1.38)" />
                    <use href={ref("shine")} transform="translate(99 37)" />
                </>)}

                {panel("bar", "#df2770", "#ff96c1", <>
                    <path fill={ice} d="M-9 188L22 111L10 122L18 60L46 108L57 23L95 99L144 73L135 96L203 32L181 129L201 114L191 222Z" />
                    <g transform="translate(111 91) rotate(20)">
                        <path fill={pink} d="M-30-63L30-63L38-50V61L29 72H-30L-38 61V-50Z" />
                        <path fill={white} d="M-32-66H32V-57H-32Z" />
                        <path fill={dots} stroke="none" d="M9-56H34V57H-17Z" />
                        <path stroke={white} strokeWidth="5" d="M-28-43V29" />
                        <path fill={gold} d="M0-37H24L7-10H23L-14 36L-5 4H-21Z" />
                    </g>
                    <g transform="rotate(-7 91 155)">
                        <path fill="#ca5a30" d="M8 135L118 118L169 157L161 191L54 209L10 180Z" />
                        <path fill="#fff3cd" d="M11 167L146 146L165 174L53 196Z" />
                        <path fill="#84e34d" d="M9 150L26 141L41 147L72 129L153 142L171 156L154 170L133 160L119 175L95 165L48 182L29 168L10 170Z" />
                        <path fill={gold} d="M6 138L108 103L167 149L122 153L106 178L80 159L38 166Z" />
                        <path fill="#ffb452" d="M8 122L78 94L167 139V151L46 165L8 138Z" />
                        <path fill="#fff1bd" d="M8 122L78 94L167 139L46 152Z" />
                    </g>
                    <use href={ref("shine")} transform="translate(53 42)" />
                    <use href={ref("shine")} transform="translate(179 110) scale(.7)" />
                </>)}

                {panel("vip", "#5114b5", "#cd64ff", <>
                    <use href={ref("screen")} color={pink} transform="translate(20 129) rotate(9) scale(1.6)" />
                    <use href={ref("screen")} color={pink} transform="translate(180 129) rotate(-9) scale(1.6)" />
                    <path fill={ink} d="M59 197L41 130L46 105L63 94L74 68H126L137 94L154 105L159 130L141 197L162 216H38Z" />
                    <path fill="#573693" d="M70 197L51 120L70 104L80 78H120L130 104L149 120L130 197Z" />
                    <path fill="#26223a" d="M100 121L73 111L82 181L100 191L118 181L127 111Z" />
                    <path fill="none" stroke={ice} d="M56 126L72 174M144 126L128 174M86 89H114" />
                    <path fill={gold} transform="rotate(-9 96 40)" d="M60 62L45 18L79 37L97 7L116 37L149 18L135 62Z" />
                    <path fill={ink} stroke="none" d="M96 26L104 39L98 48L89 40Z" />
                    <path fill={gold} d="M100 126L106 139L120 140L110 150L113 165L100 158L87 165L90 150L80 140L94 139Z" />
                    <use href={ref("shine")} transform="translate(32 58)" />
                    <use href={ref("shine")} transform="translate(158 29) scale(.8)" />
                </>)}
            </defs>
        </svg>
    );
});
