---
name: 个人视觉作品集
description: 主站以导航、作品封面与双语章名组织内容，项目详情保留各自的艺术指导。
colors:
  text: "#000000"
  text-secondary: "#616161"
  dialogue-accent: "#0097fe"
  article-paper: "#f9f7f0"
typography:
  chapter-browser:
    fontFamily: "Inter, sans-serif"
    fontSize: "clamp(24px, 2.85vw, 45px)"
    fontWeight: 700
    lineHeight: 1.16
    letterSpacing: "-.035em"
rounded:
  poster-rail: "9px"
  poster-print: "2px"
  project-stage: "26px"
spacing:
  poster-rail-gap: "6px"
  chapter-browser-gap: "28px"
  dialogue-gutter: "clamp(1.25rem, calc(12vw - 2rem), 12rem)"
---

## Overview

从首页进入作品，读者先认识设计师，再由目录选择章节，最后打开作品细读。章名、作品图和项目名承担导航；作品展开后，界面给作品自身的色彩和版式让出空间。

本文是按需查阅的设计参数参考。专项排版的触发条件和验收范围以 [AGENTS.md](AGENTS.md) 为准。本文记录当前工作树的实现。页首是建议复用的语义 Token 名称，值来自下文列出的组件；它们只用于规范。开发时优先调用现有组件、属性与局部变量。局部值升级为全站默认值，需要单独确认。

## Colors

主站正文、主导航层级分别参照 `src/style.css` 的 `--text-color` 与 `--secondary-text-color`。章名常用 #333；第六至八屏用 #fdfdfd 衬托作品。聊天蓝用于设计师消息，收尾页以同色呼应。检查有色底上的文字时，应按其实际前景、背景和字号测量对比度。

推文阅读器用局部纸色、墨色和说明色（`--paper`、`--ink`、`--mute`）。音乐子应用另有 #f2f2f2 底色、#891a20 强调色和 PP Eiko / PP Museum 字族。作品色、唱片界面和活动专用字体均限于各自场景。见 `src/PortfolioDialogue.css`、`src/PortfolioClosing.css`、`src/ArticleCase.css`、`a24-clone/src/styles.css`。

## Typography

| 用途 | 现有排版和复用条件 |
|---|---|
| 主站界面 | Inter、sans-serif；首页请求 Inter 400/700。中文取系统回退字形。比较截图时记录操作系统、浏览器及字体加载情况。 |
| 首屏签名与介绍 | 签名为粗体、clamp(3.5rem, 6vw, 5.5rem)、字距 −.04em；介绍为常规字重、clamp(1.5rem, 2.5vw, 2rem)。≤768px 分别为 2rem、1rem。 |
| 双语章名 | 用 `chapter-titles.js` 的中英文配对。站内、站外、推文浏览页用页首 chapter-browser 字阶；≤760px 以 clamp(19px, 5.4vw, 30px) 排版，再核对各章局部覆盖。海报章独立使用 clamp(2rem, 3.2vw, 2.8rem)。语言片段整体换行，重点检查长英文与模式切换的间隙。 |
| 自介与长文 | 横屏自介 15–19px、行高 1.85、段距 .85em。推文导语最大行宽 18.2em、行高 1.94。短标题可以紧排，正文保留标点、混排和段间呼吸。 |
| 项目标题 | 通用详情沿用局部 `--font-display`（JiXiangSong、Inter、Noto Serif SC、serif），主标题 400、行高 1.1。具体案例及阅读器可有自己的字体层级。 |

取值入口为 `src/style.css`、`src/prism-mount.jsx`、`src/PosterBrowser.css` 和 `src/DesignIntroModal.css`。先检查调用处和媒体查询，再看组件默认值。

## Layout

