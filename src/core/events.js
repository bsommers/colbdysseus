// Lightweight synchronous pub/sub event bus (Node-safe).
export function createBus() {
  const listeners = new Map();
  return {
    on(type, fn) {
      let set = listeners.get(type);
      if (!set) { set = new Set(); listeners.set(type, set); }
      set.add(fn);
      return () => set.delete(fn);
    },
    off(type, fn) {
      const set = listeners.get(type);
      if (set) set.delete(fn);
    },
    emit(type, payload) {
      const set = listeners.get(type);
      if (!set) return;
      for (const fn of [...set]) fn(payload, type);
    },
    clear() {
      listeners.clear();
    },
  };
}
