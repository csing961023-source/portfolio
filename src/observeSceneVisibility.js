export function observeSceneVisibility(element, onChange) {
    const stages = Array.from(document.querySelectorAll("#music-stage, #photo-wall"));
    let intersects = false;
    let previous;
    function sync() {
        const visible = intersects && !document.hidden && !stages.some(stage => stage.open);
        if (visible === previous) return;
        previous = visible;
        onChange(visible);
    }
    const observer = new IntersectionObserver(entries => {
        intersects = entries[entries.length - 1].intersectionRatio > 0;
        sync();
    }, { threshold: [0, 0.00001] });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    stages.forEach(stage => stage.addEventListener("toggle", sync));
    sync();
    return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", sync);
        stages.forEach(stage => stage.removeEventListener("toggle", sync));
    };
}
