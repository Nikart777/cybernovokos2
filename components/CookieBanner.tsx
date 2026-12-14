"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Cookie } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function CookieBanner() {
    const pathname = usePathname();
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem("cookie-consent");
        if (!consent) {
            // Show banner after a short delay
            const timer = setTimeout(() => setIsVisible(true), 1500);
            return () => clearTimeout(timer);
        }
    }, []);

    const acceptCookies = () => {
        localStorage.setItem("cookie-consent", "accepted");
        setIsVisible(false);
    };

    if (pathname?.startsWith("/menu")) return null;

    if (pathname === "/certificate" || pathname?.startsWith("/certificate/")) {
        if (!isVisible) return null;
        const host = document.getElementById("gift-cookie");
        const notice = (
            <aside className={`${host ? "mx-auto" : "fixed bottom-2 left-2 right-2 z-[90] mx-auto"} flex max-w-lg items-center gap-3 rounded-lg border border-white/20 bg-[#141419] px-3 py-1 font-inter text-[12px] leading-snug text-white shadow-lg`} aria-label="Файлы cookie">
                <p className="flex-1">Мы используем cookie. <Link className="text-[#65edff] underline" href="/legal/privacy">Подробнее</Link></p>
                <button type="button" className="min-h-10 font-semibold text-[#65edff]" onClick={acceptCookies}>Согласен</button>
                <button type="button" className="grid h-10 w-9 place-items-center" aria-label="Закрыть уведомление о cookie" onClick={() => setIsVisible(false)}><X size={17} /></button>
            </aside>
        );
        return host ? createPortal(notice, host) : notice;
    }

    return (
        <AnimatePresence initial={false}>
            {isVisible && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className="fixed bottom-24 left-3 right-3 md:bottom-8 md:left-8 md:right-auto md:max-w-md z-[90]"
                >
                    <div className="bg-[#141414] shadow-border rounded-2xl p-4 md:p-5 shadow-2xl relative overflow-hidden group">
                        {/* Glow effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#FF2E63]/10 to-[#00F0FF]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        <button
                            onClick={() => setIsVisible(false)}
                            className="absolute top-2 right-2 flex h-10 w-10 items-center justify-center text-white/40 hover:text-white active:scale-[0.96] transition-[transform,color] duration-150 ease-out"
                            aria-label="Close cookie notice"
                        >
                            <X size={18} />
                        </button>
                        
                        <div className="flex items-start gap-3 md:gap-4 relative z-10">
                            <div className="p-2.5 md:p-3 bg-white/5 rounded-xl text-[#00F0FF] shrink-0">
                                <Cookie size={22} />
                            </div>
                            <div className="flex-1 pr-8 md:pr-6">
                                <h2 className="font-chakra font-bold text-white mb-1">Мы используем Cookie</h2>
                                <p className="text-white/60 text-xs font-inter mb-4 leading-relaxed text-pretty">
                                    Продолжая использовать сайт, вы соглашаетесь с нашей{' '}
                                    <Link href="/legal/privacy" className="text-[#FF2E63] hover:underline underline-offset-2">
                                        Политикой конфиденциальности
                                    </Link>
                                    {' '}и использованием файлов cookie для улучшения работы сайта.
                                </p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={acceptCookies}
                                        className="min-h-10 px-5 py-2 bg-white text-black font-chakra font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-[#FF2E63] hover:text-white active:scale-[0.96] transition-[transform,background-color,color] duration-150 ease-out"
                                    >
                                        Согласен
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
