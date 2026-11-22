// Deterministic Mulberry32 PRNG (Node-safe, zero dependencies).
export function createRng(seed = 1) {
  let s = (Number(seed) >>> 0) || 1;
  const next = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int(lo, hi) {
      const a = Math.ceil(lo), b = Math.floor(hi);
      return a + Math.floor(next() * (b - a + 1));
    },
    range(lo, hi) {
      return lo + next() * (hi - lo);
    },
    pick(arr) {
      if (!arr || !arr.length) return undefined;
      return arr[Math.floor(next() * arr.length)];
    },
    state() {
      return s >>> 0;
    },
  };
}
