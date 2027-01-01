import PosterBrowser from "./PosterBrowser";
import { posterCover, posterSheet } from "./projectMedia";
import "./ProjectFont.css";
import React, { useCallback, useState } from "react";
import { createRoot } from "react-dom/client";
import ScrollExpand from "./ScrollExpand";
import CopyLine from "../a24-clone/src/CopyLine";
import { chapterTitles } from './chapter-titles';
import FoldText from "./FoldText";
import TextType from "./TextType";
import HoverImageReveal from "./HoverImageReveal";
import PortfolioDialogue from "./PortfolioDialogue";
import ProjectStage from "./ProjectStage";
import OffstationWorks, { offstationProjects } from "./OffstationWorks";
import ArticleWorks from "./ArticleWorks";
import { articleProjects } from "./article-projects";
import OthersWorks, { otherProjects } from "./OthersWorks";
import DriftWall from "./DriftWall";
import SeasonPosters, { seasonCover } from "./SeasonPosters";
import YaodongfangCase from "./YaodongfangCase";
import { ResumeApp } from "./ResumeModal";
import { ContactApp } from "./ContactModal";
import PortfolioClosing from "./PortfolioClosing";
import { ITEMS as NEWCAR_ITEMS } from "./newcar/items";
import sailboat from "./assets/intro-sailboat-2x.webp";
import sailboatSmall from "./assets/intro-sailboat-1x.webp";
import workKol from "./assets/screen4/work-01-kol.jpg";
import workChristmas from "./assets/screen4/work-02-christmas.jpg";
import workArmy from "./assets/screen4/work-03-army.jpg";
import workSpring88 from "./assets/screen4/work-04-spring88.jpg";
import NewYearPosters, { newYearCover } from "./NewYearPosters";
import introKol from "./assets/screen4/intro-01-kol.jpg";
import introChristmas from "./assets/screen4/intro-02-christmas.jpg";
import introArmy from "./assets/screen4/intro-03-army.jpg";
import introSpring88 from "./assets/screen4/intro-04-spring88.jpg";
import newCarCover from "./assets/screen4/work-newcar-cover.jpg";
// Built by scripts/newcar-case/render.mjs from scripts/newcar-case/index.html.
import newCarEditorial from "./assets/screen4/intro-newcar-v2.jpg";

const previews = import.meta.glob('./assets/screen4/responsive/*.webp', {
    eager: true, import: 'default',
});
const preview = name => previews[`./assets/screen4/responsive/${name}.webp`];
const sheet = (src, name, height) => posterSheet(src, preview(name + '-800'), preview(name), height);

// The poster ring's cover is the 小米 SU7 poster — the same
// one the ring opens on — pulled from the generated manifest so the cover can
// never drift from the artwork inside.
const posterRingCover =
    (NEWCAR_ITEMS.find((i) => i.source.startsWith("su7")) || NEWCAR_ITEMS[0])
        .card || NEWCAR_ITEMS[0].card;

import othersManifest from "./assets/others/manifest.json";
// Cover for「其余海报」. The accordion frame is 3:4, so the
// cover is the 小红书 size of 第六组「闹元宵」 (2250x3000 = exactly 3:4) instead of a
// 16:9 电视 key art, which used to be cropped inside the frame.
import othersCoverImg from "./assets/others/full/p-24.webp";
const othersCover = othersCoverImg;
void othersManifest;

// Cover for「节气海报系列」: 秋分 小红书 (2250x3000 = exactly the
// accordion's 3:4 frame). p-20 is that sheet in src/assets/jieqi (see the id map in
// scripts/jieqi-assets.mjs).
import jieqiCoverImg from "./assets/jieqi/full/p-20.webp";
const jieqiCover = jieqiCoverImg;

// Screen 5: 品牌站内运营 (In-App Marketing Design) campaign covers and sheets.
import workMothersDay from "./assets/screen5/work-mothersday.jpg";
import { MothersDaySheet, SmartDriveSheet, invitation, driveSheet } from "./CampaignSheets";
import workCgw from "./assets/screen5/work-cgw.jpg";
import workYuanxiao from "./assets/screen5/work-yuanxiao.jpg";
import introYuanxiao from "./assets/screen5/intro-yuanxiao.jpg";
import yuanxiaoSmall from "./assets/screen5/intro-yuanxiao-1088.webp";
import workYaodongfang from "./assets/screen5/yaodongfang/tailwind-first.webp";
import workEhiSeason from "./assets/screen5/ehi-season/cover.webp";
import EhiSeasonCase from "./EhiSeasonCase";
import ChongyangCase from "./ChongyangCase";
import workChongyang from "./assets/screen5/chongyang/cover.webp";
import workNewYear2027 from "./assets/screen5/newyear-2027/social-poster.webp";
import NewYear2027Case from "./NewYear2027Case";
import AnnualReportCase from "./AnnualReportCase";
import annualReportCover from "./assets/screen5/annual-report/social.webp";
import annualPreview from "./assets/project-previews/annual-report-720.webp";
import yaodongfangPreview from "./assets/project-previews/yaodongfang-720.webp";

