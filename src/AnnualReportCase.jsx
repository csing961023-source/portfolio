import { createContext, useContext, useEffect, useRef, useState } from "react";
import "./AnnualReportCase.css";

const images = import.meta.glob("./assets/screen5/annual-report/*.webp", {
    eager: true, import: "default",
});
const imageUrl = key => images[`./assets/screen5/annual-report/${key}.webp`];
const OpenArtwork = createContext(null);

const family = [
    ["blue", "蓝耀耀", "戴着护目镜，手持螺丝刀和扳手。"],
    ["orange", "橘噜噜", "一手拿筷子，一手举着汤匙。"],
    ["yellow", "黄悠悠", "戴一副红色花形墨镜。"],
    ["white", "白东东", "戴着墨镜，在折叠椅上舒展双腿。"],
    ["green", "绿恩恩", "绿色花形轮廓，在车后座探出头来。"],
];

const reports = [
    ["精神股东", "蓝耀耀", "没有下单记录，蓝耀耀也为用户备了一辆车。护目镜和扳手跟着它出现在报告和券面上。", 273],
    ["上路体验派", "橘噜噜", "橘噜噜把路边的一餐搬进报告：后备厢敞开，汉堡、饮料和手里的餐具凑成一桌。", 275],
    ["公路野生代言人", "黄悠悠", "黄悠悠戴上花形墨镜，从敞篷车里举起双手。音符和亮片沿着车身散开。", 276],
    ["租车主理人", "白东东、绿恩恩", "白东东靠在躺椅上，绿恩恩守着行李。两位角色一起出现在报告、保存图和领券弹窗中。", 276],
];

const chapters = [
    ["family", "品牌 IP"], ["entry", "首页入口"], ["activity", "活动页与开屏"],
    ["reports", "年度报告"], ["sharing", "社交分享"],
];

function Artwork({ file, title, width, height, note = `${width} × ${height}`, keyword, eager }) {
    const open = useContext(OpenArtwork);
    const label = keyword ? `${keyword} · ${title}` : title;
    const src = imageUrl(file);
    return (
        <figure>
            <button type="button" className="zoom" aria-label={`放大${label}`} onClick={() => open({ src, label, note })}>
                <img src={src} width={width} height={height} alt={label} loading={eager ? "eager" : "lazy"}
                    fetchPriority={eager ? "high" : "low"} />
            </button>
            <figcaption><b>{title}</b>{note && <small>{note}</small>}</figcaption>
        </figure>
    );
}

function ReportSpread({ number, report }) {
    const [name, cast, description, liveWidth] = report;
    return (
        <article className="spread" aria-label={name}>
            <header className="story">
                <p className="cast">{cast}</p><h3>{name}</h3><p>{description}</p>
            </header>
            <div className="primary">
                <Artwork file={`report-${number}`} keyword={name} title="报告页" width={750} height={1305} />
            </div>
            <div className="keepsake">
                <Artwork file={`saved-${number}`} keyword={name} title="保存页" width={750} height={1305} />
            </div>
            <div className="couponpair">
                <Artwork file={`coupon-${number}`} keyword={name} title="领券弹窗" width={546} height={722} />
                <Artwork file={`live-${number}`} keyword={name} title="报告页内效果" width={liveWidth} height={478} note="总稿局部" />
            </div>
        </article>
    );
}

function EnlargedArtwork({ artwork, onClose }) {
    const dialog = useRef(null);
    useEffect(() => { dialog.current.showModal(); }, []);
    return (
        <dialog ref={dialog} aria-label={artwork.label} onClose={onClose}
            onKeyDown={event => event.stopPropagation()}
            onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
            <div className="dialoghead">
                <span>{artwork.label}{artwork.note && ` · ${artwork.note}`}</span>
                <button type="button" onClick={() => dialog.current.close()} aria-label="关闭大图">关闭</button>
            </div>
            <img src={artwork.src} alt={artwork.label} />
        </dialog>
    );
}

