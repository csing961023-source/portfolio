import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import AccordionGallery from './AccordionGallery';
import ProjectImage from './ProjectImage';
import TitlePhrases from './TitlePhrases';
import { warmSheet } from './projectMedia';
import './PosterBrowser.css';

const number = value => String(value).padStart(2, '0');

// Keep the original project indices for the detail dialogs and footer navigation.
const posterCollections = [
    { title: '主题活动', indices: [0, 3, 7], front: 7 },
    { title: '节日与节气', indices: [1, 2, 8, 9] },
    { title: '新车系列', indices: [4, 5, 6], front: 6 },
];

function PosterInk() {
    return (
        <svg className="poster-ink" viewBox="0 0 240 320" aria-hidden="true" focusable="false">
            <path pathLength="1" d="M -7 33 C -7.7 19 -7.8 1 -5 -4 Q -3 -7 10 -7 C 59 -9 92 -5 133 -6.2 S 214 -9 241 -6.5 Q 248 -6 247 4 C 245 52 249.5 99 247.8 157 S 245.7 241 248 306 Q 249 326 243 326.5 C 195 329 169 325 129 326 S 42 329 1 326.5 Q -7 326 -7 317 C -5.4 249 -9.6 219 -7.8 160 S -5.1 60 -9 14 Q -10 -3 -4 -5 Q 3 -8 27 -9.2" />
            <path pathLength="1" d="M 11 -5 C 56 -5 107 -10 153 -9.3 S 216 -5 244 -8.8 Q 251 -10 250 4 C 248.7 60 244 88 245 133 S 250.5 243 250 294 Q 250 324 246 328 Q 241 332 213 330 Q 173 326 152 325"/>
        </svg>
    );
}

