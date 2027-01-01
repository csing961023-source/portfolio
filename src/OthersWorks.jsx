import { useCallback, useRef, useState } from 'react';
import AccordionGallery from './AccordionGallery';
import ProjectStage from './ProjectStage';
import { chapterTitles } from './chapter-titles';
import FoldText from './FoldText';
import LotteryCase from './LotteryCase';
import ParkingGameCase, { parkingLead } from './ParkingGameCase';
import PremiumCarCase, { PremiumCarHighlights, premiumCarViewLabels } from './PremiumCarCase';
import SocialBrandCase from './SocialBrandCase';
import socialBrandCover from './assets/screen8/social-brand/cover.webp';
import premiumCarCover from './assets/screen8/premium-car/cover.webp';
import lotteryCover from './assets/screen3/others.jpg';
import parkingCover from './assets/screen3/parking-cover.jpg';
import parkingPreview from './assets/project-previews/parking-720.webp';
import { posterCover } from './projectMedia';
import './OthersWorks.css';

// Entries open the shared project stage (`centeredSheet`): the case sheet
// fills the middle column, the brief stays in the left rail, 项目介绍 in the right.
// The cover and the project name are the whole entry — no extra affordance copy.
const projects = [{
    label: '积分抽奖界面换新',
    image: lotteryCover,
    centeredSheet: true,
    introContent: LotteryCase,
    award: '活动页 · 胶囊入口 · 抽奖动效 · 弹窗',
    introHeading: '设计说明',
    desc: '后视镜下的橙色香片，是租客对一嗨的品牌记忆点。抽奖时，香片变成了奖券。\n\n滚动的中奖消息借用了汽车抬头显示（HUD）的形式，浮在挡风玻璃上。\n\n积分与奖品仅供演示。',
    year: '2026',
}, {
    label: '泊车游戏',
    ...posterCover(parkingPreview, parkingCover, 900),
    lead: parkingLead,
    centeredSheet: true,
    introContent: ParkingGameCase,
    award: '主视觉 · 八关场景 · 游戏界面 · 角色反馈',
    introHeading: '设计说明',
    desc: '在一嗨的泊车游戏里，玩家要在限时内避开障碍，按指定朝向停进车位。\n\n八关换车也换路。俯视视角和固定在两侧的按键，让玩家把注意力留给路况。嗨小兔从道闸旁一路陪到过关。',
    year: '2026',
}, {
    label: '高端车详情图',
    image: premiumCarCover,
    centeredSheet: true,
    introContent: PremiumCarCase,
    viewLabels: premiumCarViewLabels,
    finalHighlights: PremiumCarHighlights,
    award: '奥迪 A7L 车型详情长图',
    introHeading: '设计说明',
    desc: '终稿以山间公路上的奥迪 A7L 正面开场，从整车轮廓逐步移向车灯、座舱与行李厢。\n\n摄影素材收录摄影师拍摄的六张棚拍原片。',
}, {
    label: '社媒品专背景',
    image: socialBrandCover,
    centeredSheet: true,
    introContent: SocialBrandCase,
    award: '微博、抖音、小红书品专背景与横幅',
    introHeading: '设计说明',
    desc: '绿色山坡托住车身，「出行选一嗨」的白色手写字与橙色优惠标签落在左侧。\n\n从微博方形背景到小红书搜索横幅，山景随版位裁切，标题与车身始终分列两侧。',
    year: '2026',
}];

export { projects as otherProjects };

const galleryItems = projects.map(({ label, image, imageSrcSet }) => ({ label, image, imageSrcSet, compactLabel: label }));

export default function OthersWorks() {
    const [openIndex, setOpenIndex] = useState(null);
    const openerRef = useRef(null);
    const open = useCallback((index, control) => {
        openerRef.current = control;
        setOpenIndex(index);
    }, []);

    const close = useCallback(() => {
        setOpenIndex(null);
        requestAnimationFrame(() => openerRef.current?.focus({ preventScroll: true }));
    }, []);

    const step = useCallback((delta) => {
        setOpenIndex((current) => (current === null
            ? current
            : (current + delta + projects.length) % projects.length));
    }, []);

    return (
        <div className="others-works">
            <h2 className="others-works__title" id="others-title">
                <FoldText text={chapterTitles.miscellaneous} trigger="scroll" fontSize="inherit"
                    fontWeight={700} color="inherit" stagger={0.032} />
            </h2>
            <div className="others-works__gallery" data-moment="project-accordion"
                style={{ '--gallery-gaps': galleryItems.length - 1 }}>
                <AccordionGallery items={galleryItems} onActivate={open} ariaLabel="其他项目"
                    defaultIndex={1} expandRatio={0.68} mediaAspect={0.75} gap={8} radius={11}
                    parallax={0} tilt={0} grayscale={false} showLabels={false}
                    accentColor="#343832" imageLoading="lazy" paused={openIndex !== null} />
            </div>
            {openIndex !== null && (
                <ProjectStage items={projects} index={openIndex} onClose={close} onStep={step} />
            )}
        </div>
    );
}
