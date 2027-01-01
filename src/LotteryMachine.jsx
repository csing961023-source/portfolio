import { useEffect, useRef, useState } from 'react';
import './LotteryMachine.css';
import cockpitPreview from './assets/project-previews/cockpit-960.webp';

const drawCost = 500;
const panelTitles = {
    history: '抽奖记录',
    continue: '继续抽奖',
    refill: '补充模拟积分',
};

export default function LotteryMachine({ media, prizes }) {
    const [points, setPoints] = useState(1500);
    const [records, setRecords] = useState([]);
    const [panel, setPanel] = useState(null);
    const [drawing, setDrawing] = useState(false);
    const [paused, setPaused] = useState(false);
    const player = useRef(null);
    const pending = useRef(null);
    const overlay = useRef(null);
    const trigger = useRef(null);
    const first = records.length === 0;
    const latest = records[0];

    useEffect(() => () => clearTimeout(pending.current?.timer), []);
    useEffect(() => {
        if (panel) overlay.current.focus({ preventScroll: true });
        else if (!drawing) trigger.current?.focus({ preventScroll: true });
    }, [panel, drawing]);

    function finishDraw() {
        const draw = pending.current;
        if (!draw) return;
        pending.current = null;
        clearTimeout(draw.timer);
        player.current?.pause();
        const bonus = draw.file.endsWith('-points') ? parseInt(draw.file, 10) : 0;
        setPoints(balance => balance - draw.cost + bonus);
        setRecords(previous => [draw, ...previous]);
        setDrawing(false);
        setPanel('result');
    }

    function startDraw() {
        if (pending.current) return;
        const [file, label] = prizes[Math.floor(Math.random() * prizes.length)];
        const draw = { file, label, cost: first ? 0 : drawCost, time: new Date() };
        pending.current = draw;
        setPanel(null);
        setDrawing(true);
        // A stalled or unsupported video must still resolve this simulated draw once.
        draw.timer = setTimeout(finishDraw, 8000);
        const video = player.current;
        video.currentTime = 0;
        video.play().catch(() => {
            if (pending.current === draw) finishDraw();
        });
    }

    function requestDraw() {
        if (first) startDraw();
        else setPanel(points >= drawCost ? 'continue' : 'refill');
    }

    const result = panel === 'result';
    const confirmation = panel === 'continue';
    const panelTitle = result ? latest.label : panelTitles[panel];

    return (
        <section className="machine" aria-label="积分抽奖机交互演示"
            data-paused={paused || drawing || Boolean(panel)}>
            <div className="machine__face" inert={Boolean(panel)}
                onClickCapture={event => { trigger.current = event.target.closest('button'); }}>
                <img className="machine__dash" src={media('console.webp')} width="650" height="720" alt="" fetchPriority="high" />
                <button type="button" className="machine__pause" aria-label={paused ? '恢复待机动效' : '暂停待机动效'}
                    onClick={() => setPaused(!paused)}>
                    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
                        {paused ? <path d="M7 4.5 15 10l-8 5.5z" /> : <path d="M7 4.5v11m6-11v11" />}
                    </svg>
                </button>
                <div className="machine__display">
                    <img src={media('cockpit.webp')} width="1536" height="1024" alt="车衣下的汽车" fetchPriority="high"
                        srcSet={`${cockpitPreview} 960w, ${media('cockpit.webp')} 1536w`} sizes="min(90vw, 60svh, 610px)" />
                    <img className="machine__light" src={media('light.webp')} alt="" />
                    <video ref={player} data-drawing={drawing} src={media('animation.mp4')} playsInline
                        preload="auto" aria-label="中控屏抽奖动画" onEnded={finishDraw} onError={finishDraw} />
                </div>
                <button type="button" className="machine__start" disabled={drawing} onClick={requestDraw}>
                    <img src={media('starter.webp')} width="310" height="310" alt="" />
                    <strong>{drawing ? '抽奖中' : first ? '免费抽奖' : '积分抽奖'}</strong>
                    <span>消耗{first ? 0 : drawCost}积分</span>
                </button>
                <div className="machine__actions">
                    <button type="button" disabled={drawing} onClick={() => setPanel('history')}>
                        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M3 11h18v11H3zM2 7h20v4H2zM12 7v15M12 7C6 7 4 5 6 3s6 1 6 4Zm0 0c6 0 8-2 6-4s-6 1-6 4Z" />
                        </svg>
                        抽奖记录
                    </button>
                    <button type="button" disabled={drawing} onClick={() => setPanel('refill')} aria-label="赚积分">积分不足？去赚积分 <b>GO</b></button>
                </div>
            </div>
            {panel && (
                <div className="machine__overlay" ref={overlay} role="group" aria-label={panelTitle} tabIndex={-1}
                    onClick={event => { if (event.target === event.currentTarget) setPanel(null); }}
                    onKeyDown={event => {
                        if (event.key === 'Escape') {
                            event.stopPropagation();
                            setPanel(null);
                        }
                    }}>
                    {result || confirmation ? (
                        <div className="machine__prize">
                            <img src={media(`popup-${result ? latest.file : 'continue'}.webp`)}
                                width="546" height="722" alt={result ? latest.label : '继续抽奖将消耗 500 积分'} />
                            <button type="button" className="machine__confirm" onClick={result ? requestDraw : startDraw}>
                                {result ? '再抽一次' : '确定'}
                            </button>
                        </div>
                    ) : (
                        <div className="machine__panel">
                            <h3>{panelTitle}</h3>
                            {panel === 'history' && (first ? <p>暂无抽奖记录</p> : (
                                <div className="machine__records" tabIndex={0}>
                                    <table><thead><tr><th>时间</th><th>消耗</th><th>奖项</th></tr></thead>
                                        <tbody>{records.map((record, index) => (
                                            <tr key={records.length - index}>
                                                <td>{record.time.toLocaleTimeString('zh-CN', {hour12: false})}</td>
                                                <td>{record.cost || '免费'}</td><td>{record.label}</td>
                                            </tr>
                                        ))}</tbody>
                                    </table>
                                </div>
                            ))}
                            {panel === 'refill' && <>
                                <p>剩余 {points} 积分，可抽 {Math.floor(points / drawCost) + Number(first)} 次。</p>
                                <p>首抽免费，续抽每次消耗 500 积分。关闭项目后，模拟积分和抽奖记录重置。</p>
                                <button type="button" className="machine__confirm" onClick={() => {
                                    setPoints(balance => balance + drawCost);
                                    setPanel(null);
                                }}>补充 500 积分</button>
                            </>}
                        </div>
                    )}
                    <button type="button" className="machine__dismiss" aria-label="返回抽奖机" onClick={() => setPanel(null)}>×</button>
                </div>
            )}
        </section>
    );
}
