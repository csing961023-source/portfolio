// Small maths helpers for the poster-ring stage.
export const TAU = Math.PI * 2;
export const HALF_PI = Math.PI / 2;
export const DEG = Math.PI / 180;

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;

export const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
export const easeInOutCubic = (x) =>
    x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeInOutQuart = (x) =>
    x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;

export const smoothstep = (a, b, x) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
};

// Ring slot for plane i: the fan opens from the seed outwards, alternating
// sides (0, +1, -1, +2, -2…), so consecutive indices sit on opposite sides.
export const signedOffset = (i) =>
    i === 0 ? 0 : i % 2 === 1 ? (i + 1) / 2 : -i / 2;

// Relaxation factor toward a target, written per 60fps frame and corrected for
// real frame time so the feel holds at any refresh rate.
export const chase = (dt, rate) => 1 - Math.pow(1 - rate, dt * 60);
