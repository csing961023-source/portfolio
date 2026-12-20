import DesignIntroModal from './DesignIntroModal';
import NewCarStage from './NewCarStage';
import FolderGalleryStage from './FolderGalleryStage';
import { COLLECTIONS } from './folderCollections';
import { ITEMS } from './newcar/items';

export default function ProjectViewer({ items, index, onClose, onStep }) {
    const { kind, collection, year, award, folderFloat } = items[index];
    if (kind === 'posterRing') {
        return (
            <NewCarStage items={ITEMS} year={year} award={award} folderFloat={folderFloat}
                prevProject={items[(index - 1 + items.length) % items.length]}
                nextProject={items[(index + 1) % items.length]}
                onStepProject={onStep} onClose={onClose} />
        );
    }
    if (kind === 'folderGallery') {
        return (
            <FolderGalleryStage collection={COLLECTIONS[collection] || COLLECTIONS.others}
                year={year} award={award} folderFloat={folderFloat} onClose={onClose} />
        );
    }
    return <DesignIntroModal items={items} index={index} onClose={onClose} onStep={onStep} />;
}