// Screen 2: the introduction opens as the photograph fills the viewport.
createRoot(document.getElementById("intro-root")).render(
    <ScrollExpand src={sailboat} srcSet={`${sailboatSmall} 1152w, ${sailboat} 2304w`} title="hello！">
        <div className="intro-notes" lang="zh-CN">
            <h2 id="personal-introduction-title" lang="en"><CopyLine>Personal Introduction</CopyLine></h2>
            <p className="intro-notes__credit"><CopyLine>陈国炜 · 视觉设计师</CopyLine></p>
            <dl>
                <div>
                    <dt><CopyLine>常驻城市</CopyLine></dt>
                    <dd><CopyLine>上海</CopyLine></dd>
                </div>
                <div>
                    <dt><CopyLine>设计方向</CopyLine></dt>
                    <dd><CopyLine>互联网品牌运营与营销视觉</CopyLine></dd>
                </div>
            </dl>
            <p className="intro-notes__bio">
                <CopyLine>我本科读产品设计，后来转向视觉设计。</CopyLine>
                <CopyLine>工作之外，我喜欢折腾新工具，</CopyLine>
                <CopyLine>尝试不同的媒介和表达方式。</CopyLine>
                <CopyLine>这里记录了我的设计实践，</CopyLine>
                <CopyLine>也收纳了一些还在进行中的探索。</CopyLine>
            </p>
        </div>
    </ScrollExpand>
);

document.querySelectorAll(".portfolio-dialogue").forEach((section) => {
    createRoot(section.firstElementChild).render(<PortfolioDialogue id={section.id} />);
});

// Screen 1: folded portfolio wordmark.
createRoot(document.getElementById("logo-fold-root")).render(
    <FoldText
        text="个人视觉作品集"
        splitBy="char"
        hinge="top"
        trigger="scroll"
        duration={0.65}
        stagger={0.045}
        ease="power3.out"
        perspective={700}
        creaseShading={0.55}
        fontSize="clamp(2.2rem, 4.9vw, 4.9rem)"
        fontWeight={700}
        color="#000000"
    />
);

// Screen 4: poster campaigns in an AccordionGallery (react-bits), with a
// FoldText title in the top-left corner. Each panel is 3:4 portrait, so the
// gallery runs in exact-aspect mode (mediaAspect) — the expanded panel shows the
// whole artwork, the collapsed ones keep a slice. Clicking the expanded panel
// opens that work on a project stage (弹窗) patterned after
// jesperlandberg.com/projects/griflan: a white rounded card with the brief on the
// left, the scrollable case-study sheet on the right, and the neighbouring
// projects peeking at both edges.
// Assets live in src/assets/screen4/ (covers 1170x1560 JPEG, notes 1600px wide).
// NOTE: the notes pairing for 微博KOL 与 春日出行 88 折 is provisional (inferred
// from local colour analysis) — swap the two `intro` imports if it is reversed.
// `desc` / `year` / `award` are editable copy shown on the stage's left column.
// `folderFloat.items` are *design* keywords — palette, composition, type, motif,
// mood. Delivery facts (size counts, prices/discounts, channel names, vehicle
// models) belong in `desc` / `award`, never in the keyword pills (user feedback,
// 2026-10-31: 「11 个尺寸」「35/50/90」不是关键词).
// Each poster folder uses a faint tint of a color from its artwork.
const posterKeywords = (items, accent) => ({
    items,
    theme: "poster",
    folderColor: `color-mix(in srgb, ${accent} 67%, white)`,
    frontColor: `color-mix(in srgb, ${accent} 12%, white)`,
    paperColor: "#fff",
    itemColor: "#fff",
    itemTextColor: "#24272b",
    labelColor: "#24272b",
});

