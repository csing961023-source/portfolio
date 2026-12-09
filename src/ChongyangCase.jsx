import { useState } from 'react';
import EditorialCase from './EditorialCase';
import './ChongyangCase.css';

const assets = import.meta.glob('./assets/screen5/chongyang/*.webp', { eager: true, import: 'default' });
const src = (id) => assets[`./assets/screen5/chongyang/${id}.webp`];

const chapters = [
  { id: 'chongyang', title: '重阳节', short: '重阳', delivery: '秋游主视觉 · 领券活动', summary: '从长辈并肩赏秋，到雁群结伴南飞，毛毡质感把出游场景和异地还车优惠串在一起。', channels: '活动页、开屏、弹窗、分享图、小红书等' },
  { id: 'school', title: '开学季', short: '开学季', delivery: '高校大学生专属券包', summary: '绿色车身融入草地，蓝天给标题留出空间。缩到分享卡片和横幅时，456 元券包仍是画面中最大的数字。', channels: '活动页、H5、小程序、分享图、胶囊位',
    headline: '开学券包免费领', hero: ['landscape', '场景原画', 2912, 1664], landingHeight: 3438,
  },
  { id: 'qixi', title: '七夕', short: '七夕', delivery: '七夕租车 · 限时优惠', summary: '云海中的桥托起车和恋人。竖幅沿桥塔展开云景，横幅把标题移到左侧，右侧保留桥上的相会。', channels: '活动页、开屏、弹窗、H5、小程序、微信及企微分享、胶囊位',
    headline: '情定七夕，更在朝夕', hero: ['keyart', '企微分享图', 750, 750], landingHeight: 3342,
  },
];

const seasonalAssets = import.meta.glob('./assets/screen5/{school,qixi}/*.webp', { eager: true, import: 'default' });
const focusFormats = [
  ['h5', 'H5 焦点图', 750, 342],
  ['mini', '小程序焦点图', 750, 310],
  ['capsule', '胶囊位', 704, 158],
];

function SeasonalFeature({ chapter }) {
  const { id, title, headline, hero, landingHeight } = chapter;
  function artwork([file, label, width, height]) {
    return <figure key={file}>
      <img src={seasonalAssets[`./assets/screen5/${id}/${file}.webp`]} width={width} height={height} alt={title + label} loading="lazy" decoding="async" />
      <figcaption><span>{label}</span><i>{width} × {height}</i></figcaption>
    </figure>;
  }
  return <section className="cy-season" data-campaign={id} aria-labelledby={id + '-title'}>
    <header className="cy-season-intro">
      <div><p className="cy-overline">一嗨租车 · {title}</p><h3 id={id + '-title'}>{headline}</h3></div>
      {artwork(hero)}
    </header>
    <section className="cy-season-spread">
      <h4>活动页与投放素材</h4>
      <div className="cy-season-formats">
        {artwork(['landing', '完整活动页', 750, landingHeight])}
        <div className="cy-season-share">{artwork(['share', '活动分享图', 500, 400])}</div>
        <div className="cy-season-samples">{focusFormats.map(artwork)}</div>
      </div>
    </section>
    {id === 'qixi' && <section className="cy-season-spread">
      <h4>开屏与弹窗</h4>
      <div className="cy-season-launch">
        {artwork(['splash', 'App 开屏', 1170, 2532])}
        {artwork(['popup', '领券弹窗', 546, 722])}
      </div>
    </section>}
  </section>;
}

const posters = [
  ['poster', '活动封面'], ['coupons', '长辈专属优惠'], ['return', '异地还车券'], ['rules', '体验分享规则'],
];

function Art({ id, label, width, height }) {
  return <figure><img src={src(id)} alt={label} width={width} height={height} loading="lazy" decoding="async" /><figcaption>{label}</figcaption></figure>;
}

function Opening() {
  const [finished, setFinished] = useState(false);
  return <section className="cy-opening">
    <div className="cy-mast"><span>一嗨租车 · 重阳节</span><time dateTime="2025-10">2025 年 10 月</time></div>
    <div className="cy-lead">
      <header><h3>自驾寻秋<br />相伴情长</h3><p>山路边，两位长辈停下车，并肩望向秋山。</p>
        <div className="cy-toggle" role="group" aria-label="查看主视觉设计">
          <button type="button" aria-pressed={!finished} onClick={() => setFinished(false)}>场景原画</button>
          <button type="button" aria-pressed={finished} onClick={() => setFinished(true)}>完成稿</button>
        </div>
      </header>
      <div className="cy-frontispiece">
        <img className="cy-keyart" src={src(finished ? 'poster' : 'scenery')} width="750" height="1000" alt={finished ? '自驾寻秋，相伴情长，重阳节活动完成稿' : '两位长辈站在汽车旁，眺望红黄相间的秋山'} fetchPriority="high" />
        <figure className="cy-print"><img src={src(finished ? 'scenery' : 'poster')} width="750" height="1000" alt="" /><figcaption>{finished ? '场景原画' : '主视觉完成稿'}</figcaption></figure>
      </div>
    </div>
  </section>;
}

