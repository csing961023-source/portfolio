import { useState } from 'react';
import salt from './assets/screen4/season/salt.webp';
import savanna from './assets/screen4/season/savanna.webp';
import plateau from './assets/screen4/season/plateau.webp';
import roof from './assets/screen4/season/roof.webp';
import snow from './assets/screen4/season/snow.webp';
import gold from './assets/screen4/season/gold.webp';
import white from './assets/screen4/season/white.webp';
import './SeasonPosters.css';

export const seasonCover = salt;

const posters = [
    [salt, '盐湖', '湖面映着天光，车阵朝远处收拢。浅蓝色的标题顺着车队的纵深，落在水天相接的地方。'],
    [savanna, '非洲草原', '越野车迎面排开，车头占满前景。标题取了草地的金色，和远山的冷蓝相衬。'],
    [plateau, '高原', '车阵斜着穿过草甸，雪山横在远处。标题里的嫩绿与草色呼应。'],
    [roof, '城市天台', '前排三辆车正对观众，后排向两侧展开。楼群亮起灯，标题从白色渐变到夜空里的蓝紫。'],
];

// The original sheets order the scenes differently. Keep both intact and
// frame each poster at its original position on the sheet.
const drafts = [
    [gold, 3496, 1280, [122, 1785, 954, 2616], '134 756 1008', '金色标题', '四张共用金色标题。底部压暗，橙色横条把标志和车型数量连在一起。'],
    [white, 2685, 1017, [41, 2020, 1347, 676], '175 606 808', '分色标题', '标题开始随场景换色。标志移到中央，车型数量单独放进白色底栏。'],
];

function Process() {
    const [active, setActive] = useState(0);
    const [final, place] = posters[active];
    return (
        <section className="season-process">
            <h3>从过程稿到成稿</h3>
            <div className="season-posters__switch" role="group" aria-label="选择版式对照场景">
                {posters.map(([,name], i) =>
                    <button key={name} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>{name}</button>
                )}
            </div>
            <div className="season-versions" aria-live="polite">
                {drafts.map(([src, width, height, left, crop, name, note]) => (
                    <div key={name}>
                        <svg viewBox={left[active] + ' ' + crop} role="img" aria-label={place + '过程稿，' + name}>
                            <image href={src} width={width} height={height} />
                        </svg>
                        <div><h4>{name}</h4><p>{note}</p></div>
                    </div>
                ))}
                <div>
                    <img src={final} alt={place + '成稿'} width="1170" height="1560" loading="lazy" />
                    <div><h4>成稿</h4><p>标志回到左下角。白线沿车阵下方划出弧形，橙色从左向右渐深，托起「50+」和预告文案。</p></div>
                </div>
            </div>
        </section>
    );
}

export default function SeasonPosters() {
    const [showSnow, setShowSnow] = useState(false);
    return (
        <article className="season-posters" aria-label="一嗨新车季预热海报">
            {posters.map(([src, place, text], index) => {
                const comparison = src === plateau && showSnow;
                return (
                    <figure key={place}>
                        <img src={comparison ? snow : src} width="1170" height="1560"
                            loading={index === 0 ? 'eager' : 'lazy'} draggable={false}
                            alt={comparison ? '雪地车阵无字画面' : place + '版，周周开新车，月月有新款'} />
                        <figcaption>
                            <h3>{place}</h3>
                            <p>{text}</p>
                            {src === plateau && (
                                <div className="season-posters__switch" role="group" aria-label="高原版画面对照">
                                    <button type="button" aria-pressed={!showSnow} onClick={() => setShowSnow(false)}>成稿</button>
                                    <button type="button" aria-pressed={showSnow} onClick={() => setShowSnow(true)}>雪地车阵</button>
                                </div>
                            )}
                        </figcaption>
                    </figure>
                );
            })}
            <Process />
        </article>
    );
}