| 章节 | 构图、对齐线与响应 |
|---|---|
| 首屏 | 波浪网格满屏，导航、主句与底栏叠在同一画布。桌面签名列、主句左侧留白和底栏位置列都占 36%。≤768px 签名与介绍居中，底栏字号降至 12px。 |
| 个人介绍 | 横屏挂绳证件与文案成组居中，右列宽 min(620px, 54vw)，两者净距在 48–168px 间变化。竖屏先为证件预留 min(46svh, 108vw)，再排正文，两侧各留 5vw。 |
| 目录 | 白底黑字，五行居中。英文大写，Inter 字重 890、字距 −.032em。左上标为序号，右上标的中文章名和括号统一用思源宋体 600，字号为左上标的 110%。首次进入时各行错开 50ms，辅音居中聚拢后展开，元音由中心向外补齐，最后出现两侧上标。减少动态效果时直接显示完整目录。悬停或键盘聚焦时，当前行保持黑色，其余行淡至浅灰。每章四张封面错落出现在两侧，允许局部出屏，避开标题。竖屏时图组分布在目录上下。首次浏览可点按预览，读至页尾后本次访问可从目录跳转。 |
| 四段章节对话 | 初次见面、贡献说明、幕后、离开前沿用同一对话容器，最大 100rem。访客居左，设计师居右；每轮内部间距 .48em，轮与轮之间 1.45em。内容决定段落高度。 |
| 海报设计 | 左上章名、右上浏览模式、下方作品及图注形成三层。桌面作品宽度受 86vw、2200px 和可用屏高共同约束。分类模式用三组叠放海报；≤760px 每组改为图片与名称并列，各组纵向排列。 |
| 品牌站内运营 | 复用 PosterBrowser；双语标题进入普通文档流，为右上切换预留空间。五组模式在 761–1100px 回到三列，窄屏为单列。 |
| 品牌站外运营 | 沿用同一浏览器与基线，以权益、音乐平台、音视频三组组织内容。详情切换活动时，活动目录、选中项与主画面须对应。 |
| 推文设计 | 入口与前两章连续。详情左侧目录、中间原比例长图、右侧说明；中栏 clamp(310px, 30.2vw, 490px)。≤860px 改为上下布局，中段独立滚动，下段说明可展开。 |
| 其他 | 左上章名、居中手风琴，展示宽 min(100%, 78svh, 920px)；标题至作品间距 clamp(1rem, 4vh, 2.5rem)。专区保留自身选中面板、比例和节奏。 |
| 收尾与联系 | 元信息在上、邀请文字与输入区域居中段、底部辅助信息收束。与对话共用侧边距公式和 100rem 上限。渐变背景、蓝色手绘线和输入框属于该章节。 |

**纵向节奏。** 单屏引入、至少一屏的作品舞台、按内容展开的对话交替出现。作品浏览章节常留 7vh 底空；768×1024 仍使用桌面画廊规则，章名与靠下的作品之间保留大段留白；长章名与浏览区之间桌面留 28px，小屏留 18px。保留字号、视口和内容驱动的间距。横向滚动限于作品轨道，滚至长图末端或退出弹窗后要能继续浏览主页面。

## Elevation & Depth

通用详情窗从视口上下 2.4vh、左右 3.4vw 内缩；遮罩 rgba(10,10,11,.62) 配 6px 模糊，将前景与页面分开。主窗投影为 `0 40px 100px -50px rgba(0,0,0,.6)`。两侧露出相邻作品属于可切换的提示。叠放海报的投影从 `0 3px 11px #0002` 到选中时的 `0 7px 20px #0002`，用于辨识前后顺序。

## Shapes

海报浏览器传入 9px 圆角和 6px 间隔；“其他”传入 11px 和 8px。叠放印刷品圆角 2px，通用详情窗 26px，推文窗桌面 18px、窄屏 13px。海报翻页控件为 42px 圆形，配 1px #dedede 描边；键盘焦点需有独立轮廓。复用时携带同一控件的交互与焦点状态。

## Components

