import TitlePhrases from "./TitlePhrases";
// Project stage: opening a screen-4 work reproduces the layout measured on
// jesperlandberg.com/projects/griflan (see
// docs/research/jesperlandberg-com/projects-griflan/PROJECT-OPENING.spec.md):
//
//   [prev peek] [ white rounded card ................................ ] [next peek]
//               | left column: brief          | right column: images   |
//               | name / description / meta   | site chrome + scroll   |
//
// The neighbouring projects stay visible as peeking cards at both edges and can
// be clicked to switch. Kept from earlier revisions: scroll lock + restore,
// Escape, ←/→ stepping, focus trap, reduced-motion, reverse exit animation.
//
// Plain JSX on purpose (this file is .jsx, so no TypeScript syntax).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ProjectFloat from './ProjectFloat';
import ProjectImage from './ProjectImage';
import GradualBlur from './GradualBlur';
import './DesignIntroModal.css';

const EXIT_MS = 560;

/**
 * @typedef {Object} DesignIntroItem
 * @property {string} label
 * @property {string} image
 * @property {string | string[] | import('react').ImgHTMLAttributes<HTMLImageElement>} [intro]
 * @property {import('react').ComponentType} [introContent]
 * @property {string} [alt]
 * @property {string} [year]
 * @property {string} [desc]
 * @property {string} [award]
 * @property {import('react').ComponentType} [caseStudy]
 * @property {string} [caseStudyClassName]
 */

/**
 * @param {{ items: DesignIntroItem[], index: number, onClose: () => void, onStep: (delta: number) => void }} props
 */
