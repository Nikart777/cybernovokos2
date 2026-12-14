import Link from "next/link";
import { MapPinned, Send } from "lucide-react";
import { GOOGLE_MAPS_URL } from "@/lib/googleBusiness";
import { CLUB_ADDRESS, MAPS_URL, PAGE_PATH, PHONE, PHONE_HUMAN, telegramHelpUrl } from "./model";
import css from "./gift.module.css";

const NAV = [
    { name: "Главная", href: "/" },
    { name: "Сертификаты", href: PAGE_PATH },
    { name: "Игровые зоны", href: "/#zones" },
    { name: "Цены", href: "/prices" },
    { name: "Автосимуляторы", href: "/simracing" },
    { name: "Контакты", href: "/contacts" },
];

const MAPS = [
    { name: "Яндекс Карты", href: MAPS_URL },
    { name: "2ГИС", href: "https://go.2gis.com/EjmFC" },
    { name: "Google Карты", href: GOOGLE_MAPS_URL },
];

function TelegramIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.53-1.39.52-.46-.01-1.33-.26-1.98-.48-.8-.27-1.43-.42-1.37-.89.03-.25.38-.51 1.03-.78 4.04-1.75 6.73-2.91 8.07-3.48 3.84-1.63 4.63-1.91 5.15-1.92.12 0 .38.03.55.17.14.12.18.28.2.44.02.1.02.21.01.29z" />
        </svg>
    );
}

function TikTokIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
    );
}

const SOCIALS = [
    { name: "Telegram-канал", href: "https://t.me/CyberXNovokos", icon: <TelegramIcon /> },
    { name: "Чат в Telegram", href: "https://t.me/cyberxn32", icon: <TelegramIcon /> },
    { name: "ВКонтакте", href: "https://vk.com/club224403383", icon: <span className="font-inter text-[13px] font-extrabold">VK</span> },
    { name: "TikTok", href: "https://www.tiktok.com/@cyberxnovokosino", icon: <TikTokIcon /> },
];

export function GiftHeader() {
    return (
        <header className={`${css.page} relative z-[3]`}>
            <div className={css.wrap}>
                <div className={css.header}>
                    <Link href="/" aria-label="На главную CyberX Новокосино">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/logo new.png" alt="CyberX Community" className={`${css.logo} !filter-none`} />
                    </Link>
                    <nav aria-label="Клуб">
                        <Link href={PAGE_PATH}>Сертификаты</Link>
                        <Link href="/prices">Цены</Link>
                        <Link href="/contacts">Контакты</Link>
                    </nav>
                    <a className={css.chat} href={telegramHelpUrl()} target="_blank" rel="noopener noreferrer">
                        <Send size={16} aria-hidden /> Написать в клуб
                    </a>
                </div>
            </div>
        </header>
    );
}

export default function DropFooter() {
    return (
        <footer className={`${css.page} ${css.club} relative border-t border-white/20`}>
            <div className={css.wrap}>
                <div className="grid gap-8 md:grid-cols-2 md:gap-12">
                    <div>
                        <span className="text-[13px] font-semibold uppercase tracking-[0.07em] text-[#00F0FF]">Круглосуточно</span>
                        <h2 className="mt-4 text-balance font-tactic text-[clamp(1.6rem,6.5vw,2.7rem)] font-black uppercase italic leading-[1.05] tracking-[-0.025em] md:text-[clamp(1.65rem,3.8vw,2.7rem)]">CyberX Новокосино</h2>
                        <p>
                            {CLUB_ADDRESS}, второй этаж.<br />
                            Вход рядом с DNS у метро Новокосино.
                        </p>
                        <a href={`tel:${PHONE}`} className="mt-4 inline-flex min-h-11 items-center text-xl font-bold text-[#ff5981] hover:underline">
                            {PHONE_HUMAN}
                        </a>
                    </div>
                    <div className="self-end space-y-6">
                        <div>
                            <h3 className="sr-only">Мы на картах</h3>
                            <div className="flex flex-wrap gap-2">
                                {MAPS.map((m) => (
                                    <a
                                        key={m.name}
                                        href={m.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/35 px-3 text-sm font-medium hover:border-[#00F0FF] hover:text-[#00F0FF]"
                                    >
                                        <MapPinned size={16} aria-hidden />
                                        {m.name}
                                    </a>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h3 className="sr-only">Мы в соцсетях</h3>
                            <div className="flex flex-wrap gap-2">
                                {SOCIALS.map((x) => (
                                    <a
                                        key={x.name}
                                        href={x.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={x.name}
                                        title={x.name}
                                        className="grid h-11 w-11 place-items-center rounded-xl border border-white/35 text-white hover:border-[#ff5981] hover:text-[#ff5981]"
                                    >
                                        {x.icon}
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <nav aria-label="Навигация по сайту">
                    {NAV.map((item) => <Link key={item.href} href={item.href}>{item.name}</Link>)}
                    <Link href="/legal/rules">Правила клуба</Link>
                    <Link href="/legal/offer">Оферта</Link>
                    <Link href="/legal/privacy">Конфиденциальность</Link>
                    <span className="text-[#b5b5c3]">© {new Date().getFullYear()} CyberX Новокосино</span>
                </nav>
                <Link href="/" className={`${css.wordmark} !text-white`} aria-label="На главную CyberX">CYBER<span className="text-[#FF2E63]">X</span></Link>
            </div>
        </footer>
    );
}
