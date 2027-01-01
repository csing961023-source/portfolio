import hornOutline from './assets/screen5/newyear-2027/horn.svg';
import './NewYear2027Case.css';

const artworks = import.meta.glob('./assets/screen5/newyear-2027/*.webp', {
  eager: true, import: 'default',
});
const src = name => artworks[`./assets/screen5/newyear-2027/${name}.webp`];

const launch = [
  ['splash', '开屏', 1170, 2532],
  ['popup', '弹窗', 546, 722],
  ['popup-b', '弹窗 · 版本二', 546, 722],
];
const miniPrograms = [
  ['h5-focus', 'H5 焦点图', 750, 342],
  ['wechat-alipay', '微信 / 支付宝小程序', 750, 480],
  ['jd-meituan', '京东 / 美团小程序', 750, 310],
  ['wechat-b', '微信小程序 · B 版', 702, 214],
];
const banners = [
  ['benefits', '福利会场广告位', 702, 158],
  ['capsule', '胶囊入口', 704, 158],
  ['membership', '长青会员银发卡轮播图', 976, 225],
];
const social = [
  ['social-poster', '小红书', 2250, 3000],
  ['workchat', '企业微信分享图', 750, 750],
  ['share', '活动分享图', 500, 400],
];
const driving = [
  ['tour-jpg', '自驾游焦点图 · JPG', 686, 154],
  ['tour-png', '自驾游焦点图 · PNG', 686, 154],
];

function Formats({ items, layout }) {
  return <div className={`ny-formats ny-${layout}`}>
    {items.map(([file, label, width, height]) => (
      <figure key={file}>
        <img src={src(file)} width={width} height={height} alt={label} loading="lazy" />
        <figcaption><span>{label}</span><i>{width} × {height}</i></figcaption>
      </figure>
    ))}
  </div>;
}

function Screenshots({ items }) {
  return <div className="ny-live">
    <p>上线画面</p>
    <div className="ny-phones">{items.map(([file, label]) => (
      <figure key={file}>
        <img src={src('live-' + file)} width="175" height="380" alt={label + '上线截图'} loading="lazy" />
        <figcaption>{label}</figcaption>
      </figure>
    ))}</div>
  </div>;
}

function KeyVisual() {
  return <section className="ny-section ny-keyvisual" aria-labelledby="ny-visual-title">
    <h3 id="ny-visual-title">活动主视觉</h3>
    <div className="ny-visual-spread">
      <figure className="ny-final">
        <img src={src('final')} alt="终稿，红包环绕日历上的汽车，下方依次为两张优惠券和领券区" width="750" height="2473" loading="lazy" />
        <figcaption><span>活动 H5 · 终稿</span><i>750 × 2473</i></figcaption>
      </figure>
      <div className="ny-studies">
        <figure className="ny-draft">
          <img src={src('draft')} alt="过程稿局部，巨大的 IP 形象出现在城市上方" width="750" height="1030" loading="lazy" />
          <figcaption>
            <h4>早期构想 · 过程稿</h4>
            <p>最初想让巨大的 IP 形象出现在城市上方，用夸张的尺度表现「跨年」。这个方向最终弃用。</p>
          </figcaption>
        </figure>
        <figure className="ny-horn">
          <div className="ny-horn-overlay">
            <img src={src('detail')} width="750" height="573" alt="终稿局部，羊角的双线轮廓与角纹叠在红包上，沿着红包的弧线回卷至车尾" loading="lazy" />
            <img className="ny-horn-ink" src={hornOutline} width="750" height="573" alt="" loading="lazy" />
          </div>
          <figcaption>
            <h4>红包里的羊角</h4>
            <p>红包沿着羊角的弧度，由大到小卷向车尾，呼应即将到来的羊年。</p>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>;
}

export default function NewYear2027Case() {
  return <article className="ny-case" aria-label="2027 元旦活动作品">
    <div className="ny-page">
      <header className="ny-mast"><span>一嗨租车</span><span>品牌站内运营</span></header>
      <div className="ny-hero">
        <div><span className="ny-year">2027</span><h3>元旦活动</h3><p>跨年出发，元旦礼遇</p></div>
        <img src={src('detail')} alt="日历上的汽车与环形红包阵列" width="750" height="573" fetchPriority="high" />
      </div>
      <section className="ny-lettering">
        <h3>活动标题字</h3>
        <img src={src('lettering')} alt="跨年出发 元旦礼遇" width="1150" height="630" />
      </section>
      <KeyVisual />
      <section className="ny-section">
        <h3>开屏与弹窗</h3>
        <div className="ny-launch">
          <Formats layout="launch-art" items={launch} />
          <Screenshots items={[[ 'popup', '首页弹窗' ]]} />
        </div>
      </section>
      <section className="ny-section">
        <h3>活动入口与小程序</h3>
        <Formats layout="pairs" items={miniPrograms} />
        <Formats layout="strips" items={banners} />
        <Screenshots items={[[ 'banner', '首页横幅' ], [ 'mini', '小程序首页' ], [ 'booking', '租车预订页' ]]} />
      </section>
      <section className="ny-section">
        <h3>分享与自驾游</h3>
        <Formats layout="social" items={social} />
        <Formats layout="strips" items={driving} />
        <Screenshots items={[[ 'share', '微信分享卡片' ], [ 'tour', '自驾游列表' ]]} />
      </section>
      <footer className="ny-footer"><span>一嗨租车</span><span>2027 元旦活动</span></footer>
    </div>
  </article>;
}
