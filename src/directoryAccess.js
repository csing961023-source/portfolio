// Unlock for this document only. A reload starts a new visit.
let unlocked = false;
const listeners = new Set();

export const canJumpFromDirectory = () => unlocked;
export function subscribeToDirectory(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}
export function unlockDirectory() {
    if (unlocked) return;
    unlocked = true;
    listeners.forEach(listener => listener());
}