export default function PosterBrowser({
    items, onOpen, modalOpen, collections = posterCollections, chapter = '海报设计',
}) {
    const [grid, setGrid] = useState(false);
    const [active, setActive] = useState(0);
    const [expandRatio, setExpandRatio] = useState(0.42);
    const [fronts, setFronts] = useState(() => collections.map(group => group.front ?? group.indices[0]));
    const [ink, setInk] = useState(null);
    const touchPreview = useRef(false);
    const rail = useRef(null);
    const opener = useRef(null);
    const track = useRef(null);

    // Wait for a settled selection in the visible rail. Sweeping across the
    // accordion or scrolling past it should not fetch a series of long sheets.
    const sheet = items[active].lead ?? items[active].intro;
    useEffect(() => {
        if (modalOpen || !sheet?.src) return;
        if (grid) {
            if (!ink) return;
            const timer = setTimeout(() => warmSheet(sheet), 250);
            return () => clearTimeout(timer);
        }
        let timer;
        const observer = new IntersectionObserver(([entry]) => {
            clearTimeout(timer);
            if (entry.intersectionRatio >= .5) {
                timer = setTimeout(() => warmSheet(sheet), 700);
            }
        }, { threshold: .5 });
        observer.observe(rail.current);
        return () => {
            clearTimeout(timer);
            observer.disconnect();
        };
    }, [sheet, grid, ink, modalOpen]);

    const count = items.length;
    const centerSelection = useEffectEvent(() => {
        if (!track.current) return;
        const { stride, start } = track.current;
        rail.current.scrollLeft = active * stride + start;
    });

    // Fixed-height rails fit the artwork vertically. A wider track can still
    // scroll to centre the selection on phones with many projects.
    useLayoutEffect(() => {
        if (grid) return;
        const el = rail.current;
        const align = () => {
            const gallery = el.firstElementChild;
            const gap = parseFloat(getComputedStyle(gallery).columnGap);
            const usable = gallery.clientWidth - gap * (count - 1);
            if (usable <= 0) return;
            const fitHeight = getComputedStyle(el).getPropertyValue('--gallery-height');
            const ratio = fitHeight ? el.clientHeight * .75 / usable
                : count > 9 ? el.clientWidth * .8 / usable : .42;
            setExpandRatio(ratio);
            if (gallery.clientWidth <= el.clientWidth) {
                track.current = null;
                return;
            }
            const wide = usable * ratio;
            const stride = (usable - wide) / Math.max(1, count - 1) + gap;
            track.current = { stride, start: (wide - el.clientWidth) / 2 };
            centerSelection();
        };
        align();
        const observer = new ResizeObserver(align);
        observer.observe(el);
        return () => observer.disconnect();
    }, [grid, count]);

    useLayoutEffect(() => {
        if (!grid) centerSelection();
    }, [grid, active]);

    // Keep the visible chapter anchored when rotation reflows the sections above it.
    useEffect(() => {
        if (grid || modalOpen) return;
        const section = rail.current.closest('.screen4-wrap');
        const landscape = window.matchMedia('(orientation: landscape) and (max-height: 520px) and (max-width: 1024px)');
        let visible = false;
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.intersectionRatio >= .5;
        }, { threshold: .5 });
        observer.observe(section);
        const restore = () => {
            if (visible) section.scrollIntoView({ behavior: 'instant' });
        };
        landscape.addEventListener('change', restore);
        return () => {
            observer.disconnect();
            landscape.removeEventListener('change', restore);
        };
    }, [grid, modalOpen]);

    // Run after the dialog's scroll lock cleanup, which restores the old pixel offset.
    useEffect(() => {
        if (!modalOpen && opener.current) {
            const { element, width } = opener.current;
            element.focus({ preventScroll: true });
            if (width !== window.innerWidth) {
                const target = grid ? element : element.closest('.screen4-wrap');
                target.scrollIntoView({ behavior: 'instant', block: grid ? 'center' : 'start' });
            }
            opener.current = null;
        }
    }, [modalOpen, grid]);

    function open(index, element) {
        opener.current = { element, width: window.innerWidth };
        setActive(index);
        onOpen(index);
    }

    useLayoutEffect(() => {
        if (ink !== 'step') return;
        const timeout = setTimeout(() => setInk(null), 1550);
        return () => clearTimeout(timeout);
    }, [ink, active]);

    function selectPrint(index, source) {
        setActive(index);
        setFronts(prev => collections.map(({ indices }, g) =>
            indices.includes(index) ? index : prev[g]));
        setInk(source);
    }

    function printEvents(index, type) {
        const source = type + index;
        const clear = () => setInk(current => current === source ? null : current);
        const hover = e => {
            if (e.pointerType === 'mouse' && ink !== source) selectPrint(index, source);
        };
        return {
            'aria-label': items[index].label,
            'aria-haspopup': 'dialog',
            onPointerEnter: hover,
            onPointerMove: hover,
            onPointerLeave: e => { if (e.pointerType === 'mouse') clear(); },
            onFocus: e => {
                if (e.currentTarget.matches(':focus-visible')) selectPrint(index, source);
            },
            onBlur: clear,
            onKeyDown: e => {
                const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
                if (!delta) return;
                e.preventDefault();
                const peers = [...e.currentTarget.closest('.poster-browser__grid')
                    .querySelectorAll('.poster-' + type + ' button')];
                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                    const g = collections.findIndex(group => group.indices.includes(index));
                    const pos = collections[g].indices.indexOf(index);
                    const next = (g + delta + collections.length) % collections.length;
                    const start = collections.slice(0, next).reduce((n, group) => n + group.indices.length, 0);
                    peers[start + Math.min(pos, collections[next].indices.length - 1)].focus();
                    return;
                }
                peers[(peers.indexOf(e.currentTarget) + delta + peers.length) % peers.length].focus();
            },
            onPointerDown: e => { touchPreview.current = e.pointerType === 'touch' && index !== active; },
            onClick: e => {
                if (touchPreview.current && e.detail) selectPrint(index, source);
                else {
                    selectPrint(index, null);
                    open(index, e.currentTarget);
                }
                touchPreview.current = false;
            },
        };
    }

    return (
        <div className="poster-browser" data-groups={collections.length} inert={modalOpen}>
            <div className="poster-browser__modes" role="group" aria-label="浏览模式">
                <button type="button" aria-pressed={!grid} onClick={() => setGrid(false)}>交互浏览</button>
                <button type="button" aria-pressed={grid} onClick={() => { selectPrint(active, null); setGrid(true); }}>网格浏览</button>
            </div>
            {grid ? (
                <div className="poster-browser__grid">
                    {collections.map(({ title, indices }, g) => (
                        <section key={title} className="poster-collection" aria-label={title}>
                            <h3>{title}</h3>
                            <div className="poster-stack" style={{ '--intervals': Math.max(1, indices.length - 1) }}>
                                {indices.map((index, pos) => (
                                    <button type="button" key={index} {...printEvents(index, 'stack')}
                                        aria-current={fronts[g] === index}
                                        data-ink={Boolean(ink) && active === index && !modalOpen}
                                        style={{ '--pos': pos, zIndex: indices.length - Math.abs(pos - indices.indexOf(fronts[g])) }}>
                                        <span className="poster-print">
                                            <ProjectImage src={items[index].image} alt="" decoding="async" draggable={false}
                                                priority={active === index} paused={modalOpen} />
                                            <PosterInk />
                                        </span>
                                    </button>
                                ))}
                            </div>
                            <div className="poster-names">
                                {indices.map(index => (
                                    <button type="button" key={index} {...printEvents(index, 'names')}
                                        aria-current={fronts[g] === index}>
                                        <small>{number(index + 1)}</small>
                                        <span><TitlePhrases text={items[index].label} /></span>
                                    </button>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            ) : (
                <div className="poster-browser__rail" ref={rail}
                    style={{ '--neighbours': count - 1 }}>
                    <AccordionGallery items={items} activeIndex={active} onActiveChange={setActive}
                        expandRatio={expandRatio} duration={0.55} gap={6} radius={9} parallax={0} tilt={0}
                        showLabels={false} mediaAspect={0.75} onActivate={open}
                        imageLoading="lazy" paused={modalOpen}
                        ariaLabel={chapter + '项目'} />
                </div>
            )}
            <footer className="poster-browser__footer">
                <div aria-live="polite" aria-atomic="true">
                    <span>{number(active + 1)} / {number(items.length)}</span>
                    <strong><TitlePhrases text={items[active].label} /></strong>
                </div>
                {[-1, 1].map(dir => (
                    <button key={dir} type="button" aria-label={(dir < 0 ? '上一个' : '下一个') + (chapter === '海报设计' ? '海报' : chapter) + '项目'}
                        onClick={() => {
                            const next = (active + dir + items.length) % items.length;
                            if (grid) selectPrint(next, 'step');
                            else setActive(next);
                        }}>
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none"
                            stroke="currentColor" strokeWidth="1.65" style={{ transform: `scaleX(${dir})` }}>
                            <path d="M3 10h14m-6-6 6 6-6 6" />
                        </svg>
                    </button>
                ))}
            </footer>
        </div>
    );
}
