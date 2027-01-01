import manifest from './assets/screen6/manifest.json';
import { posterCover } from './projectMedia';
import railCover from './assets/project-previews/rail-0916-720.webp';
import railMain from './assets/project-previews/rail-0916-main-720.webp';

const thumbnails = import.meta.glob('./assets/project-previews/rail-*-*-*.webp', {
    eager: true, import: 'default',
});
const thumbnail = name => thumbnails[`./assets/project-previews/${name}.webp`];

const files = import.meta.glob('./assets/screen6/*/*.webp', {
    eager: true,
    import: 'default',
    query: '?url',
});

const asset = (id, key) => files[`./assets/screen6/${id}/${key}.webp`];
const railFormats = {
    landing: '开屏主视觉 · 1080 × 2040', splash: '1000 × 1700 开屏', portrait: '1350 × 2040 竖版',
    landscape: '1600 × 1190 横版', spread: '2000 × 1700 横版', b2: 'B2 · 750 × 480',
    b3: 'B3 · 960 × 480', b4: 'B4 · 700 × 160', b6: 'B6 · 700 × 160', b7: 'B7 · 700 × 160',
    b8: 'B8 · 960 × 480', b10: 'B10 · 750 × 373', train: '车次详情页', service: '出行服务顶部',
};
const partners = [
    {
        id: 'huazhu', channel: '华住会',
        title: '嗨行一路，华住轻松住', displayTitle: '嗨行一路\n华住轻松住',
        summary: '纸飞机的航线串起两行手写标题。暮色里，车停在酒店门前，品牌角色坐在行李箱上。酒店窗里的暖光呼应券包底部的橙色，突出 120 元新人券。',
        annotation: '酒店门前的抵达场景', annotationAnchor: '48%',
        formats: { landing: '华住会租车券包活动页', services: '活动页底部 · 租车服务' },
    },
    {
        id: 'petrochina', channel: '中石油',
        campaigns: [
            {
                id: 'petrochina-gd', title: '粤享一嗨好礼', displayTitle: '粤享一嗨好礼',
                summary: '车头从左侧驶入画面，远处的加油站用一道红色檐边点明地点。三张券纵向排列，金额与租期优惠居中放大。换到窄横幅时，车和加油站移到左边，右侧留给标题和券包金额。',
                annotation: '三张券纵向排列', annotationAnchor: '74%',
                formats: { landing: '粤享一嗨好礼活动页', banner: '750 × 360 横幅', wide: '702 × 176 横幅', slim: '720 × 160 横幅' },
            },
            {
                id: 'petrochina-travel', title: '专享出行礼', displayTitle: '中国石油\n专享出行礼',
                summary: '白色标题周围的弧线呼应车头的轮廓。下方把折扣券和立减券排成两行，一辆白色小车占据右上角。120 元新人券横跨底部，与上面的五张券分开。',
                annotation: '新人券独占一行', annotationAnchor: '88%',
                formats: { landing: '中国石油专享出行礼活动页', services: '活动页底部 · 租车服务' },
            },
        ],
    },
    {
        id: 'sinopec',
        channel: '中石化',
        title: '车友节踏春',
        theme: ['#edf3ed', '#203a2e', '#356747'],
        palette: [['天空蓝', '#83b5e6'], ['草木绿', '#83b95a'], ['券面浅绿', '#def7cc'], ['促销橙', '#ee682b']],
        displayTitle: '车友节踏春',
        summary: '加油站屋檐从左侧探进画面，车辆停在通向草地的公路上。下方的三张券沿用踏春的草绿色，略微错开的角度让整齐的券面也有了动感。',
        annotation: '券面像三张出游票根',
        annotationAnchor: '83%',
        analysisTitle: '加油站如何进入春日场景',
        detailAlt: '加油站屋檐、车身与春日景观组成的原物料局部',
        notes: [
            ['车与场景', '加油站屋檐从左侧切入，车身落在前景，右侧的草地和花枝继续把视线引向出游路线。'],
            ['券包', '三张浅绿色券面沿底部展开，橙红色的 205 元利益点从蓝天中跳出来。'],
            ['画幅适配', '电视画面把标题和券组让到右侧，海报则在主视觉下方补出二维码与领取步骤。'],
        ],
        formats: { landing: '活动页', banner: '渠道横幅', product: '商品图', poster: '车友节海报', tv: '电视屏', takeover760: '750 × 760 版', takeover860: '750 × 860 版' },
    },
    {
        id: 'jd-plus',
        channel: '京东 PLUS',
        railLabel: '京东',
        title: '会员租车权益',
        campaigns: [
            {
                id: 'jd-618',
                title: '618 租车大礼包',
                theme: ['#f9f2e5', '#452e19', '#9a4a16'],
                palette: [['海岸蓝', '#5295c4'], ['草地绿', '#a7af6b'], ['券包橙', '#f88824'], ['浅奶油', '#fff0d3']],
                displayTitle: '618 租车大礼包',
                summary: '海岸公路旁，橙色车辆和野餐场景把会员权益放进一次夏日自驾。百元限量券单独放大，下面再展开 255 元礼包，让两种领取信息各有位置。',
                annotation: '百元限量券单独放大',
                annotationAnchor: '44%',
                analysisTitle: '从海边主视觉读到券包',
                detailAlt: '618 活动首屏里的椰树、橙色汽车和草地野餐场景',
                notes: [
                    ['户外场景', '椰树把海岸画面围出前景，角色和橙色车落在草地与公路交界，直接指向夏季自驾。'],
                    ['首屏层级', '白字橙边托住 255 元主标题，在蓝天与草地之间保持大字识别。'],
                    ['领券节奏', '百元限量券先单独成块，福利包随后用等宽券格呈现折扣、立减与服务权益。'],
                ],
                formats: { landing: '活动页', mobile: '移动版', scene: '活动首屏切片', coupon: '百元券切片', pack: '福利券组切片' },
            },
            {
                id: 'jd-offpeak',
                title: '错峰专享 · 节后礼遇',
                theme: ['#fcf0e5', '#4b2a20', '#993e23'],
                palette: [['夜景蓝', '#17213b'], ['节庆红', '#bb3925'], ['品牌橙', '#fa852c'], ['浅券白', '#fff0d7']],
                displayTitle: '错峰专享\n节后礼遇',
                summary: '灯笼的暖光落在橙色车身和品牌角色上，节日气氛从夜景延续到券包。三档面额并排放在车身下方，视线从场景自然落到领取按钮。',
                annotation: '三档券沿车身铺开',
                annotationAnchor: '75%',
                analysisTitle: '横幅、券组与规则各说一件事',
                detailAlt: '错峰礼遇活动页的节庆车辆与三档券面局部',
                notes: [
                    ['入口横幅', '横幅把节后礼遇的字组放左边，车与角色在右侧，灯笼保持跨画幅的活动识别。'],
                    ['活动页', '竖版把主视觉和三档券放在同一条阅读轴线上，橙色底部收束到领取按钮。'],
                    ['规则弹窗', '规则独立成深色长图，细则按段落展开，领取页首屏能把主要篇幅留给活动与券值。'],
                ],
                formats: { landing: '活动领取页', banner: '节后礼遇横幅', rules: '活动规则弹窗' },
            },
        ],
    },
    {
        id: 'pingan',
        channel: '平安好车主',
        partnerLabel: '平安用户',
        title: '平安用户专享权益',
        theme: ['#fff0e7', '#4a2a1f', '#a7472b'],
        palette: [['夜景墨蓝', '#171d39'], ['灯笼橙', '#ff831d'], ['新年红', '#e84733'], ['暖白', '#fff4db']],
        displayTitle: '平安用户\n专享权益',
        summary: '灯笼和橙色车身把节日场景围在画面中央，品牌角色就站在打开的车门旁。下方四张券排成两列，金额和折扣沿用同一套阅读顺序。',
        annotation: '四张券分成两列',
        annotationAnchor: '77%',
        analysisTitle: '三种画幅里的同组识别元素',
        detailAlt: '平安好车主权益页局部，展示节庆场景和 180 元券包交界',
        notes: [
            ['活动页场景', '夜色把橙车、灯笼与角色剪影衬亮，前景的灯火颜色一路过渡到券包区域。'],
            ['商品竖图', '200 × 250 版保留“领 180 元出行券包”，把车和举福袋的角色压在下半区。'],
            ['方图取舍', '144 像素方图保留车、角色和红橙底色，去掉说明文字，让小尺寸画面还能识别。'],
        ],
        formats: { landing: '专享权益页', tile: '200 × 250 商品图', icon: '144 × 144 方图' },
    },
    {
        id: 'unionpay',
        channel: '云闪付',
        partnerLabel: '62VIP',
        title: '62VIP 黄金会员礼遇',
        theme: ['#f6f0e3', '#352917', '#7c5a23'],
        palette: [['黑曜底', '#18150e'], ['卡片金', '#b08a42'], ['香槟金', '#e6cb87'], ['暖白光', '#fff0bf']],
        displayTitle: '62VIP 黄金会员礼遇',
        summary: '金色 V3 徽记占据深色页面的视觉中心。卡片下方把六项权益排成两行，统一的金线图标让人扫一眼就能找到服务，实心金色按钮承接领取动作。',
        annotation: '六项权益用金线图标串联',
        annotationAnchor: '61%',
        analysisTitle: '金卡定调，权益跟进',
        detailAlt: '云闪付黄金会员 H5 原图中的六项权益与领取按钮',
        notes: [
            ['会员身份', '卡片金边、金属光泽与深色底共同突出 V3 标识，兑换信息放在卡片上方。'],
            ['权益顺序', '六枚徽章排成两行，通过形状统一和短标签减少并排权益的阅读负担。'],
            ['行动入口', '领取按钮用亮金底和深文字加重对比，底部以独立板块补充全国直营等服务信息。'],
        ],
        reference: {
            title: '香槟金与炭黑的材质参考',
            description: 'AI 生成灵感图，用于展示拉丝金属在掠射光下的亮边，以及它和炭黑底之间的明度差。',
            alt: '一张无字香槟金金属卡平放在炭黑底座上，斜射光照亮边缘',
        },
        formats: { landing: '黄金会员权益 H5' },
    },
];