const artworks = [
    {
        ...posterCover(preview('work-01-kol'), workKol),
        intro: sheet(introKol, 'intro-01-kol', 6638),
        label: "微博 KOL 系列",
        alt: "微博 KOL 系列海报视觉",
        year: "2025",
        desc: "以「4 点起床，在车里追日出」为叙事，用后视镜构图与高饱和暖调，把出行情绪做成可传播的社交视觉。",
        award: "微博 KOL 合作",
        folderFloat: posterKeywords(
            ["后视镜取景", "日出逆光", "手写标题", "蓝金对照"], "#58729a",
        ),
    },
    {
        ...posterCover(preview('work-02-christmas'), workChristmas),
        intro: sheet(introChristmas, 'intro-02-christmas', 4228),
        label: "圣诞 · 山峦圣诞树",
        alt: "2025 圣诞 · 山峦圣诞树海报视觉",
        year: "2025",
        desc: "把圣诞树形态与覆雪山林结合，盘山公路串起行驶中的车辆——节日氛围与出行业务在同一画面里落地。",
        award: "节日营销主视觉",
        folderFloat: posterKeywords(
            ["山形圣诞树", "环山公路", "雪景与暖光", "花体字标"], "#426b5f",
        ),
    },
    {
        ...posterCover(preview('work-03-army'), workArmy),
        intro: sheet(introArmy, 'intro-03-army', 3785),
        label: "八一建军节 · 致敬",
        alt: "八一建军节致敬主题海报视觉",
        year: "2025",
        desc: "正红与鎏金为主调，绸缎褶皱营造「揭幕致敬」的仪式感；品牌载体以暗调融入，平衡商业露出与节日庄重。",
        award: "品牌节日提案",
        folderFloat: posterKeywords(
            ["斜向绸缎", "红金对比", "纹样暗印", "车身轮廓"], "#975a69",
        ),
    },
    {
        ...posterCover(preview('work-04-spring88'), workSpring88),
        intro: sheet(introSpring88, 'intro-04-spring88', 6638),
        label: "春日出行 · 88 折",
        alt: "春日出行 88 折活动海报视觉",
        year: "2025",
        desc: "海边与飞鸟构成的清透蓝调场景，承载「每周三 88 折」的权益信息，让促销表达保持轻盈。",
        award: "长期活动系列",
        folderFloat: posterKeywords(
            ["风挡视角", "半透信息卡", "手写折扣", "海天蓝调"], "#4c8293",
        ),
    },
    {
        ...posterCover(preview('work-newcar-cover'), newCarCover),
        intro: sheet(newCarEditorial, 'intro-newcar-v2', 17616),
        label: "一嗨新车季 · KOL 投放海报",
        alt: "一嗨新车季微博 KOL 投放海报，湖畔车阵与手写标题",
        year: "2026",
        desc: "一嗨新车季期间，我为微博 KOL 投放设计了 9 张海报，用手写短句和出行场景介绍新车型。",
        award: "微博 KOL 投放 · 9 张系列海报",
        folderFloat: posterKeywords(
            ["湖畔车阵", "橙青字标", "手写标题", "冷暖光线"], "#536578",
        ),
    },
    {
        ...posterCover(preview('salt'), seasonCover),
        introContent: SeasonPosters,
        centeredSheet: true,
        label: "新车季预热海报",
        alt: "一嗨新车季预热海报，盐湖上的车阵",
        award: "一嗨 717 新车季 · 4 张预热海报",
        introHeading: "设计说明",
        desc: "为预告 50 多款新车，我把车队排向地平线。前排看得清车型，层层延伸的后排让人一眼看到阵容。\n\n四张海报的标题随景色换色，底部用同一道橙色弧线托住新车季标志。",
    },
    {
        // Opens the poster ring (kind: "posterRing" is what Screen4 routes on).
        image: posterRingCover,
        intro: posterRingCover,
        kind: "posterRing",
        label: "新车预告系列海报",
        alt: "新车预告系列海报墙",
        year: "2026",
        desc: "32 座城市与风景，一套模板，一个买点。把「周周开新车，月月有新款」拆成可无限套用的地域海报系统：每张海报只换车、换景、换一句卖点，其余版式锁死，于是投放可以按地域批量生产，又不会散掉成 32 个不同的设计。",
        award: "海报模板系统 · 32 张",
        folderFloat: posterKeywords(
            ["地域风景", "环形色带", "路面透视字", "固定版式"], "#597744",
        ),
    },
    {
        // Eight folders of four channel posters, opening into a
        // circular gallery (kind: "folderGallery" + collection: "others").
        ...posterCover(preview('p-24'), othersCover, 1180),
        intro: othersCover,
        kind: "folderGallery",
        collection: "others",
        label: "其余海报",
        alt: "其余海报 · 电视/开屏/刷屏/小红书",
        year: "2025",
        desc: "八组节日与主题海报，每组包含电视、开屏、刷屏和小红书四种版式。",
        award: "节日与主题海报",
        folderFloat: posterKeywords(
            ["节日符号", "车型入景", "横竖版重排", "标题层级"], "#795a82",
        ),
    },
    {
        // Solar terms use the same four channel sizes and folder ring.
        ...posterCover(preview('p-20'), jieqiCover, 1180),
        intro: jieqiCover,
        kind: "folderGallery",
        collection: "jieqi",
        label: "节气海报系列",
        alt: "节气海报系列 · 电视/开屏/刷屏/小红书",
        year: "2025",
        desc: "把二十四节气做成可一期一期投放的系列：大暑、立秋、处暑、白露、秋分、寒露、霜降、立冬、小雪，每一期都要在同一套版式里换掉场景、物候与推荐车型。一套系统跑下来，系列有了年度节奏，单张又都立得住。",
        award: "节气海报",
        folderFloat: posterKeywords(
            ["节气竖排", "斜切留白", "物候场景", "IP 换装"], "#8a7649",
        ),
    },
    {
        ...posterCover(preview('social'), newYearCover, 2250),
        introContent: NewYearPosters,
        label: "2027 元旦海报",
        alt: "红色幕布上投映着 2027，汽车从幕布后驶出",
        year: "2027",
        desc: "为一嗨租车设计的元旦海报。「2027」投在红幕上，数字随褶皱忽明忽暗。幕布掀起一角，银色汽车从光里驶出。",
        award: "节日营销主视觉",
        folderFloat: posterKeywords(
            ["红幕投影", "数字错位", "暖色逆光", "金色彩带"], "#a33226",
        ),
    },
];

