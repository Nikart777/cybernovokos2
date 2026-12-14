import Link from "next/link";
import type { Metadata, Viewport } from "next";
import { ArrowRight } from "lucide-react";
import GiftReveal from "@/components/certificate-drop/GiftReveal";
import { GiftHeader } from "@/components/certificate-drop/DropFooter";
import { PAGE_PATH, PHONE, PHONE_HUMAN } from "@/components/certificate-drop/model";
import { loadRates } from "@/lib/gift-drop/rates";
import { readOrder, UUID_RE } from "@/lib/gift-drop/store";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#07070a", width: "device-width", initialScale: 1, maximumScale: 5 };

function load(id: string) {
    if (!UUID_RE.test(id)) return null;
    const o = readOrder(id);
    return o && o.status === "paid" && o.code ? o : null;
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
    const o = load(params.id);
    const from = o?.cfg.from.trim();
    const title = from ? `${from} дарит тебе подарок в CyberX` : "Тебе подарок в CyberX Новокосино";
    const description = "Открой кейс и посмотри, что внутри: сертификат в компьютерный клуб CyberX Новокосино.";
    return {
        title,
        description,
        referrer: "no-referrer",
        robots: { index: false, follow: false },
        openGraph: { title, description, images: [{ url: "/certificate-drop/cover.jpg", width: 1200, height: 630, alt: "Подарочный сертификат CyberX Новокосино" }] },
    };
}

export default async function GiftPage({ params }: { params: { id: string } }) {
    const o = load(params.id);
    if (!o) {
        return (
            <div className="min-h-[100svh] bg-[#07070a] font-inter text-white">
                <GiftHeader />
                <main className="mx-auto flex min-h-[78svh] max-w-[760px] flex-col items-center justify-center px-5 py-12 text-center">
                    <h1 className="text-balance font-tactic text-[clamp(1.55rem,7.5vw,3.5rem)] font-black uppercase italic leading-[1.04] tracking-[-0.025em]">Подарок пока недоступен</h1>
                    <p className="mt-5 max-w-[42ch] text-pretty text-lg leading-snug text-[#d3d3de]">
                        Проверьте, что ссылка скопирована целиком. Если она не открывается, попросите отправителя проверить оплату и прислать ссылку ещё раз.
                    </p>
                    <a href={`tel:${PHONE}`} className="mt-8 inline-flex min-h-14 flex-wrap items-center justify-center gap-2 rounded-xl bg-[#FF2E63] px-4 py-3 font-bold text-[#07070a] hover:bg-[#ff5981]">
                        Позвонить в клуб <span className="whitespace-nowrap">{PHONE_HUMAN}</span>
                    </a>
                    <Link href={PAGE_PATH} className="mt-3 inline-flex min-h-11 items-center gap-2 text-base font-medium text-[#00F0FF] hover:underline">
                        Собрать свой сертификат <ArrowRight size={17} aria-hidden />
                    </Link>
                </main>
            </div>
        );
    }
    return <GiftReveal cfg={o.cfg} rates={await loadRates()} code={o.code!} />;
}
