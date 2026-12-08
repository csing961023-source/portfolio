import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import RotatingText from './RotatingText';
import { canJumpFromDirectory, unlockDirectory } from './directoryAccess';
import { scrollToSection } from './scrollToSection';
import './PortfolioClosing.css';

const email = 'csing961023@gmail.com';
const messages = [
    '嗨，有兴趣聊聊新的工作机会吗？',
    '这个创意当时是怎么想到的？',
    '有机会一起做点有意思的东西？',
    '那些躺在文件夹里的方案能看看吗？',
    '想和你交流一下 AI 设计的心得。',
    '有个项目，感觉你会感兴趣。',
    '网站不错，但我更好奇你的歌单。',
    '很高兴通过这些作品认识你。',
    '其实没什么特别的，只是想打个招呼。',
    'Hello, Designer!',
];
// One aside every two rounds.
const prompts = [...messages, '正在输入中……算了，还是直接加你微信吧。', ...messages];

// Keep the main invitation for work and design topics. The lighter endings
// echo the more informal messages during their reading pause.
const endings = new Map([
    [messages[1], 'chat.'],
    [messages[3], 'chat.'],
    [messages[6], 'laugh.'],
    [messages[8], 'chat.'],
    [prompts[messages.length], 'laugh.'],
]);

function TypingPrompt({ onComplete }) {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        let timer, visible = false, index = 0, length = 0, deleting = false;
        function tick() {
            const phrase = prompts[index];
            length += deleting ? -1 : 1;
            el.textContent = phrase.slice(0, length);
            let delay = deleting ? 30 + Math.random() * 20 : 85 + Math.random() * 65;
            if (length === phrase.length) {
                onComplete(endings.get(phrase) ?? 'conversation.');
                deleting = true;
                delay = 2000 + Math.random() * 500;
            } else if (length === 0) {
                deleting = false;
                index = (index + 1) % prompts.length;
                delay = 500;
            }
            timer = setTimeout(tick, delay);
        }
        function sync() {
            clearTimeout(timer);
            if (reduced.matches) el.textContent = prompts[index];
            else if (visible && !document.hidden) timer = setTimeout(tick, length ? 180 : 820);
        }
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
        });
        observer.observe(el.parentElement);
        reduced.addEventListener('change', sync);
        document.addEventListener('visibilitychange', sync);
        return () => {
            clearTimeout(timer);
            observer.disconnect();
            reduced.removeEventListener('change', sync);
            document.removeEventListener('visibilitychange', sync);
        };
    }, [onComplete]);
    return <span className="closing-prompt" ref={ref} aria-hidden="true" />;
}

function Arrow({ up = false }) {
    return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d={up ? 'M12 20V4m-7 7 7-7 7 7' : 'M5 19 19 5M7 5h12v12'} />
    </svg>;
}