export default function DesignIntroModal({ items, index, onClose, onStep }) {
  const item = items[index];
  const CaseStudy = item.caseStudy;
  const IntroContent = item.introContent;
  const FinalHighlights = item.finalHighlights;
  const introSheets = Array.isArray(item.intro) ? item.intro : [item.intro];
  const hasNeighbors = items.length > 1;
  const prev = items[(index - 1 + items.length) % items.length];
  const next = items[(index + 1) % items.length];
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const scrollerRef = useRef(null);
  const ringRef = useRef(null);
  const [closing, setClosing] = useState(false);
  const [viewIndex, setViewIndex] = useState(0);
  const exitTimer = useRef(null);

  // Play the exit animation, then let the parent unmount us.
  const requestClose = useCallback(() => {
    setClosing((already) => {
      if (already) return already;
      exitTimer.current = setTimeout(onClose, EXIT_MS);
      return true;
    });
  }, [onClose]);

  useEffect(() => () => clearTimeout(exitTimer.current), []);

  // Focus the close control on open and keep Tab inside the stage.
  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key !== 'Tab') return;
      const focusables = dialogRef.current?.querySelectorAll(
        'button:not([tabindex="-1"]), a[href], [tabindex="0"]'
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Escape / arrows, plus page-scroll lock with an explicit restore (hiding body
  // overflow resets the scroll offset in some mobile engines). The document
  // element is locked too so the page scrollbar disappears while the stage is
  // open — otherwise its light strip shows over the right-hand peek and the two
  // peeks end up visibly asymmetric.
  useEffect(() => {
    const savedScrollY = window.scrollY;
    const previousBody = document.body.style.overflow;
    const previousHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose();
      } else if (hasNeighbors && event.key === 'ArrowRight') {
        onStep(1);
      } else if (hasNeighbors && event.key === 'ArrowLeft') {
        onStep(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousBody;
      document.documentElement.style.overflow = previousHtml;
      window.removeEventListener('keydown', onKeyDown);
      if (Math.abs(window.scrollY - savedScrollY) > 1) {
        window.scrollTo(0, savedScrollY);
      }
    };
  }, [hasNeighbors, onStep, requestClose]);

  // Every work starts at the top of its sheet.
  useLayoutEffect(() => {
    setViewIndex(0);
    scrollerRef.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [index]);

  // The bottom-left ring is the scroll progress of the project images: the arc
  // fills as the sheet is scrolled (0% is the plain hollow ring the reference
  // shows). Updated straight on the DOM node to keep scrolling render-free.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const ring = ringRef.current;
    if (!scroller || !ring) return undefined;

    const update = () => {
      const max = scroller.scrollHeight - scroller.clientHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / max)) : 0;
      ring.style.setProperty('--progress', String(progress));
      ring.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    };

    update();
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      scroller.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [index]);

  const step = useCallback((delta) => onStep(delta), [onStep]);
  const progressRing = (
    <span
      className="project-stage__ring"
      ref={ringRef}
      style={{ '--progress': 0 }}
      role="progressbar"
      aria-label="项目图片滑动进度"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="0"
    >
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle className="project-stage__ring-track" cx="18" cy="18" r="15.5" />
        <circle className="project-stage__ring-progress" cx="18" cy="18" r="15.5" />
      </svg>
    </span>
  );

  return (
    <div
      className={`project-stage${item.centeredSheet ? ' project-stage--centered' : ''}${CaseStudy ? ` ${item.caseStudyClassName || 'project-stage--editorial'}` : ''}${closing ? ' is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-stage-title"
      ref={dialogRef}
    >
      <div className="project-stage__scrim" onClick={requestClose} aria-hidden="true" />

      {hasNeighbors && (
        <>
          <button
            type="button"
            className="project-stage__peek project-stage__peek--prev"
            onClick={() => step(-1)}
            aria-label={`上一个项目：${prev.label}`}
            tabIndex={-1}
          >
            <ProjectImage key={prev.image} src={prev.image} alt="" delay={250} decoding="async" draggable={false} />
          </button>
          <button
            type="button"
            className="project-stage__peek project-stage__peek--next"
            onClick={() => step(1)}
            aria-label={`下一个项目：${next.label}`}
            tabIndex={-1}
          >
            <ProjectImage key={next.image} src={next.image} alt="" delay={250} decoding="async" draggable={false} />
          </button>
        </>
      )}

      <div className="project-stage__card">
        {CaseStudy ? (
          <CaseStudy
            key={item.label}
            item={item}
            scrollerRef={scrollerRef}
            progressRing={progressRing}
            onPreviousProject={() => step(-1)}
            onNextProject={hasNeighbors ? () => step(1) : undefined}
          />
        ) : (
          <>
            {/* left column — the brief */}
            <div className="project-stage__info">
              <h2 className="project-stage__title" id="project-stage-title">
                <TitlePhrases text={item.label} />
              </h2>
              {item.centeredSheet && item.award && (
                <div className="case-delivery"><h3>设计交付</h3><p>{item.award}</p></div>
              )}
              {!item.centeredSheet && item.desc && <p className="project-stage__desc">{item.desc}</p>}
              {item.designIntro && <div className="project-stage__notes"><p className="project-stage__note-label">{item.introHeading || "设计介绍"}</p><p className="project-stage__note-text">{item.designIntro}</p></div>}
              {item.designNote && <div className="project-stage__notes"><p className="project-stage__note-label">{item.noteHeading || "设计说明"}</p><p className="project-stage__note-text">{item.designNote}</p></div>}

              {item.viewLabels && (
                <div className="case-view-picker" role="group" aria-label="作品视图">
                  {item.viewLabels.map((label, i) => (
                    <button key={label} type="button" aria-pressed={viewIndex === i}
                      onClick={() => {
                        setViewIndex(i);
                        scrollerRef.current?.scrollTo({ top: 0 });
                      }}>
                      {label}
                    </button>
                  ))}
                </div>
              )}

              <div className="project-stage__meta">
                {hasNeighbors && (
                  <button
                    type="button"
                    className="project-stage__link"
                    onClick={() => step(1)}
                    aria-label="查看下一个项目"
                  >
                    {item.centeredSheet ? "下一个项目 →" : <span aria-hidden="true">↗</span>}
                  </button>
                )}
                {item.year && <span className="project-stage__year">{item.year}</span>}
                {!item.centeredSheet && item.award && (
                  <span className="project-stage__award" title={item.award} role="img" aria-label={item.award}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
                      <path d="M7 5.5H4.6A2.6 2.6 0 0 0 7.2 8.4" />
                      <path d="M17 5.5h2.4A2.6 2.6 0 0 1 16.8 8.4" />
                      <path d="M12 14v3.2" />
                      <path d="M9.4 20.4h5.2" />
                      <path d="M10.2 17.2h3.6l1 3.2H9.2l1-3.2Z" />
                    </svg>
                  </span>
                )}
              </div>

              {progressRing}

              {/* per-project keyword folder — palette + keywords come from the item.
                  Keyed by project: stepping with ←/→ keeps this modal mounted, and
                  without the key an open folder would carry its open state (and its
                  Matter bodies) over to the next project's palette. */}
              {!item.centeredSheet && <ProjectFloat key={item.label} config={item.folderFloat} />}
            </div>

            {/* right column — the case-study sheet fills the viewer edge to edge
                (the reference's content spans its viewer 100%, 0px side insets);
                stepping stays available via the peeks, the ↗ button and ←/→ */}
            <div className="project-stage__viewer">
              <div className="project-stage__scroll" ref={scrollerRef} tabIndex={item.centeredSheet ? 0 : undefined}>
                {IntroContent ? <IntroContent viewIndex={viewIndex} /> : introSheets.map((sheet, sheetIndex) => (
                  <img
                    key={`${sheet.src || sheet}-${sheetIndex}`}
                    className="project-stage__sheet"
                    {...(typeof sheet === 'string' ? { src: sheet } : sheet)}
                    decoding="async"
                    fetchPriority={sheetIndex === 0 ? 'high' : 'low'}
                    alt={sheetIndex === 0 ? (item.alt || `${item.label}设计说明`) : `${item.label}海报 ${sheetIndex + 1}`}
                    draggable={false}
                  />
                ))}
              </div>
              {/* GradualBlur at the bottom edge of the long sheet (母亲节 only for now).
                  `autoHide` follows the sheet scroller, so the blur dissolves exactly as
                  the sheet reaches its end instead of sitting on the last centimetres. */}
              {item.stageBlur && (
                <GradualBlur {...item.stageBlur} container={scrollerRef} />
              )}
            </div>
            {item.centeredSheet && (
              <aside className="case-details" aria-label="项目信息">
                <div className="project-stage__intro"><h3>{item.introHeading || '项目介绍'}</h3><p>{item.desc}</p></div>
                {FinalHighlights && viewIndex === 0 && <FinalHighlights scrollerRef={scrollerRef} />}

                <ProjectFloat compact key={item.label} config={item.folderFloat} />
              </aside>
            )}
          </>
        )}
      </div>

      <button
        type="button"
        className="project-stage__close"
        onClick={requestClose}
        ref={closeRef}
        aria-label="关闭项目"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}
