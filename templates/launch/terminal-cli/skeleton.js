/**
 * Everything you normally edit for `terminal-cli`.
 * Type sizes itself to the frame. Keep `command` lines and `facts` short: they are shouted.
 */
export const SKELETON = {
  duration: 10,
  keyframes: [0.5, 1.9, 4.2, 6.5, 7.35, 9.4],

  /** One entry per line on screen. */
  command: ['$ npx', 'vibe-motion', 'render', 'scene.html'],

  /** What the tool reports, one full-width band each. Two to four. */
  facts: ['1920×1080', '60 fps', '600 frames'],

  /** How many frames the render fills the screen with. 100 to 900 looks best. */
  frames: 600,

  /** The last frame of the film. */
  output: 'launch.mp4',
  outputNote: 'Every frame rendered, checked and written.',

  /** Seconds at which each part begins. */
  beats: { type: 0, facts: 2.45, render: 4.5, output: 7.8 }
};
