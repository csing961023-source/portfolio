import { useCallback, useRef, useState } from 'react';
import PosterBrowser from './PosterBrowser';
import DesignIntroModal from './DesignIntroModal';
import ChannelCase from './ChannelCase';
import { wandaProject } from './WandaCase';
import { chapterTitles } from './chapter-titles';
import FoldText from './FoldText';
import { offstationWorks } from './offstation-projects';
import './OffstationWorks.css';

const galleryItems = offstationWorks.map((item) => ({
    ...item,
    compactLabel: undefined,
    caseStudy: ChannelCase,
    caseStudyClassName: 'project-stage--offstation',
})).concat(wandaProject);

export { galleryItems as offstationProjects };

const collections = [
    { title: '出行与会员权益', indices: [0, 1, 6] },
    { title: '音乐平台', indices: [2, 5] },
    { title: '音频与视频', indices: [3, 4] },
];

export default function OffstationWorks() {
    const [openIndex, setOpenIndex] = useState(null);
    const rootRef = useRef(null);
    const close = useCallback(() => setOpenIndex(null), []);

    const step = useCallback((delta) => {
        setOpenIndex((current) => current === null ? current : (
            (current + delta + galleryItems.length) % galleryItems.length
        ));
        requestAnimationFrame(() => {
            const reader = rootRef.current.querySelector('.off-case__scroll');
            if (reader && !document.activeElement.closest('.project-stage--offstation')) {
                reader.focus({ preventScroll: true });
            }
        });
    }, []);

    return (
        <div className="screen4-wrap chapter-browser" ref={rootRef}>
            <h2 className="screen4-title" id="offstation-title" data-enter>
                <FoldText
                    text={chapterTitles.offPlatform}
                    trigger="scroll"
                    fontSize="inherit"
                    fontWeight={700}
                    color="inherit"
                    stagger={0.032}
                />
            </h2>
            <PosterBrowser chapter="品牌站外运营" items={galleryItems} collections={collections}
                onOpen={setOpenIndex} modalOpen={openIndex !== null} />
            {openIndex !== null && (
                <DesignIntroModal items={galleryItems} index={openIndex} onClose={close} onStep={step} />
            )}
        </div>
    );
}
