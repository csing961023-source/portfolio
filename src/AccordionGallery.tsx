// AccordionGallery — hover/click accordion image gallery (react-bits).
// Source: DavidHDev/react-bits — https://github.com/DavidHDev/react-bits
// License: MIT + Commons Clause License Condition v1.0 (kept as-is from upstream)
import { useRef, useEffect, useEffectEvent, useState, useCallback, CSSProperties, KeyboardEvent, MouseEvent } from 'react';
import { preloadProjectStage } from './ProjectStage';
import ProjectImage from './ProjectImage';
import { coverSizes } from './projectMedia';
import { gsap } from 'gsap';

import './AccordionGallery.css';

export interface AccordionGalleryItem {
  image: string;
  imageSrcSet?: string;
  label?: string;
  link?: string;
  alt?: string;
  compactLabel?: string;
}

export interface AccordionGalleryProps {
  items?: AccordionGalleryItem[];
  defaultIndex?: number;
  activeIndex?: number;
  onActiveChange?: (index: number) => void;
  accentColor?: string;
  overlayColor?: string;
  textColor?: string;
  height?: number;
  gap?: number;
  radius?: number;
  expandRatio?: number;
  orientation?: 'horizontal' | 'vertical';
  duration?: number;
  ease?: string;
  parallax?: number;
  tilt?: number;
  stagger?: number;
  trigger?: 'hover' | 'click';
  showLabels?: boolean;
  grayscale?: boolean;
  className?: string;
  imageLoading?: 'eager' | 'lazy';
  paused?: boolean;
  ariaLabel?: string;
  /** Exact artwork aspect (width / height, e.g. 0.75 for 3:4). When set, the
   *  gallery derives its height from the expanded panel's width and the media
   *  box fills the panel, so a portrait artwork shows whole instead of being
   *  cropped to a fixed box. */
  mediaAspect?: number;
  /** Fired when the already-active panel is clicked or keyboard-activated —
   *  used to open that artwork's design notes. Inactive panels still switch. */
  onActivate?: (index: number, opener: HTMLElement) => void;
}

const DEFAULT_ITEMS: AccordionGalleryItem[] = [
  { image: 'https://picsum.photos/id/1015/900/1200', label: 'Canyon', link: '#' },
  { image: 'https://picsum.photos/id/1018/900/1200', label: 'Ridgeline', link: '#' },
  { image: 'https://picsum.photos/id/1039/900/1200', label: 'Falls', link: '#' },
  { image: 'https://picsum.photos/id/1043/900/1200', label: 'Harbour', link: '#' },
  { image: 'https://picsum.photos/id/1044/900/1200', label: 'Skyline', link: '#' }
];