| 入口 | 图像与交互约定 |
|---|---|
| PosterBrowser / AccordionGallery | 以 3:4 封面组织浏览。收拢时可露出切片，展开时核对选中封面的主体与文字。叠放缩略图用 cover；详情长图按原宽高比展示。窄屏通过局部轨道查看其余作品。按实际展示尺寸与设备像素比核对原图清晰度。 |
| FoldText | 海报章名滚入视口时从顶部逐字翻入，0.65s、逐字间隔 0.045s、power3.out。站外与推文章名间隔 0.032s。减少动态效果时取消翻转并缩短淡入。 |
| 作品与详情 | 浏览面板切换 0.55s、power3.out。打开通用详情窗时遮罩淡入 0.35s，窗体 0.9s、cubic-bezier(.22,1,.36,1)。复核打开、切换、关闭、焦点恢复与背景滚动位置。 |
| 对话与目录跳转 | 消息到达 310ms、cubic-bezier(.22,1,.36,1)，从发言者一侧展开。目录锚点按距离取 600ms + 每屏 160ms，上限 2400ms，采用余弦缓入缓出；用户输入可打断，减少动态效果时走原生锚点。 |

## Do's and Don'ts

**把理论落实到审稿。**

- 沿首页共用对齐线、信息优先级和文字尺度检查阅读顺序，同时保留挂绳与文字的非对称关系。[Apple HIG 布局](https://developer.apple.com/design/human-interface-guidelines/layout) · [字体](https://developer.apple.com/design/human-interface-guidelines/typography) · [Müller-Brockmann《Grid Systems in Graphic Design》](https://draw-down.com/products/grid-systems-in-graphic-design)
- 用有名称、有范围的参数复用网格、字号与间距。结合行长和行高逐段读一遍，尤其检查手机上的双语换行。[Carbon 网格](https://carbondesignsystem.com/elements/2x-grid/overview/) · [间距](https://carbondesignsystem.com/elements/spacing/overview/) · [字体](https://carbondesignsystem.com/elements/typography/overview/) · [Butterick 排版原则](https://practicaltypography.com/maxims-of-page-layout.html)
- 亲密性用于把封面和项目名读成一组，相似性用于辨认各章相同的浏览操作，连续性用于从目录追踪到对应章节。保留服务于内容、导航、操作状态的元素。[格式塔原则](https://ixdf.org/literature/topics/gestalt-principles) · [OpenAI 官方前端指引](https://developers.openai.com/api/docs/guides/frontend-prompt)
- 以 WCAG 2.2 AA 为验收目标。普通文字对比度至少 4.5:1，大字至少 3:1，识别控件所需的非文字视觉信息至少 3:1，适用规范所列例外。核对键盘操作、焦点可见且未被完全遮挡、目标尺寸至少 24×24 CSS px 或满足间距等例外；专项核查文字缩放或回流时，可按 200% 文字缩放及等效 320 CSS px 回流条件验证。动态内容另查暂停机制和减少动态效果偏好。截图是证据的一部分。[WCAG 2.2](https://www.w3.org/TR/WCAG22/)

**需要作者确认的参数**

| 决策 | 现状及确认时机 |
|---|---|
| 蓝色的使用边界 | 对话与收尾共用 #0097fe。若要作为主站所有操作的强调色，先提交涉及的按钮、文字和对比度样本。 |
| 中文字体与字阶 | 主站中文依赖系统回退，详情有专用宋体。固定跨平台中文字体或统一所有章名字阶前，提交双语标题及长文对照。 |
| 作品裁切与画廊密度 | 现有 3:4 用于特定封面。新增横版、异形作品或调整 6/8px 间隔、9/11px 圆角时，提供展开与收拢、桌面与手机样张。 |
| 网格、断点与动效 | 760/768/860px 分别服务于不同组件。归并断点、重设全站间距级差、改动品牌动效节奏，均先说明受影响的章节、状态与预期改善。 |

例外获同意后，记录日期、适用范围、取值、对照截图及批准依据，并同步更新此文档。目标案例长图的取图方法见 [视觉审查手册](visual-review/README.md)。
