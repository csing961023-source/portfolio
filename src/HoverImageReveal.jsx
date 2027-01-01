import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { gsap } from 'gsap';
import { canJumpFromDirectory, subscribeToDirectory } from './directoryAccess';
import { scrollToSection } from './scrollToSection';
import ProjectImage from './ProjectImage';
import './HoverImageReveal.css';

function letters(text) {
    return Array.from(text, (letter, i) => <span key={i}>{letter}</span>);
}

function openDirectory(list, onComplete) {
    const timeline = gsap.timeline({ onComplete });
    Array.from(list.children).forEach((entry, row) => {
        const [number, name, caption] = entry.children;
        const consonants = [];
        const inserts = [];
        const gaps = [];
        let removedWidth = 0;
        // Collapse the actual widths of the missing glyphs around the line centre.
        // The row itself keeps its final size throughout the animation.
        for (const letter of name.children) {
            if (/[aeiou -]/i.test(letter.textContent)) {
                removedWidth += letter.getBoundingClientRect().width;
                if (letter.textContent !== ' ') inserts.push(letter);
            } else {
                consonants.push(letter);
                gaps.push(removedWidth);
            }
        }
        const start = row * .05;
        // The Chinese caption takes more space than its number. Centre the
        // compact line until both annotations have space to appear.
        const offset = (caption.offsetWidth - number.offsetWidth) / 2;
        timeline
            .from(name, { scaleX: .7, duration: .6, ease: 'expo.out' }, start)
            .from(consonants, { opacity: 0, duration: .6, ease: 'power1.out' }, start)
            .from(consonants, {
                x: i => offset + removedWidth / 2 - gaps[i], duration: 1.2, ease: 'expo.out',
            }, start + .54)
            .from(inserts, {
                opacity: 0, duration: .8, ease: 'power2.out', stagger: { each: .02, from: 'center' },
            }, start + .83)
            .from(number.children, { opacity: 0, duration: .05, stagger: -.05 }, start + 1)
            .from(caption.children, { opacity: 0, duration: .05, stagger: .05 }, start + 1);
    });
    return timeline;
}

export default function HoverImageReveal({ chapters }) {
    const root = useRef(null);
    const list = useRef(null);
    const [intro, setIntro] = useState('waiting');
    const [nearby, setNearby] = useState(false);
    const [active, setActive] = useState(null);
    const unlocked = useSyncExternalStore(subscribeToDirectory, canJumpFromDirectory);
    const previewIndex = intro === 'done' ? active : null;

    useLayoutEffect(() => {
        if (intro === 'done') return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const finish = () => setIntro('done');
        if (reduced.matches || unlocked) {
            finish();
            return;
        }
        if (intro === 'waiting') {
            const threshold = .6;
            const observer = new IntersectionObserver(([entry]) => {
                if (entry.intersectionRatio >= threshold) setIntro('playing');
            }, { threshold });
            observer.observe(list.current);
            return () => observer.disconnect();
        }
        const timeline = openDirectory(list.current, finish);
        reduced.addEventListener('change', finish);
        return () => {
            reduced.removeEventListener('change', finish);
            timeline.revert();
        };
    }, [intro, unlocked]);

    useEffect(() => {
        // Keep the sets mounted for the exit transitions. Only the chosen
        // row needs artwork, and a pointer sweep shouldn't fetch every row.
        const observer = new IntersectionObserver(([entry]) => {
            setNearby(entry.isIntersecting);
            if (!entry.isIntersecting) setActive(null);
        }, { rootMargin: '480px 0px' });
        observer.observe(root.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div className="work-index" ref={root}
            onPointerDown={event => {
                if (event.target.closest('.work-index__entry')) setIntro('done');
                else setActive(null);
            }}
            onFocusCapture={() => setIntro('done')}
            onKeyDown={event => {
                if (event.key === 'Escape') setActive(null);
            }}
        >
            {nearby && (
                <div className="work-index__art" aria-hidden="true">
                    {chapters.map(({ href, items, preview }, index) => (
                        <div key={href} className="work-index__set" data-active={previewIndex === index}>
                            {preview.map(i => (
                                <ProjectImage key={i} src={items[i].image} alt="" decoding="async" draggable="false"
                                    paused={previewIndex !== index} delay={60} />
                            ))}
                        </div>
                    ))}
                </div>
            )}
            <nav ref={list} aria-label="作品目录" className="work-index__list"
                data-intro={intro} data-previewing={previewIndex !== null}>
                {chapters.map(({ title, href }, index) => {
                    const [english, chinese] = title.split('\n');
                    const name = english.replace(' Marketing Design', ' Marketing');
                    const Entry = unlocked ? 'a' : 'button';
                    return (
                        <Entry key={href} className="work-index__entry" data-active={previewIndex === index}
                            {...(unlocked ? { href, onClick: scrollToSection, 'aria-label': title.replace('\n', ' ') } : {
                                type: 'button',
                                'aria-label': `预览${chinese}`,
                                'aria-pressed': previewIndex === index,
                                onClick: () => setActive(current => current === index ? null : index),
                            })}
                            onPointerEnter={event => {
                                if (event.pointerType !== 'touch') setActive(index);
                            }}
                            onPointerLeave={event => {
                                if (event.pointerType !== 'touch') setActive(null);
                            }}
                            onFocus={event => {
                                if (event.currentTarget.matches(':focus-visible')) setActive(index);
                            }}
                            onBlur={() => setActive(null)}
                        >
                            <sup aria-hidden="true">{letters(`(${String(index + 1).padStart(2, '0')})`)}</sup>
                            <span lang="en" className="work-index__name">{letters(name)}</span>
                            <sup lang="zh-CN">{letters(`(${chinese})`)}</sup>
                        </Entry>
                    );
                })}
            </nav>
        </div>
    );
}
