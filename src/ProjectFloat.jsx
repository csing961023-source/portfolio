// Per-project 「Folder Float」 wrapper for the project stages (screens 4 and 5).
//
// The widget itself is the vendored FolderFloat component; this wrapper only
// adapts it to the stage:
//   • one palette + one keyword list per project, defined next to the project
//     data in prism-mount.jsx (`folderFloat: { items, folderColor, ... }`);
//   • mouse pointers hover to open, touch pointers click (a touch `pointerenter`
//     would open the folder right before the tap toggles it shut again);
//   • it shrinks a little on the stacked mobile layout, where the left column
//     becomes the top of the card and the widget would otherwise eat the sheet.
//
// Size (user feedback, 2026-11-15: 「大小有些太大了」): the widget used to be
// 196x144 on desktop — ~40% of the brief column's width and heavier than the
// copy it sits under. It now reads as a footnote to the ring: 156x114 desktop,
// 138x100 on the stacked layout, 124x90 in the 20% case-details column.
import { useEffect, useState } from 'react';
import FolderFloat from './FolderFloat';
import './FolderFloat.css';

function useMedia(query) {
  const [match, setMatch] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia(query).matches
      : false
  );

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const onChange = (event) => setMatch(event.matches);
    setMatch(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return match;
}

export default function ProjectFloat({ config, compact = false }) {
  const hoverable = useMedia('(hover: hover) and (pointer: fine)');
  const narrow = useMedia('(max-width: 860px)');
  const items = config && Array.isArray(config.items) ? config.items : [];

  if (!items.length) return null;
  const poster = config.theme === 'poster';
  const openHint = hoverable ? '悬停展开' : '点击展开';

  return (
    <div className="project-stage__float" data-project-float="" data-theme={config.theme}>
      <FolderFloat
        items={items}
        label={config.label || '设计关键词'}
        sublabel={poster ? openHint : `${items.length} 个关键词 · ${openHint}`}
        trigger={hoverable ? 'hover' : 'click'}
        closeOnSelect={false}
        width={compact ? 124 : narrow ? 138 : 156}
        height={compact ? 90 : narrow ? 100 : 114}
        radius={narrow ? 11 : 13}
        spread={poster ? 96 : compact ? 82 : narrow ? 104 : 124}
        lift={compact ? 19 : 21}
        tilt={7}
        folderColor={config.folderColor}
        frontColor={config.frontColor}
        paperColor={config.paperColor}
        itemColor={config.itemColor}
        itemTextColor={config.itemTextColor}
        labelColor={config.labelColor}
      />
    </div>
  );
}
