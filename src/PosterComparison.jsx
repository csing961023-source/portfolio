import { useState } from 'react';

export default function PosterComparison({ left, right, leftLabel, rightLabel }) {
  const [split, setSplit] = useState(50);

  function updateSplit(event) {
    const frame = event.currentTarget.parentElement.getBoundingClientRect();
    const percentage = Math.round((event.clientX - frame.left) / frame.width * 100);
    setSplit(Math.min(100, Math.max(0, percentage)));
  }

  return (
    <div className="yao-case__comparison">
      <div className="yao-case__comparison-frame" style={{ '--yao-split': `${split}%` }}>
        <img src={right.src} width={right.width} height={right.height} alt={right.alt} loading="lazy" decoding="async" draggable={false} />
        <img className="yao-case__comparison-first" src={left.src} width={left.width} height={left.height} alt={left.alt} loading="lazy" decoding="async" draggable={false} />
        <span className="yao-case__divider" aria-hidden="true">
          <span className="yao-case__grip">
            <svg viewBox="0 0 30 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m10 8-4 4 4 4m10-8 4 4-4 4" /></svg>
          </span>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          aria-label="拖动对照两期主视觉"
          aria-valuetext={`${leftLabel} ${split}%，${rightLabel} ${100 - split}%`}
          onChange={(event) => setSplit(Number(event.target.value))}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            event.currentTarget.setPointerCapture(event.pointerId);
            updateSplit(event);
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) updateSplit(event);
          }}
          onKeyDown={(event) => {
            // The modal also uses horizontal arrows to switch portfolio projects.
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') event.stopPropagation();
          }}
        />
      </div>
      <p className="yao-case__compare-hint" aria-hidden="true">拖动中线对照两期原稿</p>
    </div>
  );
}

