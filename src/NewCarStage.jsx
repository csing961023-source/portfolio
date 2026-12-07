import TitlePhrases from "./TitlePhrases";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { defaultParams, metrics } from "./newcar/params.js";
import {
    TAU,
    clamp,
    clamp01,
    smoothstep,
    signedOffset,
    chase,
    easeInOutCubic,
} from "./newcar/utils.js";
import { createAsciiTexture } from "./newcar/ascii.js";
import { FRAG, VERT, MAX_PLANES, MAX_LINKS } from "./newcar/shaders.js";
import { ATLAS, ATLAS_HD } from "./newcar/items.js";
import ProjectFloat from "./ProjectFloat";
import "./NewCarStage.css";

/* -------------------------------------------------------------------------
   The poster ring: one full-screen fragment shader drawing every poster as a
   signed distance field, so neighbouring cards melt into each other and string
   honey-like threads while they separate. Technique ported from
   MegD1/Ice-works-showcase (MIT) — see src/newcar/NOTICE.md.

   The DOM on top only carries the annotation: which region the front poster is,
   what it is about, and the index. It changes with a blur-threshold melt rather
   than a fade, the same way the ring's own cards do.
   ---------------------------------------------------------------------- */

const GL_FAIL = "WebGL2 不可用";

function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error("shader: " + log);
    }
    return sh;
}

function buildProgram(gl) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error("link: " + gl.getProgramInfoLog(prog));
    }
    return prog;
}

