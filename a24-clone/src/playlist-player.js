import filmTracks from "./films-music.json";
import tracks from "./music.json";

export const trackGroups = [
  { title: "歌曲", tracks: filmTracks },
  { title: "纯音乐", tracks },
];
export const tracksBySlug = new Map(trackGroups.flatMap(group =>
  group.tracks.map(track => [track.slug, track])
));

const storageKey = "portfolio-background-playlist";

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const savedTracks = Array.isArray(saved?.selection) ? saved.selection : [];
    const selection = [...new Set(savedTracks
      .map(slug => slug === "sandman" ? "the-little-mess-you-made" : slug)
      .filter(slug => tracksBySlug.has(slug)))];
    const volume = typeof saved?.volume === "number" && saved.volume >= 0 && saved.volume <= 1
      ? saved.volume : 0.35;
    return { selection, volume };
  } catch {
    return { selection: [], volume: 0.35 };
  }
}

export function createPlaylistPlayer(resolveAudio) {
  const audio = new Audio();
  const listeners = new Set();
  let state = { ...readPreferences(), current: null, playing: false, error: "" };
  audio.preload = "none";
  audio.volume = state.volume;

  function update(changes) {
    if (Object.keys(changes).every(key => Object.is(changes[key], state[key]))) return;
    state = { ...state, ...changes };
    listeners.forEach(listener => listener());
  }

  function savePreferences() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ selection: state.selection, volume: state.volume }));
    } catch {
      // The playlist can still be used when browser storage is unavailable.
    }
  }

  function reportError() {
    update({ playing: false, error: "无法播放这首歌，请重试或切换下一首。" });
  }

  function loadTrack(slug, selection = state.selection) {
    audio.src = resolveAudio(tracksBySlug.get(slug).audio);
    update({ selection, current: slug, playing: false, error: "" });
  }

  function start() {
    if (!state.selection.length) return;
    if (!state.current || audio.error) loadTrack(state.current ?? state.selection[0]);
    update({ error: "" });
    const source = audio.src;
    audio.play().catch(error => {
      if (error.name === "AbortError" || source !== audio.src) return;
      if (error.name === "NotAllowedError") {
        update({ playing: false, error: "请点击播放以继续收听。" });
      } else reportError();
    });
  }

  function next(shouldPlay = !audio.paused) {
    const { current, selection } = state;
    if (!selection.length) return;
    const slug = selection[(selection.indexOf(current) + 1) % selection.length];
    if (slug === current && !audio.error) audio.currentTime = 0;
    else loadTrack(slug);
    if (shouldPlay) start();
  }

  function toggleTrack(slug) {
    if (!tracksBySlug.has(slug)) return;
    const index = state.selection.indexOf(slug);
    const selection = index < 0 ? [...state.selection, slug] : state.selection.filter(item => item !== slug);
    const shouldPlay = !audio.paused && !audio.ended;
    if (state.current !== slug) {
      update({ selection });
    } else if (selection.length) {
      loadTrack(selection[index % selection.length], selection);
      if (shouldPlay) start();
    } else {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      update({ selection, current: null, playing: false, error: "" });
    }
    savePreferences();
  }

  const syncPlaying = () => update({ playing: !audio.paused && !audio.ended });
  audio.addEventListener("play", syncPlaying);
  audio.addEventListener("pause", syncPlaying);
  audio.addEventListener("error", () => { if (state.current && audio.error) reportError(); });
  audio.addEventListener("ended", () => { if (audio.ended) next(true); });

  return {
    getSnapshot: () => state,
    subscribe: listener => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    toggleTrack,
    start,
    pause: () => audio.pause(),
    togglePlayback: () => audio.paused ? start() : audio.pause(),
    next: () => next(),
    setVolume: value => {
      audio.volume = value;
      update({ volume: value });
      savePreferences();
    },
  };
}