const projects = [
    {
        id: 'rail-12306',
        channel: '铁路 12306',
        title: '铁路出行与落地自驾',
        campaigns: [
            {
                id: 'rail-0916', title: '中秋遇国庆', displayTitle: '中秋遇国庆\n自驾赴山海',
                summary: '用一列高铁横穿金色云海，把铁路旅程接到前景的自驾场景。圆月与亭阁压住右侧，左侧留给列车；横幅缩短画幅后，车头和书法标题依然清晰。',
                annotation: '列车横穿云海', annotationAnchor: '51%', formats: railFormats,
                processNote: '两版过程稿沿用月色、亭阁和车辆，分别试排书法字与细字。定稿保留书法标题，在中景加入高铁。',
                drafts: {
                    draftBrush: '开屏 · 书法标题', draftType: '开屏 · 细字标题',
                    draftBanner1: 'B2 横幅 · 书法版', draftBanner2: 'B2 横幅 · 细字版',
                    draftHome1: '首页效果 · 书法版', draftHome2: '首页效果 · 细字版',
                },
            },
            {
                id: 'rail-0729', title: '高铁到站即刻租车', displayTitle: '高铁到站\n即刻租车',
                summary: '打开的后备箱把视线引向海滩，车旁的人物让“到站租车”有了具体去处。竖版借蓝天托起标题，横版把车和人物移到右侧，在沙滩上留出文案的位置。',
                annotation: '打开的后备箱', annotationAnchor: '52%', formats: railFormats,
            },
            {
                id: 'rail-0228', title: '春游租车特惠', displayTitle: '春游租车特惠',
                summary: '树冠从左侧伸入，野餐垫、橙车和远处驶过的列车落在同一片草地上。低处的野花铺满竖版前景，换到横幅时，树荫与橙车仍交代出春游的地点。',
                annotation: '车与列车同框', annotationAnchor: '59%', formats: railFormats,
            },
            {
                id: 'rail-0119', title: '新春特惠租车', displayTitle: '新春特惠租车',
                summary: '红灯笼沿亭檐向下排列，把视线从标题带向车旁身着新春服饰的品牌角色。浅金到朱红的过渡保留了天空的亮度，也让车辆在节庆背景中轮廓分明。',
                annotation: '灯笼沿亭檐垂落', annotationAnchor: '45%', formats: railFormats,
            },
        ],
    },
    { id: 'partners', channel: '品牌合作', title: '租车权益活动', partners },
    {
        id: 'kugou',
        channel: '酷狗音乐',
        title: '音随旅途',
        hero: 'pack110',
        theme: ['#eaf1f9', '#142b48', '#245981'],
        palette: [['群山蓝', '#5294c7'], ['夜行蓝', '#10234c'], ['券面白', '#e4f3ff'], ['品牌橙', '#f78c19']],
        displayTitle: '音随旅途',
        summary: '车尾拖出一行五线谱，把公路上的行进方向变成音乐的节奏。下方用同一组蓝色券框排布不同面额，三版活动页沿用这段夜路。',
        annotation: '车尾拖出的五线谱',
        annotationAnchor: '38%',
        analysisTitle: '音乐的动线，券包的秩序',
        detailAlt: '蓝色夜路、行驶车辆及音符轨迹的原物料局部',
        notes: [
            ['音符轨迹', '音符从车尾向右上方飞出，把听觉概念变成图像中的方向线。'],
            ['三组权益', '190、110、230 元三版保留同一主视觉，券组随内容变化为两张或三张小券搭配一张大券。'],
            ['商品缩图', '橙色商品图集中展示 110 元和品牌角色，保留小尺寸下仍然清楚的权益信息。'],
        ],
        formats: { pack110: '110 元券包', pack190: '190 元券包', pack230: '230 元券包', landing: '横版公路主视觉', tile: '200 × 200 商品图', tile170: '170 × 170 商品图', tile102: '102 × 102 商品图', service: '服务说明图' },
    },
    {
        id: 'ximalaya',
        channel: '喜马拉雅',
        title: '听见世界，也开往世界',
        theme: ['#f8f0e3', '#342b21', '#824823'],
        palette: [['山脊蓝', '#153b5f'], ['暮色蓝', '#6984a2'], ['篝火橙', '#ed8b2c'], ['券面米', '#fff2d9']],
        displayTitle: '听见世界，\n也开往世界',
        summary: '雪山下，吉他、营地和越野车围着一簇篝火。火光的暖橙延续到下方券组，三张小券并排，最大的 120 元权益独占一行。',
        annotation: '火光呼应券面暖橙',
        annotationAnchor: '52%',
        analysisTitle: '篝火连接听觉和出行',
        detailAlt: '喜马拉雅联名原物料中的篝火、持吉他人物与橙色露营车',
        notes: [
            ['场景线索', '吉他与音符给画面加入声音，篝火围合人物，车和车顶帐篷把叙事落到自驾。'],
            ['冷暖分层', '远山维持蓝灰层次，车身和火光集中在暖橙区域，暖色自然延伸到下方的优惠券。'],
            ['入口与承接', '横幅把“新客立减 120 元”放在雪山留白上，H5 把 35、55、90 和 120 元券放进规则统一的版式。'],
        ],
        formats: { landing: '会员权益 H5', banner: '入口横幅' },
    },
    {
        id: 'sohu',
        channel: '搜狐视频',
        title: '会员生活的打开方式',
        theme: ['#ebf4f7', '#213b47', '#276880'],
        palette: [['天空蓝', '#7fbedf'], ['雪峰蓝', '#407ca1'], ['车身橙', '#ec781e'], ['券面浅蓝', '#eff8fb']],
        displayTitle: '会员生活的打开方式',
        summary: '把雪山放进层叠的播放器窗口，再让橙色汽车压住窗口下沿。车辆仿佛从屏幕驶入旅途，下面的浅蓝券区接住了雪山的冷色。',
        annotation: '车头驶出播放器',
        annotationAnchor: '52%',
        analysisTitle: '车辆如何驶出画框',
        detailAlt: '搜狐视频会员主视觉里叠放的雪山窗口与前景橙色车辆',
        notes: [
            ['窗口构图', '多层播放器窗口取代单独的风景背景，车辆压在窗口前沿，形成从屏幕驶入现实的关系。'],
            ['横竖版重排', '竖版标题叠在窗口上方，横版左侧放文案、右侧留车景。186 像素方图压缩文案层级，集中显示会员与租车权益。'],
            ['领取组件', 'H5 将四档券值收进浅蓝底卡片，按钮沿用浅底配深灰字。'],
        ],
        formats: { landing: '会员权益 H5', portrait: '480 × 660 竖图', square: '186 × 186 方图', wide460: '460 × 260 横图', wide640: '640 × 360 横图', wide715: '715 × 350 横图', board: '投放效果汇总' },
    },
    {
        id: 'netease',
        channel: '网易云音乐',
        title: '把歌单装进后备箱',
        theme: ['#fbf0e6', '#463021', '#974821'],
        palette: [['海面蓝', '#426d87'], ['落日橙', '#f47442'], ['品牌橙', '#f9810c'], ['暖券白', '#fff6e3']],
        displayTitle: '把歌单装进后备箱',
        summary: '把黑胶唱片画成海上的落日，车和听歌的人停在岸边。下半页把三档租车权益装进一只信封，封口的橙色接住了落日的颜色。',
        annotation: '落日也是唱片',
        annotationAnchor: '32%',
        analysisTitle: '从海边落日切换到券值',
        detailAlt: '网易云音乐联名原物料中的落日、棕榈、汽车与海边人物',
        notes: [
            ['音乐联想', '圆形落日、棕榈和海边车景把歌单标题带入具体的路途，前后景保留安静的冷暖分界。'],
            ['入口压缩', '联名横版商品图收掉环境细节，用橙色底、白色车辆与联名标识组成更紧凑的画面。'],
            ['领取页文案', '两版 20 元领券页沿用同一野餐画面和券组件，分别强调新年出行与“歌单出发”。'],
        ],
        formats: { landing: '联名活动页', banner: '联名横版商品图', claim: '领券页 · 新年版', claim2: '领券页 · 歌单版', tile: '20 元券商品图', sticker: '角色与权益素材' },
    },
];

