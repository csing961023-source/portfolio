export function observeSceneVisibility(element, onChange) {
    const stages = Array.from(document.querySelectorAll("#music-stage, #photo-wall"));
    const overlays = Array.from(document.querySelectorAll("#resume-root, #contact-root"));
    let intersects = false;
    let previous;
    function sync() {
        const visible = intersects && !document.hidden && !stages.some(stage => stage.open)
            && !overlays.some(root => root.firstElementChild);
        if (visible === previous) return;
        previous = visible;
        onChange(visible);
    }
    const observer = new IntersectionObserver(entries => {
        intersects = entries[entries.length - 1].intersectionRatio > 0;
        sync();
    }, { threshold: [0, 0.00001] });
    observer.observe(element);
    // React mounts these overlays into otherwise empty roots. Watch only the
    // mount/unmount, never the animations or controls inside the dialog.
    const mounts = new MutationObserver(sync);
    overlays.forEach(root => mounts.observe(root, { childList: true }));
    document.addEventListener("visibilitychange", sync);
    stages.forEach(stage => stage.addEventListener("toggle", sync));
    sync();
    return () => {
        observer.disconnect();
        mounts.disconnect();
        document.removeEventListener("visibilitychange", sync);
        stages.forEach(stage => stage.removeEventListener("toggle", sync));
    };
}
