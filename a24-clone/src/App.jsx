import RecordView from "./RecordView.jsx";
import CopyLine from "./CopyLine.jsx";
import { PlaylistControls } from "./PlaylistPanel.jsx";
import { createPlaylistPlayer, trackGroups } from "./playlist-player.js";
import { useId, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import filmTracks from "./films-music.json";
import tracks from "./music.json";
import TelevisionStage from "./TelevisionStage.jsx";
import { asset, discArt } from "./asset.js";
import "./styles.css";

const isTelevisionUrl = () => new URLSearchParams(location.search).get("collection") !== "films";
const SOURCE = "https://a24.raviklaassens.com";

function getPortfolioHost() {
  try {
    return window.parent !== window ? window.parent.portfolioMusic : null;
  } catch {
    return null;
  }
}

const host = getPortfolioHost();

function RollingDigits({ digits }) {
  return <span className="intro-digit"><span className="intro-reel">
    {Array.from(digits, (digit, index) => <span key={index}>{digit}</span>)}
  </span></span>;
}

function SpeakerIcon({ muted }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5h3.2L12 5.4v13.2l-4.8-4.1H4z" />
      {muted ? <path d="M16 9.5l5 5m0-5l-5 5" /> : <><path d="M16.2 8.4a5 5 0 0 1 0 7.2" /><path d="M18.8 6a8.6 8.6 0 0 1 0 12" /></>}
    </svg>
  );
}

function Stars({ value }) {
  const uid = useId();
  const stars = [];
  for (let i = 0; i < 5; i++) {
    const fill = Math.max(0, Math.min(1, value - i));
    const gid = `star-${uid}-${i}`;
    stars.push(
      <svg key={i} viewBox="0 0 11 10" className="star" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" x2="100%" y1="0" y2="0">
            <stop offset={`${fill * 100}%`} stopColor="currentColor" />
            <stop offset={`${fill * 100}%`} stopColor="currentColor" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <path d="M5.25 0l1.44 3.54 3.81.28-2.87 2.48.88 3.7-3.26-1.99-3.26 1.99.88-3.7L0 3.82l3.81-.28L5.25 0Z" fill={`url(#${gid})`} />
      </svg>
    );
  }
  return <div className="stars">{stars}</div>;
}

function useAmbientAudio() {
  const audio = useRef(null);
  const [on, setOn] = useState(false);

  const ensure = useCallback(() => {
    if (audio.current) return audio.current;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0.0;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 320;
    filter.Q.value = 0.8;
    filter.connect(master);
    master.connect(ctx.destination);

    const voices = [];
    [55, 82.5, 110, 164.8].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 ? "triangle" : "sine";
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = i === 3 ? 0.12 : 0.26;
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      voices.push({ osc, gain });
    });

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.045;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.35;
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    lfo.start();

    audio.current = { ctx, master, voices, lfo };
    return audio.current;
  }, []);

  const start = useCallback(() => {
    const a = ensure();
    if (!a) return;
    a.ctx.resume?.();
    a.master.gain.cancelScheduledValues(a.ctx.currentTime);
    a.master.gain.setTargetAtTime(0.055, a.ctx.currentTime, 0.9);
    setOn(true);
  }, [ensure]);

  const stop = useCallback(() => {
    const a = audio.current;
    if (!a) return;
    a.master.gain.cancelScheduledValues(a.ctx.currentTime);
    a.master.gain.setTargetAtTime(0.0, a.ctx.currentTime, 0.35);
    setOn(false);
  }, []);

  useEffect(
    () => () => {
      const a = audio.current;
      if (!a) return;
      try {
        a.voices.forEach(({ osc }) => osc.stop());
        a.lfo.stop();
        a.ctx.close();
      } catch {}
      audio.current = null;
    },
    []
  );

  return { on, start, stop };
}

