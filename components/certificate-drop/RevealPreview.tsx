"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { GiftConfig, Rates } from "./model";
import GiftReveal from "./GiftReveal";
import s from "./reveal.module.css";

type Props = {cfg: GiftConfig; rates: Rates; paused: boolean; onClose: () => void; returnLabel: string};

// A second native modal preserves the buyer's scroll position, personal draft and email.
// It does not create an order or put the greeting in a new browser URL.
export default function RevealPreview({ cfg, rates, paused, onClose, returnLabel }: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const node = ref.current!;
        const old = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        node.showModal();
        return () => {
            node.close();
            document.body.style.overflow = old;
        };
    }, []);
    return createPortal(<dialog className={s.dialog} aria-label="Как получатель откроет подарок" ref={ref}
        onCancel={e => {e.preventDefault(); onClose();}}>
        <GiftReveal cfg={cfg} rates={rates} code={null} onReturn={onClose} returnLabel={returnLabel} paused={paused} />
    </dialog>,document.body);
}
