import { useRef } from "react";
import { discArt } from "./asset.js";

function captureDisc(button) {
  const bounds = button.getBoundingClientRect();
  const style = getComputedStyle(button);
  const surface = button.querySelector(".tv-surface");
  const matrix = new DOMMatrix(style.transform);
  // The viewport centre already includes the button's positioning translation.
  matrix.m41 = 0;
  matrix.m42 = 0;
  return {
    x: bounds.left + bounds.width / 2,
    y: bounds.top + bounds.height / 2,
    size: parseFloat(style.width),
    transform: matrix.toString(),
    surfaceTransform: getComputedStyle(surface).transform,
    foilAngle: style.getPropertyValue("--foil-angle").trim() || "148deg",
  };
}

export default function TelevisionStage({ shows, active, step, open, intro, incoming, onFlipEnd }) {
  const origin = useRef(null);
  const dragged = useRef(false);
  const lastWheel = useRef(0);

  function trackLight(event) {
    if (intro || event.pointerType !== "mouse" || event.buttons) return;
    const button = event.currentTarget;
    const bounds = button.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    button.style.setProperty("--foil-angle", `${128 + 35 * x + 14 * y}deg`);
    button.style.setProperty("--tilt", `${(x - .5) * 6}deg`);
  }

  function finishDrag(event) {
    if (intro || !origin.current) return;
    const dx = event.clientX - origin.current.x;
    const dy = event.clientY - origin.current.y;
    const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    origin.current = null;
    if (Math.abs(delta) > 32) {
      dragged.current = true;
      step(delta < 0 ? 1 : -1);
    }
  }

  return (
    <div className="tv-stage" onWheel={event => {
      if (intro) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < 3 || performance.now() - lastWheel.current < 380) return;
      lastWheel.current = performance.now();
      step(Math.sign(delta));
    }} onPointerDown={event => {
      origin.current = { x: event.clientX, y: event.clientY };
      dragged.current = false;
      event.target.setPointerCapture(event.pointerId);
    }} onPointerUp={finishDrag} onPointerCancel={() => { origin.current = null; }}>
      {incoming?.[1] && active === shows.length - 1 && <div className="tv-disc joining-neighbour" data-position="next" aria-hidden="true">
        <span className="tv-surface"><img src={discArt(incoming[1])} alt="" data-crop-disc={incoming[1].cropDisc || undefined} /><i className="disc-grooves" aria-hidden="true" /></span>
      </div>}
      {shows.map((show, i) => {
        const distance = i - active;
        const nextShow = distance === 0 || distance === 1 ? incoming?.[distance] : null;
        const position = distance === 0 ? "current" : distance === 1 ? "next" : distance === -1 ? "previous" : distance === -2 ? "trailing" : distance < 0 ? "past" : "distant";
        return (
          <button key={show.slug} type="button" className="tv-disc" data-position={position}
            aria-hidden={Math.abs(distance) > 1 || intro} tabIndex={distance === 0 && !intro ? 0 : -1}
            aria-label={show.title} onPointerMove={trackLight} onClick={event => {
              if (!intro && !incoming && (!dragged.current || event.detail === 0)) {
                if (distance === 0) open(captureDisc(event.currentTarget));
                else step(Math.sign(distance));
              }
              dragged.current = false;
            }}>
            <span className={`disc-turn${nextShow ? " turning" : ""}`}
              onAnimationEnd={event => {
                if (distance === 0 && event.animationName === "collection-flip") onFlipEnd();
              }}>
              <span className="tv-surface">
                <img draggable="false" src={discArt(show)} alt="" data-crop-disc={show.cropDisc || undefined} /><i className="disc-grooves" aria-hidden="true" />
              </span>
              {nextShow && <span className="tv-surface disc-reverse">
                <img draggable="false" src={discArt(nextShow)} alt="" data-crop-disc={nextShow.cropDisc || undefined} /><i className="disc-grooves" aria-hidden="true" />
              </span>}
            </span>
            <svg className="tv-ink" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
              <path pathLength="1" d="M 18 46 C 35 17 65 -3 96 -5 C 139 -8 172 10 191 45 C 209 76 209 114 198 147 C 186 184 143 206 105 207 C 65 210 29 193 9 157 C -7 127 -9 83 9 55 Q 23 27 48 12" />
              <path pathLength="1" d="M 23 32 C 57 -2 101 -9 142 3 C 176 15 197 48 202 77 C 213 115 197 162 171 185 Q 146 206 116 207" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}








