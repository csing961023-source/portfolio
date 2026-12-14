import React, { useLayoutEffect, useRef, useState } from 'react';
import './DriftWall.css';

const wrap = (value, length) => ((value % length) + length) % length;

function fitShift(start, size, zoom, limit, margin) {
    const center = start + size / 2;
    const inset = Math.min(limit / 2, size * zoom / 2 + margin);
    return Math.max(inset, Math.min(center, limit - inset)) - center;
}

function columnSpeed(index) {
    const variance = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
    return 42 * (1 + 0.45 * variance) * (index % 2 ? -1 : 1);
}

export default function DriftWall({ columns, onClose }) {
    const wallRef = useRef(null);
    const planeRef = useRef(null);
    const closeRef = useRef(null);
    const [extraRows, setExtraRows] = useState(0);

    useLayoutEffect(() => {
        closeRef.current.focus({ preventScroll: true });
        const wall = wallRef.current;
        const plane = planeRef.current;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const tracks = Array.from(plane.children, (col, index) => ({
            col, el: col.firstElementChild, count: columns[index].items.length,
            speed: columnSpeed(index), velocity: 0, offset: 0,
        }));
        let unit, middle, depth, active, hovered, drag, frame, lastTime;
        let px = 0, py = 0, targetX = 0, targetY = 0;

        function activate(tile) {
            if (tile === active) return;
            active?.classList.remove('is-active');
            active = tile;
            hovered = active?.closest('.drift-wall__col');
            if (!active) return;
            // Keep enlarged covers inside the viewport, including the outer columns.
            const box = active.getBoundingClientRect();
            const zoom = Number(getComputedStyle(wall).getPropertyValue('--zoom'));
            const dx = fitShift(box.x, box.width, zoom, wall.clientWidth, 14);
            const dy = fitShift(box.y, box.height, zoom, wall.clientHeight, wall.clientHeight * 0.09);
            active.style.setProperty('--shift-x', dx + 'px');
            active.style.setProperty('--shift-y', dy + 'px');
            active.classList.add('is-active');
        }

        function position(track) {
            track.offset = wrap(track.offset, track.count * unit);
            track.el.style.transform = `translate3d(0,${-track.offset}px,0)`;
        }

        function transform() {
            plane.style.transform = `translateX(-5%) scale(1.18) rotateX(${14 + py}deg) rotateY(${-12 + px}deg) translateZ(${-depth}px)`;
        }

        function resize() {
            activate(null);
            const { clientWidth: width, clientHeight: height } = wall;
            if (!width || !height) return;
            const pitch = Math.min(width * 0.166, height * 0.32);
            const gap = pitch * 0.075;
            unit = Math.round((pitch - gap) * 4 / 3 + gap);
            middle = height * 0.9;
            depth = width * 0.075;
            plane.style.setProperty('--pitch', pitch + 'px');
            plane.style.setProperty('--unit', unit + 'px');
            plane.style.setProperty('--gap', gap + 'px');
            // One full cycle plus enough overhang for the far edge of the tilted plane.
            setExtraRows(Math.ceil(middle * 2 / unit));
            tracks.forEach((track, index) => {
                track.offset = unit * track.count * ((index * 0.37) % 1);
                position(track);
            });
            transform();
        }

        function animate(time) {
            const dt = Math.min(0.05, (time - (lastTime ?? time)) / 1000);
            lastTime = time;
            const damp = 1 - Math.exp(-dt / 0.12);
            px += (targetX - px) * damp;
            py += (targetY - py) * damp;
            transform();
            for (const track of tracks) {
                const paused = track.col === hovered || track === drag?.track;
                const target = paused ? 0 : track.speed * Math.min(1, unit / 220);
                track.velocity += (target - track.velocity) * (1 - Math.exp(-dt / (paused ? 0.12 : 0.28)));
                track.offset += track.velocity * dt;
                position(track);
            }
            frame = requestAnimationFrame(animate);
        }

        function syncMotion() {
            cancelAnimationFrame(frame);
            lastTime = null;
            px = py = targetX = targetY = 0;
            transform();
            if (!motion.matches) frame = requestAnimationFrame(animate);
        }

        function move(event) {
            if (event.pointerType === 'touch') {
                if (!drag) return;
                if (Math.abs(drag.start - event.clientY) > 6) drag.moved = true;
                if (drag.moved) {
                    activate(null);
                    drag.track.offset += drag.y - event.clientY;
                    position(drag.track);
                    drag.y = event.clientY;
                }
                return;
            }
            targetX = (event.clientX / wall.clientWidth - 0.5) * 4.8;
            targetY = (0.5 - event.clientY / wall.clientHeight) * 4.8;
            activate(event.target.closest('.drift-wall__tile'));
        }

        function leave() {
            targetX = targetY = 0;
            drag = null;
            activate(null);
        }

        function touchStart(event) {
            if (event.pointerType !== 'touch') return;
            event.preventDefault();
            const track = tracks.find(t => t.col.contains(event.target));
            if (!track) return leave();
            drag = { track, start: event.clientY, y: event.clientY };
        }

        function touchEnd(event) {
            if (!drag) return;
            const tile = event.target.closest('.drift-wall__tile');
            if (!drag.moved) activate(tile === active ? null : tile);
            drag = null;
        }

        function wheel(event) {
            const track = tracks.find(t => t.col.contains(event.target));
            if (!track) return;
            activate(null);
            track.offset += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
            position(track);
        }

        // One tab stop per category. Arrow keys also work with automatic motion off.
        function navigate(event) {
            const track = tracks.find(t => t.col === event.target);
            if (!track) return;
            let step = 0;
            if (event.type === 'keydown') {
                if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
                event.preventDefault();
                step = event.key === 'ArrowDown' ? 1 : -1;
            } else if (!track.col.matches(':focus-visible')) return;
            const index = Math.floor((middle + track.offset) / unit) + step;
            track.velocity = 0;
            track.offset = (index + 0.5) * unit - middle;
            position(track);
            activate(track.el.children[Math.floor((middle + track.offset) / unit)]);
        }

        const observer = new ResizeObserver(resize);
        observer.observe(wall);
        resize();
        syncMotion();
        const events = {
            pointermove: move, pointerdown: touchStart, pointerup: touchEnd,
            pointercancel: leave, pointerleave: e => { if (e.pointerType !== 'touch') leave(); },
            focusin: navigate, focusout: leave, keydown: navigate, wheel,
        };
        for (const [type, handler] of Object.entries(events)) wall.addEventListener(type, handler);
        motion.addEventListener('change', syncMotion);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            motion.removeEventListener('change', syncMotion);
            for (const [type, handler] of Object.entries(events)) wall.removeEventListener(type, handler);
        };
    }, [columns]);

    return (
        <>
            <button className="drift-wall__close" ref={closeRef} type="button" aria-label="关闭照片墙" onClick={onClose}>
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M5 5L19 19M19 5L5 19" />
                </svg>
            </button>
            <div className="drift-wall" ref={wallRef}>
                <div className="drift-wall__plane" ref={planeRef}>
                    {columns.map(({ title, items }) => (
                        <div className="drift-wall__col" key={title} role="group" aria-label={title}
                            aria-keyshortcuts="ArrowUp ArrowDown" tabIndex={0}>
                            <div className="drift-wall__track">
                                {Array.from({ length: items.length + extraRows }, (_, i) => {
                                    const { image, label } = items[i % items.length];
                                    return (
                                        <div className="drift-wall__tile" key={i} aria-hidden={i >= items.length || undefined}>
                                            <span className="drift-wall__inner">
                                                <img src={image} alt={label} loading="lazy" decoding="async" draggable={false} />
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
