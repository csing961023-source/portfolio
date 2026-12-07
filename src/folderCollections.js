// Datasets for the two folder-ring projects on screen 4 (「其余海报」 and
// 「节气海报系列」). Both stages are the same component: a ring of <Folder>
// components, one folder per design, each holding that one design's four channel
// sizes (电视 / 开屏 / 刷屏 / 小红书).
//
// The manifests are written by scripts/others-assets.mjs and
// scripts/jieqi-assets.mjs — regenerate them there rather than editing by hand,
// otherwise the thumb/full files and the JSON drift apart.
//
// NOTE: `import.meta.glob` needs literal patterns, so there is one glob per
// directory instead of a loop over directories. Keeping them separate also stops
// the two projects' `p-01.webp` names from colliding.
import othersManifest from "./assets/others/manifest.json";
import jieqiManifest from "./assets/jieqi/manifest.json";

const othersThumbs = import.meta.glob("./assets/others/thumb/*.webp", {
    eager: true,
    query: "?url",
    import: "default",
});
const othersFulls = import.meta.glob("./assets/others/full/*.webp", {
    eager: true,
    query: "?url",
    import: "default",
});
const jieqiThumbs = import.meta.glob("./assets/jieqi/thumb/*.webp", {
    eager: true,
    query: "?url",
    import: "default",
});
const jieqiFulls = import.meta.glob("./assets/jieqi/full/*.webp", {
    eager: true,
    query: "?url",
    import: "default",
});

function urlFor(map, rel) {
    const name = rel.split("/").pop();
    const key = Object.keys(map).find((k) => k.endsWith("/" + name));
    return key ? map[key] : "";
}

// Portfolio captions stay separate from the generated artwork manifests.
const captions = {
    小年: '把台历铺成路面，嗨小兔和橙色汽车沿着日期格向前。南北方过小年的日子不同，正好在相邻两格里标出来。',
    七夕: '鹊桥变成了一条可以开车走的路。粉蓝色的云、花和气球围着桥面，标题的弧线呼应桥拱。',
    中国旅游日: '盘山公路穿过水墨山峦，一辆橙色小车沿弯道驶入画面。书法标题旁的红印章，与车身的暖色遥相呼应。',
    母亲节: '把嗨小兔做成车钥匙挂饰，和信封、康乃馨一起摆在酒红色绒布上。递给妈妈的礼物里，也有一次陪她出游的邀请。',
    世界地球日: '嗨小兔坐在毛绒地球上，云朵里的绿色标题也带着绒毛。地球、草地和文字的质感连在一起，像一组手工玩偶。',
    闹元宵: '嗨小兔掀起深红幕布，露出灯火下的汽车和舞狮。圆鼓鼓的标题像一串花灯，挂在舞台另一侧。',
    九九重阳: '把秋树、山路和标题都做成毛毡质感。嗨小兔坐在车顶，陪长辈沿着橙黄相间的山路去赏秋。',
    开工大吉: '三只嗨小兔换上不同的工作装，开着小车排队出发。金色的「开工大吉」分列两侧，把中间的路让给车队。',
    大暑: '田垄一层层伸向远处的村庄。近处的嗨小兔戴草帽、吃西瓜，把盛夏的热意带到画面前景。',
    立秋: '湖面映着远山，岸边的嗨小兔正低头翻书。黄色车身从大片蓝绿里跳出来，与芦苇的浅金色相呼应。',
    处暑: '沿着沙滩望过去，礁石、风机和飞机的航迹依次出现在远处。浅蓝海面与淡黄沙地交接，给暑意渐退的海岸留出空旷感。',
    白露: '芦苇、浅滩和飞鸟隐在灰蓝色晨雾里。嗨小兔伏在草地上举起相机，像是专程来拍下湿地的清晨。',
    秋分: '金黄的树枝从画面两侧伸进来，框住白墙黑瓦的村落。嗨小兔身旁的竹篮和南瓜，把远处的秋色落到眼前的收成。',
    寒露: '晨雾淡去了水乡远处的屋舍，乌篷船和深色车身的轮廓更清楚。嗨小兔手里的一杯热饮，点出岸边的凉意。',
    霜降: '一枝红柿从右上角垂下，山脚是成片的果园。蓝色汽车停在路旁，嗨小兔手里的柿子呼应了枝头的果实。',
    立冬: '云雾沿着山脊铺开，山坡上还留着红叶和黄树。近处的嗨小兔已经围上围巾，坐在小桌旁。',
    小雪: '远山覆了薄雪，近处的枫叶还红着。深色车身沿画面的斜线停在山路上，身后是灰蓝色的山谷。',
};

function buildCollection(manifest, thumbs, fulls, copy) {
    return {
        ...copy,
        count: manifest.groups.length,
        groups: manifest.groups.map((g) => ({
            ...g,
            desc: captions[g.label] ?? g.desc,
            items: g.items.map((it) => ({
                ...it,
                thumbUrl: urlFor(thumbs, it.thumb),
                fullUrl: urlFor(fulls, it.full),
            })),
            // built once per group (not inline in JSX): <Folder> re-rasterises its
            // sheets whenever the items array changes identity, and the ring
            // re-renders every animation frame — a fresh array per frame would
            // re-upload four canvases 60 times a second. `aspect` is what gives
            // each sheet its own shape.
            folderItems: g.items.map((it) => ({
                title: it.channel,
                image: it.aspect > 1 ? urlFor(fulls, it.full) : urlFor(thumbs, it.thumb),
                aspect: it.aspect,
            })),
        })),
    };
}

// 「其余海报」: eight campaigns, each one design in four channel sizes.
export const OTHERS = buildCollection(othersManifest, othersThumbs, othersFulls, {
    id: "others",
    title: "其余海报",
    overview:
        "八组节日与主题海报，每组收录电视、开屏、刷屏和小红书四种版式。",
});

// 「节气海报系列」: solar terms, same four-channel structure.
export const JIEQI = buildCollection(jieqiManifest, jieqiThumbs, jieqiFulls, {
    id: "jieqi",
    title: "节气海报系列",
    overview:
        "从大暑到小雪，九个节气各成一组。每组收录电视、开屏、刷屏和小红书四个渠道的海报。",
});

export const COLLECTIONS = { others: OTHERS, jieqi: JIEQI };
