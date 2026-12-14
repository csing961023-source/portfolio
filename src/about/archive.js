import { revealProjects } from "./motion.js";

// 按阅读顺序排列。图放入 public/about/，src 填相对文件名，宽高填原图尺寸。
// portrait 沿用源站竖版画框，original 按原图比例撑开。caption、source 可省略。
const photos = [
    { src: "", alt: "", width: 700, height: 1020, layout: "portrait", placeholder: "fold", caption: "", source: "" },
    { src: "", alt: "", width: 700, height: 1020, layout: "portrait", placeholder: "light" },
    { src: "", alt: "", width: 700, height: 1020, layout: "portrait", placeholder: "horizon" },
    { src: "", alt: "", width: 700, height: 1020, layout: "portrait", placeholder: "orbit" },
    { src: "", alt: "", width: 700, height: 1020, layout: "portrait", placeholder: "screen" },
    { src: "", alt: "", width: 700, height: 1020, layout: "portrait", placeholder: "steps" },
    { src: "", alt: "", width: 700, height: 1020, layout: "portrait", placeholder: "wave" },
    { src: "", alt: "", width: 700, height: 1020, layout: "portrait", placeholder: "arc" },
];

const frames = document.querySelector(".frames");
photos.forEach(({ src, alt, width, height, layout, placeholder, caption, source }, index) => {
    const figure = document.createElement("figure");
    const frame = document.createElement("div");
    frame.className = "frame";
    if (layout === "original") frame.style.aspectRatio = `${width} / ${height}`;
    if (src) {
        const image = new Image(width, height);
        image.alt = alt;
        image.loading = "lazy";
        image.decoding = "async";
        image.src = `${import.meta.env.BASE_URL}about/${src}`;
        frame.append(image);
    } else {
        const artwork = document.createElement("div");
        artwork.dataset.placeholder = placeholder;
        frame.append(artwork);
        frame.dataset.cursor = "COMING SOON";
        frame.setAttribute("role", "img");
        frame.setAttribute("aria-label", "图像占位");
    }
    const legend = document.createElement("figcaption");
    const number = String(index + 1).padStart(2, "0");
    legend.textContent = [number, caption, source].filter(Boolean).join("　");
    figure.append(frame, legend);
    frames.append(figure);
});
revealProjects();