function Screen4() {
    const [openIndex, setOpenIndex] = useState(null);

    const step = useCallback((delta) => {
        setOpenIndex((current) =>
            current === null
                ? current
                : (current + delta + artworks.length) % artworks.length
        );
    }, []);

    return (
        <div className="screen4-wrap">
            <h2 className="screen4-title">
                <FoldText
                    text={chapterTitles.posters}
                    splitBy="char"
                    hinge="top"
                    trigger="scroll"
                    duration={0.65}
                    stagger={0.045}
                    ease="power3.out"
                    perspective={700}
                    creaseShading={0.55}
                    fontSize="clamp(2rem, 3.2vw, 2.8rem)"
                    fontWeight={700}
                    color="#333333"
                />
            </h2>
            <PosterBrowser items={artworks} onOpen={setOpenIndex} modalOpen={openIndex !== null} />
            {openIndex !== null && (
                <ProjectStage items={artworks} index={openIndex}
                    onClose={() => setOpenIndex(null)} onStep={step} />
            )}
        </div>
    );
}

createRoot(document.getElementById("accordion-root")).render(<Screen4 />);

// Screen 5 · 品牌站内运营 —— the same project screen as screen 4 (FoldText title
// top-left, accordion gallery, the shared DesignIntroModal stage), for a
// different category of work: in-app operations rather than posters.
// `year` is intentionally absent: the campaign's 年份 is still to be confirmed.
const instationWorks = [
    {
        image: workMothersDay,
        lead: invitation,
        introContent: MothersDaySheet,
        centeredSheet: true,
        // GradualBlur at the viewer's bottom edge (react-bits GradualBlur).
        // Props are the ones supplied with the component; `container` is wired in
        // DesignIntroModal (the sheet scroller) so autoHide knows when to dissolve.
        stageBlur: {
            position: "bottom",
            height: "6rem",
            strength: 2,
            layers: 8,
            curve: "linear",
            exponential: true,
            // The demo's tint is dark (rgba(18,15,23,0.6)) because it sits on a
            // dark page. This stage is the light "centered board" (viewer
            // #f6f3ec), so the wash fades to the wall colour instead of painting
            // a black band over the paper sheet.
            tint: "rgba(246, 243, 236, 0.6)",
            autoHide: true,
        },
        label: "母亲节 · 站内延展",
        alt: "一嗨租车母亲节站内运营主视觉",
        desc: "以信封、康乃馨与车钥匙组成俯拍静物，用酒红丝绒和米色纸张建立温暖质感。标题与静物通过大小、明暗对比形成层级，延展画幅时重新分配留白与视觉重心。",
        award: "11 个尺寸 · 10 个投放位",
        folderFloat: {
            label: "视觉笔记",
            items: ["俯拍构图","材质对比","暖色层次","相册叙事"],
            folderColor: "#765653",
            frontColor: "#9b716b",
            paperColor: "#f4eadd",
            itemColor: "#f5ebe3",
            itemTextColor: "#593e3b",
            labelColor: "#fff5eb",
        },
    },
    {
        image: workCgw,
        lead: driveSheet,
        introContent: SmartDriveSheet,
        centeredSheet: true,
        stageBlur: { position: "bottom", height: "6rem", strength: 2, layers: 8, curve: "linear", exponential: true, tint: "rgba(246, 243, 236, 0.6)", autoHide: true },
        label: "智驾出行 · 站内延展",
        alt: "一嗨租车智驾出行站内运营主视觉",
        desc: "银灰车尾与蓝色光轨贯穿同系列的不同投放位。领券页突出三档优惠，功能介绍 H5 则用车辆与座舱细节呈现智能交互、智驾车载和专享座舱。",
        award: "站内活动延展 · 智驾功能介绍 H5",
        folderFloat: {
            label: "视觉笔记",
            items: ["局部特写","光轨动势","数字层级","冷色对比"],
            folderColor: "#3e586e",
            frontColor: "#607d94",
            paperColor: "#edf2f4",
            itemColor: "#e6eef3",
            itemTextColor: "#304d65",
            labelColor: "#f5f8fa",
        },
    },
    {
        image: workYuanxiao,
        intro: {
            src: introYuanxiao, width: 1600, height: 7448,
            sizes: '(max-width: 860px) 96vw, 57.6vw',
            srcSet: `${yuanxiaoSmall} 1088w, ${introYuanxiao} 1600w`,
        },
        centeredSheet: true,
        stageBlur: { position: "bottom", height: "6rem", strength: 2, layers: 8, curve: "linear", exponential: true, tint: "rgba(246, 243, 236, 0.6)", autoHide: true },
        label: "元宵 · 花灯集市会",
        alt: "一嗨租车元宵节花灯集市会主视觉",
        desc: "以灯会场景、金色立体字和兔子角色构建元宵视觉。深蓝夜色衬托暖橙灯光，前后景叠加形成空间层次；券面与弹窗沿用红金轮廓，在不同画幅中保持统一的节日识别。",
        award: "10 张物料 · 8 个状态",
        folderFloat: {
            label: "视觉笔记",
            items: ["场景纵深","冷暖对比","立体字形","灯笼框架"],
            folderColor: "#8c4938",
            frontColor: "#b46b4f",
            paperColor: "#f4e7ce",
            itemColor: "#f8ead6",
            itemTextColor: "#6c3d29",
            labelColor: "#fff6e9",
        },
    },
    {
        ...posterCover(yaodongfangPreview, workYaodongfang),
        centeredSheet: true,
        caseStudy: YaodongfangCase,
        label: "耀东方 · 营销活动",
        alt: "耀东方租车顺风启程第一弹主视觉",
    },
    {
        image: workEhiSeason,
        caseStudy: EhiSeasonCase,
        caseStudyClassName: "project-stage--editorial ehi-season",
        centeredSheet: true,
        label: "一嗨新车季",
        alt: "一嗨新车季，车队驶过虹彩门框的开订主视觉",
    },
    {
        image: workChongyang,
        caseStudy: ChongyangCase,
        caseStudyClassName: "project-stage--editorial cy-case",
        centeredSheet: true,
        label: "一嗨租车 · 节日与开学季",
        alt: "一嗨租车重阳节，两位长辈在山路旁赏秋",
    },
    {
        image: workNewYear2027,
        introContent: NewYear2027Case,
        centeredSheet: true,
        label: "2027元旦活动",
        alt: "跨年出发，元旦礼遇。红包绕着日历上的汽车卷成一圈。",
        desc: "一嗨租车元旦领券活动。主视觉以 2027 日历、汽车和红包组成，延展至开屏、小程序、分享卡片和小红书。",
        award: "活动 H5 · 标题字 · 多尺寸投放",
    },
    {
        ...posterCover(annualPreview, annualReportCover, 1125),
        introContent: AnnualReportCase,
        centeredSheet: true,
        label: "耀东方年度报告",
        alt: "耀东方年度租车报告，五位品牌角色与蓝色敞篷车",
        desc: "耀东方租车的年度报告活动。东东Go家族的五位角色串起四种年度关键词，分别出现在个人报告、保存图和领券弹窗中。",
        award: "年度报告 · 品牌 IP · 多尺寸投放",
    },
];