function loadCampaign(campaign) {
    const { id, formats, hero = 'landing' } = campaign;
    const loadArtwork = entries => Object.entries(entries).map(([key, name]) => {
        const src = asset(id, key);
        const size = manifest[id][key];
        const art = { key, name, src, ...size };
        if (id === 'rail-0916' && key === hero) {
            // The 9:17 hero is height-limited to 73svh (980px max).
            art.sizes = 'min(39svh, 520px)';
            art.srcSet = `${railMain} 720w, ${src} 1080w`;
        } else {
            // The process and format strips are at most 150px tall.
            art.thumbnail = thumbnail(`${id}-${key}-${size.width > size.height ? 600 : 288}`);
        }
        return art;
    });
    const artwork = loadArtwork(formats);
    return {
        ...campaign,
        artwork,
        drafts: loadArtwork(campaign.drafts ?? {}),
        ...(id === 'rail-0916' ? posterCover(railCover, asset(id, 'cover'), 900) : { image: asset(id, 'cover') }),
        thumbnail: thumbnail(`${id}-thumb-240`),
        main: artwork.find(({ key }) => key === hero),
        detail: asset(id, 'detail'),
        reference: campaign.reference && { ...campaign.reference, src: asset(id, 'material-study') },
    };
}

function loadChannel({ campaigns, ...channel }) {
    return { ...channel, campaigns: (campaigns ?? [channel]).map(loadCampaign) };
}

export const offstationWorks = projects.map(({ partners, ...project }) => {
    const { channel, title } = project;
    const channels = (partners ?? [project]).map(loadChannel);
    const first = channels[0].campaigns[0];
    return {
        ...project,
        channels,
        image: first.image,
        imageSrcSet: first.imageSrcSet,
        lead: first.main,
        compactLabel: partners ? `${channel} · ${title}` : undefined,
        label: `${channel} · ${title}`,
        alt: `${channel}「${title}」项目封面`,
    };
});
