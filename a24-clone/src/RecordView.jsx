import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { asset } from "./asset.js";
import WakeSlider from "./WakeSlider.jsx";
import CopyLine from "./CopyLine.jsx";
import "./record-view.css";

const clock = seconds => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");

export default function RecordView({ film, artwork, entryDisc, collection, source, player, selected, onClose }) {
  const audio = useRef(null);
  const resumeBackground = useRef(false);
  const [autoPreview] = useState(() => !player.getSnapshot().playing);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(100);
  const [paused, setPaused] = useState(true);
  const dialog = useRef(null);
  const [entered, setEntered] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [spinning, setSpinning] = useState(() => !film.audio && !matchMedia("(prefers-reduced-motion: reduce)").matches);

  function restoreBackground() {
    if (!resumeBackground.current) return;
    resumeBackground.current = false;
    player.start();
  }

  useEffect(() => {
    const preview = audio.current;
    return () => {
      if (preview && !preview.paused) preview.pause();
      restoreBackground();
    };
  }, [player]);

  function togglePreview() {
    const preview = audio.current;
    if (!preview.paused) {
      preview.pause();
      return;
    }
    if (player.getSnapshot().playing) {
      resumeBackground.current = true;
      player.pause();
    }
    preview.play().catch(() => {
      if (audio.current !== preview) return;
      setPaused(true);
      restoreBackground();
    });
  }

  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setEntered(true));
    });
    return () => { cancelAnimationFrame(frame); node.close(); };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    // Allow the last staggered divider to finish retracting before unmounting.
    const timer = setTimeout(onClose, 640);
    return () => clearTimeout(timer);
  }, [leaving, onClose]);

  const close = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) onClose();
    else setLeaving(true);
  };

  return (
    <dialog ref={dialog} className="record-view" aria-labelledby="record-title"
      onKeyDown={event => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        close();
      }}
      onCancel={event => { event.preventDefault(); close(); }}>
      <div className="tv-disc record-flight" aria-hidden="true" style={{
        left: entryDisc.x, top: entryDisc.y, width: entryDisc.size,
        "--entry-pose": entryDisc.transform, "--foil-angle": entryDisc.foilAngle
      }}>
        <span className="tv-surface" style={{ transform: entryDisc.surfaceTransform }}>
          <img src={artwork} alt="" data-crop-disc={film.cropDisc || undefined} />
          <i className="disc-grooves" />
        </span>
      </div>
      <div className="record-developing" aria-hidden="true">
        <img src={asset("assets/logo.svg")} alt="" />
        <span>Developing</span><i className="preloader__spinner" />
      </div>
      <div className="record-page catalog-copy" data-spinning={spinning} data-entered={entered} data-leaving={leaving}>
        <header className="record-tools">
          <button type="button" onClick={close} autoFocus><CopyLine>← Collection</CopyLine></button>
          {film.audio && <button type="button" className="record-playlist" aria-label="加入背景歌单" aria-pressed={selected}
            onClick={() => player.toggleTrack(film.slug)}><CopyLine>{selected ? "✓ 已加入背景歌单" : "＋ 加入背景歌单"}</CopyLine></button>}
          {!film.audio && <a href={source + film.detailUrl} target="_blank" rel="noreferrer"><CopyLine>Production ↗</CopyLine></a>}
        </header>
        <main className="record-notes">
          <h2 id="record-title"><CopyLine>{film.title}</CopyLine></h2>
          {film.audio ? <>
            <p className="record-credits"><CopyLine>{film.artist}</CopyLine></p>
            <dl className="record-facts">
              <div><dt><CopyLine>专辑</CopyLine></dt><dd><CopyLine>{film.album}</CopyLine></dd></div>
              <div><dt><CopyLine>时长</CopyLine></dt><dd><CopyLine>{film.duration}</CopyLine></dd></div>
            </dl>
            <p className="track-note"><CopyLine>{film.reading?.detail ?? film.notes[0]}</CopyLine></p>
          </> : <>          <p className="record-credits"><CopyLine><span className="record-credit-label">Directed by</span> {film.directors.join(", ")}
            {" "}<span className="record-credit-label">Starring</span> {film.starring.join(", ")}</CopyLine></p>
          <dl className="record-facts">
            <div><dt><CopyLine>Year</CopyLine></dt><dd><CopyLine>{film.year}</CopyLine></dd></div>
            <div><dt><CopyLine>Collection</CopyLine></dt><dd><CopyLine>A24 {collection}</CopyLine></dd></div>
          </dl>
          </>}
        </main>
        <div className="record-deck">
          <div className="record-platter" aria-hidden="true">
            <img src={artwork} alt="" data-crop-disc={film.cropDisc || undefined} />
            <i className="disc-grooves" />
          </div>
          <div className="tonearm" aria-hidden="true">
            <div className="tonearm-base" />
            <div className="tonearm-lever"><i className="counterweight" /><i className="arm-tube" /><i className="headshell" /></div>
          </div>
          {film.audio ? <><div className="playback-strip">
            <button type="button" aria-label={paused ? "播放" : "暂停"} onClick={togglePreview}>{paused ? "▶" : "Ⅱ"}</button>
            <div><input type="range" aria-label="播放进度" min="0" max={duration} step="0.1" value={elapsed} disabled={!duration}
              onChange={e => { audio.current.currentTime = Number(e.target.value); setElapsed(audio.current.currentTime); }} />
              <small>{clock(elapsed)} / {duration ? clock(duration) : film.duration}</small></div>
          </div>
          <div className="volume-strip"><small>音量</small><WakeSlider value={volume} onChange={v => { audio.current.volume = v / 100; setVolume(v); }}
            ariaLabel="音量" fillColor="#262623" trackColor="#aaa9a4" height={44} restHeight={6} gap={2} bars={28} showValue /></div>
          <audio ref={audio} className="track-player" onPlay={() => setPaused(false)} onTimeUpdate={e => setElapsed(e.currentTarget.currentTime)}
            onDurationChange={e => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)} autoPlay={autoPreview} preload="metadata"
            src={asset(film.audio)} aria-label={`播放 ${film.title}`}
            onPlaying={() => setSpinning(true)} onPause={() => { setSpinning(false); setPaused(true); }}
            onWaiting={() => setSpinning(false)} onEnded={() => { setSpinning(false); setPaused(true); }} /></> :
          <button type="button" className="rotation-control" aria-pressed={spinning}
            aria-label="Disc rotation" onClick={() => setSpinning(value => !value)}>
            {spinning ? "Ⅱ  Pause rotation" : "▷  Resume rotation"}
          </button>}
        </div>
      </div>
    </dialog>
  );
}



