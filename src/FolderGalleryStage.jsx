import TitlePhrases from "./TitlePhrases";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Folder from "./Folder";
import { OTHERS } from "./folderCollections";
import ProjectFloat from "./ProjectFloat";
import "./FolderGalleryStage.css";

// Rotating the ring only moves the wrappers. Keep the glass surfaces stable.
const RingFolder = React.memo(Folder);

/* -------------------------------------------------------------------------
   The folder-ring stage, shared by two screen-4 projects:

   - 「其余海报」  (kind: "folderGallery", collection: "others")
   - 「节气海报系列」(kind: "folderGallery", collection: "jieqi")

   Each project is a set of campaigns ("groups"), where one group is ONE design in
   four channel sizes (电视 / 开屏 / 刷屏 / 小红书). The groups sit on a ring — the
   same idea as react-bits' CircularGallery, but the slots hold real <Folder>
   components instead of canvas images, so the folders keep their own flap/drag
   behaviour. Clicking the front folder fans its four sheets out; the comparison button
   compares the four sizes side by side.

   Datasets come from ./folderCollections (which reads the manifests written by
   scripts/others-assets.mjs and scripts/jieqi-assets.mjs). Everything project
   specific — title, notes, counts — arrives through the collection, so this file
   stays one component rather than two copies.

   The `others__*` class names are historical: they were written for 「其余海报」 and
   are now shared by both projects (CSS: FolderGalleryStage.css).
   ---------------------------------------------------------------------- */



