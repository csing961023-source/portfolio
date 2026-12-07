import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { tracksBySlug } from "./playlist-player.js";
import "./playlist.css";

const icons = {
  play: "m9 5 10 7-10 7z",
  pause: "M9 6v12m6-12v12",
  next: "m6 6 9 6-9 6zM18 6v12",
  close: "m6 6 12 12M18 6 6 18",
};

export function PlaylistIcon({ name }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>;
}

export default function PlaylistPanel({ player, onClose }) {
  const { selection, current, playing } = useSyncExternalStore(player.subscribe, player.getSnapshot);
  const [closing, setClosing] = useState(false);
  const dialog = useRef(null);
  const title = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    title.current.focus({ preventScroll: true });
    return () => element.close();
  }, []);

  const close = () => setClosing(true);

  return <dialog ref={dialog} className="bgm-panel" data-closing={closing}
    aria-labelledby={titleId} lang="zh-CN"
    onAnimationEnd={event => {
      if (event.target !== dialog.current || event.animationName !== "bgm-fold") return;
      dialog.current.close();
      onClose();
    }}
    onKeyDown={event => {
      event.stopPropagation();
      if (event.key === "Escape") { event.preventDefault(); close(); }
    }}
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="bgm-panel__body" inert={closing}>
      <header className="bgm-panel__header">
        <h2 id={titleId} ref={title} tabIndex={-1}>Bgm</h2>
        <button type="button" className="bgm-icon-button bgm-row__action" aria-label="关闭背景歌单" onClick={close}>
          <PlaylistIcon name="close" />
        </button>
      </header>

      <div className="bgm-panel__scroll">
        {selection.length ? <ul className="bgm-queue">
          {selection.map(slug => {
            const track = tracksBySlug.get(slug);
            const active = slug === current;
            return <li className="bgm-row" key={slug}>
              <div className="bgm-row__label" aria-current={active ? "true" : undefined}>
                <span>{track.title}</span>
                {active && <span className="bgm-track-status">{playing ? "正在播放" : "已暂停"}</span>}
              </div>
              <button type="button" className="bgm-icon-button bgm-row__action" aria-label={`移除 ${track.title}`} onClick={() => player.toggleTrack(slug)}>
                <PlaylistIcon name="close" />
              </button>
            </li>;
          })}
        </ul> : <p className="bgm-empty">歌单已空。可以在音乐页选歌。</p>}
      </div>

      <PlaylistControls player={player} />
    </div>
  </dialog>;
}

export function PlaylistControls({ player }) {
  const { selection, current, playing, volume, error } = useSyncExternalStore(player.subscribe, player.getSnapshot);
  return <footer className="bgm-panel__footer">
    {error && <p className="bgm-error" role="status">{error}</p>}
    <div className="bgm-panel__settings">
      <span role="status">已选 {selection.length} 首</span>
      <label>音量 <input type="range" min="0" max="100" value={Math.round(volume * 100)}
        onChange={event => player.setVolume(Number(event.currentTarget.value) / 100)} /></label>
    </div>
    <div className="bgm-panel__actions">
      <button type="button" className="bgm-play-button" disabled={!selection.length} onClick={player.togglePlayback}>
        <PlaylistIcon name={playing ? "pause" : "play"} />
        {playing ? "暂停背景音乐" : current ? "继续播放" : "播放背景音乐"}
      </button>
      {current && <button type="button" className="bgm-icon-button" aria-label="下一首" onClick={player.next}>
        <PlaylistIcon name="next" />
      </button>}
    </div>
  </footer>;
}
