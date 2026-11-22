// Pure audio-kit music suite (10 tracks covering title, 6 levels, 2 bosses, home & victory).
// Every bar strictly equals 16 sixteenth steps. Node-safe.
import { jingle } from '../kits/audio-kit/index.js';

export const SONGS = {
  title: {
    bpm: 118,
    bars: 4,
    loop: true,
    channels: {
      lead: {
        wave: 'pulse', duty: 0.25, vel: 0.24, gate: 0.85, sus: 0.5,
        pat: [
          'E4:4 G4:4 B4:4 E5:4',
          'D5:4 B4:4 G4:4 A4:4',
          'C5:4 E5:4 D5:4 B4:4',
          'A4:4 B4:4 E4:8',
        ],
      },
      bass: {
        wave: 'tri', vel: 0.34, gate: 0.9, sus: 0.7,
        pat: [
          'E3:4 .:4 B2:4 .:4',
          'G2:4 .:4 D3:4 .:4',
          'C3:4 .:4 G3:4 .:4',
          'A2:4 B2:4 E3:8',
        ],
      },
    },
    drums: {
      vel: 0.22,
      pat: ['k.h.s.h.k.h.s.h.', 'k.h.s.h.k.h.s.h.', 'k.h.s.h.k.h.s.h.', 'k.h.s.h.K.S.k.s.'],
    },
  },
  harbor: {
    bpm: 126,
    bars: 4,
    loop: true,
    channels: {
      lead: {
        wave: 'pulse', duty: 0.25, vel: 0.22, gate: 0.8, sus: 0.45,
        pat: [
          'G4:2 B4:2 D5:4 G5:4 D5:4',
          'E5:4 C5:4 A4:4 D5:4',
          'G4:2 B4:2 D5:4 F#5:4 D5:4',
          'E5:4 D5:4 G4:8',
        ],
      },
      bass: {
        wave: 'tri', vel: 0.32, gate: 0.9, sus: 0.7,
        pat: [
          'G2:4 .:4 D3:4 .:4',
          'C3:4 .:4 D3:4 .:4',
          'G2:4 .:4 B2:4 .:4',
          'C3:4 D3:4 G2:8',
        ],
      },
    },
    drums: {
      vel: 0.24,
      pat: ['K.h.S.h.K.h.S.h.', 'K.h.S.h.K.h.S.h.', 'K.h.S.h.K.h.S.h.', 'K.h.S.h.K.S.k.s.'],
    },
  },
  terminal: {
    bpm: 132,
    bars: 4,
    loop: true,
    channels: {
      lead: {
        wave: 'pulse', duty: 0.5, vel: 0.22, gate: 0.75, sus: 0.4,
        pat: [
          'A4:4 C5:2 A4:2 E5:4 C5:4',
          'D5:4 F5:2 D5:2 E5:4 B4:4',
          'A4:4 C5:2 E5:2 G5:4 E5:4',
          'D5:4 B4:4 A4:8',
        ],
      },
      bass: {
        wave: 'tri', vel: 0.35, gate: 0.85, sus: 0.65,
        pat: [
          'A2:2 .:2 A2:2 .:2 E3:4 .:4',
          'D3:2 .:2 D3:2 .:2 E3:4 .:4',
          'A2:2 .:2 C3:2 .:2 G2:4 .:4',
          'D3:4 E3:4 A2:8',
        ],
      },
    },
    drums: {
      vel: 0.28,
      pat: ['k.h.s.h.k.h.s.h.', 'k.h.s.h.k.k.s.h.', 'k.h.s.h.k.h.s.h.', 'k.h.s.k.s.s.k.s.'],
    },
  },
  bridge: {
    bpm: 96,
    bars: 4,
    loop: true,
    channels: {
      lead: {
        wave: 'tri', vel: 0.25, gate: 0.9, sus: 0.65,
        pat: [
          'D5:4 A4:4 F4:4 A4:4',
          'G4:4 Bb4:4 A4:8',
          'C5:4 G4:4 E4:4 G4:4',
          'A4:4 E4:4 D4:8',
        ],
      },
      bass: {
        wave: 'tri', vel: 0.3, gate: 0.92, sus: 0.75,
        pat: [
          'D3:8 A2:8',
          'G2:8 D3:8',
          'C3:8 G2:8',
          'A2:8 D3:8',
        ],
      },
    },
    drums: {
      vel: 0.16,
      pat: ['k...h...s...h...', 'k...h...s...h...', 'k...h...s...h...', 'k...h...s.......'],
    },
  },
  forge: {
    bpm: 136,
    bars: 4,
    loop: true,
    channels: {
      lead: {
        wave: 'pulse', duty: 0.25, vel: 0.24, gate: 0.75, sus: 0.4,
        pat: [
          'E4:2 G4:2 B4:4 E5:4 D5:4',
          'C5:2 B4:2 A4:4 B4:4 G4:4',
          'E4:2 G4:2 A4:4 C5:4 B4:4',
          'F#4:4 B4:4 E4:8',
        ],
      },
      bass: {
        wave: 'tri', vel: 0.36, gate: 0.85, sus: 0.6,
        pat: [
          'E2:2 E2:2 G2:4 B2:4 E3:4',
          'C3:2 C3:2 A2:4 B2:4 G2:4',
          'E2:2 E2:2 A2:4 C3:4 B2:4',
          'B2:4 F#2:4 E2:8',
        ],
      },
    },
    drums: {
      vel: 0.28,
      pat: ['K.h.S.h.K.K.S.h.', 'K.h.S.h.K.h.S.h.', 'K.h.S.h.K.K.S.h.', 'K.h.S.K.S.S.K.S.'],
    },
  },
  marsh: {
    bpm: 108,
    bars: 4,
    loop: true,
    channels: {
      lead: {
        wave: 'pulse', duty: 0.125, vel: 0.2, gate: 0.88, sus: 0.55,
        pat: [
          'F#4:4 A4:4 C#5:4 B4:4',
          'A4:4 F#4:4 E4:8',
          'D4:4 F#4:4 A4:4 G#4:4',
          'F#4:4 C#4:4 F#4:8',
        ],
      },
      bass: {
        wave: 'tri', vel: 0.32, gate: 0.9, sus: 0.7,
        pat: [
          'F#2:8 C#3:8',
          'D3:8 A2:8',
          'B2:8 E3:8',
          'C#3:8 F#2:8',
        ],
      },
    },
    drums: {
      vel: 0.2,
      pat: ['k.h...h.s.h...h.', 'k.h...h.s.h.t...', 'k.h...h.s.h...h.', 'k.h.t.h.s.......'],
    },
  },
  boss_beast: {
    bpm: 148,
    bars: 4,
    loop: true,
    channels: {
      lead: {
        wave: 'pulse', duty: 0.25, vel: 0.26, gate: 0.8, sus: 0.45,
        pat: [
          'D5:2 F5:2 A5:4 D5:2 F5:2 Bb5:4',
          'A5:2 G5:2 F5:4 E5:4 C#5:4',
          'D5:2 F5:2 A5:4 C6:4 A5:4',
          'G5:4 E5:4 D5:8',
        ],
      },
      bass: {
        wave: 'tri', vel: 0.38, gate: 0.88, sus: 0.65,
        pat: [
          'D3:2 D3:2 A2:4 D3:2 D3:2 Bb2:4',
          'A2:2 A2:2 G2:4 A2:4 C#3:4',
          'D3:2 D3:2 F3:4 C3:4 A2:4',
          'G2:4 A2:4 D3:8',
        ],
      },
    },
    drums: {
      vel: 0.32,
      pat: ['K.K.S.h.K.K.S.h.', 'K.h.S.K.K.h.S.h.', 'K.K.S.h.K.K.S.t.', 'K.h.S.K.S.S.K.S.'],
    },
  },
  boss_maw: {
    bpm: 144,
    bars: 4,
    loop: true,
    channels: {
      lead: {
        wave: 'pulse', duty: 0.5, vel: 0.24, gate: 0.82, sus: 0.45,
        pat: [
          'C5:2 Eb5:2 G5:4 C5:2 Eb5:2 Ab5:4',
          'G5:2 F5:2 Eb5:4 D5:4 B4:4',
          'C5:2 Eb5:2 G5:4 Bb5:4 G5:4',
          'F5:4 D5:4 C5:8',
        ],
      },
      bass: {
        wave: 'tri', vel: 0.38, gate: 0.88, sus: 0.7,
        pat: [
          'C3:2 C3:2 G2:4 C3:2 C3:2 Ab2:4',
          'G2:2 G2:2 F2:4 G2:4 B2:4',
          'C3:2 C3:2 Eb3:4 Bb2:4 G2:4',
          'F2:4 G2:4 C3:8',
        ],
      },
    },
    drums: {
      vel: 0.3,
      pat: ['K.h.S.h.K.K.S.h.', 'K.h.S.t.K.h.S.h.', 'K.h.S.h.K.K.S.t.', 'K.K.S.K.S.S.K.S.'],
    },
  },
  home: {
    bpm: 130,
    bars: 4,
    loop: true,
    channels: {
      lead: {
        wave: 'pulse', duty: 0.25, vel: 0.24, gate: 0.82, sus: 0.5,
        pat: [
          'G4:2 B4:2 D5:4 G5:4 B5:4',
          'A5:4 F#5:4 D5:4 A4:4',
          'B4:4 D5:4 G5:4 E5:4',
          'D5:4 F#5:4 G5:8',
        ],
      },
      bass: {
        wave: 'tri', vel: 0.34, gate: 0.9, sus: 0.7,
        pat: [
          'G2:4 .:4 D3:4 .:4',
          'D3:4 .:4 A2:4 .:4',
          'G2:4 B2:4 C3:4 .:4',
          'D3:4 D2:4 G2:8',
        ],
      },
    },
    drums: {
      vel: 0.24,
      pat: ['K.h.S.h.K.h.S.h.', 'K.h.S.h.K.h.S.h.', 'K.h.S.h.K.h.S.h.', 'K.h.S.h.K.S.k.s.'],
    },
  },
  victory: jingle('G4:2 B4:2 D5:4 G5:4 B5:4 D6:8 G6:8', {
    bpm: 144,
    wave: 'pulse',
    duty: 0.25,
    vel: 0.28,
    bass: ['G2:4 B2:4 D3:4 G3:4', 'D3:4 G3:4 G2:8'],
  }),
};