export default function FolderGalleryStage({
    collection = OTHERS,
    onClose,
    year,
    award,
    folderFloat,
}) {
    const groups = collection.groups;
    const count = groups.length;
    const stepAngle = (Math.PI * 2) / count; // one slot of the ring

    // Shortest signed offset from the front slot, so the ring never unwinds.
    const slotOffset = useCallback(
        (i, rotation) => {
            let o = (i - rotation) % count;
            if (o > count / 2) o -= count;
            if (o < -count / 2) o += count;
            return o;
        },
        [count]
    );

    const closeRef = useRef(onClose);
    closeRef.current = onClose;

    const [selected, setSelected] = useState(null);
    const [openIndex, setOpenIndex] = useState(null);
    const viewRef = useRef(null);
    const [viewer, setViewer] = useState({ width: 0, height: 0 });
    useLayoutEffect(() => {
        const el = viewRef.current;
        const measure = () => setViewer({ width: el.clientWidth, height: el.clientHeight });
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    // ring state lives in a ref: it changes every frame while dragging
    const ring = useRef({ rot: 0, target: null, vel: 0, dragging: false, lastX: 0, moved: 0, raf: 0, painted: 0 });
    const [tick, setTick] = useState(0);

    const openHandlers = React.useMemo(() => groups.map((_, i) => (open) => {
        if (open) {
            const r = ring.current;
            const base = Math.round(r.rot);
            r.target = base + slotOffset(i, base);
            r.wake();
            setOpenIndex(i);
        } else {
            setOpenIndex(current => current === i ? null : current);
        }
    }), [groups, slotOffset]);

    // A new dataset means a new ring: reset the folder/sizes views too.
    useEffect(() => {
        setSelected(null);
        setOpenIndex(null);
        const r = ring.current;
        r.rot = 0;
        r.target = null;
        r.vel = 0;
    }, [collection]);

    /* ---------------------------------------------------- ring animation */
    useEffect(() => {
        const r = ring.current;
        let last;
        r.wake = () => {
            if (r.raf) return;
            last = performance.now();
            r.raf = requestAnimationFrame(frame);
        };
        const frame = (now) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            if (!r.dragging) {
                if (r.target != null) {
                    // wheel / arrow keys: glide to the requested slot. Driven by a
                    // target instead of a velocity so one notch is exactly one slot
                    // no matter what the frame rate is (the folder's WebGL glass makes
                    // frames expensive, and a velocity-only wheel used to die out
                    // before crossing half a slot — it looked like nothing happened).
                    r.rot += (r.target - r.rot) * Math.min(1, dt * 11);
                    if (Math.abs(r.target - r.rot) < 0.002) {
                        r.rot = r.target;
                        r.target = null;
                        r.vel = 0;
                    }
                } else {
                    // thrown by a drag: coast, then settle on the nearest slot
                    r.vel *= Math.pow(0.94, dt * 60);
                    r.rot += r.vel * dt;
                    if (Math.abs(r.vel) < 0.6) {
                        const target = Math.round(r.rot);
                        r.rot += (target - r.rot) * Math.min(1, dt * 10);
                        if (Math.abs(target - r.rot) < 0.001) {
                            r.rot = target;
                            r.vel = 0;
                        }
                    }
                }
            }
            // Only re-render when the ring actually moved. Re-rendering every frame
            // woke every folder every frame, and each of them re-rendered its WebGL
            // glass — enough to starve the ring's own easing.
            if (r.rot !== r.painted) {
                r.painted = r.rot;
                setTick((n) => (n + 1) % 1000000);
            }
            // No idle loop. During a drag, pointer events schedule the paint.
            const moving = r.target != null || r.vel !== 0 || !Number.isInteger(r.rot);
            r.raf = !r.dragging && moving ? requestAnimationFrame(frame) : 0;
        };
        return () => cancelAnimationFrame(r.raf);
    }, []);

    const onPointerDown = useCallback((e) => {
        const r = ring.current;
        if (e.button !== 0 || e.target.closest(".folder-root[data-open] .folder-item")) return;
        r.dragging = true;
        r.target = null;
        r.lastX = e.clientX;
        r.moved = 0;
        r.vel = 0;
        // deliberately NOT setPointerCapture: capturing on the viewer stole the
        // pointer from the Folder components inside it, so clicking a folder
        // never reached its own open handler.
    }, []);

    const onPointerMove = useCallback((e) => {
        const r = ring.current;
        if (!r.dragging) return;
        const dx = e.clientX - r.lastX;
        r.lastX = e.clientX;
        r.moved += Math.abs(dx);
        if (r.moved > 8) setOpenIndex(null);
        // a slot per ~140px of travel
        const d = dx / 140;
        r.rot -= d;
        r.wake();
        r.vel = Math.max(-2, Math.min(2, -d / 0.016));
    }, []);

    const onPointerUp = useCallback(() => {
        if (!ring.current.dragging) return;
        ring.current.dragging = false;
        ring.current.wake();
        // clear the drag distance so the next click is read as a click
        window.setTimeout(() => {
            ring.current.moved = 0;
        }, 0);
    }, []);

    const onWheel = useCallback((e) => {
        if (e.ctrlKey) return;
        e.preventDefault();
        setOpenIndex(null);
        const r = ring.current;
        const delta = Math.max(-180, Math.min(180, Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : -e.deltaX));
        // a discrete mouse-wheel notch advances exactly one slot; a trackpad's
        // small deltas accumulate into a smooth glide (they add up in `target`)
        const steps = Math.abs(delta) >= 40 ? Math.sign(delta) : delta / 40;
        const base = r.target != null ? r.target : Math.round(r.rot);
        r.target = base - steps;
        r.wake();
        r.vel = 0;
    }, []);

    useEffect(() => {
        if (selected !== null) return;
        const el = viewRef.current;
        el.addEventListener("wheel", onWheel, { passive: false });
        return () => el.removeEventListener("wheel", onWheel);
    }, [selected, onWheel]);

    const step = useCallback((dir) => {
        viewRef.current.parentElement.scrollTop = 0;
        const r = ring.current;
        setOpenIndex(null);
        const base = Math.round(r.target ?? r.rot);
        r.target = base + dir;
        r.wake();
        setSelected(current => current === null ? null : (current + dir + count) % count);
    }, [count]);

    /* ------------------------------------------------------- keyboard/esc */
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                if (selected !== null) setSelected(null);
                else if (openIndex !== null) return; // Folder handles zoom and closing.
                else if (closeRef.current) closeRef.current();
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                step(1);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                step(-1);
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
            if (Math.abs(window.scrollY - savedScrollY) > 1) window.scrollTo(0, savedScrollY);
        };
    }, [selected, openIndex, step]);

    /* ------------------------------------------------------------- render */
    const rot = ring.current.rot;
    const group = selected === null ? null : groups[selected];
    const front = ((Math.round(rot) % count) + count) % count;
    const shownIndex = selected ?? front;
    const shown = groups[shownIndex];
    // Reserve headroom above the open folder for the tallest portrait sheet.
    const folderSize = Math.min(viewer.height / 252, viewer.width / 365, 3.4);
    const folderWidth = 224 * folderSize;
    const spacing = Math.max(folderWidth * .68,
        Math.min(folderWidth * .98, viewer.width * .48 - folderWidth * .44));
    const xRadius = spacing / Math.sin(stepAngle);
    const yRadius = folderWidth * .06 / (1 - Math.cos(stepAngle));

    function compare() {
        viewRef.current.parentElement.scrollTop = 0;
        const r = ring.current;
        r.rot = shownIndex;
        r.target = null;
        r.vel = 0;
        setOpenIndex(null);
        setSelected(group ? null : shownIndex);
    }

    return (
        <div className="project-stage project-stage--others" role="dialog" aria-modal="true" aria-label={collection.title}>
            <div
                className="project-stage__scrim"
                onClick={() => closeRef.current && closeRef.current()}
                aria-hidden="true"
            />

            <div className="project-stage__card">
                <div className="others__toolbar">
                    <button type="button" onClick={() => step(-1)} aria-label="上一组海报">←</button>
                    <span>{String(shownIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
                    <button type="button" onClick={() => step(1)} aria-label="下一组海报">→</button>
                    <button className="others__compare" type="button" onClick={compare}>
                        {group ? "返回文件夹" : "对比四种版式"}
                    </button>
                    <button type="button" className="others__close" autoFocus onClick={onClose} aria-label="关闭项目">×</button>
                </div>
                <div className="others__body">
                    <div
                        className="project-stage__viewer others__viewer"
                        ref={viewRef}
                        onPointerDown={group ? undefined : onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerUp}
                        onPointerCancel={onPointerUp}
                        onPointerLeave={onPointerUp}
                        data-tick={tick % 2}
                    >
                        {group ? (
                            /* the four sizes of ONE design, side by side */
                            <div className="others__sizes">
                                {group.items.map((it) => (
                                    <figure style={{ "--ratio": it.aspect }} className="others__size" key={it.id} data-channel={it.channel}>
                                        <div className="others__size-frame">
                                            <img src={it.fullUrl} alt={`${group.label} · ${it.channel}`} draggable={false} />
                                        </div>
                                        <figcaption>
                                            {it.channel}
                                            <em>
                                                {it.w}×{it.h}
                                            </em>
                                        </figcaption>
                                    </figure>
                                ))}
                            </div>
                        ) : (
                            <div className="others__ring" data-expanded={openIndex !== null}>
                                {groups.map((g, i) => {
                                    const o = slotOffset(i, rot);
                                    // only three folders are ever on screen: the front
                                    // one and its two neighbours; the rest slide in
                                    const hidden = Math.abs(o) > 1.35;
                                    // Prepare glass just beyond the visible slots. Retain the folder
                                    // contents and drag state without a GL context on the far side.
                                    const near = Math.abs(o) < 1.95;
                                    const rad = o * stepAngle;
                                    const x = Math.sin(rad) * xRadius;
                                    const y = (1 - Math.cos(rad)) * yRadius;
                                    const scale = Math.max(0.55, 1 - Math.abs(o) * 0.24);
                                    const isFront = Math.abs(o) < 0.5;
                                    return (
                                        <div
                                            className={"others__slot" + (isFront ? " is-front" : "")}
                                            key={g.index}
                                            style={{
                                                transform: `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${o * 13}deg) scale(${scale})`,
                                                opacity: hidden ? 0 : 1 - Math.min(Math.abs(o), 1.35) * 0.34,
                                                zIndex: 100 - Math.round(Math.abs(o) * 10),
                                                pointerEvents: hidden ? "none" : "auto",
                                            }}
                                            inert={hidden}
                                            // A folder that is not under 12 o'clock only half
                                            // fits in the viewer, so expanding it there just
                                            // falls off screen: clicking it turns the ring so
                                            // it comes to the centre, and the next click opens
                                            // it. Capture phase = the Folder never sees this
                                            // click, so it does not flap open as well.
                                            // The offset is read live from the ring (not from the
                                            // rendered prop) so a click during the glide still
                                            // resolves to the right slot.
                                            onClickCapture={(e) => {
                                                const r = ring.current;
                                                const live = slotOffset(i, r.rot);
                                                if (r.moved > 8) {
                                                    e.stopPropagation();
                                                    return;
                                                }
                                                if (Math.abs(live) < 0.5) return;
                                                setOpenIndex(null);
                                                e.stopPropagation();
                                                e.preventDefault();
                                                // aim from where the ring is heading (a glide may
                                                // still be running) so a quick click never lands
                                                // a slot short
                                                const base = Math.round(r.target != null ? r.target : r.rot);
                                                r.target = base + slotOffset(i, base);
                                                r.wake();
                                            }}
                                        >
                                            <div className="others__open">
                                                {/* the folder owns its own open/close: clicking
                                                    it flaps the four sheets out in place, so
                                                    nothing is unmounted mid-animation */}
                                                <RingFolder
                                                    label={g.label || ""}
                                                    ariaLabel={isFront ? g.label + "海报文件夹" : "切换到" + g.label}
                                                    items={g.folderItems}
                                                    size={folderSize}
                                                    open={openIndex === i && isFront}
                                                    layout="row"
                                                    intro={false}
                                                    color="#d9d5cc"
                                                    variant={near ? "glass" : "solid"}
                                                    frost={0.1}
                                                    theme="light"
                                                    openOn="click"
                                                    zoomOnClick
                                                    peek
                                                    onOpenChange={openHandlers[i]}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <section className="others__brief">
                        <header aria-live="polite">
                            <h2><TitlePhrases text={shown.label} /></h2>
                            <p>{year} · {award}</p>
                        </header>
                        <div>
                            <p className="others__note" key={shown.index}>{shown.desc || collection.overview}</p>
                            <p className="others__hint">{group ? shown.items.map(it => it.channel).join(" / ")
                                : openIndex !== null ? "点选海报放大，再点一次还原" : "左右滑动切换，点中间的文件夹展开"}</p>
                        </div>
                        <ProjectFloat compact config={folderFloat} />
                    </section>
                </div>
            </div>
        </div>
    );
}
