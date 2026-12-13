const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const mix = (start, end, t) => start + (end - start) * t;

// Match the shelf camera (40° vertical field of view). Work in screen pixels
// so the same disc can land on the existing button without swapping artwork.
export function projection(stage, counter, dock) {
  const disc = stage.querySelector('[data-position="current"]');
  const next = stage.querySelector('[data-position="next"]');
  const { clientWidth: w, clientHeight: h } = stage;
  const mobile = w <= 991;
  const focal = h / (2 * Math.tan(Math.PI / 9));
  const scale = mobile ? Math.min(4.4 * w / (4.4 * focal - .5 * w), .4 * 4.4 * h / focal) : 1.08;
  const radius = scale * (mobile ? 1.5 : 1);
  const height = counter.offsetHeight;
  const edge = height / 2;
  const gap = height * .35;
  const halfWidth = Math.max(counter.children[0].firstChild.offsetWidth + 2 * counter.lastChild.offsetWidth,
    3 * counter.lastChild.offsetWidth) / 2;
  const ceiling = mobile ? edge : Math.max(edge, dock.offsetTop + dock.offsetHeight + gap);
  const floor = mobile ? Math.min(h - edge, dock.offsetTop - gap) : h - edge;
  const restDepth = 4.4 + scale * .03;
  const top = -scale * .06 * Math.cos(Math.PI / 6);
  const startDepth = restDepth + .7;
  const startRadius = .8 * radius * .901 * focal / (startDepth - .4 * radius);
  const drop = clamp((floor - height - gap - startRadius - h / 2) * startDepth / focal - top, 0, 3);

  disc.style.removeProperty("transform");
  const css = getComputedStyle(disc);
  const size = parseFloat(css.width);
  const x = w / 2 - parseFloat(css.left);
  const y = h / 2 - parseFloat(css.top);
  const rest = new DOMMatrix(css.transform).toFloat64Array();
  const neighbourOffset = next ? parseFloat(getComputedStyle(next).left) - w / 2 : 0;
  const startX = -size / 2 - neighbourOffset * (mobile ? .2 : .42);
  const startY = -size / 2 + h * (mobile ? .04 : .13);

  return ({ rise, turn, angle, fan, spread, anchor }) => {
    const depth = restDepth + .7 * (1 - rise);
    const unit = focal / depth;
    const dy = (top + drop * (1 - rise)) * unit;
    const grow = 1 - Math.max(0, 1 - 2 * rise) ** 2;
    const zoom = Math.max(.001, 1.6 * radius * grow * unit / size);
    const spin = 1 - turn;
    const matrix = new DOMMatrix().translate(x - size / 2, y - size / 2);
    const lens = new DOMMatrix();
    lens.m34 = -1 / focal;
    matrix.multiplySelf(lens).translateSelf(0, dy).rotateSelf(30, 0, 0)
      .rotateSelf(0, -30 - 90 * spin, 0).rotateSelf(-63 * spin * spin)
      .scaleSelf(zoom, zoom, zoom);
    // Blend the perspective projection into the shelf's resting CSS transform.
    const pose = matrix.toFloat64Array();
    for (let i = 0; i < pose.length; i++) pose[i] = mix(pose[i], rest[i], fan);
    disc.style.transform = new DOMMatrix(pose).toString();
    disc.style.visibility = grow ? "visible" : "hidden";
    if (next) {
      next.style.scale = String(spread);
      next.style.translate = `${startX * (1 - spread)}px ${startY * (1 - spread)}px`;
    }

    // Project a point on the tilted rim, independent of the initial scale-up.
    const rim = .8 * radius;
    const r = anchor * unit * rim / (1 - .5 * rim / depth) * Math.hypot(Math.cos(Math.PI / 6), .25 - .5 * dy / focal);
    const dx = -Math.sin(angle) * (r + halfWidth + gap);
    const cy = mix(floor - edge, h / 2 + dy + Math.cos(angle) * (r + edge + gap), anchor);
    const limit = Math.max(0, w / 2 - edge - halfWidth);
    counter.style.transform = `translate3d(${clamp(dx, -limit, limit)}px,${clamp(cy, ceiling + edge, floor - edge) - edge}px,0)`;
  };
}
