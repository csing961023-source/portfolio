import InkMark from './InkMark';
import ArticleCarStage from './ArticleCarStage';
import ProjectImage from './ProjectImage';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import poster from './assets/screen7/godfather-part-ii.jpg';
import motif from './assets/screen7/godfather-motif.png';
import './ArticleCase.css';

function References() {
  return <div className="reader-refs">
    <figure><a href={poster} target="_blank" rel="noreferrer" aria-label="打开《教父2》海报原图">
      <img src={poster} width="736" height="1104" alt="金色电影片名上方的提线手" />
    </a><figcaption>《教父2》电影海报</figcaption></figure>
    <figure><div><img src={motif} width="611" height="491" alt="提线手改绘成嗨小兔的手套" /></div>
      <figcaption>嗨小兔手套改绘</figcaption></figure>
  </div>;
}

export default function ArticleCase({ item, scrollerRef, onNextProject }) {
  const anchor = useRef(null);
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [showFinal, setShowFinal] = useState(false);
  const panels = useMemo(() => item.chapters.flatMap((chapter, group) =>
    chapter.panels.map(panel => ({ ...panel, ...(showFinal ? panel.final : null), group, id: panel.image }))),
    [item, showFinal]);
  const panel = panels[index];
  const chapter = item.chapters[panel.group];

  useLayoutEffect(() => {
    const reader = scrollerRef.current;
    const root = reader.parentElement;
    const update = () => {
      const line = reader.scrollTop + Math.min(145, root.clientHeight * .2);
      const last = reader.scrollTop > 0 && reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 2;
      const visible = Array.from(reader.children).findLastIndex(img => img.offsetTop <= line);
      setIndex(last ? panels.length - 1 : Math.max(0, visible));
    };
    const resize = new ResizeObserver(update);
    resize.observe(reader);
    reader.addEventListener('scroll', update, { passive: true });
    function scrollFromMargin(event) {
      if (event.ctrlKey || reader.contains(event.target) || !event.deltaY) return;
      const rail = event.target.closest('.reader-left, .reader-right');
      if (!rail || (rail.scrollHeight > rail.clientHeight + 1 &&
        (event.deltaY < 0 ? rail.scrollTop > 0 : rail.scrollTop < rail.scrollHeight - rail.clientHeight - 1))) return;
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? reader.clientHeight : 1;
      event.preventDefault();
      reader.scrollTop += event.deltaY * units;
    }
    root.addEventListener('wheel', scrollFromMargin, { passive: false });
    update();
    return () => {
      resize.disconnect();
      reader.removeEventListener('scroll', update);
      root.removeEventListener('wheel', scrollFromMargin);
    };
  }, [panels, scrollerRef]);

  function jump(group) {
    const reader = scrollerRef.current;
    const target = reader.children[panels.findIndex(p => p.group === group)];
    reader.scrollTo({ top: target.offsetTop, behavior: 'instant' });
  }

  return <article className="article-reader">
    <aside className="reader-left">
      <header><div className="reader-brand">一嗨租车 · 推文设计</div>
        <h2 id="project-stage-title" aria-label={item.label}>{item.lines.map(line => <span key={line}>{line}</span>)}</h2>
      </header>
      {panels.some(p => p.final) && <div className="reader-editions" role="radiogroup" aria-label="作品版本"
        onKeyDown={event => { if (event.key.startsWith('Arrow')) event.stopPropagation(); }}>
        {[false, true].map(final => <label key={String(final)}>
          <input type="radio" name="article-edition" checked={showFinal === final}
            onChange={() => setShowFinal(final)} />
          <span>{final ? '实际终稿' : '设计成稿'}</span>
        </label>)}
      </div>}
      <p className="reader-intro reader-copy" key={chapter.label}>{chapter.text}</p>
      <nav aria-label="推文章节">{item.chapters.map((c, i) =>
        <button type="button" key={c.label} aria-current={panel.group === i ? 'location' : undefined}
          onClick={() => jump(i)}>{c.label}</button>)}</nav>
    </aside>
    <div className="reader-scroll" ref={scrollerRef} role="region" aria-label={item.label+'完整推文'} tabIndex={0}>
      {panels.map((p, i) => p.cars ?
        <ArticleCarStage key={p.id} panel={p} scrollerRef={scrollerRef} active={i === index} /> :
        <ProjectImage key={p.id} src={p.image} alt={p.title} width="750" height={p.height}
          priority={i === index} scrollerRef={scrollerRef} />)}
    </div>
    <aside className="reader-right">
      <div className="reader-note">
        <h3 key={panel.title} ref={panel.caption ? undefined : anchor}>{panel.title}</h3>
        <button className="reader-expand" type="button" aria-expanded={expanded} aria-controls="reader-detail"
          onClick={() => setExpanded(value => !value)}>{expanded ? '收起手记' : '展开手记'}</button>
        <div id="reader-detail" className="reader-detail" data-expanded={expanded}>
          <p className="reader-copy" key={panel.note}>{panel.note}</p>
          {panel.references && <References />}
          <p className="reader-mobile-intro">{chapter.text}</p>
        </div>
        {panel.caption && <p key={panel.caption} ref={anchor} className="reader-caption">{panel.caption}</p>}
      </div>
      <button type="button" className="reader-next" onClick={onNextProject}>下一篇 <span aria-hidden="true">→</span></button>
    </aside>
    <InkMark key={index} scroller={scrollerRef} index={index} panel={panel} anchor={anchor} expanded={expanded} />
  </article>;
}

