let cancelScroll;

// Opt in only the directory and return link. Modal scrollers keep their own behavior.
export function scrollToSection(event) {
    const link = event.currentTarget;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !link.getAttribute('href')?.startsWith('#')) return;
    const { hash } = link;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    cancelScroll?.();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const distance = Math.abs(target.getBoundingClientRect().top);
    if (reduced.matches || distance < 2) return;
    event.preventDefault();

    const start = window.scrollY;
    const home = hash === '#portfolio-top';
    const duration = Math.min(2400, 600 + 160 * distance / window.innerHeight);
    // Save the directory position before moving so Back returns to the link.
    if (!home && location.hash !== hash) history.pushState(history.state, '', hash);

    const events = new AbortController();
    let frame, previous, elapsed = 0;
    const stop = () => {
        cancelAnimationFrame(frame);
        events.abort();
        cancelScroll = undefined;
    };
    cancelScroll = stop;
    for (const name of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate', 'hashchange', 'pagehide']) {
        window.addEventListener(name, stop, { passive: true, signal: events.signal });
    }
    function step(now) {
        // Don't skip the entire transition if a chapter stalls rendering.
        previous ??= now;
        elapsed += Math.min(now - previous, 100);
        previous = now;
        const t = reduced.matches ? 1 : Math.min(1, elapsed / duration);
        const eased = (1 - Math.cos(Math.PI * t)) / 2;
        // Earlier sections can resize as their artwork and fonts load.
        const destination = home ? 0 : target.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: start + (destination - start) * eased, behavior: 'instant' });
        if (t < 1) {
            frame = requestAnimationFrame(step);
        } else {
            stop();
            if (home) history.replaceState(history.state, '', hash);
            target.focus({ preventScroll: true });
        }
    }
    frame = requestAnimationFrame(step);
}
