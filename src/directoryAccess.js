// This is a per-tab browsing preference. Keep the current page working even
// in a browser that blocks session storage.
const key = 'portfolio:reached-footer:v1';
let unlocked = false;
try { unlocked = sessionStorage.getItem(key) === '1'; } catch {}
const listeners = new Set();

export const canJumpFromDirectory = () => unlocked;
export function subscribeToDirectory(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}
export function unlockDirectory() {
    if (unlocked) return;
    unlocked = true;
    try { sessionStorage.setItem(key, '1'); } catch {}
    listeners.forEach(listener => listener());
}
