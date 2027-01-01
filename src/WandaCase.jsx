import cover from './assets/screen6/wanda/cover.webp';
import smallCover from './assets/project-previews/wanda-720.webp';
import { posterCover } from './projectMedia';
import screen from './assets/screen6/wanda/screen.webp';
import landing from './assets/screen6/wanda/landing.webp';
import popup from './assets/screen6/wanda/popup.webp';
import popup2 from './assets/screen6/wanda/popup2.webp';
import banner from './assets/screen6/wanda/banner.webp';
import portrait from './assets/screen6/wanda/portrait.webp';
import installation from './assets/screen6/wanda/installation.webp';
import home from './assets/screen6/wanda/home.webp';
import overlayFold from './assets/screen6/wanda/overlay-fold.webp';
import overlayFlat from './assets/screen6/wanda/overlay-flat.webp';
import benefits from './assets/screen6/wanda/benefits.webp';
import lobby from './assets/screen6/wanda/lobby.webp';
import './WandaCase.css';
import ProjectImage from './ProjectImage';

function Artwork({ src, width, height, caption, eager }) {
    return <figure>
        <ProjectImage src={src} width={width} height={height} alt={caption} priority={eager} />
        <figcaption>{caption}</figcaption>
    </figure>;
}

function WandaCase({ scrollerRef, onPreviousProject, onNextProject }) {
    return <div className="channel-case wanda-case">
        <div className="project-stage__scroll off-case__scroll channel-reader" ref={scrollerRef}
            tabIndex={0} aria-label="万悦会设计案例">
            <header className="wanda-hero">
                <div>
                    <p>万悦会 × 一嗨租车</p>
                    <h2 id="project-stage-title"><span>直通</span><span>一嗨租车</span><span>会员</span></h2>
                </div>
                <Artwork src={screen} width={1920} height={1080} caption="酒店电子屏 · 横版主视觉" eager />
            </header>
            <section className="wanda-formats wanda-placements" aria-labelledby="wanda-placements-title">
                <h3 id="wanda-placements-title">上线位置</h3>
                <p>万悦会小程序首页用头图和弹窗展示会员礼。在「会员权益」页，用户也可以从「联名权益」找到一嗨租车。</p>
                <div className="wanda-mobile-scenes">
                    <Artwork src={home} width={665} height={1404} caption="小程序首页 · 订房框上方头图" />
                    <Artwork src={overlayFold} width={500} height={1053} caption="首页弹窗示意 · 翻页版" />
                    <Artwork src={overlayFlat} width={498} height={1053} caption="首页弹窗示意 · 平面版" />
                    <Artwork src={benefits} width={500} height={986} caption="会员权益页 · 联名权益入口" />
                </div>
                <div className="wanda-hotel-scenes">
                    <Artwork src={lobby} width={774} height={1201} caption="呼和浩特富力万达文华酒店 · 立式屏点位示意" />
                    <Artwork src={installation} width={1200} height={674} caption="酒店桌面电子屏 · 横屏展示示意" />
                </div>
            </section>
            <section className="wanda-landing">
                <div className="wanda-note">
                    <h3>会员权益领取页</h3>
                    <p>从小程序入口进入领取页，万悦会会员可以对照自己的酒店会籍，查看对应的一嗨租车等级。雪山的蓝色延伸到下方的权益表和领取说明。</p>
                </div>
                <Artwork src={landing} width={750} height={3600} caption="万悦会会员权益长图" />
            </section>
            <section className="wanda-formats">
                <h3>线上投放物料</h3>
                <div className="wanda-online">
                    <Artwork src={banner} width={750} height={760} caption="活动入口横幅" />
                    <Artwork src={popup} width={670} height={800} caption="会员礼弹窗 · 翻页版" />
                    <Artwork src={popup2} width={670} height={800} caption="会员礼弹窗 · 平面版" />
                </div>
            </section>
            <section className="wanda-formats">
                <h3>酒店屏幕海报</h3>
                <div className="wanda-screens">
                    <Artwork src={portrait} width={1125} height={2000} caption="LED 屏 · 竖版海报" />
                    <Artwork src={screen} width={1920} height={1080} caption="电子屏 · 横版海报" />
                </div>
            </section>
            <footer className="channel-footer">
                <button type="button" onClick={onPreviousProject}>← 上一个项目</button>
                <button type="button" onClick={onNextProject}>下一个项目 →</button>
            </footer>
        </div>
    </div>;
}

export const wandaProject = {
    label: '万悦会 · 直通一嗨租车会员',
    ...posterCover(smallCover, cover, 900),
    lead: { src: screen },
    alt: '万悦会与一嗨租车联名海报，旅人从车旁走过，远处是雪山',
    caseStudy: WandaCase,
    caseStudyClassName: 'project-stage--offstation',
};
