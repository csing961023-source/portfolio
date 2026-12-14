import "./motion.css";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const mouse = matchMedia("(hover: hover) and (pointer: fine)");
const root = document.documentElement;

// Match the reference wheel response. Leave native scrolling in charge of
// touch, keyboard, scrollbar drags, browser zoom and history restoration.
function smoothWheel() {
    let frame, destination, position, lastTime;
    function stop() {
        cancelAnimationFrame(frame);
        frame = 0;
    }
    function step(now) {
        if (Math.abs(scrollY - position) > 2) return stop();
        const elapsed = Math.max(0, now - lastTime);
        lastTime = now;
        position = destination + (position - destination) * Math.pow(2, -elapsed / 150);
        if (Math.abs(destination - position) < .5) position = destination;
        window.scrollTo({ top: position, behavior: "instant" });
        frame = position === destination ? 0 : requestAnimationFrame(step);
    }
    window.addEventListener("wheel", event => {
        if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey ||
            reduced.matches || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
            root.classList.contains("menu-open")) return;
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
        const limit = document.scrollingElement.scrollHeight - innerHeight;
        if (!frame) {
            destination = position = scrollY;
            lastTime = performance.now();
        }
        destination = Math.max(0, Math.min(limit, destination + event.deltaY * unit));
        event.preventDefault();
        if (!frame) frame = requestAnimationFrame(step);
    }, { passive: false });
    for (const name of ["pointerdown", "keydown", "touchstart", "pagehide", "resize"]) {
        window.addEventListener(name, stop, { passive: true });
    }
    reduced.addEventListener("change", stop);
}

function projectCursor() {
    const cursor = document.createElement("div");
    cursor.className = "project-cursor";
    cursor.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    cursor.append(label);
    document.body.append(cursor);

    let x, y, active;
    function update(target) {
        const item = target?.closest("[data-cursor]");
        if (active === item) return;
        active = item;
        cursor.classList.toggle("expanded", Boolean(item));
        if (item) label.textContent = item.dataset.cursor;
    }
    function hide() {
        root.classList.remove("custom-pointer");
        update(null);
    }
    document.addEventListener("pointermove", event => {
        if (event.pointerType !== "mouse" || !mouse.matches || reduced.matches) return hide();
        x = event.clientX;
        y = event.clientY;
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        root.classList.add("custom-pointer");
        update(event.target);
    });
    // The mouse may be stationary as another project passes underneath it.
    window.addEventListener("scroll", () => {
        if (root.classList.contains("custom-pointer")) update(document.elementFromPoint(x, y));
    }, { passive: true });
    root.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    window.addEventListener("pagehide", hide);
    reduced.addEventListener("change", hide);
    mouse.addEventListener("change", hide);
}

smoothWheel();
projectCursor();

export function revealProjects() {
    if (reduced.matches || !("IntersectionObserver" in window)) return;
    const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("in-view");
            reveal.unobserve(entry.target);
        }
    });
    document.querySelectorAll(".frames figure").forEach(item => reveal.observe(item));
}