const inAppCollections = [
    { title: '节日活动', indices: [0, 2, 5] },
    { title: '品牌营销', indices: [1, 3, 4] },
    { title: '岁末与新年', indices: [6, 7] },
];

function Screen5() {
    const [openIndex, setOpenIndex] = useState(null);

    const step = useCallback((delta) => {
        setOpenIndex((current) =>
            current === null
                ? current
                : (current + delta + instationWorks.length) % instationWorks.length
        );
    }, []);

    return (
        <div className="screen4-wrap chapter-browser">
            <h2 className="screen4-title">
                <FoldText
                    text={chapterTitles.inApp}
                    splitBy="char"
                    hinge="top"
                    trigger="scroll"
                    duration={0.65}
                    stagger={0.045}
                    ease="power3.out"
                    perspective={700}
                    creaseShading={0.55}
                    fontSize="inherit"
                    fontWeight={700}
                    color="#333333"
                />
            </h2>
            <PosterBrowser chapter="品牌站内运营" items={instationWorks} collections={inAppCollections}
                onOpen={setOpenIndex} modalOpen={openIndex !== null} />
            {openIndex !== null && instationWorks[openIndex] && (
                <ProjectStage
                    items={instationWorks}
                    index={openIndex}
                    onClose={() => setOpenIndex(null)}
                    onStep={step}
                />
            )}
        </div>
    );
}

