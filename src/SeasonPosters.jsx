import { useState } from 'react';
import salt from './assets/screen4/season/salt.webp';
import savanna from './assets/screen4/season/savanna.webp';
import plateau from './assets/screen4/season/plateau.webp';
import roof from './assets/screen4/season/roof.webp';
import snow from './assets/screen4/season/snow.webp';
import gold from './assets/screen4/season/gold.webp';
import white from './assets/screen4/season/white.webp';
import saltScene from './assets/screen4/season/salt-scene.webp';
import savannaScene from './assets/screen4/season/savanna-scene.webp';
import plateauScene from './assets/screen4/season/plateau-scene.webp';
import roofScene from './assets/screen4/season/roof-scene.webp';
import skylineSketch from './assets/screen4/season/skyline-sketch.webp';
import './SeasonPosters.css';

export const seasonCover = salt;

const posters = [
    { src: salt, place: '盐湖', text: '湖面映着晨光，车队向地平线收拢。标题的浅蓝色取自水天相接的地方。' },
    { src: savanna, place: '非洲草原', text: '越野车一排排迎面铺开。标题沿用草地的金色，与远山的冷蓝相衬。' },
    { src: plateau, place: '高原', text: '把雪地换成草甸，保留斜向穿过画面的车阵。标题也染上了草地的嫩绿。' },
    { src: roof, place: '城市天台', text: '三辆车在前排正对镜头，后排沿弧线展开。天际线亮起灯，标题从白色过渡到蓝紫色。' },
];

// The two source sheets have different scene orders and crop origins.
const drafts = [
    { src: gold, width: 3496, height: 1280, left: [122, 1785, 954, 2616], crop: '134 756 1008',
        title: '初稿', note: '四张海报共用金色标题。底部压暗，用橙色横条串起标志和车型数量。' },
    { src: white, width: 2685, height: 1017, left: [41, 2020, 1347, 676], crop: '175 606 808',
        title: '二稿', note: '标题随景色换色，标志移到中间。「50+」单独放进白色底栏。' },
];

function Opening() {
    return (
        <header className="season-opening">
            <div className="season-horizon">
                <img src={saltScene} width="1672" height="941" alt="晨光映在盐湖水面上" fetchPriority="high" />
                <h3>一嗨新车季<span>717</span></h3>
            </div>
            <div className="season-prints" aria-hidden="true">
                <img src={plateauScene} alt="" />
                <img src={savannaScene} alt="" />
                <img src={roofScene} alt="" />
            </div>
            <p>周周开新车<br />月月有新款
                <svg viewBox="0 0 240 20" aria-hidden="true">
                    <path d="M2 17C58 5 166 -3 236 7C241 8 239 10 235 10C154 5 85 9 2 19Z" />
                </svg>
            </p>
        </header>
    );
}

function Process() {
    const [active, setActive] = useState(0);
    const { src, place } = posters[active];
    return (
        <section className="season-process">
            <div className="season-process__head">
                <h3>从初稿到成稿</h3>
                <div className="season-posters__switch" role="group" aria-label="选择版式对照场景">
                    {posters.map(({ place }, i) =>
                        <button key={place} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>{place}</button>
                    )}
                </div>
            </div>
            <div className="season-versions" aria-live="polite">
                {drafts.map(({ src, width, height, left, crop, title, note }) => (
                    <div key={title}>
                        <svg viewBox={left[active] + ' ' + crop} role="img" aria-label={place + title}>
                            <image href={src} width={width} height={height} />
                        </svg>
                        <div><h4>{title}</h4><p>{note}</p></div>
                    </div>
                ))}
                <div>
                    <img src={src} alt={place + '成稿'} width="1170" height="1560" loading="lazy" />
                    <div><h4>成稿</h4><p>标志回到左下角。白线沿车阵下方划出弧形，橙色从左向右渐深，托起「50+」和预告文案。</p></div>
                </div>
            </div>
        </section>
    );
}

function Print({ index }) {
    const { src, place, text } = posters[index];
    const [showSnow, setShowSnow] = useState(false);
    return (
        <figure>
            <img src={showSnow ? snow : src} width="1170" height="1560" loading="lazy" draggable={false}
                alt={showSnow ? '雪地车阵无字画面' : place + '版，周周开新车，月月有新款'} />
            <figcaption>
                <h3><span>0{index + 1}</span>{place}</h3>
                {src === plateau && (
                    <div className="season-posters__switch" role="group" aria-label="高原版画面对照">
                        <button type="button" aria-pressed={!showSnow} onClick={() => setShowSnow(false)}>成稿</button>
                        <button type="button" aria-pressed={showSnow} onClick={() => setShowSnow(true)}>雪地车阵</button>
                    </div>
                )}
                <p>{text}</p>
            </figcaption>
        </figure>
    );
}

export default function SeasonPosters() {
    return (
        <article className="season-posters" aria-label="一嗨新车季预热海报">
            <Opening />
            <Process />
            <div className="season-spread">
                <Print index={0} />
                <Print index={1} />
            </div>
            <img className="season-panorama" src={plateauScene} width="1910" height="823" alt="溪水蜿蜒穿过雪山下的高原草甸" loading="lazy" />
            <div className="season-spread">
                <Print index={2} />
                <Print index={3} />
            </div>
            <footer className="season-finale">
                <img src={skylineSketch} width="2098" height="749" alt="上海天际线与天台车阵的蓝色线稿" loading="lazy" />
                <p><span>717</span>新款车型等你来嗨</p>
            </footer>
        </article>
    );
}