export default function NewCarStage({
    items,
    onClose,
    year,
    award,
    folderFloat,
    prevProject,
    nextProject,
    onStepProject,
}) {
    const canvasRef = useRef(null);
    const rootRef = useRef(null);
    const viewerRef = useRef(null);
    const engineRef = useRef(null);
    const [front, setFront] = useState(0);
    const [prevFront, setPrevFront] = useState(0);
    const [failed, setFailed] = useState("");
    const [ready, setReady] = useState(false);

    const closeRef = useRef(onClose);
    closeRef.current = onClose;

    /* ------------------------------------------------------------- engine */
    useEffect(() => {
        const canvas = canvasRef.current;
        const root = rootRef.current;
        // The ring renders into the stage's right-hand viewer, so everything is
        // measured and hit-tested against that box.
        const viewer = viewerRef.current;
        if (!canvas || !root || !viewer) return undefined;

        let gl;
        try {
            gl = canvas.getContext("webgl2", {
                alpha: true,
                antialias: true,
                premultipliedAlpha: false,
                preserveDrawingBuffer: true,
            });
        } catch (err) {
            gl = null;
        }
        if (!gl) {
            setFailed(GL_FAIL);
            return undefined;
        }

        let prog;
        try {
            prog = buildProgram(gl);
        } catch (err) {
            // A shader typo builds fine and only fails here — surface it.
            console.error("[newcar]", err.message);
            setFailed("着色器编译失败");
            return undefined;
        }

        const p = defaultParams();
        const U = {};
        const names = [
            "uResolution", "uSize", "uRadius", "uCount", "uK", "uWobble",
            "uTime", "uColor", "uGrid", "uBlend", "uTextured", "uIntro",
            "uCardParticles", "uFocusParticlePos", "uFocusParticleBox",
            "uFocusParticles", "uFocusParticleMotion", "uMouse", "uMelt",
            "uBandTop", "uBandBottom", "uGlass", "uFringe", "uSheen", "uDebug",
            "uLinkCount", "uAtlas", "uAsciiTex",
        ];
        for (const n of names) U[n] = gl.getUniformLocation(prog, n);
        U.uPos = gl.getUniformLocation(prog, "uPos[0]");
        U.uRot = gl.getUniformLocation(prog, "uRot[0]");
        U.uScale = gl.getUniformLocation(prog, "uScale[0]");
        U.uLinkA = gl.getUniformLocation(prog, "uLinkA[0]");
        U.uLinkB = gl.getUniformLocation(prog, "uLinkB[0]");
        U.uLinkPar = gl.getUniformLocation(prog, "uLinkPar[0]");

        gl.useProgram(prog);
        const quad = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 3, -1, -1, 3]),
            gl.STATIC_DRAW
        );
        const aPos = gl.getAttribLocation(prog, "aPos");
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        // The viewer is dark, so the canvas stays transparent and the particle
        // fields flip to light ink instead of the paper-black of the full-screen
        // version.
        const INK = [0.92, 0.91, 0.89];
        gl.clearColor(0, 0, 0, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.DEPTH_TEST);

        // --- ascii glyphs + atlas ---------------------------------------
        const asciiTex = createAsciiTexture(gl);
        const atlasTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, atlasTex);
        gl.texImage2D(
            gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
            new Uint8Array([0, 0, 0, 255])
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        const count = Math.min(items.length, MAX_PLANES);
        // Pick the atlas the GPU can actually hold: the HD one keeps a poster
        // crisp at 2x, the SD one always fits.
        const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        const atlasSpec =
            maxTex >= ATLAS_HD.width && maxTex >= ATLAS_HD.height ? ATLAS_HD : ATLAS;
        let atlasReady = false;
        const atlasImg = new Image();
        atlasImg.decoding = "async";
        atlasImg.onload = () => {
            gl.bindTexture(gl.TEXTURE_2D, atlasTex);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            gl.texImage2D(
                gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasImg
            );
            atlasReady = true;
        };
        atlasImg.onerror = () => {
            // Still show the goo and the annotations, just without artwork.
            console.warn("[newcar] atlas failed to load");
            atlasReady = true;
        };
        atlasImg.src = atlasSpec.url;

        // --- mutable state ----------------------------------------------
        const state = { progress: 0, launch: 0, spread: 0, spin: 0, shift: 0 };
        let viewW = 1, viewH = 1, dpr = 1;
        let M = null;
        let spinVel = 0;
        let interactive = false;
        let disposed = false;
        let picking = null;

        const hoverF = new Float32Array(MAX_PLANES);
        const leanX = new Float32Array(MAX_PLANES);
        const leanY = new Float32Array(MAX_PLANES);
        const sideF = new Float32Array(MAX_PLANES);
        const birthX = new Float32Array(MAX_PLANES);
        const birthY = new Float32Array(MAX_PLANES);
        const swellArr = new Float32Array(MAX_PLANES);
        const restX = new Float32Array(MAX_PLANES);
        const restY = new Float32Array(MAX_PLANES);
        const webF = new Float32Array(MAX_LINKS);
        let over = -1;
        let frontCellDbg = 0;
        let frontRingDbg = 0;
        let debugCell = false;
        const focusPos = { x: 0, y: 0 };
        let particleCard = -1;
        let particleAmount = 0;
        let particleFlow = 0;

        // Fan travel, hoisted: the layout loop runs 60x a second.
        const maxN = Math.max(1, Math.abs(signedOffset(count - 1)));
        const travel = new Float32Array(maxN + 2);
        const cum = new Float32Array(maxN + 2);
        let ringCx = 0; // ring centre offset from the screen centre, world px
        let ringCy = 0;
        const order = new Int32Array(count); // planes sorted by ring slot
        for (let i = 0; i < count; i++) order[i] = i;
        order.sort((a, b) => signedOffset(a) - signedOffset(b));
        let settling = false;

        const cursor = { x: 0, y: 0, px: 0, py: 0, amt: 0, inside: false, speed: 0 };
        const pointer = { id: null, down: false, lastX: 0, lastY: 0, moved: 0 };

        // flat uniform buffers
        const posBuf = new Float32Array(MAX_PLANES * 2);
        const rotBuf = new Float32Array(MAX_PLANES);
        const scaleBuf = new Float32Array(MAX_PLANES * 4);
        const linkABuf = new Float32Array(MAX_LINKS * 2);
        const linkBBuf = new Float32Array(MAX_LINKS * 2);
        const linkPBuf = new Float32Array(MAX_LINKS * 4);

        const announceRef = { current: -1 };
        const frontRef = { current: 0 };

        // --- sizing ------------------------------------------------------
        // `quality` is a render-scale multiplier the adaptive step below can
        // lower: 32 SDF planes per pixel is cheap on a real GPU and brutal on an
        // integrated one, and a portfolio should degrade, not stutter.
        let quality = 1;
        const refit = () => {
            // clientWidth/Height, not getBoundingClientRect: the viewer still
            // carries the entry animation's scale(0.985) when the first measure
            // happens, and a rect-based measure baked that in — the canvas came
            // out ~1.5% small, leaving a dark sliver on its right and bottom where
            // a peeking poster should have run to the edge.
            const w = Math.max(1, Math.round(viewer.clientWidth));
            const h = Math.max(1, Math.round(viewer.clientHeight));
            dpr = Math.min(2, window.devicePixelRatio || 1) * quality;
            viewW = w;
            viewH = h;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            canvas.style.width = w + "px";
            canvas.style.height = h + "px";
            gl.viewport(0, 0, canvas.width, canvas.height);
            M = metrics(w, h, p);
        };
        refit();

        // --- entry timeline (hand-rolled; same choreography as the source) --
        const easeInOut = (x) =>
            x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
        const power2Out = (x) => 1 - Math.pow(1 - x, 2);
        const power3InOut = easeInOutCubic;
        const START = performance.now() + 120;
        const reduce =
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const assembleDur = reduce ? 0.3 : p.assembleTime;
        const launchDur = reduce ? 0.3 : p.launchTime;
        const spreadDur = reduce ? 0.5 : p.spreadTime;
        const spinDur = reduce ? 0.4 : p.spinTime;
        const moveDur = reduce ? 0.5 : p.moveTime;
        const T1 = assembleDur; // progress done
        const T2 = T1 + launchDur; // launch done
        const spreadStart = T2 - 0.15;
        const T3 = spreadStart + spreadDur; // fan fully open
        const stageStart = spreadStart + p.stageAt * spreadDur;
        const T4 = Math.max(stageStart + spinDur, stageStart + 0.2 + moveDur);
        const entryEnd = T4 + 0.1;

        let spinDone = false;
        let shiftDone = false;
        let settledRefit = false;

        const updateTimeline = (now) => {
            const t = Math.max(0, (now - START) / 1000);
            state.progress = clamp01(t / Math.max(0.001, assembleDur));
            if (t >= T1 && atlasReady) {
                state.launch = clamp01(
                    easeInOut(clamp01((t - T1) / launchDur))
                );
            }
            if (t >= spreadStart) {
                state.spread = power2Out(
                    clamp01((t - spreadStart) / spreadDur)
                );
            }
            // The staging tweens are latched once they land. Recomputing spin from
            // `t` every frame would overwrite the wheel/drag/pick rotation on the
            // very next frame — which left the ring stuck on the first poster.
            if (t >= stageStart) {
                if (!spinDone) {
                    const k = clamp01((t - stageStart) / spinDur);
                    state.spin = p.spinTurns * TAU * easeInOut(k);
                    if (k >= 1) spinDone = true;
                }
                if (!shiftDone) {
                    const k = clamp01((t - stageStart - 0.2) / moveDur);
                    state.shift = easeInOut(k);
                    if (k >= 1) shiftDone = true;
                }
            }
            if (!interactive && t >= entryEnd) interactive = true;
            // One more measure once the viewer's entrance animation is done, so
            // the pointer maths work off the settled box.
            if (interactive && !settledRefit) {
                settledRefit = true;
                refit();
            }
            // A pick that is running owns the spin until it lands.
            if (picking) {
                const k = clamp01((now - picking.t0) / picking.dur);
                state.spin =
                    picking.from + (picking.to - picking.from) * easeInOut(k);
                if (k >= 1) picking = null;
            }
        };

        // --- the per-frame layout loop -----------------------------------
        const layout = (dt, now) => {
            // Two multipliers, so every number in params.js keeps the meaning it
            // had in the source (quoted in its own "plane px" unit):
            //   PXR — absolute px, does not shrink with the ring
            //   GX  — px that scale with the ring (endScale * stage progress)
            const PXR = M.pxr;
            const scaleNow = 1 / p.endScale + (1 - 1 / p.endScale) * state.shift;
            const GX = PXR * scaleNow * p.endScale;
            const H = M.H * scaleNow;
            const W = H * p.cardAspect;
            // The ring's front sits at 12 o'clock and the wheel's centre is one
            // radius BELOW the viewer, so the visible arc runs horizontally and
            // the neighbouring posters peek in from the left and right — which is
            // what fits a wide viewer. Neighbours are therefore separated along
            // the card's width, so the radius comes off W.
            const Runit = (M.W * (1 + p.gap)) / (2 * Math.sin(M.step / 2));
            const R = Runit * scaleNow;
            const cx = 0;
            const cy = -Runit * state.shift;
            ringCx = cx;
            ringCy = cy;

            gl.uniform2f(U.uResolution, viewW, viewH);
            gl.uniform2f(U.uSize, W, H);
            gl.uniform1f(U.uRadius, p.radius * GX);

            // A card faces front when the ring centre, the card and the middle
            // of the screen line up. Before the ring is staged there is no front,
            // so the seed slot (12 o'clock) stands in.
            const frontAngle =
                cx !== 0 || cy !== 0 ? Math.atan2(-cy, -cx) : Math.PI / 2;

            const sepExtent = W; // horizontal ring: neighbours part along the width
            const faceEdge = H;
            const restingGap = 2 * R * Math.sin(M.step / 2) - sepExtent;
            const finalSep = Math.max(1, restingGap);

            const FAN_START = 0.06;
            const dur = Math.max(0.1, 1 - FAN_START - p.stagger);
            cum[0] = 0;
            for (let n = 1; n <= maxN; n++) {
                const start = FAN_START + ((n - 1) / maxN) * p.stagger;
                const t = clamp01((state.spread - start) / dur);
                const e = t * t * (3 - 2 * t);
                travel[n] = e;
                cum[n] = cum[n - 1] + e;
            }

            const launch = easeInOutCubic(clamp01(state.launch));
            const Rnow = R * launch;
            const track = cursor.amt > 0.001;
            const reach = Math.max(1, p.reach * W);
            const sideReach = Math.max(1, p.sideReach * W);
            const kRise = chase(dt, p.grab);
            const kFall = chase(dt, p.release);

            let frontI = -1;
            let frontD = 1e9;
            let frontCell = 0;
            let frontRing = 0;
            const focusI = track ? over : -1;

            for (let i = 0; i < MAX_PLANES; i++) {
                const sc = i * 4;
                if (i >= count) {
                    scaleBuf[sc] = 0;
                    scaleBuf[sc + 1] = 0;
                    scaleBuf[sc + 2] = 1;
                    scaleBuf[sc + 3] = 0;
                    if (i < MAX_PLANES) {
                        hoverF[i] = 0;
                        leanX[i] = 0;
                        leanY[i] = 0;
                        sideF[i] = 0;
                    }
                    continue;
                }

                const sIdx = signedOffset(i);
                const n = Math.abs(sIdx);
                const u = i === 0 ? clamp01(state.progress) : travel[n];
                // Art is dealt by ring slot, negated: turning the ring forward
                // walks the front slot backwards, and scrolling down should read
                // down the poster list. Dealing by plane index instead puts every
                // other poster side by side. The ring slot names an item; the
                // item names its atlas cell, because the atlas is packed in
                // manifest order and the ring order is a different sequence.
                const cellRing = (((-sIdx % count) + count) % count);
                const cell = (items[cellRing] && items[cellRing].cell) ?? cellRing;

                const angle =
                    Math.PI / 2 + Math.sign(sIdx) * M.step * (cum[n] || 0) + state.spin;
                const px = Math.cos(angle) * Rnow + cx;
                const py = Math.sin(angle) * Rnow + cy;
                restX[i] = px;
                restY[i] = py;

                const da = angle - frontAngle;
                const toFront = Math.abs(Math.atan2(Math.sin(da), Math.cos(da)));
                if (toFront < frontD) {
                    frontD = toFront;
                    frontI = i;
                    frontCell = cell;
                    frontRing = cellRing;
                }

                let f = 0;
                let toX = 0;
                let toY = 0;
                if (track) {
                    const dx = cursor.x - px;
                    const dy = cursor.y - py;
                    const dist = Math.hypot(dx, dy);
                    f = smoothstep(reach, reach * 0.22, dist) * cursor.amt * u;
                    if (f > 0.0001 && dist > 0.0001) {
                        const lean = (p.pull * PXR * f) / dist;
                        toX = dx * lean;
                        toY = dy * lean;
                    }
                }
                const k = f > hoverF[i] ? kRise : kFall;
                hoverF[i] += (f - hoverF[i]) * k;
                leanX[i] += (toX - leanX[i]) * k;
                leanY[i] += (toY - leanY[i]) * k;

                let sf = 0;
                if (focusI >= 0 && i !== focusI) {
                    const d = Math.hypot(focusPos.x - px, focusPos.y - py);
                    sf = smoothstep(sideReach, sideReach * 0.2, d) * u;
                }
                sideF[i] += (sf - sideF[i]) * (sf > sideF[i] ? kRise : kFall);

                let pushX = 0;
                let pushY = 0;
                if (sideF[i] > 0.0001 && focusI >= 0) {
                    const dx = px - focusPos.x;
                    const dy = py - focusPos.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist > 0.0001) {
                        const away = (p.sidePush * PXR * sideF[i]) / dist;
                        pushX = dx * away;
                        pushY = dy * away;
                    }
                }

                posBuf[i * 2] = px + leanX[i] + pushX;
                posBuf[i * 2 + 1] = py + leanY[i] + pushY;
                // Local x runs along the ring, so a card at 12 o'clock (90°) is
                // upright at 0 rotation.
                rotBuf[i] = angle - Math.PI / 2;

                const sx =
                    i === 0
                        ? (1 - Math.pow(1 - clamp01((u - 0.5) / 0.46), 3))
                        : 1 - Math.pow(1 - clamp01(u / 0.34), 3);
                const sy =
                    i === 0
                        ? 1 - Math.pow(1 - clamp01((u - 0.58) / 0.38), 3)
                        : 1 - Math.pow(1 - clamp01((u - 0.06) / 0.36), 3);
                birthX[i] = sx;
                birthY[i] = sy;
                // Swell rides on the birth scale, so a card under the cursor
                // grows about its own centre; sideScale pulls the neighbours back.
                const sw = Math.max(
                    0.05,
                    1 + p.swell * hoverF[i] - p.sideScale * sideF[i]
                );
                swellArr[i] = sw;
                scaleBuf[sc] = sx * sw;
                scaleBuf[sc + 1] = sy * sw;
                scaleBuf[sc + 2] = 1 - p.sideDim * sideF[i];
                scaleBuf[sc + 3] = cell;
            }

            // Which card the cursor is on (hit test in the card's own frame).
            let overI = -1;
            if (pointer.inside && interactive) {
                for (let i = 0; i < count && overI < 0; i++) {
                    const rot = rotBuf[i];
                    const qx = cursor.x - posBuf[i * 2];
                    const qy = cursor.y - posBuf[i * 2 + 1];
                    const cr = Math.cos(rot);
                    const sr = Math.sin(rot);
                    const sw = swellArr[i];
                    if (
                        Math.abs(qx * cr + qy * sr) <= W * 0.5 * birthX[i] * sw &&
                        Math.abs(-qx * sr + qy * cr) <= H * 0.5 * birthY[i] * sw
                    ) {
                        overI = i;
                    }
                }
            }
            over = overI;
            frontCellDbg = frontCell;
            frontRingDbg = frontRing;

            // --- honey between neighbours ---------------------------------
            const edgeHalf = faceEdge * 0.5 * p.thread;
            const closed = state.spread > 0.995 && count > 2;
            const linkCount = Math.min(closed ? count : count - 1, MAX_LINKS);
            const webReach = Math.max(1, p.webReach * H);

            for (let l = 0; l < linkCount; l++) {
                // Ring order: `order` is sorted by slot, so consecutive entries
                // are actual neighbours on the ring — plane indices are in fan
                // order and adjacency there is not adjacency on the ring.
                const ia = order[l];
                const ib = order[(l + 1) % count];
                const ax = restX[ia], ay = restY[ia];
                const bx = restX[ib], by = restY[ib];
                const sep =
                    Math.hypot(bx - ax, by - ay) -
                    sepExtent * 0.5 * (birthY[ia] + birthY[ib]);
                const v = clamp01(sep / finalSep);

                let fl = 0;
                if (track && p.web > 0.0001) {
                    const mx = (ax + bx) * 0.5;
                    const my = (ay + by) * 0.5;
                    const d = Math.hypot(cursor.x - mx, cursor.y - my);
                    fl = smoothstep(webReach, webReach * 0.15, d) * cursor.amt;
                }
                webF[l] += (fl - webF[l]) * (fl > webF[l] ? kRise : kFall);

                const w = Math.max(
                    Math.pow(1 - v, p.thin),
                    p.web * webF[l]
                );
                const rEnd = edgeHalf * w - p.dissolve * PXR;
                const rMid = rEnd * (1 - (1 - p.pinch) * smoothstep(0, 0.7, v));

                linkABuf[l * 2] = ax;
                linkABuf[l * 2 + 1] = ay;
                linkBBuf[l * 2] = bx;
                linkBBuf[l * 2 + 1] = by;
                const p4 = l * 4;
                linkPBuf[p4] = rEnd;
                linkPBuf[p4 + 1] = rMid;
                linkPBuf[p4 + 2] = p.sag * GX * Math.pow(v, 1.5);
                linkPBuf[p4 + 3] = Math.min(
                    p.fillet * GX * smoothstep(0, 0.35, v),
                    Math.max(rMid, 0) * 1.5
                );
            }
            for (let l = linkCount; l < MAX_LINKS; l++) {
                const p4 = l * 4;
                linkPBuf[p4] = -100;
                linkPBuf[p4 + 1] = -100;
                linkPBuf[p4 + 2] = 0;
                linkPBuf[p4 + 3] = 0;
            }

            // --- upload ---------------------------------------------------
            gl.uniform2fv(U.uPos, posBuf);
            gl.uniform1fv(U.uRot, rotBuf);
            gl.uniform4fv(U.uScale, scaleBuf);
            gl.uniform2fv(U.uLinkA, linkABuf);
            gl.uniform2fv(U.uLinkB, linkBBuf);
            gl.uniform4fv(U.uLinkPar, linkPBuf);
            gl.uniform1f(U.uLinkCount, linkCount);
            gl.uniform1f(U.uCount, count);
            gl.uniform1f(U.uK, p.goo * PXR);
            gl.uniform1f(
                U.uWobble,
                p.wobble * PXR * (1 - smoothstep(0.2, 0.95, state.progress))
            );
            gl.uniform1f(U.uBlend, Math.max(0.5, p.blend * GX));
            gl.uniform3f(U.uColor, INK[0], INK[1], INK[2]);
            gl.uniform2f(U.uGrid, atlasSpec.cols, atlasSpec.rows);
            gl.uniform1f(U.uTextured, atlasReady ? 1 : 0);

            gl.uniform4f(
                U.uIntro,
                clamp01(state.progress),
                p.assembleSpread,
                Math.max(7, p.assembleCell * PXR),
                reduce ? 0 : p.assembleOpacity
            );
            gl.uniform4f(
                U.uCardParticles,
                clamp01(state.launch),
                p.assembleHaloReach * PXR,
                Math.max(7, p.assembleCell * PXR),
                reduce ? 0 : p.assembleHaloOpacity
            );

            // --- hover particle shadow ------------------------------------
            const focusOn =
                p.focusParticles && viewW > 900 && interactive && !reduce;
            if (focusOn && over >= 0 && particleCard !== over) {
                if (particleCard < 0) particleFlow = 0;
                particleCard = over;
            }
            const want = focusOn && particleCard >= 0 ? 1 : 0;
            particleAmount +=
                (want - particleAmount) * chase(dt, want > 0 ? 0.16 : 0.11);
            if (particleAmount < 0.002 && want === 0) particleCard = -1;
            // Flow phase is a grid-cell offset, so the same glyphs visibly travel
            // in and back out instead of the field just fading.
            particleFlow += (want ? 1 : -1) * dt * (want ? 0.7 : 3.2);
            if (particleCard >= 0) {
                focusPos.x = restX[particleCard];
                focusPos.y = restY[particleCard];
                gl.uniform2f(U.uFocusParticlePos, restX[particleCard], restY[particleCard]);
                gl.uniform4f(
                    U.uFocusParticleBox,
                    W * 0.5 * birthX[particleCard] * swellArr[particleCard],
                    H * 0.5 * birthY[particleCard] * swellArr[particleCard],
                    p.radius * GX,
                    rotBuf[particleCard]
                );
                gl.uniform4f(
                    U.uFocusParticles,
                    particleAmount,
                    p.focusParticleReach * PXR,
                    Math.max(6, p.focusParticleCell * PXR),
                    p.focusParticleOpacity
                );
                gl.uniform2f(
                    U.uFocusParticleMotion,
                    particleFlow,
                    cursor.speed * p.focusParticleOut
                );
            } else {
                gl.uniform4f(U.uFocusParticles, 0, 1, 1, 0);
            }

            // --- pointer --------------------------------------------------
            const meltReach = Math.max(1, p.meltReach * PXR);
            gl.uniform4f(U.uMouse, cursor.x, cursor.y, cursor.amt, p.melt * PXR);
            gl.uniform4f(
                U.uMelt,
                meltReach,
                p.wave * PXR * cursor.speed * cursor.amt,
                p.waveFreq,
                p.waveSpeed
            );

            // --- glass lip ------------------------------------------------
            const on = p.glass;
            gl.uniform1f(U.uBandTop, on ? viewH * p.bandTop : 0);
            gl.uniform1f(U.uBandBottom, on ? viewH * p.bandBottom : 0);
            gl.uniform4f(U.uGlass, p.refract * PXR, p.squeeze, p.ripple * PXR, p.rippleFreq);
            gl.uniform1f(U.uFringe, on ? p.fringe : 0);
            gl.uniform1f(U.uSheen, on ? p.sheen : 0);
            gl.uniform1f(U.uDebug, debugCell ? 1 : 0);

            // --- announce -------------------------------------------------
            // The ring index (not the atlas cell) says which poster the DOM
            // annotation should be describing.
            if (frontI >= 0 && frontRing !== announceRef.current) {
                setPrevFront(frontRef.current);
                announceRef.current = frontRing;
                frontRef.current = frontRing;
                setFront(frontRing);
            }
            if (state.progress >= 1 && !announced) {
                announced = true;
                setReady(true);
            }
        };
        let announced = false;

        // --- frame loop --------------------------------------------------
        let raf = 0;
        let last = performance.now();
        let frames = 0;
        let lastFrameAt = 0;
        let avgFrame = 16.7;
        const frame = (now) => {
            if (disposed) return;
            frames++;
            lastFrameAt = now;
            const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
            last = now;

            // Adaptive quality: one-way, evaluated rarely, so it can never
            // oscillate. A slow first second (texture upload) must not trip it.
            avgFrame += (dt * 1000 - avgFrame) * 0.06;
            if (frames % 120 === 0 && frames > 120) {
                if (avgFrame > 30 && quality > 0.75) {
                    quality = 0.75;
                    refit();
                } else if (avgFrame > 45 && p.glass) {
                    // the glass lip costs three texture taps per pixel
                    p.glass = false;
                    p.focusParticles = false;
                }
            }

            // cursor smoothing + idle decay
            cursor.amt += ((cursor.inside ? 1 : 0) - cursor.amt) * chase(dt, p.lag);
            cursor.x += (cursor.px - cursor.x) * chase(dt, 0.35);
            cursor.y += (cursor.py - cursor.y) * chase(dt, 0.35);
            cursor.speed *= Math.pow(0.9, dt * 60);

            updateTimeline(now);

            if (interactive) {
                state.spin += spinVel * dt;
                spinVel *= Math.pow(p.damping, dt * 60);
                const slot = M.step;
                // The snap can only decelerate: it is a run-in for a throw that
                // is nearly spent, so it starts when the velocity has already
                // decayed below the point where coasting would still carry the
                // ring past the next slot.
                const decay = -Math.log(p.damping) * 60;
                const engage = Math.max(p.snapFrom, decay * slot * 0.5);
                if (!picking && p.snap) {
                    if (!settling && Math.abs(spinVel) < engage) settling = true;
                    if (settling) {
                        const rate = 4.8 / p.snapTime;
                        const coast = state.spin + spinVel / decay;
                        const snapTo = Math.round(coast / slot) * slot;
                        const snapCap = Math.max(
                            Math.abs(spinVel),
                            slot * 0.5 * rate
                        );
                        const off = snapTo - state.spin;
                        const aim = clamp(off * rate, -snapCap, snapCap);
                        spinVel += (aim - spinVel) * clamp01(rate * dt);
                        if (Math.abs(spinVel) < 0.0015 && Math.abs(off) < 0.0008) {
                            spinVel = 0;
                            state.spin = snapTo;
                        }
                    }
                }
            }

            layout(dt, now);

            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.useProgram(prog);
            gl.bindBuffer(gl.ARRAY_BUFFER, quad);
            gl.enableVertexAttribArray(aPos);
            gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, atlasTex);
            gl.uniform1i(U.uAtlas, 0);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, asciiTex);
            gl.uniform1i(U.uAsciiTex, 1);
            gl.uniform1f(U.uTime, (now - START) / 1000);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);

        // --- input -------------------------------------------------------
        const eventX = (e) => {
            const r = viewer.getBoundingClientRect();
            return e.clientX - r.left - r.width / 2;
        };
        const eventY = (e) => {
            const r = viewer.getBoundingClientRect();
            return r.height / 2 - (e.clientY - r.top);
        };
        // Dragging is measured as the angle around the ring's centre, not as a
        // horizontal delta: the visible arc is vertical, so a horizontal drag
        // would feel unrelated to the wheel it is turning.
        const dragAngle = (e) => {
            const r = viewer.getBoundingClientRect();
            const cxPage = r.left + r.width * 0.5 + ringCx;
            const cyPage = r.top + r.height * 0.5 - ringCy;
            return Math.atan2(-(e.clientY - cyPage), e.clientX - cxPage);
        };

        let dragLast = 0;
        let dragPrevTime = 0;

        const onMove = (e) => {
            cursor.px = eventX(e);
            cursor.py = eventY(e);
            cursor.inside = true;
            cursor.speed = Math.min(1, cursor.speed + 0.06);
            if (pointer.down) {
                const dx = e.clientX - pointer.lastX;
                pointer.lastX = e.clientX;
                pointer.moved += Math.abs(dx);
                if (interactive) {
                    const a = dragAngle(e);
                    let delta = a - dragLast;
                    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
                    dragLast = a;
                    const turn = delta * p.dragSpeed;
                    state.spin += turn;
                    const now = performance.now();
                    spinVel = turn / (Math.max(8, now - dragPrevTime) / 1000);
                    dragPrevTime = now;
                    settling = false;
                }
            }
        };
        const onLeave = () => {
            cursor.inside = false;
        };
        const onDown = (e) => {
            pointer.down = true;
            pointer.id = e.pointerId;
            pointer.lastX = e.clientX;
            pointer.lastY = e.clientY;
            pointer.moved = 0;
            dragLast = dragAngle(e);
            dragPrevTime = performance.now();
            settling = false;
            if (interactive && over >= 0) {
                const s = signedOffset(over);
                if (s !== 0) pickToSlot(-s);
            }
        };
        const onUp = () => {
            pointer.down = false;
        };
        // One wheel notch (≈100px on every platform) advances exactly one poster.
        const WHEEL_STEP = 100;
        let wheelAcc = 0;

        const onWheel = (e) => {
            e.preventDefault();
            if (!interactive) return;
            const d =
                Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            // Continuous wheel momentum is what the source does, but a mouse wheel
            // sends ~100px per notch, which never reaches the snap threshold: the
            // ring twitches and settles back on the same poster. Accumulating makes
            // one notch exactly one poster for a mouse and a trackpad alike.
            wheelAcc += d;
            while (Math.abs(wheelAcc) >= WHEEL_STEP) {
                const dir = Math.sign(wheelAcc);
                wheelAcc -= dir * WHEEL_STEP;
                pickToSlot(dir);
            }
        };

        // Click-to-centre cannot reuse the snap (that one starts from a coast and
        // only decelerates); it tweens spin directly with the momentum suspended.
        // Ring angle grows with the front slot, so +1 step = next poster.
        function pickToSlot(steps) {
            const slot = M.step;
            const from = state.spin;
            // Take the short way round: the ring is periodic, so 20 slots one way
            // is 12 the other.
            let n = ((Math.round(steps) % count) + count) % count;
            if (n > count / 2) n -= count;
            // Chain from where the running pick will land, so several notches in
            // quick succession queue up instead of all aiming at the same slot.
            const base = picking ? picking.to : Math.round(from / slot) * slot;
            const to = base + n * slot;
            const dur =
                p.pickTime * 1000 * Math.sqrt(Math.max(1, Math.abs(to - from) / slot));
            picking = {
                from,
                to,
                t0: performance.now(),
                dur: Math.max(240, dur),
            };
            spinVel = 0;
            settling = false;
        }
        const stepBy = (dir) => {
            if (!interactive) return;
            pickToSlot(dir);
        };

        viewer.addEventListener("pointermove", onMove);
        viewer.addEventListener("pointerleave", onLeave);
        viewer.addEventListener("pointerdown", onDown);
        window.addEventListener("pointerup", onUp);
        viewer.addEventListener("wheel", onWheel, { passive: false });

        const ro = new ResizeObserver(() => refit());
        ro.observe(viewer);

        const engine = {
            stepBy,
            state,
            setDebugCell(v) {
                debugCell = !!v;
            },
            get front() {
                return frontRef.current;
            },
            get count() {
                return count;
            },
            debug() {
                return {
                    viewW, viewH, dpr,
                    progress: +state.progress.toFixed(3),
                    launch: +state.launch.toFixed(3),
                    spread: +state.spread.toFixed(3),
                    shift: +state.shift.toFixed(3),
                    spin: +state.spin.toFixed(4),
                    spinVel: +spinVel.toFixed(4),
                    picking: picking
                        ? {
                              from: +picking.from.toFixed(4),
                              to: +picking.to.toFixed(4),
                              k: +clamp01((performance.now() - picking.t0) / picking.dur).toFixed(3),
                          }
                        : false,
                    slot: +M.step.toFixed(5),
                    settling,
                    frames,
                    frameLag: Math.round(performance.now() - lastFrameAt),
                    interactive,
                    front: frontRef.current,
                    frontCell: frontCellDbg,
                    frontRing: frontRingDbg,
                    cells: [scaleBuf[3], scaleBuf[7], scaleBuf[11], scaleBuf[15]],
                    over,
                    cardW: Math.round(M ? M.W : 0),
                    cardH: Math.round(M ? M.H : 0),
                    radius: Math.round(M ? M.R : 0),
                    atlasReady,
                    atlas: atlasSpec.width + "x" + atlasSpec.height,
                    uTextured: 1,
                };
            },
        };
        engineRef.current = engine;
        window.__ncar = engine;

        return () => {
            disposed = true;
            cancelAnimationFrame(raf);
            ro.disconnect();
            viewer.removeEventListener("pointermove", onMove);
            viewer.removeEventListener("pointerleave", onLeave);
            viewer.removeEventListener("pointerdown", onDown);
            window.removeEventListener("pointerup", onUp);
            viewer.removeEventListener("wheel", onWheel);
            gl.deleteProgram(prog);
            gl.deleteBuffer(quad);
            gl.deleteTexture(atlasTex);
            gl.deleteTexture(asciiTex);
            if (window.__ncar === engine) delete window.__ncar;
            engineRef.current = null;
        };
    }, [items]);

    /* ------------------------------------------------------- close & keys */
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                closeRef.current && closeRef.current();
            } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                engineRef.current && engineRef.current.stepBy(1);
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                engineRef.current && engineRef.current.stepBy(-1);
            }
        };
        window.addEventListener("keydown", onKey);
        // Locking the page can drop the scroll offset in some engines, so put it
        // back explicitly on close (screen 4 is far down the page).
        const savedScrollY = window.scrollY;
        const prevOverflow = document.documentElement.style.overflow;
        const prevBody = document.body.style.overflow;
        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
        return () => {
            window.removeEventListener("keydown", onKey);
            document.documentElement.style.overflow = prevOverflow;
            document.body.style.overflow = prevBody;
            if (Math.abs(window.scrollY - savedScrollY) > 1) {
                window.scrollTo(0, savedScrollY);
            }
        };
    }, []);

    const item = items[Math.min(front, items.length - 1)] || {};
    const total = items.length;
    const num = (n) => String(n + 1).padStart(2, "0");
    const title = item.region || item.car || "";
    const sub = item.region ? item.car : "";
    // Drop the outgoing copy once its melt has played, so the heading's text
    // content matches what is on screen (the layer is behind aria-hidden, but a
    // stale duplicate in the DOM is still a lie).
    useEffect(() => {
        if (prevFront === front) return undefined;
        const t = setTimeout(() => setPrevFront(front), 600);
        return () => clearTimeout(t);
    }, [front, prevFront]);
    const onCloseClick = useCallback(() => {
        closeRef.current && closeRef.current();
    }, []);

    // The annotation melts rather than fades: two stacked copies inside a blur +
    // alpha-threshold filter, so the outgoing and incoming words fuse into one
    // shape for a moment instead of ghosting past each other.
    const meltKey = front;
    const showPrev = prevFront !== front;

    return (
        <div className="project-stage project-stage--ring" ref={rootRef} data-ready={ready ? "1" : "0"}>
            <div className="project-stage__scrim" onClick={onCloseClick} aria-hidden="true" />

            {/* the neighbouring projects, same peeks as the other four stages */}
            {prevProject && (
                <button
                    type="button"
                    className="project-stage__peek project-stage__peek--prev"
                    onClick={() => onStepProject && onStepProject(-1)}
                    aria-label={`上一个项目：${prevProject.label || ""}`}
                    tabIndex={-1}
                >
                    <img src={prevProject.image} alt="" draggable={false} />
                </button>
            )}
            {nextProject && (
                <button
                    type="button"
                    className="project-stage__peek project-stage__peek--next"
                    onClick={() => onStepProject && onStepProject(1)}
                    aria-label={`下一个项目：${nextProject.label || ""}`}
                    tabIndex={-1}
                >
                    <img src={nextProject.image} alt="" draggable={false} />
                </button>
            )}

            <div className="project-stage__card">
                <div className="project-stage__info" aria-live="polite">
                    <span className="ncar__index project-stage__index">
                        {num(front)}
                        <i>/</i>
                        {total}
                    </span>
                    <h2 className="project-stage__title">
                        <span className="ncar-swap" key={meltKey}>
                            <span className="ncar-swap__item"><TitlePhrases text={title} /></span>
                            {showPrev && (
                                <span
                                    className="ncar-swap__item ncar-swap__item--out"
                                    aria-hidden="true"
                                    onAnimationEnd={() => setPrevFront(front)}
                                >
                                    <TitlePhrases text={items[Math.min(prevFront, items.length - 1)]?.region ||
                                        items[Math.min(prevFront, items.length - 1)]?.car ||
                                        ""} />
                                </span>
                            )}
                        </span>
                    </h2>
                    <div className="project-stage__intro">
                        {sub && <p className="ncar__car">{sub}</p>}
                        <p className="project-stage__desc" key={meltKey}>
                            {item.desc || "地域说明待补"}
                        </p>
                    </div>
                    <div className="project-stage__meta">
                        <button
                            type="button"
                            className="project-stage__link"
                            onClick={() => engineRef.current && engineRef.current.stepBy(1)}
                            aria-label="下一张海报"
                        >
                            <span aria-hidden="true">↗</span>
                        </button>
                        <span className="project-stage__year">{item.year || year || "2026"}</span>
                        <span
                            className="project-stage__award"
                            role="img"
                            aria-label={award || "系列海报"}
                        >
                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path
                                    d="M7 4h10v3.5a5 5 0 0 1-10 0V4Z"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M7 5.5H4.6a2.4 2.4 0 0 0 2.4 4M17 5.5h2.4a2.4 2.4 0 0 1-2.4 4"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M12 12.5V16m-3 3.2h6"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </span>
                    </div>
                    {/* Same ring as the other projects, but here it reports the
                        position in the series instead of a scroll offset. */}
                    <div
                        className="project-stage__ring"
                        role="progressbar"
                        aria-label="海报系列进度"
                        aria-valuemin={1}
                        aria-valuemax={total}
                        aria-valuenow={front + 1}
                        style={{ "--progress": (front + 1) / total }}
                    >
                        <svg viewBox="0 0 36 36" aria-hidden="true">
                            <circle className="project-stage__ring-track" cx="18" cy="18" r="15.5" />
                            <circle className="project-stage__ring-progress" cx="18" cy="18" r="15.5" />
                        </svg>
                    </div>

                    {/* the project's own keyword folder, same widget as the other stages */}
                    <ProjectFloat config={folderFloat} />
                </div>

                <div className="project-stage__viewer ncar__viewer" ref={viewerRef}>
                    <canvas className="ncar__canvas" ref={canvasRef} aria-hidden="true" />
                    <p className="ncar__hint">
                        滚轮 / 拖拽 转动海报环 · 点击卡片转到正面 · ← → 切换
                    </p>
                    {failed && (
                        <div className="ncar__fallback">
                            <strong>{failed}</strong>
                            <span>当前浏览器无法渲染这个海报环，以下为静态海报列表。</span>
                            <ul>
                                {items.map((it) => (
                                    <li key={it.source}>
                                        <img src={it.card} alt={it.car} loading="lazy" />
                                        <em>{it.region || it.car}</em>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    className="project-stage__close"
                    onClick={onCloseClick}
                    aria-label="关闭项目"
                >
                    <span aria-hidden="true">✕</span>
                </button>
            </div>
        </div>
    );
}
