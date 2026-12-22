/**
 * A tiny external store over localStorage, for React's useSyncExternalStore.
 * If the browser blocks storage (private mode, policy), values live in memory
 * so the form still works, it just will not survive a reload.
 */
const listeners = new Set<() => void>();
const memory = new Map<string, string>();

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function readStored(key: string): string | null {
  try {
    const value = window.localStorage.getItem(key);
    if (value !== null) return value;
  } catch {
    // Storage is blocked: fall back to memory below.
  }
  return memory.get(key) ?? null;
}

export function writeStored(key: string, value: string): void {
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage is full or blocked: the in-memory copy keeps the form working.
  }
  for (const listener of listeners) listener();
}
