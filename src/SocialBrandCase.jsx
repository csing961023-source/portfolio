import sheet from './assets/screen8/social-brand/project-sheet.webp';
import mobileSheet from './assets/screen8/social-brand/project-sheet-mobile.webp';
import landscape from './assets/screen8/social-brand/landscape.webp';
import motion from './assets/screen8/social-brand/landscape.mp4';

export default function SocialBrandCase() {
    return <div className="social-brand">
        <picture>
            <source media="(max-width: 600px)" srcSet={mobileSheet} width="760" height="2704" />
            <img src={sheet} width="1800" height="5079" fetchPriority="high"
                alt="头图为绿色草坡公路上的汽车与活动题字。标题设计：「出行」和「选一嗨」分成两行手写字，右上角是橙色优惠签，细线穿过字脚。下方分别并排展示微博方图、品牌横幅与主页效果，抖音封面与账号主页，小红书横幅与搜索结果页。" />
        </picture>
        <figure>
            <figcaption>动态背景</figcaption>
            <video src={motion} poster={landscape} aria-label="草地公路动态背景" controls playsInline preload="metadata" />
        </figure>
    </div>;
}