export default function PortfolioClosing() {
    const root = useRef(null);
    useEffect(() => {
        if (canJumpFromDirectory()) return;
        const footerControl = root.current.querySelector('.closing-base a');
        const events = new AbortController();
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.intersectionRatio < .95 || document.hidden) return;
            unlockDirectory();
            observer.disconnect();
        }, { threshold: .95 });
        // Scroll restoration and direct anchors can start at the footer.
        // Arm the observer when the visitor starts navigating above it.
        function startObserving(event) {
            if (event.type === 'keydown' && !['Tab', 'ArrowDown', 'PageDown', 'End', ' '].includes(event.key)) return;
            if (footerControl.getBoundingClientRect().bottom <= window.innerHeight) return;
            events.abort();
            observer.observe(footerControl);
        }
        for (const name of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
            window.addEventListener(name, startObserving, { passive: true, signal: events.signal });
        }
        const checkOnReturn = () => {
            if (!document.hidden && events.signal.aborted && !canJumpFromDirectory()) {
                observer.unobserve(footerControl);
                observer.observe(footerControl);
            }
        };
        document.addEventListener('visibilitychange', checkOnReturn);
        return () => {
            events.abort();
            observer.disconnect();
            document.removeEventListener('visibilitychange', checkOnReturn);
        };
    }, []);
    const [ending, setEnding] = useState('conversation.');
    useLayoutEffect(() => {
        const el = root.current;
        const observer = new IntersectionObserver(entries => {
            // Stagger elements that enter together. On a slow scroll each
            // new element starts immediately instead of waiting offscreen.
            entries.filter(entry => entry.isIntersecting).forEach(({ target }, i) => {
                target.style.setProperty('--arrival', i * 72 + 'ms');
                target.dataset.entered = 'true';
                observer.unobserve(target);
            });
        }, { threshold: .12 });
        el.querySelectorAll('.closing-meta, #closing-title, .closing-invite, .closing-thanks, .closing-compose, .closing-links, .closing-base')
            .forEach(target => {
                target.dataset.entered = 'false';
                observer.observe(target);
            });
        return () => observer.disconnect();
    }, []);
    // Earlier chapters mount asynchronously and can shift a direct #contact
    // link. Follow the initial layout only until the visitor starts interacting.
    useEffect(() => {
        if (location.hash !== '#contact') return;
        const events = new AbortController();
        const observer = new ResizeObserver(() => {
            if (location.hash === '#contact') document.getElementById('contact').scrollIntoView();
        });
        const stop = () => {
            clearTimeout(timeout);
            observer.disconnect();
            events.abort();
        };
        const timeout = setTimeout(stop, 5000);
        for (const event of ['wheel', 'pointerdown', 'keydown', 'click', 'hashchange']) {
            window.addEventListener(event, stop, { signal: events.signal, passive: true });
        }
        observer.observe(document.body);
        return stop;
    }, []);

    const [focused, setFocused] = useState(false);
    const [draft, setDraft] = useState('');
    const [mailOpened, setMailOpened] = useState(false);
    const mail = 'mailto:' + email + '?subject=' + encodeURIComponent('从你的作品集来打个招呼')
        + '&body=' + encodeURIComponent(draft.trim().replace(/\n/g, '\r\n'));

    return (
        <div className="closing" ref={root}>
            <div className="closing-meta" lang="en"><span>Still exploring.</span><span>Portfolio © 2026</span></div>
            <div className="closing-main">
                <h2 id="closing-title" lang="en" aria-label="Let’s have a real conversation.">
                    <span className="closing-lead">Let’s have a <span>real
                    <svg viewBox="0 0 180 18" aria-hidden="true" preserveAspectRatio="none">
                        <path pathLength="1" d="M4 13 Q62 0 174 6 Q128 5 44 15" />
                    </svg>
                    </span></span>
                    <RotatingText text={ending} />
                    <span className="closing-static">conversation.</span>
                </h2>
                <p className="closing-invite">这次，换你来发消息。</p>
                <p className="closing-thanks">谢谢你看到这里。<span>想聊设计、聊合作，</span><span>或只是打个招呼，都欢迎。</span></p>
                <div className="closing-compose">
                    <div className="closing-field">
                        <textarea rows="1" aria-label="邮件正文" value={draft}
                            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                            onChange={e => { setDraft(e.target.value); setMailOpened(false); }} />
                        {!focused && !draft && <TypingPrompt onComplete={setEnding} />}
                    </div>
                    <a className="closing-send" href={mail} onClick={() => setMailOpened(true)}
                        aria-label="写邮件，在邮件应用中打开草稿">
                        写邮件 <Arrow up />
                    </a>
                </div>
                <nav className="closing-links" aria-label="联系方式与简历">
                    <a href={mail} onClick={() => setMailOpened(true)}>{email} <Arrow /></a>
                    <button type="button" data-contact-open aria-haspopup="dialog">微信 <Arrow /></button>
                    <button type="button" data-resume-open aria-haspopup="dialog">简历 <Arrow /></button>
                </nav>
                <p className="closing-status" role="status">{mailOpened &&
                    '请在邮件应用中确认发送。如果没有打开，可复制上方邮箱和留言。'}</p>
            </div>
            <div className="closing-base">
                <span lang="en">Designed with curiosity.</span>
                <a href="#portfolio-top" onClick={scrollToSection}>回到顶部 <Arrow up /></a>
            </div>
        </div>
    );
}
