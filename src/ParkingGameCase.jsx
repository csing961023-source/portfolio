import { useState } from 'react';
import './ParkingGameCase.css';
import ProjectImage from './ProjectImage';

const media = name => `${import.meta.env.BASE_URL}parking-case/${name}.webp`;
export const parkingLead = { src: media('poster') };
const levels = [
    ['吉利星愿', '海滨停车场', '车位排成一行，前面留出一整片空地。第一关可以先练转向，找准入位的角度。'],
    ['小米 SU7', '街区车场', '车位分成几排，入口接上城市道路。先从街道拐进车场，再在车列之间找空位。'],
    ['特斯拉 Model Y L', '滨水路口', '车位沿街排开。路口的车道箭头和斑马线，提示玩家提前选好转向的车道。'],
    ['方程豹 豹 5', '河岸码头', '车位斜着排在岸边，绿化带把车场和道路隔开。入位时，车身要顺着斜线摆正。'],
    ['奔驰 S 级', '环形街区', '左侧是环路，右侧是直道。地上的箭头把视线从环路引向目标车位。'],
    ['理想 i6', '古城高架', '弯道绕着楼阁盘旋，车场在另一侧。交错的道路让玩家先看清入口，再决定在哪里转弯。'],
    ['极氪 009', '水上园林', '窄路沿水面折回，通向另一侧的车位。几次转弯之间，要留意车身和路沿的距离。'],
    ['蔚来 ES8', '中式庭院', '庭院里的连续弯道和停车场分居主路两侧。最后一关把转弯、选道和入位连在一起。'],
];

function Art({ name, alt, ...props }) {
    return <ProjectImage src={media(name)} alt={alt} decoding="async" {...props} />;
}

// The car silhouette is traced in the original key visual's coordinates.
function Cover() {
    return (
        <header className="pk-cover">
            <div className="pk-cover__title">
                <span lang="en">PARKING CHALLENGE</span>
                <h3>泊车闯关赛</h3>
            </div>
            <svg viewBox="0 0 1000 910" role="img" aria-label="一辆银色轿车斜停在橙色跑道上">
                <defs>
                    <clipPath id="pk-car-cut">
                        <path d="M53 185L52 139Q56 108 71 100Q95 82 132 75Q204 45 298 35Q369 11 427 59Q470 53 502 61Q526 60 529 74Q613 120 708 226Q772 265 815 311L823 339L816 377L821 391L816 414L818 441L809 443L803 452L795 452L790 465L776 465L771 475L755 478L750 488L723 495L720 502L693 510L688 516L663 522L659 528L634 530L628 540L617 534L588 545L576 552L563 550L537 560Q489 553 440 535Q394 565 362 499L347 455L129 269Q89 292 66 215Q54 204 53 185Z" />
                    </clipPath>
                    <pattern id="pk-grid" width="64" height="64" patternUnits="userSpaceOnUse">
                        <path fill="#f5f3ed" d="M0 0H32V32H0ZM32 32H64V64H32Z" />
                    </pattern>
                </defs>
                <g transform="translate(490 575) rotate(18)">
                    <path fill="#fa641d" d="M-780 -148H780V148H-780Z M-780 162H780V176H-780Z" />
                    <path fill="url(#pk-grid)" d="M425 -148H553V148H425Z" />
                    <path stroke="white" fill="none" strokeWidth="7" d="M-320 -117H-430V113H-320 M305 113H390V-117H305" />
                </g>
                <g transform="translate(56 280)" className="pk-cover__car">
                    <image href={parkingLead.src} y="-420" width="900" height="1501" clipPath="url(#pk-car-cut)" />
                </g>
            </svg>
        </header>
    );
}

function Choices({ options, value, set, label }) {
    return <div className="pk-choices" role="group" aria-label={label}>
        {options.map((option, i) => (
            <button type="button" key={option} aria-pressed={value === i} onClick={() => set(i)}>{option}</button>
        ))}
    </div>;
}

const lessons = [
    ['hud', '操作', '左手管方向，右手管前进和后退。四个半透明按键分居屏幕两角，拇指落下时，中间的车和路仍然看得见。'],
    ['hud-2', '避障', '第二页沿用同一张图，把橙框从按键移到路沿、车辆和嗨小兔身上。玩家可以在起步前认出哪些东西不能碰。'],
    ['select', '选关', '每张缩略图都保留一段有辨识度的路。未开放的关卡压暗场景，加上锁和开放条件，仍能看见下一站的风景。'],
    ['tutorial', '玩法', '把限时、车头朝向和避碰要求放在一起，下方用实际按键说明怎么开。'],
    ['pause', '暂停', '暂停时保留路况作背景，玩家可以继续、返回首页，或重看玩法。'],
];

function Controls() {
    const [tab, setTab] = useState(0);
    const [file, label, note] = lessons[tab];
    return <section className="pk-lesson pk-pad">
        <h3>把路留在两手之间</h3>
        <Choices options={lessons.map(item => item[1])} value={tab} set={setTab} label="游戏界面" />
        <div className="pk-wide">
            {tab > 2 && <Art className="pk-dim" name="level-1" alt="" />}
            <Art name={file} alt={label + '界面'} />
        </div>
        <p aria-live="polite">{note}</p>
    </section>;
}

