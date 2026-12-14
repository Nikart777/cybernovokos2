import type { Metadata, Viewport } from "next";
import "./globals.css";
import localFont from 'next/font/local';
import { Chakra_Petch, Inter } from 'next/font/google';
import Script from "next/script";
import StickyBar from "@/components/StickyBar";
import BookingModal from "@/components/BookingModal";
import PromoModals from "@/components/PromoModals";
import SchemaMarkup from "@/components/SchemaMarkup";
import ChatBot from "@/components/ChatBot";
import CookieBanner from "@/components/CookieBanner";
import { GOOGLE_MAPS_URL } from "@/lib/googleBusiness";
import { ORG_ID, ORG_LOGO, ORG_NAME, SITE_URL } from "@/lib/organization";

// Локальные шрифты Tactic Sans
const tacticSans = localFont({
    src: [
        { path: './fonts/TacticSansExd-Lgt.woff2', weight: '300', style: 'normal' },
        { path: './fonts/TacticSansExd-Reg.woff2', weight: '400', style: 'normal' },
        { path: './fonts/TacticSansExd-Bld.woff2', weight: '700', style: 'normal' },
        { path: './fonts/TacticSansExd-Blk.woff2', weight: '900', style: 'normal' },
        { path: './fonts/TacticSansExd-Ult.woff2', weight: '950', style: 'normal' },
    ],
    variable: '--font-tactic'
});

const chakra = Chakra_Petch({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-chakra'
});

const inter = Inter({
    subsets: ['latin', 'cyrillic'],
    variable: '--font-inter'
});

export const viewport: Viewport = {
    themeColor: '#050505',
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
};

