import { useLayoutEffect, useRef } from 'react';
import './InkMark.css';

export default function InkMark({ scroller, index, panel, anchor, expanded }) {
  const svg = useRef(null);
  const stroke = useRef(null);
  const tip = useRef(null);

  useLayoutEffect(() => {
    const reader = scroller.current;
    const root = svg.current.closest('.article-reader, .project-stage__card');
    const section = reader.children[index];
    const picture = section.querySelector('[data-panel-art]') ?? section;
    function position() {
      const box = root.getBoundingClientRect();
      const image = picture.getBoundingClientRect();
      const viewport = reader.getBoundingClientRect();
      const label = anchor.current.getBoundingClientRect();
      const targetY = image.top + image.height * panel.point[1];
      const targetX = image.left + image.width * panel.point[0];
      svg.current.dataset.visible = String(targetY > viewport.top + 6 && targetY < viewport.bottom - 8);
      svg.current.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
      const x = targetX - box.left;
      const y = targetY - box.top;
      const compact = window.matchMedia('(max-width: 860px)').matches;
      const startX = compact ? Math.min(x + 50, viewport.right - box.left - 5) : label.left - box.left - 8;
      const startY = compact ? Math.min(y + 41, viewport.bottom - box.top - 4) : label.top - box.top + 16;
      const span = startX - x;
      const bend = compact ? 12 : Math.min(62, span * .18);
      const cx = x + span * .23;
      const cy = y + bend;
      stroke.current.setAttribute('d', `M${startX} ${startY} C${startX-span*.32} ${startY+bend*.65} ${cx} ${cy} ${x} ${y}`);
      tip.current.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(cy-y,cx-x)*180/Math.PI})`);
    }
    const observer = new ResizeObserver(position);
    [root, reader, picture, anchor.current].forEach(el => observer.observe(el));
    root.addEventListener('scroll', position, { capture: true, passive: true });
    root.addEventListener('animationend', position);
    position();
    return () => {
      observer.disconnect();
      root.removeEventListener('scroll', position, true);
      root.removeEventListener('animationend', position);
    };
  }, [index, panel, expanded, scroller, anchor]);

  return <svg className="reader-ink" aria-hidden="true" ref={svg}>
    <path ref={stroke} className="reader-ink__line" pathLength="1" />
    <path ref={tip} className="reader-ink__tip" d="M9 -3.6 Q4 -1.8 0 0 Q4.3 1.6 8 4" />
  </svg>;
}