function Comparison() {
    const [draft, setDraft] = useState(0);
    const [split, setSplit] = useState(47);
    const n = draft + 1;
    return <section className="pk-compare pk-pad">
        <h3>深色的车，浅色的路</h3>
        <p>早期的深灰路面和黑色车辆容易混在一起。新版把路面提亮，弱化纹理，把树木和建筑的细节留在路外。俯看车场时，车身的轮廓和空位更容易分辨。</p>
        <Choices options={['海滨', '街区']} value={draft} set={setDraft} label="对比场地" />
        <div className="pk-wide pk-wipe" style={{ '--split': split + '%' }}>
            <Art name={'level-' + n} alt={'第' + n + '关新版'} />
            <Art name={'draft-' + n} alt={'第' + n + '关早期稿'} />
            <div className="pk-wipe__line" aria-hidden="true"><span>‹ ›</span></div>
            <input type="range" min="0" max="100" value={split} onChange={e => setSplit(+e.target.value)}
                onKeyDown={e => {
                    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.stopPropagation();
                }}
                aria-label="左右滑动对比早期稿和新版" aria-valuetext={'早期稿显示 ' + split + '%'} />
        </div>
        <div className="pk-wipe__ends">
            <button type="button" onClick={() => setSplit(100)}>早期稿</button>
            <button type="button" onClick={() => setSplit(0)}>新版</button>
        </div>
    </section>;
}

function Levels() {
    const [level, setLevel] = useState(0);
    const [view, setView] = useState(0);
    const [car, name, note] = levels[level];
    const n = level + 1;
    return <section className="pk-levels">
        <header className="pk-pad">
            <h3>八关，八种路况</h3>
            <p>俯视时，车身缩得很小，车型很难认。开局先在橙色展台上放大车的正面和侧面，配上车名。进了车场，八关的按键都在同一处，玩家只需适应新的弯道和车位。</p>
        </header>
        <div className="pk-route" role="group" aria-label="选择关卡">
            {levels.map(([model, place], i) =>
                <button type="button" key={model} aria-label={`第${i+1}关，${place}，${model}`}
                    aria-pressed={level === i} onClick={() => setLevel(i)}>0{i+1}</button>
            )}
        </div>
        <div className="pk-wide">
            <Art name={(view ? 'scene-' : 'level-') + n} alt={name + (view ? '场景' : '游戏界面')} />
        </div>
        <div className="pk-level-info">
            <Choices options={['游戏界面', '纯场景']} value={view} set={setView} label="关卡视图" />
            <div aria-live="polite"><h4>{name}</h4><p>{note}</p></div>
            <figure><Art name={'car-' + n} alt={'第' + n + '关车型介绍，' + car} /></figure>
        </div>
    </section>;
}

const failures = ['撞到障碍物', '压实线', '超时', '转向违例', '撞到嗨小兔', '通用提示'];

function Outcomes() {
    const [index, setIndex] = useState(1);
    return <section className="pk-outcomes pk-pad">
        <h3>让嗨小兔报结果</h3>
        <p>通关时，嗨小兔戴上墨镜握住方向盘。压线时，它倒在地上。表情先告诉玩家结果，下面的一行字再说清哪里出了错，让下一次尝试有个方向。</p>
        <div className="pk-pair">
            <figure><Art name="win" alt="挑战成功，嗨小兔戴墨镜握方向盘" /></figure>
            <figure>
                <Art name={'lose-' + (index + 1)} alt={'挑战失败，' + failures[index]} />
                <figcaption>
                    <button type="button" aria-label="上一个失败提示" onClick={() => setIndex((index + 5) % 6)}>←</button>
                    <span aria-live="polite">{failures[index]}</span>
                    <button type="button" aria-label="下一个失败提示" onClick={() => setIndex((index + 1) % 6)}>→</button>
                </figcaption>
            </figure>
        </div>
    </section>;
}

export default function ParkingGameCase() {
    const [opening, setOpening] = useState(0);
    return <article className="pk-case" aria-label="一嗨泊车闯关赛设计">
        <Cover />
        <section className="pk-intro pk-pad">
            <h3>从赛车海报到游乐场</h3>
            <p>最初，标题像漆在路面上的标线，大半个画面留给了车。到了游戏开屏，视角移到车后，抬杆、摩天轮和嗨小兔出现在前方。点下「开始游戏」，就像开进一座等你闯关的乐园。</p>
            <div className="pk-sketches">
                <Art name="keyart" alt="主视觉初稿，黑色轿车与橙色路面上的标题" />
                <Art name="poster" alt="云海赛道主视觉，银色轿车与路面上的泊车闯关赛标题" />
                <Art name={['start','opening','rotate'][opening]}
                    alt={['游戏开屏，嗨小兔在道闸旁迎接玩家，远处是摩天轮','开屏草稿，车前的云海赛道','手机转向横屏的提示'][opening]} />
            </div>
            <Choices options={['开屏','草稿','转屏']} value={opening} set={setOpening} label="开屏设计" />
            <p>竖屏开场，横屏驾驶。进入关卡后改用俯视视角，玩家能同时看到自己的车、目标车位和沿途的障碍。</p>
        </section>
        <Controls />
        <Comparison />
        <Levels />
        <Outcomes />
    </article>;
}
