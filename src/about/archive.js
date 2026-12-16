import { revealProjects } from "./motion.js";

const base = `${import.meta.env.BASE_URL}about/photos/`;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function live(id, alt, options = {}) {
    return { src: `${id}.webp`, clip: `${id}.mp4`, alt, width: 1440, height: 1920, ...options };
}

const landscape = { width: 1920, height: 1440 };

// 每组共用一个画框和编号。双图从上到下排列，静帧与视频共用取景位置。
const groups = [
    [live("3897", "跨海大桥前飞过的海鸥")],
    [
        live("4360", "从岩洞望向海边的步道与沙滩", { width: 1744, height: 1308 }),
        live("4374", "两排树之间通向沙滩的小径", { position: "50% 58%" }),
    ],
    [
        live("5484", "鱼缸里的一尾橘色金鱼", landscape),
        live("5486", "游到玻璃前的两尾金鱼", landscape),
    ],
    [
        live("6449", "侧躺着伸爪抱住零食的猫", { position: "50% 100%" }),
        live("6472", "伏在手臂上的猫凑近镜头", { position: "50% 0%" }),
    ],
    [
        live("6281", "白云下楼间的绿树", { original: true }),
        live("7351", "楼前被阳光照亮的金黄树叶", { original: true }),
    ],
    [
        { src: "shadows.jpg", alt: "蓝色窗户与白墙上的树影", width: 828, height: 1791, original: true },
        { src: "music.jpg", alt: "车厢里握住扶手的手与音乐播放界面", width: 736, height: 1308, original: true },
    ],
    [{ src: "portrait.jpg", alt: "灰色背景上的白发人物插画", width: 1200, height: 1867 }],
    [
        { src: "manchester.jpg", alt: "电影《海边的曼彻斯特》原声专辑封面", width: 1440, height: 1440, original: true },
        { src: "daisy.jpg", alt: "Brand New 的《Daisy》专辑封面", width: 800, height: 800, original: true },
    ],
];

let active;
function stopPlayback() {
    if (!active) return;
    active.pause();
    active.parentElement.setAttribute("aria-pressed", "false");
    active = null;
}

const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
        if (!entry.isIntersecting && entry.target === active) stopPlayback();
    }
});
document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopPlayback();
});
window.addEventListener("pagehide", stopPlayback);
reducedMotion.addEventListener("change", stopPlayback);

function attachLivePhoto(frame, clip, alt) {
    frame.type = "button";
    frame.setAttribute("aria-label", `播放实况照片，${alt}`);
    frame.setAttribute("aria-pressed", "false");

    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "none";
    video.setAttribute("aria-hidden", "true");
    frame.append(video);
    visibility.observe(video);

    function stop() {
        if (active === video) stopPlayback();
    }
    function play(loop) {
        stopPlayback();
        active = video;
        if (!video.src) video.src = base + clip;
        video.currentTime = 0;
        video.loop = loop;
        video.play().then(() => {
            if (active === video) frame.setAttribute("aria-pressed", "true");
        }).catch(error => {
            if (error.name !== "AbortError") stop();
        });
    }
    video.addEventListener("ended", stop);
    frame.addEventListener("pointerenter", event => {
        if (event.pointerType === "mouse" && !reducedMotion.matches) play(true);
    });
    frame.addEventListener("pointerleave", event => {
        if (event.pointerType === "mouse") stop();
    });
    frame.addEventListener("click", () => active === video ? stop() : play(false));
    frame.addEventListener("blur", stop);
}

const frames = document.querySelector(".frames");
let index = 0;
for (const photos of groups) {
    const figure = document.createElement("figure");
    const panel = document.createElement("div");
    panel.className = "photo-panel";
    if (photos.length === 2) panel.classList.add("pair");

    for (const { src, alt, width, height, clip, position, original } of photos) {
        const frame = document.createElement(clip ? "button" : "div");
        frame.className = "frame";
        if (original) {
            frame.classList.add("original");
            frame.style.aspectRatio = `${width} / ${height}`;
        }
        if (position) frame.style.setProperty("--position", position);
        const image = new Image(width, height);
        image.alt = alt;
        image.loading = "lazy";
        image.decoding = "async";
        image.src = base + src;
        frame.append(image);
        if (clip) attachLivePhoto(frame, clip, alt);

        panel.append(frame);
    }
    const legend = document.createElement("figcaption");
    legend.textContent = String(++index).padStart(2, "0");
    figure.append(panel, legend);
    frames.append(figure);
}
revealProjects();
