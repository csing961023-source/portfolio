import { useLayoutEffect, useRef } from "react";

// | breaks on phones, ^ on narrower phones, and \n on every layout.
const turns = [
    { speaker: "浏览者", messages: ["欸，怎么想到专门做一个网站|来展示自己的作品？"] },
    { speaker: "设计师", messages: [
        "哈哈，其实在 AI 时代做设计师，|多少还是有点焦虑的。",
        "总觉得有太多新东西值得学习，|看到什么都想上手试一试。\n于是就有了这个一边学习、|一边折腾出来的个人网站。",
        "当然，它可能还有一些^奇奇怪怪的 Bug。\n如果在浏览过程中^给你带来了困扰，\n或者多占用了一点你的时间，|还请多多包涵 🙏",
    ] },
    { speaker: "浏览者", messages: ["行，那就让我看看|你平时都在做些什么吧。"] },
    { speaker: "设计师", messages: ["好嘞！往下滑 ↓"], href: "#poster-design" },
];

const glyphInterval = 26;
const glyphFade = 110;
const typingDuration = 760;
const visibleShare = 0.6;
const segmenter = typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("zh-CN", { granularity: "grapheme" })
    : null;

function messageContent(message) {
    let elapsed = 65;
    let duration = 0;

    function renderPhrase(phrase) {
        const glyphs = segmenter
            ? Array.from(segmenter.segment(phrase), ({ segment }) => segment)
            : Array.from(phrase);

        return glyphs.map((glyph, index) => {
            const delay = elapsed;
            duration = delay + glyphFade;
            elapsed += glyphInterval;
            if (/[，、]/.test(glyph)) elapsed += 65;
            if (/[。！？]/.test(glyph)) elapsed += 120;
            return (
                <span
                    className="portfolio-dialogue__glyph"
                    key={index}
                    style={{ "--glyph-delay": `${delay}ms` }}
                >{glyph}</span>
            );
        });
    }

    const visualText = message.split(/([|^\n])/).map((part, index) => {
        if (part === "\n") return <br key={index} />;
        if (part === "|") return <br className="portfolio-dialogue__phone-break" key={index} />;
        if (part === "^") return <br className="portfolio-dialogue__compact-break" key={index} />;

        return <span key={index}>{renderPhrase(part)}</span>;
    });

    return {
        duration,
        text: message.replace(/[|^\n]/g, ""),
        visualText,
    };
}

const dialogues = {
    "first-meeting": { turns, href: "#poster-design", next: "海报设计" },
    "contribution": {
        notice: "聊了一会儿",
        href: "#offstation", next: "品牌站外运营",
        turns: [
            { speaker: "浏览者", messages: [
                "等等，刚刚看了这么多作品，\n都是你一个人从创意构思|做到最终落地的吗？",
            ] },
            { speaker: "设计师", messages: [
                "是的！你在这个网站里|看到的绝大部分项目，\n基本都是由我独立负责|整个设计流程的。",
                "从前期需求理解、|创意构思、视觉探索，\n到主视觉设计、物料延展、|修改迭代和最终交付。",
            ] },
            { speaker: "浏览者", messages: [
                "工作量好像不小欸，|平时应该挺忙的吧？",
            ] },
            { speaker: "设计师", messages: [
                "互联网视觉设计师的日常嘛 🤧",
                "不过，能够比较完整地参与|一个项目从无到有的过程，\n对我来说也是一件|很有成就感的事。",
            ] },
        ],
    },
    "behind-the-scenes": {
        notice: "聊到一些幕后",
        href: "#tweet-article", next: "推文设计",
        turns: [
            { speaker: "浏览者", messages: [
                "不过，感觉有些作品之间的|完成度好像还是有些差异？",
            ] },
            { speaker: "设计师", messages: [
                "哈哈，被你发现了。",
                "有些项目的 Deadline^ 真的很短。\n你所看到的不少作品，|其实是在^两到三个工作日内完成的，\n期间可能还穿插着|其他需求和修改。",
                "嗯……当然也有其他因素。\n比如不同的业务诉求、|需求方的调整意见，\n以及自己在那个阶段的^能力局限。",
            ] },
            { speaker: "浏览者", messages: [
                "所以最终上线的设计，|不一定是你最喜欢的那个版本？",
            ] },
            { speaker: "设计师", messages: [
                "还真不一定，有些心爱的方案|还躺在我的文件夹里呢。",
                "但商业设计毕竟不是一道|没有时间限制的美术题。\n如何在有限的时间和条件下，|兼顾视觉表现与实际业务需求，\n也是我一直在学习的事情。",
            ] },
        ],
    },
    "before-you-go": {
        notice: "临别之前",
        turns: [
            { speaker: "浏览者", messages: [
                "呼，终于看完了。\n所以你现在回头看这些作品，|还满意吗？",
            ] },
            { speaker: "设计师", messages: [
                "有些依然很喜欢，|有些已经忍不住想重新做一遍了。",
                "不过，隔一段时间|再看自己的作品，\n总能发现一些|当时没有意识到的问题。\n某种程度上，|这也是自己在进步的证明吧。",
            ] },
            { speaker: "浏览者", messages: [
                "那现在的你，^还会因为 AI 的发展|而感到焦虑吗？",
            ] },
            { speaker: "设计师", messages: [
                "会啊，不过比起担心|自己会不会被替代，\n现在的我更好奇，|借助这些新的工具，\n自己究竟还能做到些什么。",
                "所以这个网站更像是一份|持续更新的成长存档，\n而不是关于我设计能力的|最终答卷。",
            ] },
            { speaker: "浏览者", messages: [
                "那就期待你的下一件作品啦！",
            ] },
            { speaker: "设计师", messages: [
                "我也是！",
            ] },
        ],
    },
};

