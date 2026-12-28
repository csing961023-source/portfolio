import { useEffect, useState } from 'react';
import { canWarmMedia } from './projectMedia';

// The viewers and their physics code arrive alongside the first gallery's covers.
let Viewer;
function loadViewer() {
    return import('./ProjectViewer').then(module => {
        Viewer = module.default;
        return Viewer;
    });
}

export function preloadProjectStage() {
    if (!Viewer) loadViewer().catch(() => {}); // Retry on explicit open.
    if (canWarmMedia()) document.fonts.load('1em "Project Song"').catch(() => {});
}

export default function ProjectStage(props) {
    const [Stage, setStage] = useState(() => Viewer);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        if (Stage) return;
        let cancelled = false;
        loadViewer().then(component => {
            if (!cancelled) setStage(() => component);
        }).catch(() => {
            if (!cancelled) setFailed(true);
        });
        return () => { cancelled = true; };
    }, [Stage]);

    if (Stage) return <Stage {...props} />;
    // Direct anchor jumps can reach a project before the preload completes.
    return (
        <dialog ref={el => el?.showModal()} onCancel={props.onClose}>
            <p role="status">{failed ? '作品加载失败，请刷新页面重试' : '正在加载作品…'}</p>
            <button type="button" onClick={props.onClose}>关闭</button>
        </dialog>
    );
}
