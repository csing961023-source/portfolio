import TitlePhrases from "./TitlePhrases";
import PosterComparison from './PosterComparison';
import EditorialCase, { Arrow } from './EditorialCase';
import road from './assets/screen5/yaodongfang/road-editorial.webp';
import roadsideMirror from './assets/screen5/yaodongfang/roadside-mirror.webp';
import first from './assets/screen5/yaodongfang/tailwind-first.webp';
import second from './assets/screen5/yaodongfang/tailwind-second.webp';
import splash from './assets/screen5/yaodongfang/tailwind-splash.webp';
import popup from './assets/screen5/yaodongfang/tailwind-popup.webp';
import landing from './assets/screen5/yaodongfang/tailwind-landing.webp';
import tailwindShare from './assets/screen5/yaodongfang/tailwind-share.webp';
import tailwindCapsule from './assets/screen5/yaodongfang/tailwind-capsule.webp';
import summerPoster from './assets/screen5/yaodongfang/summer-poster.webp';
import summerPopup from './assets/screen5/yaodongfang/summer-popup.webp';
import summerShare from './assets/screen5/yaodongfang/summer-share.webp';
import summerCapsule from './assets/screen5/yaodongfang/summer-capsule.webp';
import nationwidePoster from './assets/screen5/yaodongfang/nationwide-poster.webp';
import nationwidePopup from './assets/screen5/yaodongfang/nationwide-popup.webp';
import nationwideShare from './assets/screen5/yaodongfang/nationwide-share.webp';
import nationwideCapsule from './assets/screen5/yaodongfang/nationwide-capsule.webp';
import qingmingPoster from './assets/screen5/yaodongfang/qingming-poster.webp';
import qingmingSplash from './assets/screen5/yaodongfang/qingming-splash.webp';
import qingmingPopup from './assets/screen5/yaodongfang/qingming-popup.webp';
import qingmingCapsule from './assets/screen5/yaodongfang/qingming-capsule.webp';
import dragonBoatPoster from './assets/screen5/yaodongfang/dragon-boat-poster.webp';
import dragonBoatPopup from './assets/screen5/yaodongfang/dragon-boat-popup.webp';
import dragonBoatShare from './assets/screen5/yaodongfang/dragon-boat-share.webp';
import dragonBoatCapsule from './assets/screen5/yaodongfang/dragon-boat-capsule.webp';
import storeFind from './assets/screen5/yaodongfang/app-store-01.webp';
import storeLongTerm from './assets/screen5/yaodongfang/app-store-02.webp';
import storePlans from './assets/screen5/yaodongfang/app-store-03.webp';
import storeDeposit from './assets/screen5/yaodongfang/app-store-04.webp';
import storeCancel from './assets/screen5/yaodongfang/app-store-05.webp';
import storePickup from './assets/screen5/yaodongfang/app-store-06.webp';
import './YaodongfangCase.css';

const chapters = [
  {
    id: 'tailwind',
    title: '顺风启程',
    short: '顺风',
    delivery: '两期活动 · 14 张物料',
    summary: '用西部公路和车尾视角引出异地租车，再用醒目的折扣数字和取还车范围讲清优惠。',
    channels: '开屏、活动页、弹窗、胶囊位、分享图、小红书',
  },
  {
    id: 'summer',
    title: '夏日累租',
    short: '夏日',
    delivery: '累租促销 · 站内及社媒',
    summary: '以蓝天和彩虹营造暑期氛围，让三档券面沿车道排开。',
    channels: '活动弹窗、分享图、胶囊位、小红书等',
    subtitle: '七月累租送好礼',
    text: '把累计用车可领的 28、38、88 元券放在车道前景，三档福利一眼可见。',
    poster: summerPoster,
    samples: { popup: summerPopup, share: summerShare, capsule: summerCapsule },
  },
  {
    id: 'nationwide',
    title: '全国通用套餐',
    short: '套餐',
    delivery: '套餐推广 · 站内及社媒',
    summary: '用橙、蓝、紫三种色块区分套餐，方便对照车型与价格。',
    channels: '活动弹窗、分享图、胶囊位、小红书等',
    subtitle: '随心享套餐升级',
    text: '用车型小插画区分经济型、舒适型和精英型。弹窗与分享图在较小的画幅里保留套餐卡片和购买入口。',
    poster: nationwidePoster,
    samples: { popup: nationwidePopup, share: nationwideShare, capsule: nationwideCapsule },
  },
  {
    id: 'qingming',
    title: '清明踏青',
    short: '清明',
    delivery: '节气促销 · 站内及社媒',
    summary: '用草地、帐篷与品牌角色构成踏青场景，优惠券集中放在画面下方。',
    channels: '开屏、弹窗、胶囊位、小红书等',
    subtitle: '一起去踏青',
    text: '开屏用草地和帐篷展开踏青场景。弹窗收拢车景与两张优惠券，把领取入口放在下方。',
    poster: qingmingPoster,
    samples: { splash: qingmingSplash, popup: qingmingPopup, capsule: qingmingCapsule },
  },
  {
    id: 'dragon-boat',
    title: '端午粽享旅途',
    short: '端午',
    delivery: '端午 / 父亲节 · 站内及社媒',
    summary: '用父子出游场景串联端午与父亲节，券面按两组福利呈现。',
    channels: '活动弹窗、分享图、胶囊位、小红书等',
    subtitle: '租车双重礼',
    text: '将父子露营与节日出行放在同一画面。小红书海报交代两组福利，分享图聚焦端午专享租车礼。',
    poster: dragonBoatPoster,
    samples: { popup: dragonBoatPopup, share: dragonBoatShare, capsule: dragonBoatCapsule },
  },
  {
    id: 'app-store',
    title: 'App Store 宣传页',
    short: '商店',
    delivery: 'iOS 商店 · 6 张截图',
    summary: '每张截图围绕一个用车需求展开，用功能标注对应 App 界面中的关键位置。',
    channels: 'iOS App Store 商店截图',
  },
];