export default function PortfolioDialogue({ id }) {
    const dialogue = dialogues[id];
    const statusRef = useRef(null);

    useLayoutEffect(() => {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        if (!("IntersectionObserver" in window) || reducedMotion.matches) return;

        const root = statusRef.current.parentElement;
        const steps = Array.from(root.querySelectorAll("[data-duration]"));
        let nextIndex = 0;
        let timer;

        function revealNext() {
            if (timer !== undefined || document.hidden || root.getBoundingClientRect().bottom <= 0) return;

            while (nextIndex < steps.length) {
                const step = steps[nextIndex];
                const rect = step.getBoundingClientRect();
                if (rect.top + Math.min(rect.height, window.innerHeight) * visibleShare > window.innerHeight) return;

                const startsTurn = step.previousElementSibling?.matches(".portfolio-dialogue__typing");
                if (rect.bottom > 0 && startsTurn && step.dataset.state === "waiting") {
                    step.dataset.state = "typing";
                    timer = window.setTimeout(() => {
                        timer = undefined;
                        revealNext();
                    }, typingDuration);
                    return;
                }

                observer.unobserve(step);
                nextIndex += 1;
                // Catch up after a fast scroll without playing the skipped messages offscreen.
                if (rect.bottom <= 0) {
                    step.dataset.state = "shown";
                    continue;
                }

                step.dataset.state = "arriving";
                timer = window.setTimeout(() => {
                    step.dataset.state = "shown";
                    timer = undefined;
                    if (nextIndex === steps.length) stop();
                    else revealNext();
                }, Number(step.dataset.duration));
                return;
            }
        }

        const observer = new IntersectionObserver(revealNext, { threshold: [0, visibleShare] });
        for (const step of steps) {
            step.dataset.state = "waiting";
            observer.observe(step);
        }
        document.addEventListener("visibilitychange", revealNext);
        root.addEventListener("focusin", stop);
        reducedMotion.addEventListener("change", stop);

        function stop() {
            nextIndex = steps.length;
            observer.disconnect();
            window.clearTimeout(timer);
            document.removeEventListener("visibilitychange", revealNext);
            root.removeEventListener("focusin", stop);
            reducedMotion.removeEventListener("change", stop);
            steps.forEach((step) => { delete step.dataset.state; });
        }
        return stop;
    }, []);

    return (
        <>
            <p ref={statusRef} className="portfolio-dialogue__status" data-duration={dialogue.notice ? 680 : 1150}>
                <span className="portfolio-dialogue__notice">{dialogue.notice ?? "系统提示"}</span>
                {!dialogue.notice && <span>你已进入与<del>美工</del><strong>设计师</strong>的聊天</span>}
            </p>
            <div
                className="portfolio-dialogue__messages"
                role="list"
                style={{ "--glyph-fade": `${glyphFade}ms`, "--typing-duration": `${typingDuration}ms` }}
            >
                {dialogue.turns.map(({ speaker, messages, href }, turnIndex) => (
                    <div className={`portfolio-dialogue__turn${speaker === "设计师" ? " portfolio-dialogue__turn--designer" : ""}`} role="listitem" key={turnIndex}>
                        <span className="portfolio-dialogue__sr-only">{speaker}：</span>
                        <span className="portfolio-dialogue__typing" aria-hidden="true">
                            <span /><span /><span />
                        </span>
                        {messages.map(messageContent).map(({ text, visualText, duration }, turnMessageIndex) => {
                            const lastInTurn = turnMessageIndex === messages.length - 1;
                            const pause = lastInTurn && !href ? 160 : 260;
                            const Bubble = href ? "a" : "p";
                            return (
                                <Bubble className="portfolio-dialogue__bubble" data-duration={duration + pause} href={href} key={text}>
                                    <span className="portfolio-dialogue__sr-only">{text}</span>
                                    <span aria-hidden="true">{visualText}</span>
                                    {lastInTurn && (
                                        <svg className="portfolio-dialogue__tail" aria-hidden="true" viewBox="0 0 58 43" preserveAspectRatio="none">
                                            <path d="M0 0H43V20C43 31 49 38 58 42C46 45 35 42 26 32L0 16Z" />
                                        </svg>
                                    )}
                                </Bubble>
                            );
                        })}
                    </div>
                ))}
            </div>
            {dialogue.href ? (
                <a className="portfolio-dialogue__next" data-duration="320" href={dialogue.href} aria-label={`前往${dialogue.next}`} />
            ) : (
                <p className="portfolio-dialogue__status portfolio-dialogue__end" data-duration="320"><span>对话暂告一段落</span></p>
            )}
        </>
    );
}
