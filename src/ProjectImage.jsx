import { useCallback, useEffect, useRef, useState } from 'react';

// Only secondary images share these slots. An explicit selection never waits
// behind thumbnails, even when an earlier request is stalled.
const waiting = new Set();
const loading = new Set();

function pump() {
    while (waiting.size && loading.size < 3) {
        const start = waiting.values().next().value;
        waiting.delete(start);
        loading.add(start);
        start();
    }
}

export default function ProjectImage({
    src, srcSet, priority = false, paused = false, delay = 0, scrollerRef, ...props
}) {
    const image = useRef(null);
    const [started, setStarted] = useState(false);
    const start = useCallback(() => setStarted(true), []);

    const release = useCallback(() => {
        if (loading.delete(start)) pump();
    }, [start]);
    useEffect(() => release, [release]);

    useEffect(() => {
        if (started || paused) return;
        if (priority) {
            start();
            return;
        }
        let timer;
        const cancel = () => {
            clearTimeout(timer);
            waiting.delete(start);
        };
        const observer = new IntersectionObserver(entries => {
            cancel();
            if (entries.at(-1).isIntersecting) {
                timer = setTimeout(() => {
                    waiting.add(start);
                    pump();
                }, delay);
            }
        }, { root: scrollerRef?.current, rootMargin: scrollerRef ? '140px 0px' : '0px' });
        observer.observe(image.current);
        return () => {
            observer.disconnect();
            cancel();
        };
    }, [started, paused, priority, start, scrollerRef, delay]);

    const show = started || priority;
    return <img {...props} ref={image} fetchPriority={priority ? 'high' : 'low'}
        style={show ? undefined : { visibility: 'hidden' }}
        srcSet={show ? srcSet : undefined} src={show ? src : undefined}
        onLoad={release} onError={release} />;
}