createRoot(document.getElementById("accordion5-root")).render(<Screen5 />);
createRoot(document.getElementById("offstation-root")).render(<OffstationWorks />);
createRoot(document.getElementById("tweet-article-root")).render(<ArticleWorks />);
createRoot(document.getElementById("others-root")).render(<OthersWorks />);
createRoot(document.getElementById("contact")).render(<PortfolioClosing />);

// The directory previews four covers from each photo-wall column, in reading order.
const chapters = [
    { title: chapterTitles.posters, href: '#poster-design', items: artworks, preview: [0, 3, 9, 2] },
    { title: chapterTitles.inApp, href: '#in-app', items: instationWorks, preview: [1, 6, 0, 3] },
    { title: chapterTitles.offPlatform, href: '#offstation', items: offstationProjects, preview: [5, 6, 3, 2] },
    { title: chapterTitles.editorial, href: '#tweet-article', items: articleProjects, preview: [0, 1, 3, 2] },
    { title: chapterTitles.miscellaneous, href: '#others', items: otherProjects, preview: [3, 1, 0, 2] },
];
createRoot(document.getElementById("hover-reveal-root")).render(
    <HoverImageReveal chapters={chapters} />
);

const wallDialog = document.getElementById("photo-wall");
const wallRoot = createRoot(wallDialog);
document.querySelector("[data-wall-open]").addEventListener("click", event => {
    event.preventDefault();
    wallDialog.showModal();
    wallRoot.render(<DriftWall columns={chapters} onClose={() => wallDialog.close()} />);
});
wallDialog.addEventListener("close", () => wallRoot.render(null));

// Screen 1: 「简历」opens the résumé stage, 「联系我」opens the contact stage (pull the
// slingshot, the WeChat code lands). Those links live in index.html (React does
// not own them), so each mount only listens for clicks on its own marker.
const resumeRoot = document.getElementById("resume-root");
if (resumeRoot) createRoot(resumeRoot).render(<ResumeApp />);

const contactRoot = document.getElementById("contact-root");
if (contactRoot) createRoot(contactRoot).render(<ContactApp />);

// Keep the heading readable from the first frame, independently of the typewriter.
const heroIntro = [
    "一名创意视觉设计师，对新鲜事物保持高敏感度。",
    "用理性推演梳理商业需求，用审美赋予作品艺术质感。",
    "在不同项目中持续沉淀，拒绝纯粹的感性宣泄，追求逻辑可控、情绪可感的视觉输出。",
];
createRoot(document.getElementById("hero-texttype-root")).render(
    <span lang="zh-CN">
        <span className="fold-text-sr-only">{heroIntro.join("")}</span>
        <TextType
            as="span"
            aria-hidden="true"
            text={heroIntro}
            textColors={["#000000", "#000000", "#616161"]}
            phraseBreak={/(?<=，)/}
            pauseDuration={1250}
            variableSpeed={{ min: 40, max: 128 }}
            cursorBlinkDuration={1}
            accumulate
        />
    </span>
);
