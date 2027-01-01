// Match the poster viewer inside the card (58% of 93.2vw minus its right
// margin). Use the same candidates for intent loading and the visible image.
const posterSizes = [
    '(orientation: landscape) and (max-height: 520px) and (max-width: 1024px) 54vw',
    '(max-width: 860px) calc(100vw - 48px)',
    'calc(54.056vw - clamp(40px, 8vw, 144px))',
].join(', ');

export function posterSheet(src, small, medium, height) {
    return {
        src,
        width: 1600,
        height,
        sizes: posterSizes,
        srcSet: `${small} 800w, ${medium} 1088w, ${src} 1600w`,
    };
}

// The directory, photo wall, grid and side peeks only need the small print.
// The expanded accordion can select the original on high-density displays.
export const coverSizes = '(max-width: 760px) 72vw, min(36vw, 51svh)';

export function posterCover(image, original, width = 1170) {
    return { image, imageSrcSet: `${image} 720w, ${original} ${width}w` };
}

export function canWarmMedia() {
    const network = navigator.connection;
    return !document.hidden && !network?.saveData &&
        !['slow-2g', '2g', '3g'].includes(network?.effectiveType);
}

export function warmSheet(sheet) {
    if (!sheet?.src || !canWarmMedia()) return;
    const image = new Image();
    image.fetchPriority = 'low';
    if (sheet.sizes) image.sizes = sheet.sizes;
    if (sheet.srcSet) image.srcset = sheet.srcSet;
    image.src = sheet.src;
}
