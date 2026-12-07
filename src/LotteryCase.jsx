import { useState } from 'react';
import LotteryMachine from './LotteryMachine';
import './LotteryCase.css';

const media = (file) => `${import.meta.env.BASE_URL}lottery-case/${file}`;

// Vertical ticket positions in the 546 × 722 source popups.
const prizes = [
    ['three-days', '3 天免租券', 138],
    ['rent-seven', '租七免二', 138],
    ['80-yuan', '80 元优惠券', 165],
    ['25-yuan', '25 元优惠券', 161],
    ['10-yuan', '10 元优惠券', 160],
    ['1000-points', '1000 积分', 181],
    ['500-points', '500 积分', 181],
    ['300-points', '300 积分', 181],
    ['no-prize', '谢谢参与', 250],
];

function PopupArtwork({ file, label }) {
    return <img src={media(`popup-${file}.webp`)} width="546" height="722" alt={label} loading="lazy" />;
}

function PopupSpread() {
    const [index, setIndex] = useState(0);
    const [file, label] = prizes[index];
    const relative = offset => (index + offset + prizes.length) % prizes.length;

    return (
        <section className="lottery-results" aria-labelledby="lottery-results-title">
            <div className="lottery-spread lottery-results__lead">
                <header>
                    <h3 id="lottery-results-title">结果弹窗</h3>
                    <p>奖券保留了车内香片的橙色、挂孔和悬挂位置。车衣掀起后，后视镜下熟悉的品牌香片揭晓了抽奖结果。</p>
                </header>
                <div className="lottery-results__overlay">
                    <img src={media('screen-bright.webp')} width="750" height="1584" alt="" loading="lazy" />
                    <PopupArtwork file={file} label={`${label}弹窗原稿`} />
                </div>
                <div className="lottery-deck">
                    <div className="lottery-tickets" aria-hidden="true">
                        {[-1, 1, 0].map(offset => {
                            const [id, , top] = prizes[relative(offset)];
                            return <div key={id} style={{ '--side': offset, '--ticket-top': -top / 178 * 100 + '%' }}>
                                <PopupArtwork file={id} label="" />
                            </div>;
                        })}
                    </div>
                    <div className="lottery-deck__controls">
                        <button type="button" aria-label="上一张奖券" onClick={() => setIndex(relative(-1))}>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4l6-6m-6 6 6 6" /></svg>
                        </button>
                        <span aria-live="polite">{label}<small>{index + 1} / {prizes.length}</small></span>
                        <button type="button" aria-label="下一张奖券" onClick={() => setIndex(relative(1))}>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16l-6-6m6 6-6 6" /></svg>
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}

const frames = [
    ['0.57 s', '车身转向'],
    ['1.11 s', '车衣滑落'],
    ['2.25 s', '后视镜下出现奖券'],
];

function CockpitGuide() {
    return (
        <section className="lottery-spread lottery-guide" aria-labelledby="lottery-guide-title">
            <h3 id="lottery-guide-title">在座舱里抽一次奖</h3>
            <div className="lottery-guide__map">
                <svg viewBox="0 0 910 1584" role="img" aria-label="一嗨积分抽奖活动页，自上而下标出抬头显示、中控屏和启动键">
                    <image href={media('screen-bright.webp')} width="750" height="1584" />
                    <path d="M678 475H753L835 264H910 M649 788H910 M428 1060H697L820 1320H910" />
                    <circle cx="678" cy="475" r="10" />
                    <circle cx="649" cy="788" r="10" />
                    <circle cx="428" cy="1060" r="10" />
                </svg>
                <div className="lottery-hud">
                    <h4>抬头显示</h4>
                    <p>积分和可抽次数浮在山景前。中奖消息在右侧滚动，下方轮播奖品。</p>
                    <div><img src={media('screen-bright.webp')} width="750" height="1584" alt="挡风玻璃上的信息放大图" loading="lazy" /></div>
                </div>
                <div>
                    <h4>中控屏</h4>
                    <p>待机时，顶灯缓缓亮起又暗下，勾出车衣下的车身轮廓。</p>
                </div>
                <div>
                    <h4>启动键</h4>
                    <p>光环像呼吸一样明暗交替。按下时光环变暗，中控屏开始播放抽奖动画。</p>
                </div>
            </div>
            <div className="lottery-motion">
                <header><h4>从启动到揭晓</h4><span>2.67 s</span></header>
                <ol>
                    {frames.map(([time, shot], index) => (
                        <li key={time}>
                            <span>{time}</span>
                            <img src={media(`frame-${index}.webp`)} width="576" height="432" alt={shot} loading="lazy" />
                        </li>
                    ))}
                </ol>
                <p>车身转向，车衣滑落，镜头推进车内。后视镜下的一嗨香片变成奖券，随后弹窗揭晓抽奖结果。</p>
            </div>
        </section>
    );
}

export default function LotteryCase() {
    return (
        <article className="lottery-case" aria-label="积分抽奖案例">
            <header className="lottery-opening">
                <LotteryMachine media={media} prizes={prizes} />
                <span className="lottery-wordmark" lang="en">IGNITION</span>
            </header>

            <section className="lottery-spread lottery-interface">
                <div>
                    <h3>从入口到座舱</h3>
                    <p>胶囊入口里的雪山，到了抽奖页就成了挡风玻璃外的风景。</p>
                    <figure className="lottery-banner">
                        <figcaption>胶囊入口 · 弃稿</figcaption>
                        <img src={media('entry-draft.png')} width="704" height="158" alt="雪山前挂着一嗨橙色香片的胶囊入口弃稿" loading="lazy" />
                    </figure>
                    <figure className="lottery-banner">
                        <figcaption>胶囊入口 · 上线稿</figcaption>
                        <img src={media('entry-banner.webp')} width="704" height="158" alt="移除香片、保留雪山的胶囊入口上线稿" loading="lazy" />
                    </figure>
                    <p>为避免用户误解活动内容，上线稿移除了右侧的香片，让它在开奖时才出现。</p>
                </div>
                <div className="lottery-live">
                    <h4>上线实录</h4>
                    <video src={media('live.mp4')} poster={media('live-poster.webp')} controls playsInline preload="none" tabIndex={0} aria-label="积分抽奖上线录屏" />
                    <p>每日首抽免费，再次抽奖需确认消耗 500 积分。</p>
                </div>
            </section>

            <CockpitGuide />
            <PopupSpread />

            <section className="lottery-spread lottery-process" aria-labelledby="lottery-process-title">
                <h3 id="lottery-process-title">为什么换成座舱？</h3>
                <figure>
                    <img src={media('original.webp')} width="750" height="1568" alt="原版积分扭蛋机活动页" loading="lazy" />
                    <figcaption>
                        <h4>原版扭蛋机</h4>
                        <p>CRM 团队认为，花海、兔耳和彩色扭蛋让画面过于女性化，希望新版更贴近男性用户的喜好。</p>
                    </figcaption>
                </figure>
                <figure>
                    <div className="lottery-draft">
                        <img src={media('process-title.webp')} width="1672" height="941" alt="积分抽奖机金属标题字" loading="lazy" />
                        <svg viewBox="50 143 890 1395" role="img" aria-label="金属机身、橙色拉杆与三列点阵图案">
                            <defs>
                                <clipPath id="lottery-machine-outline">
                                    <path d="M76 199V167L86 155H119L128 164H144V162H530Q535 162 540 169L575 205H750Q755 205 759 210L821 274Q824 277 824 282L823 794L831 777L840 775L842 731L850 725L861 526L853 522L854 503C825 479 838 421 881 420C923 420 939 475 904 504L902 522L896 527L883 726L889 733L888 777L896 778L901 785C918 799 916 908 901 914L898 921L888 930H881L879 927H843L841 930L833 928L822 908V1455L751 1528H144Q139 1528 136 1524L73 1456V517Q73 512 77 508L102 478L76 445Z" />
                                </clipPath>
                            </defs>
                            <image href={media('process-machine.webp')} width="941" height="1672" clipPath="url(#lottery-machine-outline)" />
                        </svg>
                    </div>
                    <figcaption>
                        <h4>拉杆机过程稿</h4>
                        <p>需求方觉得拉杆和转轴太像<span>“水果机”</span>，放弃了这版。最终方案借用了发动车辆的动作，按下启动键就能抽奖。</p>
                    </figcaption>
                </figure>
            </section>

            <section className="lottery-spread lottery-feedback" aria-labelledby="lottery-feedback-title">
                <h3 id="lottery-feedback-title">上线反馈</h3>
                <p>截至上线第 5 天，积分抽奖入口在同期 10 个胶囊广告位中点击量排名第一，约为第二名的 1.9 倍。</p>
                <dl aria-label="运营数据量级">
                    <div><dt>活动页点击</dt><dd>5<span>万次以上</span></dd></div>
                    <div><dt>参与用户</dt><dd>2<span>万人以上</span></dd></div>
                    <div><dt>胶囊入口点击</dt><dd>1<span>万次以上</span></dd></div>
                </dl>
                <figure>
                    <img src={media('feedback.png')} width="1005" height="611" alt="运营团队发来活动报表，并留言「一口气干成了点击率第一banner」" loading="lazy" />
                    <figcaption>运营群聊原图。报表未列出曝光量，排名按点击量计算。</figcaption>
                </figure>
            </section>
        </article>
    );
}