function CouponIllustrations() {
  return <div className="cy-characters">
      <header><h4>优惠海报的配角</h4><p>在长辈专属优惠这一页，嗨老兔开着小车出现在券面下方。</p></header>
      <div className="cy-rabbits">
        <Art id="reclining" label="摇椅小憩" width="440" height="587" />
        <Art id="seated" label="扶椅端坐" width="440" height="587" />
        <Art id="standing" label="站立招手" width="440" height="587" />
      </div>
      <Art id="drive" label="嗨老兔自驾 · 长辈专属优惠海报的场景原画" width="900" height="1200" />
    </div>;
}

function Landing() {
  return <section className="cy-activity">
    <div className="cy-migration">
      <header><p className="cy-overline">活动页设计手记 · 异地还车券</p>
        <h3>北方取车，南方还车</h3>
        <p>CRM 的需求文档写的是取还车方向，留给画面的是个抽象的概念。想到重阳正值秋天，我选了南飞的雁群，把这段自北向南的行程画在五折券下方。</p>
      </header>
      <figure className="cy-geese">
        <div className="cy-geese-detail">
          <img src={src('geese')} alt="异地还车五折券下的原稿局部，四只毛毡大雁结伴飞行" width="664" height="485" />
          <svg aria-hidden="true" viewBox="0 0 664 485" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M365 508 C410 513 467 490 491 451 S513 394 520 361 M504 374 Q512 368 521 357 L524 378" />
          </svg>
        </div>
        <figcaption>借大雁南飞，画出还车的方向</figcaption>
      </figure>
    </div>
    <div className="cy-section cy-landing">
    <div className="cy-notes"><p className="cy-overline">站内活动页</p><h3>一键领券</h3>
      <p>橙色按钮连接秋游场景与福利区，三档长辈专属券排在同一张卷轴上。</p>
      <ul><li>99 元无门槛券</li><li>288 元满 8 天可用券</li><li>28 元续租券</li></ul>
    </div>
    <Art id="landing" label="完整活动页" width="750" height="4220" />
    </div>
  </section>;
}

function Formats() {
  return <section className="cy-section cy-formats">
    <header><p className="cy-overline">站内与分享</p><h3>从开屏到胶囊位</h3></header>
    <div className="cy-placements">
      <Art id="splash" label="App 开屏" width="900" height="1948" />
      <Art id="popup" label="领券弹窗" width="546" height="722" />
    </div>
    <div className="cy-pairs">
      <Art id="h5" label="H5 焦点图" width="750" height="342" />
      <Art id="mini" label="小程序焦点图" width="750" height="310" />
    </div>
    <div className="cy-pairs">
      <Art id="share" label="活动分享图" width="500" height="400" />
      <Art id="workchat" label="企微分享图" width="520" height="412" />
      <Art id="banner" label="福利会场横幅" width="702" height="158" />
      <Art id="capsule" label="胶囊位" width="704" height="158" />
    </div>
  </section>;
}

function Social() {
  const [selected, setSelected] = useState(0);
  const [id, label] = posters[selected];
  return <section className="cy-section cy-social">
    <header><p className="cy-overline">小红书 · 四张原稿</p><h3>秋游海报图组</h3></header>
    <div className="cy-album">
      <div className="cy-thumbs" role="group" aria-label="选择小红书海报">
        {posters.map(([file, name], index) => <button type="button" key={file} aria-pressed={index === selected} onClick={() => setSelected(index)}>
          <img src={src(file)} width="60" height="80" alt="" loading="lazy" /><span>{name}</span>
        </button>)}
      </div>
      <Art id={id} label={label} width="1200" height="1600" />
    </div>
    {id === 'coupons' && <CouponIllustrations />}
  </section>;
}

export default function ChongyangCase(props) {
  return <EditorialCase {...props} chapters={chapters} brand="一嗨租车" subtitle="节日与开学季" title="一嗨租车 · 节日与开学季">
    {() => <>
      <section aria-label="重阳节"><Opening /><Landing /><Formats /><Social /></section>
      {chapters.slice(1).map(chapter => <SeasonalFeature key={chapter.id} chapter={chapter} />)}
    </>}
  </EditorialCase>;
}

