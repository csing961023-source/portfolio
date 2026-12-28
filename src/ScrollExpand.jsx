import { useLayoutEffect, useRef } from "react";
import "./ScrollExpand.css";

const clamp = value => Math.max(0, Math.min(value, 1));
const smoothstep = t => t * t * (3 - 2 * t);

export default function ScrollExpand({ src, srcSet, title, children }) {
    const trackRef = useRef(null);
    const stageRef = useRef(null);

    useLayoutEffect(() => {
        const track = trackRef.current;
        const stage = stageRef.current;
        const reduced = matchMedia("(prefers-reduced-motion: reduce)");
        let frame, current, target, previous;

        function render(progress) {
            current = progress;
            const fade = smoothstep(clamp((progress - 0.4) / 0.48));
            stage.style.setProperty("--closed", 1 - smoothstep(progress));
            stage.style.setProperty("--fade", fade);
            stage.toggleAttribute("data-expanded", progress >= 0.99);
        }

        function tick(now) {
            frame = null;
            const k = 1 - Math.exp(-(now - previous) / 75);
            previous = now;
            const next = current + (target - current) * k;
            if (Math.abs(next - target) < 0.001) return render(target);
            render(next);
            frame = requestAnimationFrame(tick);
        }

        function update(instant = false) {
            const { top, bottom } = track.getBoundingClientRect();
            const height = stage.offsetHeight;
            // The page's overflow container prevents sticky from tracking window scroll.
            const pin = top >= 0 || reduced.matches ? "start" : bottom <= height ? "end" : "fixed";
            if (stage.dataset.pin !== pin) stage.dataset.pin = pin;
            target = reduced.matches ? 1 : clamp(-top / height);
            if (instant || pin !== "fixed") {
                cancelAnimationFrame(frame);
                frame = null;
                if (current !== target) render(target);
            } else if (!frame && current !== target) {
                previous = performance.now();
                frame = requestAnimationFrame(tick);
            }
        }

        const onScroll = () => update();
        const resize = () => update(true);
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(track);
        reduced.addEventListener("change", resize);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            reduced.removeEventListener("change", resize);
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    return (
        <div className="scroll-expand" ref={trackRef}>
            <div className="scroll-expand__stage" ref={stageRef}>
                <div className="scroll-expand__frame">
                    {/* The photograph is rotated 90 degrees and cropped to cover the stage. */}
                    <img className="scroll-expand__media" src={src} srcSet={srcSet}
                        sizes="max(100dvh, 56.25vw)" decoding="async" fetchPriority="low"
                        alt="" draggable={false} />
                    <div className="scroll-expand__scrim" />
                    <div className="scroll-expand__overlay">{children}</div>
                </div>
                <div className="scroll-expand__title" aria-hidden="true">{title.normalize("NFKC")}</div>
            </div>
        </div>
    );
}