const AccordionGallery = ({
  items = DEFAULT_ITEMS,
  defaultIndex = 2,
  activeIndex,
  onActiveChange,
  accentColor = '#ffffff',
  overlayColor = '#060010',
  textColor = '#ffffff',
  height = 460,
  gap = 10,
  radius = 16,
  expandRatio = 0.52,
  orientation = 'horizontal',
  duration = 0.6,
  ease = 'power3.out',
  parallax = 0.5,
  tilt = 8,
  stagger = 0.06,
  trigger = 'hover',
  showLabels = true,
  grayscale = true,
  className = '',
  imageLoading,
  paused = false,
  ariaLabel = 'Image accordion gallery',
  mediaAspect,
  onActivate
}: AccordionGalleryProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLElement | null)[]>([]);
  const barRefs = useRef<(HTMLElement | null)[]>([]);
  const textRefs = useRef<(HTMLElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const firstRunRef = useRef(true);
  const mediaSizeRef = useRef(320);

  const vertical = orientation === 'vertical';
  const count = items.length;
  const [localIndex, setLocalIndex] = useState(Math.min(Math.max(defaultIndex, 0), count - 1));
  const active = activeIndex ?? localIndex;
  const setActive = (index: number) => {
    if (activeIndex === undefined) setLocalIndex(index);
    onActiveChange?.(index);
  };

  // A quick pass only needs the expanded panel. Stop admitting neighbours
  // when the rail leaves the viewport, including during smooth anchor jumps.
  const [nearby, setNearby] = useState(imageLoading !== 'lazy');
  useEffect(() => {
    if (imageLoading !== 'lazy') return;
    const gallery = rootRef.current!;
    // A direct fragment can be positioned before the preceding React roots
    // take up space. Only realign the browser-focused project on first entry.
    const section = gallery.closest('section[id]');
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (section && document.activeElement === section && location.hash === '#' + section.id &&
        navigation?.type === 'navigate' && Math.abs(section.getBoundingClientRect().top) > 1) {
      section.scrollIntoView({ behavior: 'instant' });
    }
    const observer = new IntersectionObserver(entries => {
      const near = entries[entries.length - 1].isIntersecting;
      setNearby(near);
      if (near) preloadProjectStage();
    }, { rootMargin: '240px 0px' });
    observer.observe(gallery);
    return () => observer.disconnect();
  }, [imageLoading]);

  const prefersReduced =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  const applyLayout = useCallback(
    (animate: boolean) => {
      const panels = panelRefs.current;
      if (!panels.length) return;

      const r = Math.min(Math.max(expandRatio, 0.2), 0.9);
      const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
      const mediaSize = mediaSizeRef.current;

      tlRef.current?.kill();
      const dur = animate && !prefersReduced ? duration : 0;
      const tl = gsap.timeline();

      panels.forEach((panel, i) => {
        if (!panel) return;
        const isActive = i === active;
        const media = mediaRefs.current[i];
        const bar = barRefs.current[i];
        const text = textRefs.current[i];

        // With flat, label-free panels only the incoming and outgoing panels
        // change. An interrupted collapse still needs to finish its tween.
        if (dur && !isActive && !tilt && !parallax && !showLabels &&
            panel.style.flexGrow === '1' && media?.style.getPropertyValue('--ag-gray') === String(+grayscale)) {
          return;
        }

        const rot = isActive ? 0 : i < active ? tilt : -tilt;
        const rotProp = vertical ? { rotateX: -rot } : { rotateY: rot };

        tl.to(panel, { flexGrow: isActive ? grow : 1, ...rotProp, duration: dur, ease }, 0);

        if (media) {
          const drift = Math.max(-1.5, Math.min(1.5, active - i));
          const shift = drift * parallax * mediaSize * 0.06;
          const gray = grayscale ? (isActive ? 0 : 1) : 0;
          tl.to(
            media,
            {
              xPercent: -50,
              yPercent: -50,
              x: vertical ? 0 : isActive ? 0 : shift,
              y: vertical ? (isActive ? 0 : shift) : 0,
              '--ag-gray': gray,
              '--ag-dim': isActive ? 0 : 0.35,
              duration: dur,
              ease
            },
            0
          );
        }

        if (showLabels && bar && text) {
          if (isActive) {
            tl.to([bar, text], { opacity: 1, x: 0, duration: dur, ease, stagger: prefersReduced ? 0 : stagger }, 0);
          } else {
            tl.to([bar, text], { opacity: 0, x: -14, duration: dur * 0.6, ease }, 0);
          }
        }
      });

      tlRef.current = tl;
    },
    [
      active,
      count,
      expandRatio,
      duration,
      ease,
      vertical,
      tilt,
      parallax,
      grayscale,
      showLabels,
      stagger,
      prefersReduced
    ]
  );

  // A selection change only needs the tween. Keep the size observer mounted
  // and read the current selection when a resize actually changes geometry.
  const onResize = useEffectEvent(() => applyLayout(false));
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    let measuredSize = -1;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const total = vertical ? rect.height : rect.width;
      if (total === measuredSize) return;
      const initial = measuredSize < 0;
      measuredSize = total;
      const usable = Math.max(total - gap * (count - 1), 120);
      const size = Math.max(140, usable * Math.min(Math.max(expandRatio, 0.2), 0.9) * 1.22);
      mediaSizeRef.current = size;
      el.style.setProperty('--ag-media-size', `${size}px`);

      // Exact-aspect mode: derive the gallery height from the expanded panel's
      // width so the active artwork keeps its true aspect ratio (no cropping).
      if (!vertical && typeof mediaAspect === 'number' && mediaAspect > 0) {
        const ratio = Math.min(Math.max(expandRatio, 0.2), 0.9);
        const grow = count > 1 ? (ratio * (count - 1)) / (1 - ratio) : 1;
        const activeShare = grow / (grow + Math.max(count - 1, 0));
        const activeWidth = usable * activeShare;
        const maxHeight = Math.max(300, (window.innerHeight || 900) * 0.72);
        const target = Math.min(Math.max(activeWidth / mediaAspect, 300), maxHeight);
        el.style.height = `${Math.round(target)}px`;
        el.style.setProperty('--ag-media-size', `${Math.round(activeWidth)}px`);
        mediaSizeRef.current = Math.round(activeWidth);
      }

      if (!initial) onResize();
    };

    measure();
    // Measuring the artwork can resize the observed gallery itself. Defer the
    // write beyond the observer callback to avoid a resize loop on rotation.
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [gap, count, expandRatio, vertical, mediaAspect]);

  useEffect(() => {
    applyLayout(!firstRunRef.current);
    firstRunRef.current = false;
  }, [applyLayout, gap, mediaAspect]);

  useEffect(
    () => () => {
      tlRef.current?.kill();
    },
    []
  );

  const handleEnter = (i: number) => {
    if (trigger === 'hover') setActive(i);
  };

  const handleClick = (i: number, e: MouseEvent<HTMLElement>) => {
    if (i !== active) {
      e.preventDefault();
      setActive(i);
      return;
    }
    if (onActivate) {
      e.preventDefault();
      onActivate(i, e.currentTarget);
    }
  };

  const handleKeyDown = (i: number, e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      panelRefs.current[(i + 1) % count]?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      panelRefs.current[(i - 1 + count) % count]?.focus({ preventScroll: true });
    } else if ((e.key === 'Enter' || e.key === ' ') && i === active && onActivate) {
      e.preventDefault();
      onActivate(i, e.currentTarget);
    }
  };

  const aspectMode = !vertical && typeof mediaAspect === 'number' && mediaAspect > 0;

  const rootStyle = {
    '--ag-accent': accentColor,
    '--ag-overlay': overlayColor,
    '--ag-text': textColor,
    '--ag-gap': `${gap}px`,
    '--ag-radius': `${radius}px`,
    // In exact-aspect mode the height is measured from the panel width, so the
    // inline height is left to the measure() effect instead of the prop.
    height: aspectMode ? undefined : vertical ? `${Math.round(height * 1.6)}px` : `${height}px`
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={`accordion-gallery${vertical ? ' accordion-gallery--vertical' : ''}${aspectMode ? ' accordion-gallery--fit' : ''}${className ? ` ${className}` : ''}`}
      style={rootStyle}
      role={onActivate ? 'group' : 'list'}
      aria-label={ariaLabel}
    >
      {items.map((item, i) => {
        const isActive = i === active;
        const Tag = (item.link ? 'a' : 'div') as 'a';
        return (
          <Tag
            key={i}
            ref={(el: HTMLElement | null) => {
              panelRefs.current[i] = el;
            }}
            className={`ag-panel${isActive ? ' ag-panel--active' : ''}`}
            style={{ borderRadius: `${radius}px` }}
            href={item.link || undefined}
            onClick={e => handleClick(i, e)}
            onPointerEnter={e => { if (e.pointerType === 'mouse') handleEnter(i); }}
            onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setActive(i); }}
            onKeyDown={e => handleKeyDown(i, e)}
            role={onActivate && !item.link ? 'button' : 'listitem'}
            aria-haspopup={onActivate ? 'dialog' : undefined}
            aria-expanded={onActivate ? isActive : undefined}
            tabIndex={0}
            aria-current={isActive ? 'true' : undefined}
            aria-label={item.label}
          >
            <span className="ag-panel__frame">
              <span
                className="ag-panel__media"
                ref={(el: HTMLElement | null) => {
                  mediaRefs.current[i] = el;
                }}
              >
                <ProjectImage src={item.image} srcSet={isActive ? item.imageSrcSet : undefined}
                  sizes={item.imageSrcSet ? coverSizes : undefined}
                  priority={imageLoading !== 'lazy' || (nearby && isActive)}
                  paused={!nearby || paused} delay={400}
                  alt={item.alt || item.label || ''} decoding="async" draggable={false} />
              </span>
              <span className="ag-panel__overlay" aria-hidden="true" />
            </span>
            {item.compactLabel && <span className="ag-panel__compact-label" aria-hidden="true">{item.compactLabel}</span>}
            {showLabels && (
              <span className="ag-panel__label" aria-hidden="true">
                <span
                  className="ag-panel__bar"
                  ref={(el: HTMLElement | null) => {
                    barRefs.current[i] = el;
                  }}
                />
                <span
                  className="ag-panel__text"
                  ref={(el: HTMLElement | null) => {
                    textRefs.current[i] = el;
                  }}
                >
                  {item.label}
                </span>
              </span>
            )}
          </Tag>
        );
      })}
    </div>
  );
};

export default AccordionGallery;

