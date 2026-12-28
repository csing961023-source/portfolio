import React, { useCallback, useEffect, useState } from "react";
import resumePaper from "./assets/resume/resume-01.webp";
import "./ResumeModal.css";

// Keep the résumé's Three.js dependency out of the main application bundle.
const PaperCrumple = React.lazy(() => import("./PaperCrumple"));

/* -------------------------------------------------------------------------
   The résumé, as a sheet of paper you can pick up and crush. Opened from the
   "联系" / "联系我" links on the first screen.

   The sheet keeps its A4 proportions: the scene is sized from the viewport, and
   the paper is 1240x1754 in the artwork, so width:height stays at that ratio at
   every window size (a stretched résumé is a broken résumé).
   ---------------------------------------------------------------------- */

const PAPER_RATIO = 1240 / 1754;

function usePaperSize() {
    const [size, setSize] = useState(() => measure());
    useEffect(() => {
        const onResize = () => setSize(measure());
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);
    return size;
}

function measure() {
    const vh = typeof window === "undefined" ? 900 : window.innerHeight;
    const vw = typeof window === "undefined" ? 1440 : window.innerWidth;
    // The sheet is draggable anywhere on screen, so the scene it lives in is the
    // whole window; only the paper itself stays at a readable size.
    const height = Math.round(Math.min(720, Math.max(340, vh * 0.66)));
    return {
        width: Math.round(height * PAPER_RATIO),
        height,
        sceneHeight: Math.max(320, vh),
        sceneWidth: Math.max(320, vw),
    };
}

export default function ResumeModal({ onClose }) {
    const { width, height, sceneHeight } = usePaperSize();
    const [flat, setFlat] = useState(false);
    const closeRef = React.useRef(onClose);
    closeRef.current = onClose;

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
        <div className="resume-stage" role="dialog" aria-modal="true" aria-label="陈国炜 平面设计师 简历">
            <div className="resume-stage__scrim" onClick={close} aria-hidden="true" />

            <button
                type="button"
                className="resume-stage__close"
                onClick={close}
                aria-label="关闭简历"
            >
                <span aria-hidden="true">✕</span>
            </button>

            <div className={"resume-stage__sheet" + (flat ? " is-flat" : "")}>
                {flat ? (
                    // A full A4 page shrunk to a sheet is unreadable, so the same
                    // artwork is available at full size, scrollable, with the
                    // crumple kept as the thing you arrive on.
                    <div className="resume-stage__flat">
                        <img src={resumePaper} alt="陈国炜 · 平面设计师 · 简历" draggable={false} />
                    </div>
                ) : (
                    <React.Suspense fallback={
                        <img src={resumePaper} alt="陈国炜 · 平面设计师 · 简历" width={width} height={height} />
                    }>
                        <PaperCrumple
                            src={resumePaper}
                            alt="陈国炜 · 平面设计师 · 简历"
                            width={width}
                            height={height}
                            sceneHeight={sceneHeight}
                            releaseBehavior="restore"
                            crumpleAmount={0.85}
                            crumpleDuration={0.55}
                            releaseDuration={0.4}
                            foldCount={6}
                            foldSharpness={0.6}
                            wrinkleDepth={0.65}
                            creaseStrength={0.18}
                            paperColor="#f4f0e8"
                            paperTexture={0.08}
                            draggable
                            returnToOrigin
                        />
                    </React.Suspense>
                )}
            </div>

            <button
                type="button"
                className="resume-stage__toggle"
                onClick={() => setFlat((v) => !v)}
                aria-pressed={flat}
            >
                {flat ? "返回纸张" : "放大阅读"}
            </button>

            <p className="resume-stage__hint">
                {flat
                    ? "滚动查看整页 · Esc 关闭"
                    : "按住纸张拖动可以揉皱 · 松开自动展开 · Esc 关闭"}
            </p>
        </div>
    );
}

/* The mount used on screen 1: any element carrying `data-resume-open` opens the
   modal. The links live in index.html, which React does not own, so the wiring is
   one delegated listener rather than a render. */
export function ResumeApp() {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const onClick = (e) => {
            const trigger = e.target.closest && e.target.closest("[data-resume-open]");
            if (!trigger) return;
            e.preventDefault();
            setOpen(true);
        };
        document.addEventListener("click", onClick);
        return () => document.removeEventListener("click", onClick);
    }, []);
    if (!open) return null;
    return <ResumeModal onClose={() => setOpen(false)} />;
}
