import "./style.css";
import { observeSceneVisibility } from "./observeSceneVisibility.js";
import gsap from "gsap";
import { scrollToSection } from "./scrollToSection.js";

for (const link of document.querySelectorAll('#portfolio-top a[href="#personal-introduction"]')) {
    link.addEventListener("click", scrollToSection);
}

// Keep WebGL startup independent of navigation and the project mounts. A
// restored scroll position can also start the visit far below the hero.
const canvas = document.querySelector("canvas.webgl");
const stopWaiting = observeSceneVisibility(canvas.parentElement, visible => {
    if (!visible) return;
    stopWaiting();
    import("./ThreeJS/Orchestrator.js")
        .then(({ default: Orchestrator }) => new Orchestrator(canvas))
        .catch(error => {
            canvas.hidden = true;
            console.warn("首页波浪背景不可用", error);
        });
});

function updateTime() {
    const timeElement = document.getElementById("local-time");
    if (timeElement) {
        const now = new Date();
        const options = {
            timeZone: "Asia/Shanghai",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        };
        timeElement.textContent =
            now.toLocaleTimeString("en-US", options) + " 北京时间";
    }
}

updateTime();
setInterval(updateTime, 60000);

// Staggered fade-in animation for text elements
const animatedElements = [
    ".nav-logo a",
    ".nav-links a",
    ".nav-socials a",
    ".nav-time p",
    ".hero-section h1",
    ".bar-location p",
    ".bar-projects a",
    ".bar-availability a",
];

gsap.fromTo(
    animatedElements,
    {
        opacity: 0,
        y: 20,
    },
    {
        duration: 1,
        opacity: 1,
        y: 0,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.5,
    },
);
