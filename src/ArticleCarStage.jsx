import { useRef, useState } from 'react';
import ProjectImage from './ProjectImage';
import './ArticleCarStage.css';

export default function ArticleCarStage({ panel, scrollerRef, active }) {
  const trackRef = useRef(null);
  const drag = useRef(null);
  const [index, setIndex] = useState(0);
  const last = panel.cars.length - 1;

  function select(next) {
    const track = trackRef.current;
    track.scrollTo({
      left: Math.min(last, Math.max(0, next)) * track.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  // Touch and trackpad use the browser's native scroll snapping.
  function startDrag(event) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const track = event.currentTarget;
    drag.current = { x: event.clientX, left: track.scrollLeft, index };
    track.dataset.dragging = 'true';
    track.setPointerCapture(event.pointerId);
  }

  function endDrag(event) {
    if (!drag.current) return;
    const start = drag.current;
    drag.current = null;
    const track = event.currentTarget;
    const distance = start.x - event.clientX;
    const step = Math.abs(distance) > track.clientWidth * .12 ? Math.sign(distance) : 0;
    delete track.dataset.dragging;
    select(start.index + (event.type === 'pointerup' ? step : 0));
  }

  function onKeyDown(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    select(index + (event.key === 'ArrowLeft' ? -1 : 1));
  }

  return <section className="car-stage" aria-label={panel.title} onKeyDown={onKeyDown}>
    <div className="car-stage__controls" role="group" aria-label={panel.title + '车型切换'}>
      <div className="car-stage__status" aria-live="polite" aria-atomic="true">
        <span>{index + 1} / {panel.cars.length}</span>
        <strong>{panel.cars[index].name}</strong>
      </div>
      {[-1, 1].map(direction => <button type="button" key={direction}
        className={direction < 0 ? 'car-stage__prev' : 'car-stage__next'}
        aria-label={direction < 0 ? '上一款车' : '下一款车'}
        aria-disabled={direction < 0 ? index === 0 : index === last}
        onClick={() => select(index + direction)}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d={direction < 0 ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      </button>)}
    </div>
    <div className="car-stage__art" data-panel-art>
      <ProjectImage src={panel.image} alt="" width="750" height={panel.height} scrollerRef={scrollerRef} priority={active} />
      <div className="car-stage__track" ref={trackRef}
        onScroll={event => {
          const track = event.currentTarget;
          setIndex(Math.min(last, Math.max(0, Math.round(track.scrollLeft / track.clientWidth))));
        }}
        onPointerDown={startDrag} onPointerMove={event => {
          if (drag.current) event.currentTarget.scrollLeft = drag.current.left + drag.current.x - event.clientX;
        }} onLostPointerCapture={endDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
        {panel.cars.map((car, i) => <ProjectImage key={car.name} src={car.image} alt="" draggable={false}
          width="750" height={panel.height} scrollerRef={scrollerRef} priority={active && i === index} />)}
      </div>
      <ProjectImage className="car-stage__foreground" src={panel.foreground} alt=""
        width="750" height={panel.height} scrollerRef={scrollerRef} priority={active} />
    </div>
  </section>;
}
