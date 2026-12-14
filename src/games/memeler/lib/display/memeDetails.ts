/**
 * Which meme's details are open (`MemeDetails`), if any. A card deep in the swipe line
 * opens them, and the game screen shows them, so they share this small store instead
 * of passing callbacks down through the line.
 */
let openId: string | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function openMemeDetails(id: string): void {
  openId = id;
  emit();
}

export function closeMemeDetails(): void {
  if (openId !== null) {
    openId = null;
    emit();
  }
}

export function openMemeId(): string | null {
  return openId;
}

export function subscribeMemeDetails(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
