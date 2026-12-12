const entry = document.querySelector("[data-music-open]");

async function loadPlayer() {
    try {
        await import("./portfolio-music.jsx");
    } catch (error) {
        // Keep the link usable for a fresh navigation if the cached page references an old chunk.
        console.error("Could not load the music player", error);
    } finally {
        entry.removeEventListener("click", openMusic);
        window.removeEventListener("popstate", checkRoute);
    }
}

function checkRoute() {
    const collection = new URLSearchParams(location.search).get("music");
    if (collection === "films" || collection === "instrumental") loadPlayer();
}

function openMusic(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set("music", "instrumental");
    if (url.href !== location.href) history.pushState(null, "", url);
    loadPlayer();
}

entry.addEventListener("click", openMusic);
window.addEventListener("popstate", checkRoute);
checkRoute();
