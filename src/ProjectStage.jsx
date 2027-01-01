import { useEffect, useState } from 'react';
import { preload } from 'react-dom';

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
}

export default function ProjectStage(props) {
    // Start the exact <img> candidate even on a cold click while the viewer
    // chunk is still downloading. The browser coalesces the two requests.
    const item = props.items[props.index];
    const lead = item.lead ?? item.intro;
    if (lead?.src) {
        preload(lead.src, {
            as: 'image', fetchPriority: 'high',
            imageSrcSet: lead.srcSet, imageSizes: lead.sizes,
        });
    }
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