function CatalogCopy({ film }) {
  const [displayed, setDisplayed] = useState(film);
  const leaving = displayed !== film;
  const sections = displayed.reading?.sections;
  const noteMode = !!sections || !!displayed.audio;
  const items = sections ?? displayed.reviews ?? displayed.notes ?? [];
  const fallbackTitles = ["聆听手记", "我的听感"];

  useEffect(() => {
    if (!leaving) return;
    // Keep the old lines mounted until they have cleared their masks.
    // A new selection cancels the pending swap while the text stays hidden.
    const delay = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 640;
    const timer = setTimeout(() => setDisplayed(film), delay);
    return () => clearTimeout(timer);
  }, [film, leaving]);

  return <>
    <header className="info catalog-copy" data-leaving={leaving}>
      <h1 key={displayed.slug}><CopyLine>{displayed.title}</CopyLine></h1>
      {(displayed.audio ? [["艺人", displayed.artist], ["专辑", displayed.album], ["时长", displayed.duration]] : [
        ["DIRECTED BY", displayed.directors.join(", ")],
        ["YEAR", displayed.year],
        ["STARRING", displayed.starring.join("\n")]
      ]).map(([label, value]) => (
        <div className="meta-row" key={label}><span key={displayed.slug + label}><CopyLine>{label}</CopyLine></span><strong key={displayed.slug}><CopyLine>{value}</CopyLine></strong></div>
      ))}
    </header>
    <div className={`quotes catalog-copy${noteMode ? " listening-note" : ""}`} aria-live="polite" aria-atomic="true"
      data-leaving={leaving} data-reading={sections ? "" : undefined} lang={noteMode ? "zh-CN" : undefined}>
      {items.map((item, i) => {
        const stars = sections ? item.stars : noteMode ? null : item.stars;
        return (
          <article className="testimonial" key={displayed.slug + i}>
            {stars != null && <div className="copy-mask"><div className="copy-line"><Stars value={stars} /></div></div>}
            <p className="publication"><CopyLine>{sections ? item.title : noteMode ? (fallbackTitles[i] ?? fallbackTitles[0]) : item.publication}</CopyLine></p>
            <p className="quote"><CopyLine>{sections ? item.body : noteMode ? item : `“${item.quote}”`}</CopyLine></p>
          </article>
        );
      })}
    </div>
  </>;
}
export default function App() {
  const [television, setTelevision] = useState(() => host ? host.getCollection() !== "films" : isTelevisionUrl());
  const [destination, setDestination] = useState(null);
  const collection = television ? "纯音乐" : "歌曲";
  const films = television ? tracks : filmTracks;
  const [destinationIndex, setDestinationIndex] = useState(0);
  const incoming = destination === null ? null : (destination ? tracks : filmTracks).slice(destinationIndex);
  const [active, setActive] = useState(0);
  const [indexOpen, setIndexOpen] = useState(false);
  const [entryDisc, setEntryDisc] = useState(null);
  const [player] = useState(() => host?.player ?? createPlaylistPlayer(asset));
  const { selection, playing: playingBackground } = useSyncExternalStore(player.subscribe, player.getSnapshot);
  const [enteredSound, setEnteredSound] = useState(false);
  const [progress, setProgress] = useState(0);
  const [imagesDone, setImagesDone] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);
  const [preloadDone, setPreloadDone] = useState(false);
  const [preloaderVisible, setPreloaderVisible] = useState(true);
  const { on: soundOn, start: startSound, stop: stopSound } = useAmbientAudio();

  const film = films[active];
  const localDisc = discArt(film);

  useEffect(() => { document.title = `A24 — ${collection}`; }, [collection]);
  useEffect(() => { if (playingBackground) stopSound(); }, [playingBackground, stopSound]);

  const changeCollection = useCallback(target => {
    setIndexOpen(false);
    setEntryDisc(null);
    setDestinationIndex(0);
    setDestination(target === television ? null : target);
  }, [television]);

  function navigate(event, target) {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    if (host) {
      host.navigate(target ? "instrumental" : "films");
      return;
    }
    if (isTelevisionUrl() === target) return;
    history.pushState(null, "", event.currentTarget.href);
    changeCollection(target);
  }

  useEffect(() => {
    if (host) return host.subscribe(() => {
      const route = host.getCollection();
      if (route) {
        changeCollection(route === "instrumental");
      } else {
        setIndexOpen(false);
        setEntryDisc(null);
        stopSound();
      }
    });
    const restore = () => changeCollection(isTelevisionUrl());
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [changeCollection, stopSound]);

  function finishFlip() {
    if (destination === null) return;
    setTelevision(destination);
    setActive(destinationIndex);
    setDestination(null);
  }

  const step = useCallback(dir => {
    if (destination !== null) return;
    setActive(current => Math.max(0, Math.min(films.length - 1, current + dir)));
  }, [destination, films]);
  const select = useCallback((index) => {
    setActive(index);
    setEntryDisc(null);
    setIndexOpen(false);
  }, []);

  // preload the disc art behind the loader; the counter is honest, the timeout
  // guarantees the splash never sticks if a CDN image is slow.
  useEffect(() => {
    let alive = true;
    let loaded = 0;
    const images = films.map((item) => {
      const img = new Image();
      img.src = discArt(item);
      const done = () => {
        loaded += 1;
        if (!alive) return;
        setProgress(Math.round((loaded / films.length) * 100));
        if (loaded >= films.length) setImagesDone(true);
      };
      if (img.complete) done();
      else {
        img.onload = done;
        img.onerror = done;
      }
      return img;
    });
    const fallback = setTimeout(() => {
      if (alive) {
        setProgress(100);
        setImagesDone(true);
      }
    }, 2800);
    return () => {
      alive = false;
      clearTimeout(fallback);
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, []);

  useEffect(() => {
    const covers = television ? filmTracks : tracks;
    covers.slice(0, 2).forEach(item => {
      const image = new Image();
      image.src = discArt(item);
    });
  }, [television]);

  // keep the splash up for at least 2.2s even when the disc art is cached, then
  // wait for the images (or the 2.8s fallback) before revealing the stage.
  useEffect(() => {
    const timer = setTimeout(() => setMinElapsed(true), television ? (matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 3600) : 2200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (imagesDone && minElapsed) setPreloadDone(true);
  }, [imagesDone, minElapsed]);

  useEffect(() => {
    if (!preloadDone) return undefined;
    setProgress(100);
    const timer = setTimeout(() => setPreloaderVisible(false), 900);
    return () => clearTimeout(timer);
  }, [preloadDone]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.defaultPrevented || entryDisc || preloaderVisible) return;
      if (event.key === "Escape") {
        if (indexOpen) setIndexOpen(false);
        else if (host) {
          event.preventDefault();
          host.navigate(null);
        }
        return;
      }
      if (indexOpen) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [indexOpen, entryDisc, preloaderVisible, step]);

  const indexTrigger = useRef(null);
  const indexList = useRef(null);
  const keyboardIndex = useRef(false);

  useEffect(() => {
    if (!indexOpen) return;
    const list = indexList.current;
    const row = list.querySelector('[aria-current="true"]');
    if (row) {
      list.scrollTop = Math.max(0, row.offsetTop - list.clientHeight / 2);
      if (keyboardIndex.current) row.focus({ preventScroll: true });
    }
    keyboardIndex.current = false;
  }, [indexOpen, active]);

  function handleIndexKey(event) {
    if (event.key === "Escape" && indexOpen) {
      event.preventDefault();
      setIndexOpen(false);
      indexTrigger.current.focus();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    if (!indexOpen && event.target !== indexTrigger.current) return;
    if (indexOpen && event.target !== indexTrigger.current && !event.target.closest(".catalog-row")) return;
    event.preventDefault();
    if (!indexOpen) {
      keyboardIndex.current = true;
      setIndexOpen(true);
      return;
    }
    const rows = Array.from(indexList.current.querySelectorAll(".catalog-row"));
    const i = rows.indexOf(event.target);
    const target = event.key === "Home" ? 0 : event.key === "End" ? rows.length - 1
      : (i + (event.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
    rows[target].focus();
  }
  const enterSound = () => {
    setEnteredSound(true);
    startSound();
  };
  const closeDetail = useCallback(() => setEntryDisc(null), []);
  const filmsUrl = host?.getUrl("films") ?? "?collection=films";
  const instrumentalUrl = host?.getUrl("instrumental") ?? "./";

  return (
    <div className={`app television${incoming ? " changing-collection" : ""}${preloaderVisible ? " is-intro" : ""}${entryDisc ? " viewing-record" : ""}`}>
      <div className="stage-glow" aria-hidden="true" />
      <TelevisionStage shows={films} active={active} step={step} open={setEntryDisc}
        intro={preloaderVisible} incoming={incoming} onFlipEnd={finishFlip} />
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <a className="portfolio-return" href={host?.getUrl(null) ?? "../"} aria-label="返回作品集" onClick={event => {
        if (!host || !isPlainClick(event)) return;
        event.preventDefault();
        host.navigate(null);
      }}>
        <span aria-hidden="true">←</span> 返回作品集
      </a>

      <div className="index-shade" data-open={indexOpen} aria-hidden="true" onPointerDown={() => setIndexOpen(false)} />
      <nav className={`nav${indexOpen ? " index-expanded" : ""}`} aria-label="A24"
        onPointerLeave={event => { if (event.pointerType === "mouse") setIndexOpen(false); }}
        onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIndexOpen(false);
        }}
        onKeyDown={handleIndexKey}>
        <a className="brand" href={filmsUrl} onClick={event => navigate(event, false)} aria-label="A24 歌曲"><img src={asset("assets/logo.svg")} alt="A24" /></a>
        <a className={`nav-link ${!television ? "is-active" : ""}`} aria-current={!television ? "page" : undefined} href={filmsUrl} onClick={event => navigate(event, false)} lang="zh-CN">歌曲</a>
        <a className={`nav-link ${television ? "is-active" : ""}`} aria-current={television ? "page" : undefined} href={instrumentalUrl} onClick={event => navigate(event, true)} lang="zh-CN">纯音乐</a>
        <button
          className="nav-link index-link"
          type="button"
          ref={indexTrigger}
          onPointerEnter={event => {
            if (event.pointerType === "mouse" && !incoming && !preloaderVisible) setIndexOpen(true);
          }}
          onClick={event => {
            if (event.detail === 0) keyboardIndex.current = !indexOpen;
            if (event.detail && event.nativeEvent.pointerType === "mouse") setIndexOpen(true);
            else setIndexOpen(open => !open);
          }}
          aria-label="Bgm，曲目索引与背景歌单"
          aria-expanded={indexOpen}
          aria-controls="bgm-index"
          disabled={incoming !== null}
        >
          <span>Bgm</span>
          <svg className={`chev${indexOpen ? " is-open" : ""}`} viewBox="0 0 12 7" width="9" height="6" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
        </button>
        <button
          className="sound-toggle"
          type="button"
          onClick={() => {
            if (!enteredSound) {
              enterSound();
              return;
            }
            soundOn ? stopSound() : startSound();
          }}
          aria-label={soundOn ? "Mute sound" : "Enable sound"}
          aria-pressed={soundOn}
          disabled={playingBackground}
        >
          <SpeakerIcon muted={!soundOn} />
        </button>
        <div className="catalog-panel" id="bgm-index" role="region" aria-label="背景歌单" inert={!indexOpen}>
          <div className="catalog-inner">
            <p className="catalog-hint">点歌名定位唱片，点 ＋ 加入背景歌单。</p>
            <div className="catalog-scroll" ref={indexList}>
              {trackGroups.map(group => <section key={group.title} aria-label={group.title}>
                <h2>{group.title}</h2>
                {group.tracks.map((item, i) => {
                  const instrumental = group.tracks === tracks;
                  const selected = selection.includes(item.slug);
                  return <div className="bgm-row" key={item.slug}>
                    <a className="catalog-row bgm-row__label" href={instrumental ? instrumentalUrl : filmsUrl}
                      aria-current={instrumental === television && i === active ? "true" : undefined}
                      onClick={event => {
                        if (!isPlainClick(event)) return;
                        if (instrumental === television) {
                          event.preventDefault();
                          select(i);
                        } else {
                          navigate(event, instrumental);
                          setDestinationIndex(i);
                        }
                        if (!event.detail) indexTrigger.current.focus();
                      }}>
                      <span>{item.title}</span><span className="catalog-year">{item.duration}</span>
                    </a>
                    <button type="button" className="catalog-add bgm-row__action" aria-label={`加入背景歌单，${item.title}`}
                      aria-pressed={selected} onClick={() => player.toggleTrack(item.slug)}>
                      {selected ? "✓" : "＋"}
                    </button>
                  </div>;
                })}
              </section>)}
            </div>
            <PlaylistControls player={player} />
          </div>
        </div>
      </nav>

      <CatalogCopy key={collection} film={film} />

      <div className={`preloader${preloadDone ? " is-done" : ""}`} aria-hidden={preloadDone || preloaderVisible === false} style={{ display: preloaderVisible ? undefined : "none" }}>
        <div className="preloader__top">
          <img className="preloader__top-logo" src={asset("assets/logo.svg")} alt="A24" />
          <span className="preloader__projecting">Projecting</span>
          <span className="preloader__spinner" aria-hidden="true" />
        </div>
        <div className="preloader__side preloader__side--left">A24 {collection}</div>
        <div className="preloader__side preloader__side--right">{television ? <>20<RollingDigits digits="123456789012" /><RollingDigits digits="67890123456" /></> : "2016"}</div>
        {television ? <div className="intro-count" aria-hidden="true"><span>A</span><RollingDigits digits="234567890" /><RollingDigits digits="45678901234567890" /></div> : <img className="preloader__bottom" src={asset("assets/logo.svg")} alt="A24" />}
      </div>

      {entryDisc && <RecordView film={film} artwork={localDisc} entryDisc={entryDisc} collection={collection}
        source={SOURCE} player={player} selected={selection.includes(film.slug)} onClose={closeDetail} />}
    </div>
  );
}

function isPlainClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}











