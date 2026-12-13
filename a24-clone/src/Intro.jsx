import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { asset } from "./asset.js";
import { projection } from "./projection.js";
import "./intro.css";

gsap.registerPlugin(CustomEase);
const energy = CustomEase.create("shelf", ".32,.72,0,1");
const digits = [..."01234567890123456789"].join("\n");
const startYear = 2012;
const between = (a, b) => Math.round(a + Math.random() * (b - a));
const fraction = x => Math.max(0, Math.min(1, x));

function Cell({ letter = false }) {
  return <span className="intro-cell"><span className="intro-mask">
    <span className="intro-reel">{letter ? "A" : digits}</span>
  </span></span>;
}

// Each drum has two copies of 0–9, so even repeated digits roll forward.
function drum(cell, initial) {
  const reel = cell.querySelector(".intro-reel");
  let position = initial;
  gsap.set(reel, { yPercent: -5 * initial });
  return (timeline, value, time, duration) => {
    if (position >= 10) {
      position -= 10;
      timeline.set(reel, { yPercent: -5 * position }, time);
    }
    position = value > position ? value : value + 10;
    timeline.to(reel, { yPercent: -5 * position, duration, ease: "power3.out" }, time);
  };
}

function animateCount(timeline, counter, pose, finish) {
  const [letter, hundreds, tens, ones] = counter.children;
  const glyph = letter.querySelector(".intro-reel");
  const rollOnes = drum(ones, -1);
  const rollTens = drum(tens, 1);
  const rollHundreds = drum(hundreds, 0);
  const reveal = (cell, time) => {
    gsap.set(cell, { width: 0 });
    timeline.to(cell, {
      // Measure at the reveal, after the display face has replaced the fallback.
      width: () => cell.firstChild.getBoundingClientRect().width / parseFloat(getComputedStyle(cell).fontSize) + "em",
      ease: "power3.out", duration: .6,
    }, time);
  };
  reveal(letter, .8);
  reveal(tens, .8);
  reveal(hundreds, finish);
  gsap.set(glyph, { yPercent: 100 });
  timeline.to(glyph, { yPercent: 0, duration: .6, ease: "power3.out" }, .8)
    .to(letter, { width: 0, duration: .6, ease: "power3.inOut" }, 1.9)
    .to(glyph, { yPercent: -100, duration: .6, ease: "power3.in" }, 1.9);
  timeline.to(ones.querySelector(".intro-reel"), { yPercent: 0, duration: .38, ease: "power4.out" }, .3);
  const beats = [
    [.8, 24, .7, .85],
    [1.9, between(40, 52), .55, .75],
    [2.35, between(68, 80), .55, .75],
    [finish, 100, .6, .8],
  ];
  beats.forEach(([at, value, duration, travel], i) => {
    rollOnes(timeline, value % 10, at, duration);
    rollTens(timeline, Math.floor(value / 10) % 10, at + .05, duration);
    timeline.to(pose, { angle: Math.PI * (i + 1) / 4, duration: travel, ease: "power2.inOut" }, at);
  });
  rollHundreds(timeline, 1, finish + .1, .6);
}

function animateNav(timeline, root, release) {
  const nav = root.querySelector(".nav");
  const dock = root.querySelector(".intro-dock");
  const mark = nav.querySelector(".brand img");
  const logo = dock.querySelector("img");
  const mobile = matchMedia("(max-width: 991px)").matches;
  const swap = release + .4;
  timeline.from(mobile ? dock : [logo, dock.querySelector(".intro-label")], {
    yPercent: mobile ? 130 : 150, duration: mobile ? .9 : .7, stagger: .05, ease: energy,
  }, .8);
  timeline.to(".intro-label", { yPercent: -150, duration: .4, ease: energy }, release);
  // Transfer the logo from the narrow loading strip to the actual navigation.
  const offset = axis => {
    const origin = logo.getBoundingClientRect();
    const target = mark.getBoundingClientRect();
    return axis === "x" ? origin.left + origin.width / 2 - target.left - target.width / 2
      : origin.top + origin.height / 2 - target.top - target.height / 2;
  };
  timeline.set(dock, { visibility: "hidden" }, swap)
    .set(nav, { visibility: "visible" }, swap)
    .from(mark, {
      x: () => offset("x"), y: () => offset("y"),
      scale: () => logo.offsetWidth / mark.offsetWidth, duration: .45, ease: energy, immediateRender: false,
    }, swap)
    .from(nav.querySelectorAll(".nav-link"), {
      yPercent: 100, clipPath: "inset(0 0 100% 0)", stagger: .05, duration: .7, ease: energy,
    }, swap + (mobile ? .34 : .05));
  if (mobile) timeline.from(nav, {
    width: () => dock.offsetWidth, duration: .62, ease: energy, immediateRender: false,
  }, swap);
}

