// Hover Image Reveal — Originkit
// Originkit preset `custom-style` — props baked into the default export.
// Source: Originkit (user-provided), converted TS → JSX.
"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { canJumpFromDirectory, subscribeToDirectory } from "./directoryAccess";
import {
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
// Local portfolio images (resized to 900×1200 JPEG from F:\deepseek\three).
import posterDesign from "./assets/screen3/poster-design.jpg";
import inStation from "./assets/screen3/in-station.jpg";
import offStation from "./assets/screen3/off-station.jpg";
import tweetArticle from "./assets/screen3/tweet-article.jpg";
import others from "./assets/screen3/others.jpg";
import { chapterTitles } from "./chapter-titles";
import { scrollToSection } from "./scrollToSection";

const MAX_ITEMS = 6;

const DEFAULT_ITEMS = {
  itemCount: 5,
  item1: { text: chapterTitles.posters, image: { src: posterDesign }, link: "#poster-design" },
  item2: { text: chapterTitles.inApp, image: { src: inStation }, link: "#in-app" },
  item3: { text: chapterTitles.offPlatform, image: { src: offStation }, link: "#offstation" },
  item4: { text: chapterTitles.editorial, image: { src: tweetArticle }, link: "#tweet-article" },
  item5: { text: chapterTitles.miscellaneous, image: { src: others }, link: "#others" },
};

const DEFAULT_FONT = {
  fontFamily: "Inter",
  fontWeight: 400,
  fontSize: 61,
  lineHeight: "1.25em",
  letterSpacing: "-0.05em",
  textAlign: "left",
};

const DEFAULT_TRANSITION = {
  type: "spring",
  stiffness: 400,
  damping: 40,
  mass: 1,
};

const alignToFlex = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
};
const alignToText = {
  left: "left",
  center: "center",
  right: "right",
};

function OriginkitBaseHoverImageReveal({
  items = DEFAULT_ITEMS,
  font = DEFAULT_FONT,
  textColor = "#FFFFFF",
  dimColor = "#51565A",
  align = "center",
  rowGap = 30,
  imageWidth = 300,
  imageHeight = 400,
  rounded = 16,
  offsetX = 200,
  offsetY = 0,
  followStrength = 0,
  transition = DEFAULT_TRANSITION,
  backgroundColor = "#000000",
  style,
}) {
  const containerRef = useRef(null);
  const [loadImages, setLoadImages] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setLoadImages(true);
      observer.disconnect();
    }, { rootMargin: "400px 0px" });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);
  const unlocked = useSyncExternalStore(subscribeToDirectory, canJumpFromDirectory);
  const [hovered, setHovered] = useState(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const stiffness = 60 + followStrength * 5;
  const springCfg = { stiffness, damping: 28, mass: 0.5 };
  const x = useSpring(rawX, springCfg);
  const y = useSpring(rawY, springCfg);

  const data = items || DEFAULT_ITEMS;
  const count = Math.max(1, Math.min(MAX_ITEMS, data.itemCount || 5));
  const list = [];
  for (let i = 1; i <= count; i++) {
    const it = data[`item${i}`];
    list.push({
      text: it?.text ?? `Item ${i}`,
      image: it?.image,
      link: it?.link,
    });
  }
  const anyActive = hovered != null;

  const onMove = (e) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    rawX.set(e.clientX - rect.left + offsetX);
    rawY.set(e.clientY - rect.top + offsetY);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={onMove}
      onMouseLeave={() => setHovered(null)}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: alignToFlex[align],
        gap: `${rowGap}px`,
        padding: 24,
        boxSizing: "border-box",
        cursor: "default",
        ...font,
        ...style,
      }}
    >
      <motion.div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          x,
          y,
          translateX: "-50%",
          translateY: "-50%",
          width: imageWidth,
          height: imageHeight,
          borderRadius: rounded,
          overflow: "hidden",
          pointerEvents: "none",
          zIndex: 2,
        }}
        animate={{ opacity: anyActive ? 1 : 0 }}
        transition={transition}
      >
        {list.map((item, i) => {
          const src = item.image?.src;
          const yPos =
            hovered == null
              ? "100%"
              : i < hovered
                ? "-100%"
                : i > hovered
                  ? "100%"
                  : "0%";
          return (
            <motion.div
              key={i}
              initial={false}
              animate={{ y: yPos }}
              transition={transition}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                overflow: "hidden",
              }}
            >
              {src ? (
                <img
                  src={loadImages ? src : undefined}
                  alt={item.image?.alt || item.text || ""}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background: "linear-gradient(135deg,#333,#111)",
                  }}
                />
              )}
            </motion.div>
          );
        })}
      </motion.div>

      <nav aria-label="作品目录"
        onMouseLeave={() => setHovered(null)}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: alignToFlex[align],
          gap: `min(${rowGap}px, 4svh)`,
        }}
      >
        {list.map((item, i) => {
          const isHovered = hovered === i;
          const color = anyActive ? (isHovered ? textColor : dimColor) : textColor;
          const copyStyle = {
            display: "block",
            color,
            transition: "color 0.2s ease",
            whiteSpace: "var(--directory-wrap, nowrap)",
            textAlign: alignToText[align],
          };
          const inner = (
            <motion.div
              style={{ position: "relative" }}
              animate={{ y: isHovered ? "-100%" : "0%" }}
              transition={transition}
            >
              <span style={copyStyle}>{item.text}</span>
              <span
                aria-hidden
                style={{
                  ...copyStyle,
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  width: "100%",
                }}
              >
                {item.text}
              </span>
            </motion.div>
          );
          return (
            <div
              key={i}
              onPointerEnter={e => { if (e.pointerType === "mouse") setHovered(i); }}
              style={{
                overflow: "hidden",
                cursor: unlocked && item.link ? "pointer" : "default",
              }}
            >
              {unlocked && item.link ? (
                <a href={item.link} onClick={scrollToSection} style={{ textDecoration: "none", color: "inherit" }}>
                  {inner}
                </a>
              ) : (
                inner
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}

const originkitPresetProps = {
  font: {
    variant: "Semibold",
    fontSize: "var(--directory-size, 61px)",
    textAlign: "left",
    fontFamily: "Inter",
    fontWeight: 600,
    lineHeight: "1.25em",
    letterSpacing: "-0.05em",
  },
  textColor: "#483A98",
  dimColor: "#1D1D1D",
  transition: {
    mass: 1,
    type: "spring",
    damping: 40,
    stiffness: 371,
  },
  backgroundColor: "#ECECEC",
};

export default function HoverImageReveal(props) {
  return (
    <OriginkitBaseHoverImageReveal {...originkitPresetProps} {...props} />
  );
}
