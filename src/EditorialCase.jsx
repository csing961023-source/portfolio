import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
const railSlide = {
  enter: (direction) => ({ y: 14 * direction, opacity: 0, clipPath: 'inset(0 0 20% 0)' }),
  show: { y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] } },
  leave: (direction) => ({ y: -10 * direction, opacity: 0, clipPath: 'inset(0 0 20% 0)', transition: { duration: 0.16, ease: 'easeIn' } }),
};

export function Arrow({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  );
}

function ChapterPanel({ chapter, direction, reducedMotion, children, panelRef, onExitComplete }) {
  const panelProps = {
    ref: panelRef,
    'data-chapter': chapter.id,
    'data-campaign': chapter.id,
    className: 'yao-case__rail-panel',
  };
  if (reducedMotion) return <div {...panelProps}>{children}</div>;

  return (
    <AnimatePresence initial={false} mode="wait" custom={direction} onExitComplete={onExitComplete}>
      <motion.div
        key={chapter.id}
        {...panelProps}
        variants={railSlide}
        custom={direction}
        initial="enter"
        animate="show"
        exit="leave"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export default function EditorialCase({ chapters, brand, subtitle, title, scrollerRef, progressRing, onNextProject, children }) {
  const [{ index: activeIndex, direction }, setActive] = useState({ index: 0, direction: 1 });
  const sheetRef = useRef(null);
  const leftPanelRef = useRef(null);
  const pendingJump = useRef(null);
  const reducedMotion = useReducedMotion();
  const chapter = chapters[activeIndex];

  const selectChapter = useCallback((index) => {
    setActive((current) => current.index === index ? current : { index, direction: Math.sign(index - current.index) });
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    const sections = [...sheet.children];
    let frame;

    // Start changing the rails as the next chapter approaches the reading line.
    const update = () => {
      if (pendingJump.current !== null) return;
      const readingLine = scroller.scrollTop + scroller.clientHeight * 0.45;
      const visible = sections.findLastIndex((section) => section.offsetTop <= readingLine);
      const atEnd = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= 1;
      const index = atEnd && scroller.scrollTop > 0 ? sections.length - 1 : Math.max(0, visible);
      selectChapter(index);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    const resize = new ResizeObserver(schedule);
    resize.observe(scroller);
    resize.observe(sheet);
    scroller.addEventListener('scroll', schedule, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      scroller.removeEventListener('scroll', schedule);
    };
  }, [scrollerRef, selectChapter]);

  const finishJump = useCallback(() => {
    const index = pendingJump.current;
    if (index === null) return;
    pendingJump.current = null;
    const section = sheetRef.current.children[index];
    scrollerRef.current.scrollTo({ top: section.offsetTop, behavior: 'instant' });
  }, [scrollerRef]);

  useEffect(() => {
    if (reducedMotion) finishJump();
  }, [finishJump, reducedMotion]);

  function jumpTo(index) {
    const visible = leftPanelRef.current?.dataset.chapter;
    pendingJump.current = index;
    selectChapter(index);
    // The next artwork enters once the departing information is out of view.
    if (reducedMotion || !visible || visible === chapters[index].id) finishJump();
  }

  function showComparison(selector) {
    pendingJump.current = null;
    selectChapter(0);
    const study = sheetRef.current.querySelector(selector);
    study.querySelector('h4').focus({ preventScroll: true });
    scrollerRef.current.scrollTo({ top: study.offsetTop, behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  return (
    <>
      <aside className="yao-case__rail yao-case__rail--left" aria-label="活动目录">
        <h2 id="project-stage-title" className="yao-case__brand" aria-label={title}>
          <span>{brand}</span><span>{subtitle}</span>
        </h2>
        <div className="yao-case__current">
          <ChapterPanel chapter={chapter} direction={direction} reducedMotion={reducedMotion} panelRef={leftPanelRef} onExitComplete={finishJump}>
            <p className="yao-case__rail-title">{chapter.title}</p>
            <p className="yao-case__delivery">{chapter.delivery}</p>
          </ChapterPanel>
        </div>
        <nav className="yao-case__nav" aria-label="跳转到章节" data-campaign={chapter.id} style={{ '--yao-stop': activeIndex, '--yao-count': chapters.length }}>
          {chapters.map(({ id, title, short }, index) => (
            <button key={id} type="button" aria-label={title} aria-current={index === activeIndex ? 'location' : undefined} onClick={() => jumpTo(index)}>
              <span className="yao-case__nav-full" aria-hidden="true">{title}</span>
              <span className="yao-case__nav-short" aria-hidden="true">{short}</span>
            </button>
          ))}
        </nav>
        <div className="yao-case__next">
          {progressRing}
          {onNextProject && <button type="button" className="project-stage__link" onClick={onNextProject}>下一件作品 <Arrow /></button>}
        </div>
      </aside>

      <div className="project-stage__viewer">
        <div className="project-stage__scroll yao-case__scroll" ref={scrollerRef} tabIndex={0} role="region" aria-label={title + "长图文"}>
          <div className="yao-case__sheet" ref={sheetRef}>
            {children(showComparison)}
          </div>
        </div>
      </div>

      <aside className="yao-case__rail yao-case__rail--right" aria-label="当前活动设计说明">
        <p className="yao-case__label">设计思路</p>
        <ChapterPanel chapter={chapter} direction={direction} reducedMotion={reducedMotion}>
          <p className="yao-case__summary">{chapter.summary}</p>
          {chapter.channels && <div className="yao-case__channels">
            <p className="yao-case__label">投放渠道</p>
            <p>{chapter.channels}</p>
          </div>}
        </ChapterPanel>
      </aside>
    </>
  );
}
