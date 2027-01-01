import { useLayoutEffect, useRef, useState } from 'react';
import InkMark from './InkMark';

const assets = import.meta.glob('./assets/screen8/premium-car/*.webp', {
    eager: true, import: 'default',
});
const source = (name) => assets[`./assets/screen8/premium-car/${name}.webp`];

const views = [
    { label: '终稿', images: [['final', '奥迪 A7L 详情图终稿', 750, 6838]] },
    { label: '其他版本', images: [['alternate', '奥迪 A7L 详情图稿2', 750, 6599]] },
    { label: '初稿', images: [['draft', '奥迪 A7L 详情图初稿', 750, 3318]] },
    { label: '摄影素材', images: [
        ['wei09187', '棚拍：车身侧面', 1500, 1125],
        ['wei09199', '棚拍：斜上方的整车', 1500, 1125],
        ['wei09203', '棚拍：前灯与进气格栅', 1125, 1500],
        ['wei09210', '棚拍：前侧方的整车', 1500, 1125],
        ['wei09225', '棚拍：天窗与驾驶舱', 1125, 1500],
        ['wei09249', '棚拍：开启的行李厢', 1500, 1125],
    ] },
];

export const premiumCarViewLabels = views.map(({ label }) => label);

const highlights = [
    { caption: '逆光勾出车顶', point: [325 / 750, 370 / 6838] },
    { caption: '把山景装进字母', point: [160 / 750, 1087 / 6838] },
    { caption: '一线高光描出引擎盖', point: [221 / 750, 2870 / 6838] },
    { caption: '让人影带出行李厢的尺度', point: [611 / 750, 5887 / 6838] },
];

export function PremiumCarHighlights({ scrollerRef }) {
    const anchor = useRef(null);
    const [active, setActive] = useState(0);
    useLayoutEffect(() => {
        const reader = scrollerRef.current;
        const artwork = reader.firstElementChild;
        function update() {
            const middle = (reader.getBoundingClientRect().top + reader.clientHeight / 2
                - artwork.getBoundingClientRect().top) / artwork.clientHeight;
            const nearest = highlights.reduce((best, note, i) =>
                Math.abs(note.point[1] - middle) < Math.abs(highlights[best].point[1] - middle) ? i : best, 0);
            setActive(nearest);
        }
        const observer = new ResizeObserver(update);
        observer.observe(reader);
        observer.observe(artwork);
        reader.addEventListener('scroll', update, { passive: true });
        update();
        return () => {
            observer.disconnect();
            reader.removeEventListener('scroll', update);
        };
    }, [scrollerRef]);

    const note = highlights[active];
    return <>
        <p ref={anchor} className="premium-car__caption">
            <span key={note.caption}>{note.caption}</span>
        </p>
        <InkMark key={active} scroller={scrollerRef} index={0} panel={note} anchor={anchor} />
    </>;
}

export default function PremiumCarCase({ viewIndex }) {
    return (
        <div className="premium-car">
            {views[viewIndex].images.map(([name, alt, width, height], index) => (
                <img key={name} src={source(name)} alt={alt} width={width} height={height}
                    loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'low'} />
            ))}
        </div>
    );
}
