import { useState } from 'react';
import EditorialCase, { Arrow } from './EditorialCase';
import PosterComparison from './PosterComparison';
import './EhiSeasonCase.css';

const images = import.meta.glob('./assets/screen5/ehi-season/*.webp', { eager: true, import: 'default' });
function image(name) {
  return images[`./assets/screen5/ehi-season/${name}.webp`];
}

const chapters = [
  { id: 'visual', title: '两期主视觉', short: '主视觉', delivery: '预告车阵 · 新车开订', summary: '预告的车阵面向观众，开订的车队驶过发光门框。两张企微分享图保留了各自完整的方形构图。', channels: '活动主视觉、企微分享' },
  { id: 'states', title: '三版活动页', short: '活动页', delivery: '三份 H5 原稿 · 750 × 3645', summary: '同一位置的车型卡经历蒙布、揭晓和开订。订阅标记与福利按钮也随版本变化。', channels: 'H5 活动页' },
  { id: 'formats', title: '站内延展', short: '站内', delivery: '两期投放位对照', summary: '开屏同时容纳车辆、标题与福利。横向入口缩短车队，将空间让给活动名称与行动提示。', channels: '一嗨 App、小程序、支付宝、H5、企微' },
  { id: 'social', title: '社交平台', short: '社交', delivery: '微博 · 抖音 · 小红书', summary: '微博横幅铺开车队，抖音将文字放在账号信息上方，小红书把整套主视觉压进搜索结果的品牌专区。', channels: '微博、抖音、小红书' },
];

const states = [
  { id: 'teaser', label: '敬请期待', model: '蒙布车影，车型名隐藏', action: '订阅', benefit: '前往福利专区' },
  { id: 'reveal', label: '即将上线', model: '方程豹 钛7，实车揭晓', action: '订阅', benefit: '前往福利专区' },
  { id: 'book', label: '抢先订', model: '方程豹 钛7，开放预订', action: '已订阅', benefit: '请前往一嗨租车APP-福利会场参与' },
];

function Art({ name, label, ...props }) {
  return <figure><img src={image(name)} alt={label} loading="lazy" decoding="async" {...props} /><figcaption>{label}</figcaption></figure>;
}

function Opening({ onCompare }) {
  return <section className="ehi-opening">
    <header className="ehi-mast"><span>一嗨租车</span><span>717 新车季</span></header>
    <div className="ehi-cover">
      <img className="ehi-hero" src={image('hero')} width="1800" height="836" alt="车队从虹彩门框驶入暮色公路，717 新车季主视觉" fetchPriority="high" />
      <div className="ehi-proofs" aria-label="两期分享图">
        <img src={image('preview-square')} width="750" height="750" alt="预告版车阵" />
        <img src={image('launch-square')} width="750" height="750" alt="开订版车队" />
      </div>
      <div className="ehi-headline"><h3>一嗨新车季</h3><p>周周开新车，月月有新款。</p></div>
    </div>
    <div className="ehi-credit"><span>开订主视觉 · 微博电脑端焦点图</span><button type="button" className="yao-case__read-on" onClick={onCompare}>对照两期原稿 <span><Arrow /></span></button></div>
    <div className="ehi-compare" id="ehi-compare">
      <header><h4 tabIndex={-1}>车阵亮相，<br />新车开订。</h4><p>预告用弧形车阵带出车型规模。开订版把车头推近，在车队身后立起虹彩门框。</p><div className="ehi-key">左 · 预告　 /　 右 · 开订</div></header>
      <PosterComparison left={{src: image('preview-square'), width: 750, height: 750, alt: '预告版企微分享图，紫色天幕下的车阵'}} right={{src: image('launch-square'), width: 750, height: 750, alt: '开订版企微分享图，光门前的行驶车队'}} leftLabel="预告" rightLabel="开订" />
    </div>
  </section>;
}

function ActivityPages() {
  const [selected, setSelected] = useState(states[0]);
  return <section className="ehi-chapter ehi-states">
    <header><p className="ehi-kicker">明星新车大赏</p><h3>从蒙布到抢先订</h3><p>三份原稿的第二期车型卡。选择下方卡片，对照车型、订阅状态与福利入口，再往下查看对应整页。</p></header>
    <div className="ehi-state-options" role="group" aria-label="选择 H5 原稿">
      {states.map(state => <button type="button" key={state.id} aria-pressed={selected === state} onClick={() => setSelected(state)}>
        <img src={image(state.id)} width="750" height="3645" alt="" /><span>{state.label}</span>
      </button>)}
    </div>
    <div className="ehi-state-study">
      <div className="ehi-state-notes" aria-live="polite"><h4>{selected.label}</h4><dl>
        <dt>车型卡</dt><dd>{selected.model}</dd><dt>订阅状态</dt><dd>{selected.action}</dd><dt>福利入口</dt><dd>{selected.benefit}</dd>
      </dl></div>
      <Art name={selected.id} label={selected.label + ' · H5 完整原稿'} width="750" height="3645" />
    </div>
  </section>;
}

const placements = [
  ['splash', '开屏'], ['popup', '弹窗'], ['mini', '小程序焦点图'], ['ali', '支付宝焦点图'],
  ['h5', 'H5 焦点图'], ['share', '分享图'], ['square', '企微分享'], ['capsule', '胶囊位'],
];

function Placements() {
  const [[key, label], setPlacement] = useState(placements[0]);
  return <section className="ehi-chapter ehi-formats">
    <header><p className="ehi-kicker">站内延展</p><h3>同一投放位，两套画面</h3><p>选择一个投放位，左右对照预告与开订版。</p></header>
    <div className="ehi-format-options" role="group" aria-label="选择投放位">{placements.map(format =>
      <button type="button" key={format[0]} aria-pressed={key === format[0]} onClick={() => setPlacement(format)}>{format[1]}</button>)}</div>
    <div className="ehi-format-pair" data-format={key} aria-live="polite"><Art name={'preview-' + key} label={'预告 · ' + label} /><Art name={'launch-' + key} label={'开订 · ' + label} /></div>
    <h4>更多活动入口</h4><div className="ehi-banners">
      <Art name="tile" label="活动焦点图" />
      <div className="ehi-banner-strips">
        <Art name="brand-capsule" label="新车季胶囊位" />
        <Art name="step" label="活动步骤横幅" />
        <Art name="benefits" label="福利会场横幅" />
        <Art name="strip" label="活动横幅" />
      </div>
    </div>
  </section>;
}

const social = [
  ['微博', 'weibo', '微博主页效果', [['hero', '电脑端焦点图'], ['weibo-mobile', '手机端横幅']]],
  ['抖音', 'douyin', '账号封面效果', [['douyin-bg', '抖音品专背景']]],
  ['小红书', 'red', '品牌专区效果', [['red-bg', '小红书品专横幅']]],
];

function Social() {
  return <section className="ehi-chapter ehi-social">
    <header><p className="ehi-kicker">社交平台</p><h3>主视觉进入品牌主页</h3></header>
    {social.map(([name, mockup, label, banners]) => <div className="ehi-platform" key={name}>
      <div><h4>{name}</h4>{banners.map(([file, desc]) => <Art key={file} name={file} label={desc} />)}</div>
      <Art name={mockup} label={label} />
    </div>)}
  </section>;
}

export default function EhiSeasonCase(props) {
  return <EditorialCase {...props} chapters={chapters} brand="一嗨新车季" subtitle="品牌站内运营" title="一嗨新车季">
    {showComparison => <><Opening onCompare={() => showComparison('#ehi-compare')} /><ActivityPages /><Placements /><Social /></>}
  </EditorialCase>;
}
