import { useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import PlaylistPanel, { PlaylistIcon } from "../a24-clone/src/PlaylistPanel.jsx";
import { createPlaylistPlayer, tracksBySlug } from "../a24-clone/src/playlist-player.js";
import "./portfolio-music.css";

const stage = document.getElementById("music-stage");
const entry = document.querySelector("[data-music-open]");
const musicPage = new URL("./a24/index.html", location.href);
const musicAsset = path => new URL(path, musicPage).href;
const player = createPlaylistPlayer(musicAsset);
const routeListeners = new Set();
const portfolioTitle = document.title;
let frame;

function readCollection() {
  const collection = new URLSearchParams(location.search).get("music");
  return collection === "films" || collection === "instrumental" ? collection : null;
}

function getUrl(collection) {
  const url = new URL(location.href);
  if (collection) url.searchParams.set("music", collection);
  else url.searchParams.delete("music");
  return url.href;
}

let collection = readCollection();

function renderRoute() {
  document.title = collection === "films" ? "音乐 · 歌曲" : collection ? "音乐 · 纯音乐" : portfolioTitle;
  if (collection) {
    if (!frame) {
      frame = document.createElement("iframe");
      frame.title = "音乐唱片与背景歌单";
      frame.src = musicPage.href;
      stage.append(frame);
    }
    if (!stage.open) {
      stage.showModal();
      frame.focus();
    }
  } else if (stage.open) {
    stage.close();
  }
}

function syncRoute() {
  const next = readCollection();
  if (collection === next) return;
  collection = next;
  renderRoute();
  routeListeners.forEach(listener => listener());
}

function navigate(next) {
  if (collection === next) return;
  history.pushState(null, "", getUrl(next));
  syncRoute();
}

// The music frame is same-origin. Direct calls keep play() in the click gesture.
window.portfolioMusic = {
  player,
  getUrl,
  navigate,
  getCollection: () => collection,
  subscribe: listener => {
    routeListeners.add(listener);
    return () => routeListeners.delete(listener);
  },
};

entry.href = getUrl("instrumental");
entry.addEventListener("click", event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate("instrumental");
});
stage.addEventListener("cancel", event => { event.preventDefault(); navigate(null); });
window.addEventListener("popstate", syncRoute);
renderRoute();

function PortfolioPlayer() {
  const { current, playing, error } = useSyncExternalStore(player.subscribe, player.getSnapshot);
  const [open, setOpen] = useState(false);
  const track = tracksBySlug.get(current);

  return <>
    {track && <section className="bgm-mini" aria-label="背景音乐" lang="zh-CN">
      <button type="button" className="bgm-mini__title bgm-row__label" aria-haspopup="dialog" aria-expanded={open}
        title={error || track.title}
        aria-label={`打开背景歌单，当前曲目 ${track.title}`} onClick={() => setOpen(true)}>
        <span>{error ? "播放失败" : track.title}</span>
      </button>
      <button type="button" className="bgm-row__action" aria-label={playing ? "暂停背景音乐" : "继续背景音乐"}
        onClick={player.togglePlayback}><PlaylistIcon name={playing ? "pause" : "play"} /></button>
      <button type="button" className="bgm-row__action" aria-label="下一首" onClick={player.next}><PlaylistIcon name="next" /></button>
    </section>}
    {open && <PlaylistPanel player={player} onClose={() => setOpen(false)} />}
  </>;
}

createRoot(document.getElementById("portfolio-bgm")).render(<PortfolioPlayer />);
