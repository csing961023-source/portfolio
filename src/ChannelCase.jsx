import TitlePhrases from "./TitlePhrases";
import { useEffect, useRef, useState } from 'react';
import FoldText from './FoldText';
import TextType from './TextType';
import ProjectImage from './ProjectImage';
import { coverSizes } from './projectMedia';
import './ChannelCase.css';

function CampaignPicker({ campaigns, campaignIndex, onSelect }) {
    return (
        <div className="off-case__campaigns" role="group" aria-labelledby="off-campaign-label">
            <p id="off-campaign-label">切换活动</p>
            <div className="off-case__campaign-options">
                {campaigns.map((entry, index) => {
                    const current = index === campaignIndex;
                    return (
                        <button key={entry.id} type="button" aria-label={entry.title} aria-pressed={current}
                            onClick={() => onSelect(index)}>
                            <ProjectImage src={entry.thumbnail ?? entry.image} srcSet={entry.imageSrcSet}
                                sizes={entry.imageSrcSet ? coverSizes : undefined}
                                alt="" width={900} height={1200} draggable={false} />
                            <span className="off-case__campaign-text">
                                <strong><TitlePhrases text={entry.title} /></strong>
                                <span aria-hidden="true">{current ? '当前活动' : '查看活动'}</span>
                            </span>
                            {!current && (
                                <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20"
                                    fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M3 10h13m-5-5 5 5-5 5" />
                                </svg>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function ArtworkAnnotation({ campaign, scrollerRef }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setVisible(true);
                observer.disconnect();
            }
        }, { root: scrollerRef.current });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [scrollerRef]);

    return <div ref={ref} className="channel-annotation" data-visible={visible}
        style={{ top: campaign.annotationAnchor }}>
        <span>{campaign.annotation}</span>
        <svg aria-hidden="true" viewBox="0 0 78 30" fill="none" stroke="currentColor"
            strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            <path pathLength="1" d="M2 6c21-5 23 19 46 17 10 0 18-3 25-8" />
            <path pathLength="1" d="m64 15 10-2-4 9" />
        </svg>
    </div>;
}

function ArtworkStrip({ title, items, note, scrollerRef, paused }) {
    if (!items.length) return null;
    return <section className="channel-formats" aria-label={title}>
        <h3>{title}</h3>
        {note && <p className="channel-process-note">{note}</p>}
        <div className="channel-strip">
            {items.map(art => <figure key={art.src}>
                <ProjectImage scrollerRef={scrollerRef} paused={paused} src={art.thumbnail ?? art.src} alt={art.name}
                    width={art.width} height={art.height} draggable={false} />
                <figcaption>{art.name}</figcaption>
            </figure>)}
        </div>
    </section>;
}

export default function ChannelCase({ item, scrollerRef, onPreviousProject, onNextProject }) {
    const [channelIndex, setChannelIndex] = useState(0);
    const [campaignIndex, setCampaignIndex] = useState(0);
    const [ready, setReady] = useState(null);
    const { channel, campaigns } = item.channels[channelIndex];
    const campaign = campaigns[campaignIndex];
    const grouped = item.channels.length > 1;
    const { main, artwork } = campaign;
    // Until the auto-sized hero has dimensions the strips can briefly appear
    // in the viewport. Let readers scroll past a slow or failed hero anyway.
    const showStrips = () => setReady(campaign.id);
    // Reserve enough room for the longest editorial line, including Latin text.
    const lineUnits = Math.max(...campaign.displayTitle.split('\n').map(line =>
        Array.from(line).reduce((width, char) => width + (char === ' ' ? 0.35 : char.charCodeAt(0) < 128 ? 0.72 : 1), 0)
    ));
    const others = artwork.filter(art => art.key !== main.key);
    function selectCampaign(index) {
        setCampaignIndex(index);
        scrollerRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    }
    const picker = campaigns.length > 1 && <CampaignPicker campaigns={campaigns}
        campaignIndex={campaignIndex} onSelect={selectCampaign} />;
    return <div className="channel-case">
        {grouped ? <div className="channel-partners" role="group" aria-label="合作渠道">
            {item.channels.map((partner, index) => (
                <button type="button" key={partner.id} aria-pressed={channelIndex === index}
                    onClick={() => {
                        setChannelIndex(index);
                        selectCampaign(index === channelIndex ? campaignIndex : 0);
                    }}>
                    {partner.partnerLabel ?? partner.channel}
                </button>
            ))}
        </div> : picker}
        <div className="project-stage__scroll off-case__scroll channel-reader" ref={scrollerRef}
            onScroll={event => { if (ready !== campaign.id && event.currentTarget.scrollTop > 0) showStrips(); }}
            tabIndex={0} aria-label={channel + '设计案例'}>
            {grouped && picker}
            <section key={campaign.id} className="channel-layout" aria-labelledby="project-stage-title">
                <header className="channel-heading" style={{ '--title-units': lineUnits }}><div className="channel-heading-inner">
                    <p>{channel} × 一嗨租车</p>
                    <h2 id="project-stage-title" aria-label={campaign.title}>
                        <FoldText text={campaign.displayTitle} trigger="mount" fontSize="inherit" fontWeight={400}
                            color="inherit" stagger={0.052} />
                    </h2>
                </div></header>
                <figure className="channel-activity">
                    <div className="channel-mounted">
                        <img className="channel-main" src={main.src} srcSet={main.srcSet} sizes={main.sizes}
                            onLoad={showStrips} onError={showStrips}
                            alt={main.name} width={main.width} fetchPriority="high"
                            height={main.height} draggable={false} />
                        <ArtworkAnnotation campaign={campaign} scrollerRef={scrollerRef} />
                    </div>
                    <figcaption>{main.name}</figcaption>
                </figure>
                <div className="channel-intro">
                    <h3>设计介绍</h3>
                    <p><span className="channel-copy">{campaign.summary}</span>
                        <TextType as="span" className="channel-typed" aria-hidden="true" text={campaign.summary}
                            startOnVisible initialDelay={220} typingSpeed={30} loop={false} showCursor={false} />
                    </p>
                </div>
            </section>
            <ArtworkStrip scrollerRef={scrollerRef} paused={ready !== campaign.id}
                title="中秋国庆 · 过程稿" items={campaign.drafts} note={campaign.processNote} />
            <ArtworkStrip scrollerRef={scrollerRef} paused={ready !== campaign.id}
                title="其他投放尺寸" items={others} />
            <footer className="channel-footer"><button type="button" onClick={onPreviousProject}>← 上一个项目</button>
                <button type="button" onClick={onNextProject}>下一个项目 →</button></footer>
        </div>
    </div>;
}
