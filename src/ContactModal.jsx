import React, { useCallback, useEffect, useRef, useState } from "react";
import SlingButton from "./SlingButton";
import wechatQr from "./assets/contact/wechat-qr.png";
import "./ContactModal.css";

/* -------------------------------------------------------------------------
   The contact stage. You pull the pad back and let go; the launch is the whole
   point, so the WeChat code lands after the shot rather than sitting there from
   the start.

   Opened from 「联系我」on the first screen (see ResumeApp for the same wiring).
   ---------------------------------------------------------------------- */

export default function ContactModal({ onClose }) {
    const [sent, setSent] = useState(false);
    // each launch gets its own number, so pulling again replays the flight
    const [shot, setShot] = useState(0);
    const [from, setFrom] = useState({ x: 0, y: 1, dist: 110 });
    const closeRef = useRef(onClose);
    closeRef.current = onClose;
    // Where the pad was dragged to, tracked here because SlingButton's onSend
    // carries no direction. Updated on every move, so it is already current by
    // the time the launch calls onSend.
    const pull = useRef({ x: 0, y: 0, ox: 0, oy: 0, active: false });

    const startPull = useCallback((e) => {
        pull.current = { x: 0, y: 0, ox: e.clientX, oy: e.clientY, active: true };
    }, []);

    const trackPull = useCallback((e) => {
        if (!pull.current.active) return;
        pull.current.x = e.clientX - pull.current.ox;
        pull.current.y = e.clientY - pull.current.oy;
    }, []);

    const endPull = useCallback(() => {
        pull.current.active = false;
    }, []);

    const send = useCallback(() => {
        const { x, y } = pull.current;
        const len = Math.hypot(x, y);
        // A tap has no direction of its own; fall back to sending straight down.
        // Otherwise the image is the projectile: it lands on the side OPPOSITE
        // the pull, which is how a slingshot reads.
        const ux = len < 14 ? 0 : -x / len;
        const uy = len < 14 ? 1 : -y / len;
        // The pad can be pulled a long way now, so the throw scales with it —
        // but never so far that the image leaves the window.
        const reach = typeof window === "undefined" ? 1440 : window.innerWidth;
        const tall = typeof window === "undefined" ? 900 : window.innerHeight;
        const halfW = 120, halfH = 140, margin = 24;
        const roomX = Math.max(0, reach / 2 - halfW - margin);
        const roomY = Math.max(0, tall / 2 - halfH - margin);
        const maxByDir = Math.min(
            ux === 0 ? Infinity : roomX / Math.abs(ux),
            uy === 0 ? Infinity : roomY / Math.abs(uy)
        );
        const dist = Math.min(110 + 240 * Math.min(1, len / 420), maxByDir);
        setFrom({ x: ux, y: uy, dist });
        setSent(true);
        setShot((n) => n + 1);
    }, []);

    const close = useCallback(() => closeRef.current && closeRef.current(), []);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                close();
            }
        };
        window.addEventListener("keydown", onKey);
        const savedScrollY = window.scrollY;
        const prevHtml = document.documentElement.style.overflow;
        const prevBody = document.body.style.overflow;
        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
        return () => {
            window.removeEventListener("keydown", onKey);
            document.documentElement.style.overflow = prevHtml;
            document.body.style.overflow = prevBody;
            if (Math.abs(window.scrollY - savedScrollY) > 1) {
                window.scrollTo(0, savedScrollY);
            }
        };
    }, [close]);

    return (
        <div
            className="contact-stage"
            role="dialog"
            aria-modal="true"
            aria-label="联系陈国炜"
            data-sent={sent ? "1" : "0"}
            onPointerDown={startPull}
            onPointerMove={trackPull}
            onPointerUp={endPull}
            onPointerCancel={endPull}
        >
            <div className="contact-stage__scrim" onClick={close} aria-hidden="true" />

            <button
                type="button"
                className="contact-stage__close"
                onClick={close}
                aria-label="关闭"
            >
                <span aria-hidden="true">✕</span>
            </button>

            <div className="contact-stage__stack">
                {/* The two lines stay mounted (and so keep their space) but go
                    quiet once the shot is away — the image is the payload, not
                    a caption. */}
                <p className={"contact-stage__lead" + (sent ? " is-quiet" : "")}>
                    拉一下，松手
                </p>

                {/* One stage holds both the pad and the code, so the code grows
                    out of the spot the pad was launched from — the same layer,
                    not a second panel on top. */}
                <div className="contact-stage__stage">
                    <div className="contact-stage__sling">
                        <SlingButton
                            onSend={send}
                            padColor="#f5f5f5"
                            iconColor="#18181b"
                            accentColor="#f5f5f5"
                            wellColor="#27272a"
                            bandColor="#52525b"
                            size={60}
                            strokeWidth={3}
                            armAt={56}
                            maxPull={520}
                            launchSpeed={2600}
                            recoil={0.25}
                            flight={210}
                            particles={51}
                            spread={60}
                            axis="any"
                            tapSends
                        />
                    </div>

                    {sent && (
                        <div className="contact-stage__anchor">
                            <div
                                className="contact-stage__card"
                                key={shot}
                                // The code flies from the pad to the spot the shot
                                // lands on, growing as it goes: both the offset and
                                // the scale are animated, so it never jumps.
                                style={{
                                    "--qr-dx": `${Math.round(from.x * from.dist)}px`,
                                    "--qr-dy": `${Math.round(from.y * from.dist)}px`,
                                    "--qr-tilt": `${(from.x * 3).toFixed(2)}deg`,
                                }}
                            >
                                <div className="contact-stage__qr">
                                    <img
                                        src={wechatQr}
                                        alt="陈国炜的微信二维码"
                                        draggable={false}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <p className={"contact-stage__hint" + (sent ? " is-quiet" : "")}>
                    按住往后拉，松手发送 · 也可以直接点一下
                </p>
            </div>

            <p className="contact-stage__foot">
                也可以邮件联系：见简历 · Esc 关闭
            </p>
        </div>
    );
}

/* Mount used on screen 1: anything carrying `data-contact-open` opens this. */
export function ContactApp() {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const onClick = (e) => {
            const trigger = e.target.closest && e.target.closest("[data-contact-open]");
            if (!trigger) return;
            e.preventDefault();
            setOpen(true);
        };
        document.addEventListener("click", onClick);
        return () => document.removeEventListener("click", onClick);
    }, []);
    if (!open) return null;
    return <ContactModal onClose={() => setOpen(false)} />;
}
