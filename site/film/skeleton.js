/**
 * One take, no cuts, and it loops. Sixteen bars at 128 beats a minute.
 *
 * A film turns out to be a keycap. The camera goes round the pad and into every key, takes the
 * middle switch apart, falls through its spring, and comes out in the film it started from.
 * All times are in beats.
 */
const BEAT = 60 / 128;

export const SKELETON = {
  duration: 64 * BEAT,
  keyframes: [2.8, 5, 6.8, 8.2, 9.6, 11, 12.7, 14.7, 16.2, 18.2, 19.4, 20.1, 27.4],
  beat: BEAT,

  /**
   * Left to right, back to front. The camera arrives at `visit`, when the film is at second `from`.
   * The middle film is the way in and the way out, so it has its own clock, below.
   */
  keys: [
    { id: 'app-launch', visit: 16.9, from: 9.85 },
    { id: 'terminal-cli', visit: 19.9, from: 2.55 },
    { id: 'sitcom-dialogue', visit: 22.9, from: 7.2 },
    { id: 'keynote-glass', visit: 13.9, from: 5.3 },
    { id: 'hui' },
    { id: 'swiss-grid', visit: 26, from: 3.15 },
    { id: 'true-diffusion', visit: 8, from: 9.55 },
    { id: 'switch-3d', visit: 34, from: 2.65 },
    { id: 'receipt-ticker', visit: 28.9, from: 0 }
  ],
  koi: { opens: 5, hit: 8.35 },

  /** The middle key goes down at `hit`. The take runs into its own beginning at `seam`. */
  hit: 37,
  seam: 46,

  /** Which key goes down on which beat: once while we look at the pad, once for every letter of the name. */
  presses: [[0, 4.5], [8, 5], [2, 5.5], [7, 6], [5, 6.5], [1, 7], [3, 7.5], [6, 8.25]],
  spell: [6, 3, 0, 1, 2, 5, 8, 7, 4, 3, 5],

  type: {
    name: { text: 'vibe-motion', at: 49.5, step: 0.125 },
    line: { text: ['Video templates you copy, own', 'and hand to your coding agent.'], at: 51, step: 0.25 },
    command: { text: 'npx skills add Transcendo/vibe-motion', at: 53.75, step: 0.0625 }
  },

  palette: {
    ground: '#1C35F2',
    case: '#F3EFE4',
    plate: '#131A33',
    cap: '#F7F4EC',
    shell: '#F3EFE4',
    stem: '#FFC91F',
    base: '#FF4A1C',
    brass: '#F0A33C',
    steel: '#D4DAE6',
    chalk: '#FFFFFF'
  }
};
