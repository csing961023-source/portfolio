import { useCallback, useState } from 'react';
import ProjectStage from './ProjectStage';
import PosterBrowser from './PosterBrowser';
import { chapterTitles } from './chapter-titles';
import FoldText from './FoldText';
import ArticleCase from './ArticleCase';
import { articleProjects } from './article-projects';
import './ArticleWorks.css';

const articles = articleProjects.map(project => ({
    ...project,
    lead: { src: project.chapters[0].panels[0].image },
    category: project.category ?? '精选',
    caseStudy: ArticleCase,
    caseStudyClassName: 'project-stage--articles',
}));
const categories = [...new Set(articles.map(project => project.category))];

const collections = categories.map(title => ({
    title,
    indices: articles.flatMap((article, i) => article.category === title ? [i] : []),
}));

export default function ArticleWorks() {
    const [index, setIndex] = useState(null);
    const close = useCallback(() => setIndex(null), []);

    const step = useCallback(delta => {
        setIndex(current => current === null ? null : (current + delta + articles.length) % articles.length);
        requestAnimationFrame(() => {
            const dialog = document.querySelector('.project-stage--articles');
            if (dialog && !dialog.contains(document.activeElement)) dialog.querySelector('.project-stage__close').focus();
        });
    }, []);

    return (
        <div className="screen4-wrap chapter-browser">
            <h2 className="screen4-title" id="tweet-article-title">
                <FoldText text={chapterTitles.editorial} trigger="scroll" fontSize="inherit"
                    fontWeight={700} color="inherit" stagger={0.032} />
            </h2>
            <PosterBrowser chapter="推文设计" items={articles} collections={collections}
                onOpen={setIndex} modalOpen={index !== null} />
            {index !== null && <ProjectStage items={articles} index={index} onClose={close} onStep={step} />}
        </div>
    );
}
