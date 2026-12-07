// Every tunable for the poster-ring stage, in one place.
//
// Ported from MegD1/Ice-works-showcase (MIT) — see NOTICE.md in this folder.
//
// Two conventions, both different from the source because our card is portrait:
//
//  - `cardLong` is the poster's FINAL long edge at `refWidth`, before the window
//    fit. The source quoted `planeSize` as the *pre-scale* size (90px) and
//    multiplied by `endScale` (4.46) at the stage move; here the same ratio is
//    kept but expressed the other way round, so the number you tune is the size
//    you actually see.
//  - Every px figure below is quoted in the source's own "plane px" unit and
//    converted in the layout loop by
//        PXR = (cardLong / 267) * fit * planeK      (absolute px)
//        GX  = PXR * scaleNow * endScale            (px that scale with the ring)
//    267 is the source card's resting long edge, so every ratio in params.js
//    means what it meant there, and the numbers transfer directly.
import { TAU } from "./utils.js";

const REF_WIDTH = 1512;
const REF_HEIGHT = 870;

export const defaultParams = () => ({
    // -- fit ---------------------------------------------------------------
    refWidth: REF_WIDTH,
    refHeight: REF_HEIGHT,
    minScale: 0.5,
    maxScale: 1.75,
    narrowAt: 1024, // inclusive
    narrowPlane: 1.0,
    narrowEndScale: 3.2, // cards grow faster than the arc, or the gaps close up

    // -- geometry -----------------------------------------------------------
    // The ring now lives inside the project stage's right-hand viewer, so the
    // poster is sized from that box rather than the window: cardLongFrac of the
    // viewer's height, which leaves room for a neighbour sliver top and bottom.
    cardLongFrac: 0.46,
    cardAspect: 3 / 4, // width / height
    count: 32,
    gap: 0.22, // resting space between neighbours, as a fraction of the card height
    radius: 7, // corner radius, plane px
    blend: 14, // px over which neighbouring art crossfades inside the goo

    // -- entry -------------------------------------------------------------
    assembleTime: 1.25, // the first poster condensing out of the particle field
    launchTime: 1.35, // the seed card riding out to the ring
    spreadTime: 3.2, // the rest of the fan peeling off
    stagger: 0.26, // fraction of spreadTime separating each generation
    spinTurns: 1,
    spinTime: 2.1,
    moveTime: 1.8, // the ring sliding into its resting stage
    stageAt: 0.72, // fraction of the spread after which the stage move starts
    endScale: 4.46, // the source's ratio; keeps the fan's gooey look
    ringShiftX: 0, // px added to -radius (0 = front poster exactly centred)

    // -- scroll / drag / click --------------------------------------------
    scrollSpeed: 0.0022, // rad/s of angular velocity per px of wheel delta
    damping: 0.94, // velocity kept per 60fps frame
    maxSpeed: 7,
    dragSpeed: 1,
    snap: true, // settle with a poster facing front
    snapTime: 0.8,
    snapFrom: 1, // rad/s under which the ring commits to a slot
    pickTime: 0.55,

    // -- pointer: nothing is drawn at the cursor, it disturbs the field ----
    lag: 0.3,
    melt: 34, // px added to the ring's own blend at the cursor
    meltReach: 260,
    reach: 1.7, // lean/swell falloff, in plane px
    swell: 0.09,
    pull: 26,
    grab: 0.14, // how fast a card takes up a lean
    release: 0.06, // and how slowly it lets go — asymmetric on purpose
    web: 0.2, // hovered thread width, as a fraction of the facing edge
    webReach: 1.15,

    // neighbours standing aside from the hovered card
    sideScale: 0.035,
    sidePush: 17,
    sideDim: 0.15,
    sideReach: 2.4,

    // -- particles ---------------------------------------------------------
    focusParticles: true,
    focusParticleReach: 82,
    focusParticleCell: 11,
    focusParticleOpacity: 0.58,
    focusParticleOut: 3.2,

    assembleSpread: 3.8, // how far out the opening cloud starts
    assembleCell: 13,
    assembleOpacity: 0.96,
    assembleHaloReach: 148,
    assembleHaloOpacity: 0.72,

    // -- glass lip along the top and bottom --------------------------------
    glass: true,
    bandTop: 0.075,
    bandBottom: 0.075,
    refract: 60,
    squeeze: 0.05,
    ripple: 5,
    rippleFreq: 0.02,
    fringe: 1.5,
    sheen: 0.045,

    // -- honey between neighbours -----------------------------------------
    thread: 1.0,
    thin: 0.4,
    pinch: 0.35,
    sag: 6,
    dissolve: 2.9,
    fillet: 14,
    goo: 35,
    wobble: 3,
});

// Window fit. The ring is contained in the stage's viewer, so its size comes
// from that box; `fit` only guards the extremes (a phone-sized viewer should not
// get a 40px poster, a 4K one should not get a 2000px one).
export function metrics(w, h, p) {
    const fit = Math.min(p.maxScale, Math.max(p.minScale, h / p.refHeight));
    const narrow = w <= p.narrowAt;
    const planeK = narrow ? p.narrowPlane : 1;
    const g = fit;
    const H = Math.min(760, Math.max(150, h * p.cardLongFrac * planeK));
    const W = H * p.cardAspect;
    const step = TAU / p.count;
    const R = (H + H * p.gap) / (2 * Math.sin(step / 2));
    // One "plane px" of the source, so every number in params.js keeps the
    // meaning it had against the source's 267px card.
    const pxr = H / 267;
    return { fit, planeK, g, W, H, R, step, pxr, narrow, viewW: w, viewH: h };
}
