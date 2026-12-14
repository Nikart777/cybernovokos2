"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import css from "./gift.module.css";
import Studio from "./Studio";
import CardViewer from "./CardViewer";
import GiftFinish from "./GiftFinish";
import GiftReveal from "./GiftReveal";
import RevealPreview from "./RevealPreview";
import Checkout from "./Checkout";
import Intro from "./IntroScroll";
import { Club, Faq, Ideas, type GiftIdea } from "./Sections";
import Storyboard from "./Storyboard";
import ClubScenes from "./ClubScenes";
import { cardEffect, configToQuery, GiftConfig, Rates, track } from "./model";

type Props = { initial: GiftConfig; rates: Rates; mode: "studio" | "gift"; startAtStudio?: boolean };

export default function CertificateDrop({ initial, rates, mode, startAtStudio = false }: Props) {
    const [cfg, setCfg] = useState(initial);
    const [idea, setIdea] = useState<GiftIdea>();
    const [step, setStep] = useState(0);
    const [completed, setCompleted] = useState(0);
    const [editing, setEditing] = useState(false);
    const draft = `${step}.${completed}.${Number(editing)}`;
    const [paused, setPaused] = useState(false);
    const [opening, setOpening] = useState(false);
    const [preview, setPreview] = useState(false);
    const [checkout, setCheckout] = useState<string | null>(null);
    const touched = useRef(false);
    // Native section links can create a history entry with a null state.
    // Keep the original route state when updating a draft after such a jump.
    const routeState = useRef<unknown>(null);
    useEffect(() => {
        routeState.current = window.history.state;
        const saved = new URLSearchParams(location.search).get("draft");
        if (saved && /^[0-6]\.\d{1,2}\.[01]$/.test(saved)) {
            const [current, done, edit] = saved.split(".").map(Number);
            setStep(current);
            setCompleted(done & 63);
            setEditing(!!edit && current < 6);
            touched.current = true;
        }
    }, []);

    const update = useCallback((patch: Partial<GiftConfig>) => {
        setCfg(c => {
            const next = { ...c, ...patch };
            next.effect = cardEffect(next.effect, next.nominal)?.id;
            return next;
        });
        if (!touched.current) {
            touched.current = true;
            track("cert_drop_edit", { field: Object.keys(patch)[0] });
        }
    }, []);

    useEffect(() => {
        if (mode !== "studio" || (!touched.current && step === 0 && !completed)) return;
        const id = window.setTimeout(() => {
            const url = new URL(window.location.href);
            url.search = configToQuery(cfg, {draft});
            if (!url.hash) url.hash = "studio";
            const state = window.history.state ?? routeState.current;
            if (state) window.history.replaceState(state, "", url);
            else History.prototype.replaceState.call(window.history, null, "", url);
        }, 220);
        return () => window.clearTimeout(id);
    }, [cfg, mode, draft, step, completed]);

    useEffect(() => {
        if (mode === "studio" && (startAtStudio || window.location.hash === "#studio")) {
            document.getElementById("studio")?.scrollIntoView({ block: "start", behavior: "instant" });
        }
    }, [mode, startAtStudio]);

    const choose = (patch: Partial<GiftConfig>, place: string, plan?: GiftIdea) => {
        setIdea(plan);
        update(patch);
        setEditing(false);
        setStep(patch.nominal ? 2 : 1);
        track("cert_drop_pick", { place });
        requestAnimationFrame(() => {
            const studio = document.getElementById("studio");
            studio?.focus({ preventScroll: true });
            studio?.scrollIntoView({ block: "start" });
        });
    };
    const showPreview = () => {
        const field = document.querySelector<HTMLInputElement>("[data-gift-nominal]");
        if ((!field || field.reportValidity()) && !document.querySelector('#studio [aria-busy="true"]')) setPreview(true);
    };
    const showOpening = () => {
        const field = document.querySelector<HTMLInputElement>("[data-gift-nominal]");
        if ((field && !field.reportValidity()) || document.querySelector('#studio [aria-busy="true"]')) return;
        track("cert_drop_preview_start", {place: checkout ? "checkout" : preview ? "card" : "studio"});
        setOpening(true);
    };
    const buy = (place: string) => {
        const amount = document.querySelector<HTMLInputElement>("[data-gift-nominal]");
        if (amount && !amount.reportValidity()) return;
        track("cert_drop_buy_open", { place, nominal: cfg.nominal });
        setPreview(false);
        setCheckout(place);
    };

    if (mode === "gift") return <GiftReveal cfg={cfg} rates={rates} code={null} />;
    return (
        <MotionConfig reducedMotion={paused ? "always" : "user"}>
            <div className={css.page} data-paused={paused || undefined}>
                <main>
                    <Intro paused={paused} setPaused={setPaused} preview={showPreview} />
                    <div id="gift-cookie" />
                    <Studio idea={idea} cfg={cfg} update={update} step={step} setStep={setStep} paused={paused}
                        completed={completed} setCompleted={setCompleted} editing={editing} setEditing={setEditing}
                        rates={rates} onPreview={showPreview} onOpening={showOpening} onBuy={buy} />
                    <Storyboard />
                    <ClubScenes />
                    <Ideas rates={rates} choose={choose} />
                    <Faq />
                    <GiftFinish cfg={cfg} started={step > 0 || cfg !== initial || startAtStudio}
                        paused={paused} modal={opening || preview || checkout !== null} preview={showPreview} />
                </main>
                <Club />
                {preview && <CardViewer onOpening={showOpening} cfg={cfg} onClose={() => setPreview(false)} paused={paused} />}
                <Checkout onOpening={showOpening} cfg={cfg} open={checkout !== null} place={checkout ?? ""} onClose={() => setCheckout(null)} />
            </div>
            {opening && <RevealPreview cfg={cfg} rates={rates} paused={paused} onClose={() => setOpening(false)}
                returnLabel={checkout ? "К оформлению" : preview ? "К сертификату" : "В конструктор"} />}
        </MotionConfig>
    );
}