function playIntro(overlay, done) {
  const root = overlay.parentElement;
  const stage = root.querySelector(".tv-stage");
  const counter = overlay.querySelector(".intro-count");
  const dock = overlay.querySelector(".intro-dock");
  const covers = [...stage.querySelectorAll(".tv-surface img")].slice(0, 6);
  const pose = { angle: 0, rise: 0, turn: 0, fan: 0, spread: 0, anchor: 0 };
  const riseAt = 1.48;
  const finish = 3.12;
  const fanAt = finish + .45;
  const masks = [...counter.querySelectorAll(".intro-mask")].slice(1);
  const currentYear = new Date().getFullYear();
  let disposed = false;
  let ready = false;
  let draw;
  const measure = () => {
    draw = projection(stage, counter, dock);
    draw(pose);
  };
  const context = gsap.context(() => {
    const years = [...overlay.querySelectorAll(".intro-year .intro-cell")].map((cell, i) =>
      drum(cell, Number(String(startYear)[i])));
    const timeline = gsap.timeline({ onComplete: done });
    // Invert the quadratic progress curve to place each change on the same clock.
    for (let year = startYear + 1; year <= currentYear; year++) {
      const ratio = (year - startYear) / (currentYear - startYear - 1);
      const at = year === currentYear ? fanAt :
        riseAt + (finish - riseAt) * (ratio < .5 ? Math.sqrt(ratio / 2) : 1 - Math.sqrt((1 - ratio) / 2));
      years.forEach((roll, i) => {
        if (String(year)[i] !== String(year - 1)[i]) roll(timeline, Number(String(year)[i]), at, .4);
      });
    }
    animateCount(timeline, counter, pose, finish);
    animateNav(timeline, root, fanAt + .15);
    timeline.to(pose, { anchor: 1, duration: .7, ease: "power2.inOut" }, .8)
      .from(".intro-side > span", { yPercent: 120, duration: .7, ease: "power3.out" }, riseAt)
      .to(".intro-side > span", { yPercent: -120, duration: .5, stagger: .04, ease: "power3.in" }, fanAt)
      .to(".intro-side", { y: "-.18em", duration: .7, ease: "power2.out" }, fanAt)
      .to(pose, { fan: 1, duration: 1.15, ease: energy }, fanAt)
      .to(pose, { spread: 1, duration: 1.15 * .85 * .72, ease: energy }, fanAt + 1.15 * (.1 + .85 * .07))
      .call(() => { root.dataset.copyReady = ""; }, [], fanAt + .3);

    // Hold at A24 on a slow connection. A broken cover must never block entry.
    timeline.call(() => { if (!ready) timeline.pause(); }, [], riseAt);
    const resume = () => {
      ready = true;
      if (timeline.paused()) timeline.resume();
    };
    const timeout = setTimeout(resume, 3500);
    Promise.allSettled([document.fonts.ready, ...covers.map(image => image.decode())]).then(() => {
      if (!disposed) {
        clearTimeout(timeout);
        measure();
        resume();
      }
    });

    timeline.eventCallback("onUpdate", () => {
      const time = timeline.time();
      const progress = fraction((time - riseAt) / (finish - riseAt));
      pose.rise = 1 - (1 - progress) ** 3;
      pose.turn = 1 - (1 - fraction(progress / .75)) ** 2.4;
      draw(pose);
      if (time >= fanAt) masks.forEach((mask, i) => {
        const push = fraction((pose.fan / .7 - i * .07) / .86);
        mask.style.transform = "translateY(" + (-110 * push) + "%)";
      });
    });
    measure();
    return () => clearTimeout(timeout);
  }, root);
  window.addEventListener("resize", measure);
  return () => {
    disposed = true;
    window.removeEventListener("resize", measure);
    context.revert();
    delete root.dataset.copyReady;
    stage.querySelectorAll(".tv-disc").forEach(el => {
      for (const key of ["transform", "scale", "translate", "visibility"]) el.style.removeProperty(key);
    });
  };
}

export default function Intro({ collection, setVisible }) {
  const overlay = useRef(null);
  useLayoutEffect(() => playIntro(overlay.current, () => setVisible(false)), [setVisible]);

  return <div ref={overlay} className="intro" aria-hidden="true">
    <div className="intro-dock">
      <span><img src={asset("assets/logo.svg")} alt="" /></span>
      <span><span className="intro-label">Projecting<i className="preloader__spinner" /></span></span>
    </div>
    <div className="intro-side"><span>A24 {collection}</span></div>
    <div className="intro-side intro-year"><span>
      {[...String(startYear)].map((_, i) => <Cell key={i} />)}
    </span></div>
    <div className="intro-count"><Cell letter /><Cell /><Cell /><Cell /></div>
  </div>;
}