export const metadata: Metadata = {
    metadataBase: new URL('https://cyberx-novokosino.ru'),
    title: {
        default: "CyberX Новокосино | Официальный сайт клуба | Цены, Промокоды, RTX 5070",
        template: "%s | CyberX Новокосино"
    },
    description: "Ищете компьютерный клуб в Новокосино (Москва)? ✅ Забирай промокод на первое посещение! ⚡ Топовые игровые ПК на RTX 5070, мониторы 400 Гц. 📍 ул. Новокосинская, 32. 🕒 Работаем 24/7. Смотреть цены...",
    keywords: [
        "компьютерный клуб",
        "компьютерный клуб москва",
        "колизеум компьютерный клуб",
        "компьютерный клуб цены",
        "компьютерный клуб рядом",
        "coliseum компьютерный клуб",
        "компьютерный клуб колизей",
        "пк клуб",
        "ps5 клуб",
        "cyber x",
        "кибер х",
        "сайбер икс",
        "киберклуб вао",
        "симрейсинг",
        "автосимулятор москва"
    ],
    authors: [{ name: "CyberX Novokosino" }],
    creator: "CyberX Novokosino",
    publisher: "CyberX Novokosino",
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    openGraph: {
        type: "website",
        locale: "ru_RU",
        url: "https://cyberx-novokosino.ru",
        title: "CYBERX НОВОКОСИНО | Компьютерный клуб",
        description: "Круглосуточный компьютерный клуб у метро Новокосино: RTX 5070, PS5 и четыре автосимулятора MOZA.",
        siteName: "CyberX Новокосино",
        images: [{
            url: "/og-image.jpg",
            width: 1200,
            height: 630,
            alt: "CyberX Новокосино"
        }],
    },
    twitter: {
        card: "summary_large_image",
        title: "CYBERX НОВОКОСИНО | Компьютерный клуб",
        description: "Ищете компьютерный клуб в Новокосино? Забирай промокод на первое посещение! Топовые ПК на RTX 5070.",
        images: ["/og-image.jpg"],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: {
        yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || 'cd200b561d2e01f0',
        google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || 'IZVh2DMG0VJFUAK_GWOa5xpAq8v1PoooDPuaRl8O2RM',
    },
    icons: {
        icon: [
            { url: '/favicon.ico', sizes: 'any' },
            // Яндекс берёт иконку для выдачи только в SVG или 120×120.
            { url: '/icon-120.png', sizes: '120x120', type: 'image/png' },
            { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
        apple: [
            { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        ],
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const businessSchema = {
        "@context": "https://schema.org",
        "@type": "InternetCafe",
        "@id": ORG_ID,
        // Имя как в карточках Яндекса, Google и 2ГИС: так сеть называет все свои клубы (в Москве их 27).
        "name": ORG_NAME,
        // Имена именно этого клуба: сайт, Telegram, страница клуба на cyberxcommunity.ru.
        "alternateName": ["CyberX Новокосино", "CyberX Novokosino", "CyberX Новокосинская", "Компьютерный клуб CyberX Новокосино"],
        // Факты для ответов нейросетей. Числа — из Langame (/api/club-status) и data/prices.json.
        "description": "Круглосуточный компьютерный клуб у метро Новокосино: общий зал на 15 ПК с RTX 4060, Solo-комнаты с RTX 5070 и мониторами до 400 Гц, Duo-комната, Bootcamp и VIP Bootcamp на 5 мест, две зоны PS5, четыре автосимулятора MOZA R12 и бар. Час игры — от 150 ₽.",
        "image": [
            "https://cyberx-novokosino.ru/og-image.jpg",
            "https://cyberx-novokosino.ru/zones/common-6.webp",
            "https://cyberx-novokosino.ru/zones/sim-1.webp"
        ],
        "logo": ORG_LOGO,
        "url": `${SITE_URL}/`,
        "telephone": "+79851289538",
        // Цена 1 часа: от общего зала днём в будни до автосимулятора в выходные (data/prices.json).
        "priceRange": "150–850 ₽ за час",
        "currenciesAccepted": "RUB",
        // Как в карточке Яндекса.
        "paymentAccepted": "Наличные, банковская карта, QR-код, СБП",
        "address": {
            "@type": "PostalAddress",
            "streetAddress": "ул. Новокосинская, 32, 2 этаж",
            "addressLocality": "Москва",
            "postalCode": "111672",
            "addressCountry": "RU"
        },
        "geo": {
            "@type": "GeoCoordinates",
            "latitude": 55.741887,
            "longitude": 37.867172
        },
        "hasMap": GOOGLE_MAPS_URL,
        // Районы, под которые написаны гео-страницы /kompyuterny-klub/*
        "areaServed": [
            { "@type": "Place", "name": "Новокосино" },
            { "@type": "City", "name": "Реутов" },
            { "@type": "Place", "name": "Косино-Ухтомский" },
            { "@type": "Place", "name": "Выхино-Жулебино" },
            { "@type": "Place", "name": "Новогиреево" },
            { "@type": "Place", "name": "Перово" }
        ],
        "openingHoursSpecification": {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday"
            ],
            "opens": "00:00",
            "closes": "23:59"
        },
        // Полные адреса карточек, а не короткие ссылки: oid Яндекса и CID Google отличают этот клуб
        // от остальных московских «CyberX Community».
        "sameAs": [
            "https://yandex.ru/maps/org/cyberx_community/98831858695/",
            GOOGLE_MAPS_URL,
            "https://2gis.ru/moscow/firm/70000001084078599",
            "https://cyberxcommunity.ru/kluby/rossiya/moskva/novokosinskaya.html",
            "https://t.me/CyberXNovokos",
            "https://t.me/cyberxn32",
            "https://vk.com/club224403383",
            "https://www.tiktok.com/@cyberxnovokosino"
        ],
        // Это сеть, а не клуб: отличается описанием и сайтом, иначе выглядит как ссылка клуба на себя.
        "parentOrganization": {
            "@type": "Organization",
            "name": "CyberX Community",
            "alternateName": "CyberX",
            "description": "Сеть компьютерных клубов",
            "url": "https://cyberxcommunity.ru/"
        }
    };

    // Имя сайта в выдаче Google: организация называется «CyberX Community», а сайт — «CyberX Новокосино».
    const websiteSchema = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        "url": `${SITE_URL}/`,
        "name": "CyberX Новокосино",
        "alternateName": ["CyberX Novokosino", "cyberx-novokosino.ru"],
        "inLanguage": "ru",
        "publisher": { "@id": ORG_ID }
    };

    return (
        <html lang="ru" className={`${tacticSans.variable} ${chakra.variable} ${inter.variable}`}>
            <head>
                <SchemaMarkup schema={businessSchema} />
                <SchemaMarkup schema={websiteSchema} />

                {/* Discovery for LLMs */}
                <link rel="llms" href="/llms.txt" />

                {/* Resource Hints for Performance */}
                <link rel="preconnect" href="https://mc.yandex.ru" />
                <link rel="dns-prefetch" href="https://mc.yandex.ru" />
                <link rel="preconnect" href="https://www.googletagmanager.com" />
                <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

                {/* Google Analytics (GA4) */}
                <Script
                    src="https://www.googletagmanager.com/gtag/js?id=G-T6L6MKR798"
                    strategy="afterInteractive"
                />
                <Script id="google-analytics" strategy="afterInteractive">
                    {`
            if (location.hostname === 'cyberx-novokosino.ru' || location.hostname === 'www.cyberx-novokosino.ru') {
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            var giftPath = location.pathname.split('/');
            var giftView = giftPath[1] === 'certificate';
            var giftSection = ['order', 'g'].includes(giftPath[2]) ? '/' + giftPath[2] : '';
            gtag('config', 'G-T6L6MKR798', giftView ? {
                page_location: location.origin + '/certificate' + giftSection,
                page_title: 'Сертификаты CyberX' + giftSection
            } : {});
            }
          `}
                </Script>

                {/* Yandex.Metrika counter - Exact Code */}
                <script
                    type="text/javascript"
                    dangerouslySetInnerHTML={{
                        __html: `
    if (location.hostname === 'cyberx-novokosino.ru' || location.hostname === 'www.cyberx-novokosino.ru') {
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=105894251', 'ym');

    // Gift URLs can carry names, wishes and private order links.
    var route = location.pathname.split('/');
    var gift = route[1] === 'certificate';
    var section = ['order','g'].includes(route[2]) ? '/' + route[2] : '';
    ym(105894251, 'init', {
        ssr:true, webvisor:!gift, clickmap:!gift, referrer: document.referrer,
        url: gift ? location.origin + '/certificate' + section : location.href,
        title: gift ? 'Сертификаты CyberX' + section : document.title,
        accurateTrackBounce:true, trackLinks:!gift
    });
    }
                        `
                    }}
                />
                <noscript><div><img src="https://mc.yandex.ru/watch/105894251" style={{ position: 'absolute', left: '-9999px' }} alt="" /></div></noscript>
                {/* /Yandex.Metrika counter */}

                {/* События кликов для GA4 и Метрики: звонок, Telegram, карты, отзыв в Google, бронь */}
                <Script id="cx-click-tracking" strategy="afterInteractive">
                    {`
    (function () {
        var YM_ID = 105894251;
        function send(name, params) {
            params = params || {};
            try { if (typeof window.gtag === 'function') window.gtag('event', name, params); } catch (e) {}
            try { if (typeof window.ym === 'function') window.ym(YM_ID, 'reachGoal', name, params); } catch (e) {}
        }
        window.cxTrack = send;
        window.addEventListener('open-booking', function () { send('open_booking'); });
        document.addEventListener('click', function (e) {
            if (location.pathname.indexOf('/admin') === 0) return;
            var t = e.target;
            if (!t || !t.closest) return;
            var a = t.closest('a[href]');
            if (!a) return;
            var track = a.getAttribute('data-track');
            if (track) return send(track);
            var h = a.getAttribute('href') || ''; if (/booking\.langame\.ru/.test(h)) return send('click_booking', { method: 'web' });
            if (/^\\/download(\\/|\\?|$)/.test(h) || /appmetrica\\.yandex|apps\\.apple\\.com|play\\.google\\.com|rustore\\.ru/.test(h)) return send('click_booking', { method: 'app' });
            if (h.indexOf('tel:') === 0) return send('click_phone');
            if (/t\\.me\\//.test(h)) return send('click_telegram');
            if (/writereview/.test(h)) return send('click_review_google');
            if (/google\\.[a-z.]+\\/maps|maps\\.google\\./.test(h)) return send('click_map', { map: 'google' });
            if (/yandex\\.ru\\/maps/.test(h)) return send('click_map', { map: 'yandex' });
            if (/2gis/.test(h)) return send('click_map', { map: '2gis' });
        }, true);
    })();
                    `}
                </Script>
            </head>
            <body className="bg-[#050505] text-white selection:bg-[#FF2E63] selection:text-white antialiased overflow-x-clip">
                {children}

                {/* Глобальные UI компоненты */}
                <StickyBar />
                <ChatBot />
                <BookingModal />
                <PromoModals />
                <CookieBanner />
            </body>
        </html>
    );
}
