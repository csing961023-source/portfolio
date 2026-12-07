import { Fragment } from 'react';

// A bar marks a permissible break. It is never printed or read aloud.
const titles = [
    '积分抽奖|界面换新', '新车季|预热海报',
    '新车预告|系列海报', '铁路出行|与落地自驾', '高铁到站|即刻租车',
    '春游|租车特惠', '新春|特惠租车', '618 |租车大礼包', '62VIP |黄金会员礼遇',
    '平安用户|专享权益', '把歌单装进|后备箱', '听见世界，|也开往世界',
    '会员生活的|打开方式', '全国通用|套餐', '端午|粽享旅途', 'App Store |宣传页',
    '澳大利亚大洋路|悬崖滨海公路', '杭州龙井|茶园公路', '阳朔遇龙河|田园公路',
    '西湖杨公堤|林荫公路', '黄山山麓|乡村公路', '安吉天荒坪|高山草甸露营地',
    '张掖七彩丹霞|观景公路', '新西兰瓦纳卡湖|环湖公路', '杭州西溪湿地|林荫公路',
    '慕尼黑伊萨尔河畔|林荫公路', '川西塔公草原 |318 国道', '厦门环岛|滨海公路',
    '瑞士日内瓦湖|环湖公路', '三亚海棠湾|滨海公路', '日本东京湾台场|海滨公路',
    '挪威奥斯陆|峡湾公路', '雪山|（类似冈仁波齐）',
];
const phrases = new Map(titles.map(title => [title.replaceAll('|', ''), title.split('|')]));

export default function TitlePhrases({ text }) {
    const parts = phrases.get(text) ?? text.split(/(?<= ·) /);
    return parts.map((part, index) => <Fragment key={index}>
        {index > 0 && (parts[index - 1].endsWith('·') ? ' ' : <wbr />)}
        <span className="project-title-phrase">{part}</span>
    </Fragment>);
}
