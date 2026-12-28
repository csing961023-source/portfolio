import sketch from './assets/screen4/newyear-2027/sketch.webp';
import firstStudy from './assets/screen4/newyear-2027/first-study.webp';
import secondStudy from './assets/screen4/newyear-2027/second-study.webp';
import vehicleStudy from './assets/screen4/newyear-2027/vehicle-study.webp';
import splash from './assets/screen4/newyear-2027/splash.webp';
import share from './assets/screen4/newyear-2027/share.webp';
import social from './assets/screen4/newyear-2027/social.webp';
import tv from './assets/screen4/newyear-2027/tv.webp';
import curtain from './assets/screen4/newyear-2027/curtain.webp';
import festiveRide from './assets/screen4/newyear-2027/festive-ride.jpg';
import spotlight from './assets/screen4/newyear-2027/spotlight.webp';
import silver from './assets/screen4/newyear-2027/silver.webp';
import letteringEn from './assets/screen4/newyear-2027/title-en.webp';
import letteringCn from './assets/screen4/newyear-2027/title-cn.webp';
import './NewYearPosters.css';

export const newYearCover = social;

// Sampled from the TV artwork, from the folds to the light behind the curtain.
const palette = [
    ['幕影', '#470504'],
    ['绒红', '#A72817'],
    ['橙光', '#FB9858'],
    ['暖白', '#FFEACB'],
];

function Heading({ en, children }) {
    return (
        <h3>
            <span lang="en">{en}</span>
            {children}
        </h3>
    );
}

function Inspiration() {
    return (
        <section className="ny-poster-inspiration">
            <div className="ny-poster-photos">
                <Heading en="Inspiration">灵感图</Heading>
                <img src={festiveRide} width="736" height="920" alt="灵感图《Take a Festive Ride》，金色花体字与红色幕布" />
                <img src={spotlight} width="720" height="1080" alt="舞台追光在薄雾中呈扇形散开" />
                <img src={silver} width="1100" height="733" alt="银色车头映出一条暖色的轮廓光" />
            </div>
            <p>参考图里，金色字母的弧线穿过竖直的幕褶。元旦海报里，我用一束追光写下「2027」，让最后一笔落在车前。</p>
        </section>
    );
}

function ColourAndType() {
    return (
        <>
            <section className="ny-poster-colour">
                <div className="ny-poster-intro">
                    <Heading en="Colour">色彩搭配</Heading>
                    <p>红幕的亮面和暗褶定下两种红。橙光勾出年份，最亮的暖白留在幕缝里，衬出银色车身。</p>
                </div>
                <div className="ny-poster-palette">
                    <img src={curtain} width="800" height="533" loading="lazy" alt="聚光灯下红色幕布的明暗变化" />
                    {palette.map(([name, hex]) => (
                        <div key={name} style={{ backgroundColor: hex }}>
                            {name}<span>{hex}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className="ny-poster-type">
                <div>
                    <Heading en="Typography">字体选择</Heading>
                    <h4 lang="en">SlidefontSGS</h4>
                    <p>中英文贺词用同一款字体。英文略向右倾，呼应「7」的斜笔。中文保留正体，拉开字距，沿画面底部横向铺开。</p>
                </div>
                {/* Original transparent text layers from the social PSD. */}
                <div className="ny-poster-specimen">
                    <img src={letteringEn} width="670" height="280" loading="lazy" alt="Happy New Year，两行斜体英文" />
                    <img src={letteringCn} width="880" height="50" loading="lazy" alt="一元复始 / 万象更新，宽字距中文" />
                </div>
            </section>
        </>
    );
}

function Process() {
    return (
        <section className="ny-poster-process">
            <div className="ny-poster-sketch">
                <img src={sketch} width="1220" height="1516" loading="lazy" alt="构思草图，车放在数字 7 的末端" />
                <div>
                    <Heading en="Process">创作过程</Heading>
                    <h4>构思草图</h4>
                    <p>我把「20」和「27」错开两行，顺着「7」的最后一笔掀起红幕。斜笔下方的三角形，刚好给车留出一个出口。</p>
                </div>
            </div>
            <div className="ny-poster-studies">
                <figure>
                    <img src={firstStudy} width="1440" height="2560" loading="lazy" alt="第一步，暖色数字投映在细密的红幕上" />
                    <figcaption>
                        <h4>第一步 · 幕上投影</h4>
                        <p>把草图的白字换成暖色投影，幕布的褶皱从笔画间透出来。</p>
                    </figcaption>
                </figure>
                <figure>
                    <img src={secondStudy} width="941" height="1672" loading="lazy" alt="第二步，光束延伸到前景，金色彩带飘落" />
                    <figcaption>
                        <h4>第二步 · 车前光影</h4>
                        <p>柔化数字边缘，把车前的光拉长，再让几缕金色彩带飘进前景。</p>
                    </figcaption>
                </figure>
            </div>
            <div className="ny-poster-detail">
                <div>
                    <img src={vehicleStudy} width="760" height="476" loading="lazy" alt="开屏底图局部，原来的高车身车型" />
                    {/* Same 760 × 476 region in the 1170 × 2532 final artwork. */}
                    <svg viewBox="377 1768 760 476" role="img" aria-label="开屏定稿局部，银色轿车的车头伸出幕布">
                        <image href={splash} width="1170" height="2532" />
                    </svg>
                </div>
                <h4>车型替换</h4>
                <p>换成车身更低的银色轿车后，车顶与幕布之间多出一线亮光。车头向左探出，车尾还留在幕后。</p>
            </div>
        </section>
    );
}

function Poster({ title, src, width, height, alt }) {
    return (
        <figure>
            <img src={src} width={width} height={height} alt={alt} loading="lazy" />
            <figcaption>{title}<span>{width} × {height}</span></figcaption>
        </figure>
    );
}

function Posters() {
    return (
        <section className="ny-poster-prints">
            <div className="ny-poster-final">
                <div>
                    <Heading en="Posters">成品展示</Heading>
                    <p>开屏把贺词放在「20」上方，日期落在地面的暗部。电视横版将「27」和车一起右移，让光向左铺开。</p>
                </div>
                <Poster title="开屏定稿" src={splash} width={1170} height={2532}
                    alt="开屏成品，红幕上的 2027 与从光里驶出的银色汽车" />
            </div>
            <div className="ny-poster-formats">
                <Poster title="小红书" src={social} width={2250} height={3000}
                    alt="小红书版，新年祝福移至数字 20 中间" />
                <Poster title="刷屏" src={share} width={1170} height={2532}
                    alt="刷屏版，底部加入租车信息与二维码" />
            </div>
        </section>
    );
}

export default function NewYearPosters() {
    return (
        <article className="new-year-posters" lang="zh-CN" aria-label="一嗨租车元旦海报设计过程与成品">
            <img src={tv} width="1900" height="1080" fetchPriority="high"
                alt="元旦海报电视横版，2027 从左上向右下展开，银色汽车从红幕后驶出" />
            <Inspiration />
            <ColourAndType />
            <Process />
            <Posters />
            <footer>摄影参考 · Unsplash<span lang="en">Sou Jest / Jonathan Gallegos / Vanessa Zhu</span></footer>
        </article>
    );
}
