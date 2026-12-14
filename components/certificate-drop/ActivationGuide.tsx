"use client";

import React from "react";
import { ArrowRight, MapPin, Smartphone } from "lucide-react";
import { CLUB_ADDRESS, CLUB_NAME, MAPS_URL, PHONE, PHONE_HUMAN, telegramHelpUrl, track } from "./model";

function Steps({ items }: { items: string[] }) {
    return (
        <ol className="mb-6 mt-5 flex-1 space-y-4">
            {items.map((item, index) => (
                <li key={item} className="flex items-start gap-3">
                    <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#07070a] font-inter text-sm font-bold text-[#00F0FF]">
                        0{index + 1}
                    </span>
                    <span className="pt-1 text-[16px] leading-snug text-[#d3d3de]">{item}</span>
                </li>
            ))}
        </ol>
    );
}

const link = "inline-flex min-h-14 items-center justify-center gap-3 rounded-xl px-4 py-3 font-inter text-[16px] font-bold leading-tight tracking-normal transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00F0FF]";
const column = "flex flex-col border-t border-white/20 pt-6";

export default function ActivationGuide({ title = "Как активировать промокод", forRecipient = false }: { title?: string; forRecipient?: boolean }) {
    const signIn = forRecipient
        ? "Войди или зарегистрируйся по номеру телефона."
        : "Войдите или зарегистрируйтесь по номеру телефона.";
    const enterCode = forRecipient ? "Введи промокод" : "Введите промокод";
    return (
        <section className="relative z-[2] bg-[#141419] px-[max(18px,5vw)] py-12 text-left font-inter tracking-[-0.02em] text-white sm:py-20">
            <div className="mx-auto max-w-[1120px]">
                <h2 className="max-w-[22ch] text-balance font-tactic text-[clamp(1.4rem,6.6vw,2.75rem)] font-black uppercase italic leading-[1.08] tracking-[-0.025em]">{title}</h2>
                <p className="mt-4 max-w-[58ch] text-pretty text-[17px] leading-snug text-[#d3d3de] sm:text-xl">
                    {forRecipient
                        ? "Код заработает после подтверждения администратором CyberX Новокосино. Выбери удобный способ активации."
                        : "Отправьте получателю ссылку на подарок. Он сам активирует код после подтверждения администратором CyberX Новокосино."}
                </p>
                <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-[6vw]">
                    <div className={column}>
                        <h3 className="flex items-center gap-3 text-[24px] font-bold leading-tight tracking-[-0.025em]">
                            <Smartphone size={24} className="text-[#ff5981]" aria-hidden /> В приложении
                        </h3>
                        <Steps items={[
                            forRecipient ? `Скачай приложение CyberX и найди клуб ${CLUB_NAME}.` : `Скачайте приложение CyberX и найдите клуб ${CLUB_NAME}.`,
                            signIn,
                            `${enterCode}. Баланс можно использовать для бронирования в приложении.`,
                        ]} />
                        <a
                            href="/download"
                            target="_blank"
                            rel="noopener noreferrer"
                            data-track="click_booking"
                            onClick={() => track("cert_drop_guide_app", { forRecipient })}
                            className={`${link} bg-[#FF2E63] text-[#07070a] hover:bg-[#ff5981]`}
                        >
                            Скачать приложение CyberX
                            <ArrowRight size={20} className="shrink-0" aria-hidden />
                        </a>
                    </div>
                    <div className={column}>
                        <h3 className="flex items-center gap-3 text-[24px] font-bold leading-tight tracking-[-0.025em]">
                            <MapPin size={24} className="text-[#ff5981]" aria-hidden /> В клубе
                        </h3>
                        <Steps items={[
                            `${CLUB_ADDRESS}, второй этаж. Мы открыты круглосуточно.`,
                            `${forRecipient ? "Сядь" : "Сядьте"} за любой свободный ПК. ${signIn}`,
                            `${enterCode}, чтобы пополнить игровой баланс.`,
                        ]} />
                        <a
                            href={MAPS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${link} border border-white/40 hover:border-[#00F0FF] hover:text-[#00F0FF]`}
                        >
                            Открыть на карте
                            <ArrowRight size={20} className="shrink-0" aria-hidden />
                        </a>
                    </div>
                </div>
                <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-white/20 pt-5 text-base">
                    <p className="w-full font-medium md:w-auto">Код пока не работает?</p>
                    <a className="inline-flex min-h-11 items-center whitespace-nowrap font-semibold text-[#00F0FF] underline underline-offset-4 hover:text-white" href={`tel:${PHONE}`}>
                        {PHONE_HUMAN}
                    </a>
                    <a href={telegramHelpUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-semibold text-[#00F0FF] underline underline-offset-4 hover:text-white">
                        Написать в Telegram <ArrowRight size={16} aria-hidden />
                    </a>
                </div>
            </div>
        </section>
    );
}
