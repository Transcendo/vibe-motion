/**
 * The film about vibe-motion, made of the nine templates themselves, running live.
 * Music at 128 beats a minute: a bar is 1.875 s and every cut sits on a beat.
 */
const BAR = 1.875;

export const SKELETON = {
  duration: 14 * BAR,
  keyframes: [0.3, 3.2, 5.3, 8.8, 13.6, 17.8, 25],

  /** The same scene with other words in it, one per beat. */
  names: ['Dawnlog', 'Ledgerly', '小票管家'],
  hook: 'Type your words.',

  /** Half a bar each: which template, from which second, and how it is labelled. */
  cuts: [
    { id: 'keynote-glass', from: 3.7 },
    { id: 'hui', from: 2.6 },
    { id: 'terminal-cli', from: 2.35 },
    { id: 'switch-3d', from: 3.2 },
    { id: 'swiss-grid', from: 3.55 },
    { id: 'true-diffusion', from: 7.4 },
    { id: 'sitcom-dialogue', from: 6.5 },
    { id: 'receipt-ticker', from: 7.5 }
  ],

  wall: 'Every frame is a function of time.',
  ask: { lead: 'Tell your agent:', line: 'Make a launch film for this repo with vibe-motion.' },
  end: { name: 'vibe-motion', command: 'npx skills add Transcendo/vibe-motion', note: 'Nine templates. Copy one, it is yours.' },

  beats: { hook: 0, cuts: 2 * BAR, wall: 6 * BAR, ask: 9.5 * BAR, end: 12 * BAR }
};