export default function AnnualReportCase() {
    const [artwork, setArtwork] = useState(null);
    const sheet = useRef(null);
    function jump(event) {
        const target = sheet.current.querySelector(event.currentTarget.hash);
        const scroller = sheet.current.closest(".project-stage__scroll");
        if (!target || !scroller) return;
        event.preventDefault();
        scroller.scrollTop += target.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        target.focus({ preventScroll: true });
    }
    return (
        <OpenArtwork.Provider value={setArtwork}>
            <article ref={sheet} className="annual-case" aria-label="耀东方年度报告案例">
                <div className="annual-page" id="annual-top" tabIndex={-1}>
                    <header className="mast"><span>品牌站内运营</span></header>
                    <section className="hero">
                        <div><p className="date">2026 — 2027</p><h2>耀东方<br />年度报告</h2><p className="tag">晒年度租车报告，赢全年免单。</p></div>
                        <Artwork file="hero" title="活动主视觉底图" width={750} height={701} eager />
                    </section>
                    <nav aria-label="年度报告案例目录">
                        {chapters.map(([id, name]) => <a key={id} href={`#annual-${id}`} onClick={jump}>{name}</a>)}
                    </nav>
                    <section id="annual-family" className="chapter" tabIndex={-1}>
                        <div className="family-head"><h2>东东Go家族</h2><p>耀东方的五位品牌 IP 在主视觉里同乘一辆敞篷车。展开年度报告，它们又出现在各自的出行场景里。</p></div>
                        <div className="family">{family.map(([key, name, description]) => (
                            <figure key={key}><img src={imageUrl(key)} alt={name} loading="lazy" /><figcaption><b>{name}</b><span>{description}</span></figcaption></figure>
                        ))}</div>
                    </section>
                    <section id="annual-entry" className="chapter" tabIndex={-1}>
                        <h2>首页入口</h2>
                        <div className="entry">
                            <div className="formats">
                                <Artwork file="capsule" title="首页胶囊" width={704} height={158} />
                                <Artwork file="banner" title="横版头图" width={566} height={171} note="总稿局部" />
                                <Artwork file="launch" title="开屏弹窗" width={546} height={722} />
                            </div>
                            <div className="environments"><h3>App 上线环境</h3><div className="two">
                                <Artwork file="home" title="首页胶囊位" width={450} height={1003} note="" />
                                <Artwork file="home-popup" title="首页弹窗状态" width={452} height={1003} note="" />
                            </div></div>
                        </div>
                    </section>
                    <section id="annual-activity" className="chapter" tabIndex={-1}>
                        <h2>活动页与开屏</h2>
                        <div className="activity">
                            <Artwork file="activity" title="活动页" width={750} height={1669} />
                            <Artwork file="splash" title="开屏" width={273} height={480} note="总稿局部" />
                        </div>
                    </section>
                    <section id="annual-reports" className="chapter" tabIndex={-1}>
                        <div className="report-head"><h2>四种年度关键词</h2><p>从个人报告到保存留念，再到领取优惠，每个关键词都有一套对应的画面。</p></div>
                        {reports.map((report, index) => <ReportSpread key={report[0]} number={index + 1} report={report} />)}
                    </section>
                    <section id="annual-sharing" className="chapter" tabIndex={-1}>
                        <h2>社交分享</h2><div className="social">
                            <Artwork file="social" title="小红书海报" width={1125} height={1500} note="2250 × 3000" />
                            <Artwork file="share" title="活动分享图" width={500} height={400} />
                        </div>
                    </section>
                    <footer><span>耀东方租车</span><a href="#annual-top" onClick={jump}>返回顶部 ↑</a></footer>
                </div>
                {artwork && <EnlargedArtwork artwork={artwork} onClose={() => setArtwork(null)} />}
            </article>
        </OpenArtwork.Provider>
    );
}

