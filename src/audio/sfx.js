// Pure audio-kit SFX recipe table for Colbdysseus (Node-safe, zero deps).

export const COLBY_SFX = {
  oar_swing: (v) => {
    v({ src: 'noise', dur: 0.16, gain: 0.2, att: 0.006, f: 1, filters: [{ type: 'bp', f: [1200, 380], q: 1.1 }] });
    v({ src: 'triangle', dur: 0.12, gain: 0.12, att: 0.005, f: [260, 140] });
  },
  hit_light: (v) => {
    v({ src: 'sine', dur: 0.12, gain: 0.34, att: 0.002, f: [220, 68] });
    v({ src: 'noise', dur: 0.07, gain: 0.18, att: 0.002, f: 1, filters: [{ type: 'lp', f: 1800, q: 0.7 }] });
  },
  hit_heavy: (v) => {
    v({ src: 'saw', dur: 0.24, gain: 0.3, att: 0.003, f: [170, 48], filters: [{ type: 'lp', f: 900, q: 0.9 }] });
    v({ src: 'noise', dur: 0.14, gain: 0.24, att: 0.002, f: 1, filters: [{ type: 'lp', f: 1400, q: 0.8 }] });
  },
  dodge: (v) => {
    v({ src: 'noise', dur: 0.18, gain: 0.18, att: 0.01, f: 1, filters: [{ type: 'bp', f: [800, 2200], q: 1.2 }] });
    v({ src: 'sine', dur: 0.15, gain: 0.14, f: [340, 620] });
  },
  jump: (v) => {
    v({ src: 'triangle', dur: 0.18, gain: 0.24, f: [210, 560] });
    v({ src: 'square', dur: 0.14, gain: 0.08, f: [310, 720], filters: [{ type: 'lp', f: 2400, q: 0.7 }] });
  },
  flight: (v) => {
    v({ src: 'noise', dur: 0.24, gain: 0.14, att: 0.02, f: 1, filters: [{ type: 'bp', f: [600, 1400], q: 1.0 }] });
    v({ src: 'sine', dur: 0.2, gain: 0.12, f: [440, 660] });
  },
  grapple: (v) => {
    v({ src: 'saw', dur: 0.14, gain: 0.2, f: [520, 1240], filters: [{ type: 'bp', f: 1800, q: 1.2 }] });
    v({ src: 'noise', t: 0.06, dur: 0.08, gain: 0.16, f: 1, filters: [{ type: 'hp', f: 2200, q: 0.8 }] });
  },
  valve_turn: (v) => {
    v({ src: 'saw', dur: 0.25, gain: 0.22, att: 0.01, f: [140, 190], filters: [{ type: 'bp', f: 650, q: 1.8 }] });
    v({ src: 'sine', t: 0.18, dur: 0.18, gain: 0.24, f: [520, 780] });
  },
  egg_bell: (v, { arp: a }) => {
    a(v, [72, 79, 84, 91], 0.045, { src: 'sine', dur: 0.42, gain: 0.24 });
    v({ src: 'triangle', dur: 0.5, gain: 0.18, f: 523.25 });
  },
  roar: (v) => {
    v({ src: 'saw', dur: 0.55, gain: 0.26, att: 0.03, f: [145, 72], fm: { ratio: 1.5, depth: 36 }, filters: [{ type: 'lp', f: 780, q: 1.0 }] });
    v({ src: 'noise', dur: 0.45, gain: 0.16, att: 0.04, f: 1, filters: [{ type: 'bp', f: 420, q: 0.9 }] });
  },
  spit: (v) => {
    v({ src: 'sine', dur: 0.22, gain: 0.2, f: [620, 180] });
    v({ src: 'noise', dur: 0.18, gain: 0.15, f: 1, filters: [{ type: 'bp', f: [1600, 600], q: 1.4 }] });
  },
  whirlpool_gulp: (v) => {
    v({ src: 'sine', dur: 0.45, gain: 0.28, att: 0.04, f: [180, 58] });
    v({ src: 'noise', dur: 0.42, gain: 0.2, att: 0.04, f: 1, filters: [{ type: 'lp', f: [950, 260], q: 1.2 }] });
  },
  splash: (v) => {
    v({ src: 'noise', dur: 0.34, gain: 0.24, att: 0.01, f: 1, filters: [{ type: 'bp', f: [2400, 480], q: 0.9 }] });
  },
  siren_pulse: (v) => {
    v({ src: 'sine', dur: 0.36, gain: 0.2, att: 0.02, f: [780, 520, 860] });
  },
  memorial_chime: (v, { arp: a }) => {
    a(v, [64, 71, 76, 83], 0.09, { src: 'sine', dur: 0.5, gain: 0.22 });
  },
  crab_skitter: (v, { arp: a }) => {
    a(v, [74, 77, 74, 81], 0.035, { src: 'triangle', dur: 0.06, gain: 0.18 });
  },
  ally_call: (v, { arp: a }) => {
    a(v, [67, 72, 76, 79], 0.055, { src: 'triangle', dur: 0.18, gain: 0.24 });
  },
  cunning_slow: (v) => {
    v({ src: 'sine', dur: 0.42, gain: 0.24, f: [880, 220] });
    v({ src: 'triangle', dur: 0.42, gain: 0.15, f: [440, 110] });
  },
  flare_blast: (v) => {
    v({ src: 'saw', dur: 0.45, gain: 0.28, f: [240, 62], filters: [{ type: 'lp', f: [2200, 320], q: 0.8 }] });
    v({ src: 'noise', dur: 0.38, gain: 0.26, f: 1, filters: [{ type: 'lp', f: 1600, q: 0.7 }] });
  },
  pickup_crab: (v, { arp: a }) => a(v, [72, 76, 79, 84], 0.05, { src: 'triangle', dur: 0.16, gain: 0.26 }),
  pickup_cap: (v, { arp: a }) => a(v, [79, 84], 0.04, { src: 'sine', dur: 0.11, gain: 0.24 }),
  muse_ode: (v, { arp: a }) => a(v, [69, 73, 76, 81, 85], 0.07, { src: 'triangle', dur: 0.28, gain: 0.22 }),
  gift_unlock: (v, { arp: a }) => a(v, [64, 68, 71, 76, 80, 83], 0.06, { src: 'triangle', dur: 0.26, gain: 0.25 }),
  hurt: (v) => {
    v({ src: 'saw', dur: 0.28, gain: 0.24, f: [360, 95], filters: [{ type: 'lp', f: 1400, q: 0.9 }] });
    v({ src: 'noise', dur: 0.12, gain: 0.14, f: 1 });
  },
  ui_tick: (v) => v({ src: 'sine', dur: 0.06, gain: 0.18, f: [540, 720] }),
  victory: (v, { arp: a }) => a(v, [67, 71, 74, 79, 83, 86, 91], 0.075, { src: 'triangle', dur: 0.36, gain: 0.26 }),
};