const appStoreGroups = [
  { title: '找车与长租', images: [[storeFind, '首页找车与价格'], [storeLongTerm, '长租特惠与车型列表']] },
  { title: '套餐与免押', images: [[storePlans, '租车套餐与价格'], [storeDeposit, '下单页的免押说明']] },
  { title: '退改与自助取还', images: [[storeCancel, '取消订单选项'], [storePickup, '自助取还与车辆控制']] },
];

const sampleFormats = {
  splash: { width: 540, height: 950, label: '开屏' },
  popup: { width: 546, height: 722, label: '活动弹窗' },
  share: { width: 500, height: 400, label: '分享图' },
  capsule: { width: 704, height: 158, label: '胶囊位' },
};

function Artwork({ src, width, height, alt, label, className = '' }) {
  return (
    <figure className={`yao-case__artwork ${className}`}>
      {label && <figcaption className="yao-case__artwork-label">{label}</figcaption>}
      <img src={src} width={width} height={height} alt={alt} loading="lazy" decoding="async" draggable={false} />
    </figure>
  );
}

function TailwindFeature({ onCompare }) {
  return (
    <section id="yao-tailwind" className="yao-case__feature" data-campaign="tailwind" aria-labelledby="yao-tailwind-title">
      <header className="yao-case__opening">
        <div className="yao-case__masthead"><span lang="en">GLORYRENT</span><span>一嗨旗下租车品牌</span></div>
        <div className="yao-case__headline">
          <h3 id="yao-tailwind-title"><span>顺风</span><span>启程</span></h3>
          <p>异地限时特惠 <span>2025</span></p>
        </div>
        <div className="yao-case__scene">
          <div className="yao-case__landscape">
            <img src={road} width={1560} height={976} alt="一辆蓝色汽车沿公路驶向西部山脉" fetchPriority="high" draggable={false} />
          </div>
          <img className="yao-case__snapshot" src={roadsideMirror} width={480} height={600} alt="车窗外的砂岩山谷和后视镜里的公路" draggable={false} />
          <div className="yao-case__handnote" aria-hidden="true">
            <svg viewBox="0 0 75 37" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path pathLength="1" d="M73 29C55 11 27 7 6 18m0 0 11 2M6 18l8-9" />
            </svg>
            <span>公路尽头</span>
          </div>
        </div>
        <div className="yao-case__opening-end">
          <p>公路影像为 AI 生成示意</p>
          <button type="button" className="yao-case__read-on" onClick={onCompare}>
            对照两期原稿 <span><Arrow /></span>
          </button>
        </div>
      </header>

      <div className="yao-case__study" id="yao-compare">
        <div className="yao-case__study-copy">
          <h4 tabIndex={-1}>两期共用一套主视觉</h4>
          <p>车尾、公路消失点和斜向标题把视线带向远方。两期保留构图与取还车信息的位置，把变化集中在折扣数字和券面文案上。</p>
          <div className="yao-case__offers" aria-label="两期优惠与活动日期">
            <div><p>第一弹</p><strong>7<small>折</small></strong><span>08.27–09.20</span></div>
            <div><p>第二弹</p><strong>5<small>折</small></strong><span>10.11–10.31</span></div>
          </div>
        </div>
        <PosterComparison left={{src: first, width: 1170, height: 1560, alt: "顺风启程第一弹原稿，整单 7 折"}} right={{src: second, width: 900, height: 1200, alt: "顺风启程第二弹原稿，整单 5 折"}} leftLabel="第一弹" rightLabel="第二弹" />
      </div>

      <div className="yao-case__formats">
        <header className="yao-case__formats-copy">
          <h4>按投放位重排信息</h4>
          <p>公路和车尾贯穿各个画幅。进入活动页前后，用户需要看到的信息各有侧重。</p>
        </header>
        <div className="yao-case__format-row">
          <div className="yao-case__format-notes">
            <h5>开屏与活动页</h5>
            <p>开屏用完整车景建立活动识别，活动页在优惠信息下方列出取车省份和还车范围。</p>
          </div>
          <div className="yao-case__placement-pair">
            <Artwork className="yao-case__placement-splash" src={splash} width={760} height={1337} label="开屏 · 第一弹" alt="顺风启程第一弹开屏" />
            <Artwork className="yao-case__placement-landing" src={landing} width={750} height={1100} label="活动页 · 第二弹" alt="顺风启程第二弹活动页，列出取车及还车范围" />
          </div>
        </div>
        <div className="yao-case__format-row yao-case__format-row--compact">
          <div className="yao-case__format-notes">
            <h5>弹窗、分享与胶囊</h5>
            <p>弹窗和分享图把折扣与领取入口放在一起。胶囊位用活动标题和车景提示入口。</p>
          </div>
          <div className="yao-case__placement-pair">
            <Artwork className="yao-case__placement-popup" src={popup} width={546} height={722} label="领券弹窗 · 第二弹" alt="顺风启程第二弹领券弹窗，主按钮为立即领取" />
            <div className="yao-case__placement-stack">
              <Artwork className="yao-case__placement-share" src={tailwindShare} width={500} height={400} label="分享图 · 第二弹" alt="顺风启程第二弹分享图" />
              <Artwork className="yao-case__placement-capsule" src={tailwindCapsule} width={704} height={158} label="胶囊位 · 第一弹" alt="顺风启程第一弹胶囊位，保留活动标题和公路画面" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function BriefCase({ chapter }) {
  return (
    <section id={`yao-${chapter.id}`} className="yao-case__brief" data-campaign={chapter.id} aria-labelledby={`yao-${chapter.id}-title`}>
      <div className="yao-case__spread">
        <header className="yao-case__chapter-copy">
          <h3 id={`yao-${chapter.id}-title`}><TitlePhrases text={chapter.title} /></h3>
          <p className="yao-case__chapter-subtitle">{chapter.subtitle}</p>
          <p className="yao-case__chapter-deck">{chapter.text}</p>
        </header>
        <Artwork className="yao-case__chapter-poster" src={chapter.poster} width={900} height={1200} label="小红书海报" alt={`${chapter.title}小红书海报`} />
        <div className="yao-case__chapter-samples">
          {Object.entries(chapter.samples).map(([format, src]) => (
            <Artwork key={format} src={src} {...sampleFormats[format]} alt={`${chapter.title}${sampleFormats[format].label}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AppStoreCase({ chapter }) {
  return (
    <section id="yao-app-store" className="yao-case__brief yao-case__appstore" data-campaign={chapter.id} aria-labelledby="yao-app-store-title">
      <header className="yao-case__appstore-header">
        <div className="yao-case__chapter-copy">
          <h3 id="yao-app-store-title"><TitlePhrases text={chapter.title} /></h3>
          <p className="yao-case__chapter-deck">六张商店截图沿用同一套界面与标注样式，从找车、长租和选套餐讲到下单后的退改与自助取还。</p>
        </div>
        <p className="yao-case__appstore-size">iOS 原稿 · 1290 × 2796</p>
      </header>
      <div className="yao-case__appstore-groups">
        {appStoreGroups.map(({ title, images }) => (
          <div key={title} className="yao-case__appstore-group">
            <h4>{title}</h4>
            <div className="yao-case__appstore-pair">
              {images.map(([src, alt]) => <Artwork key={src} src={src} width={645} height={1398} alt={alt} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function YaodongfangCase(props) {
  return (
    <EditorialCase {...props} chapters={chapters} brand="耀东方" subtitle="营销活动" title="耀东方 · 营销活动">
      {(showComparison) => <>
        <TailwindFeature onCompare={() => showComparison('#yao-compare')} />
        {chapters.slice(1).map((entry) => entry.id === 'app-store'
          ? <AppStoreCase key={entry.id} chapter={entry} />
          : <BriefCase key={entry.id} chapter={entry} />)}
      </>}
    </EditorialCase>
  );
}
