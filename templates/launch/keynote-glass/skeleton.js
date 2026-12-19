/**
 * Everything you normally edit for `keynote-glass`: copy and beat times.
 * Type sizes itself to the frame, so a longer headline simply gets smaller.
 * Wall colours are CSS variables at the top of index.html.
 */
export const SKELETON = {
  duration: 12,
  keyframes: [0.7, 2.8, 4.5, 6.5, 7.9, 11.2],

  brand: 'vibe-motion',
  headline: 'Video, compiled.',
  subheadline: 'HTML in, 60 fps MP4 out. No timeline to drag.',

  /** One to four. Each gets its own wall and its own piece of glass. */
  metrics: [
    { value: '60', label: 'frames a second', note: 'Seek to any of them and get the same pixels.' },
    { value: '0', label: 'API keys', note: 'The coding agent you already use does the thinking.' },
    { value: '8', label: 'templates', note: 'Copy one out. It is yours, MIT.' }
  ],

  command: 'npx skills add Transcendo/vibe-motion',
  footerTag: 'transcendo.github.io/vibe-motion',

  /** Seconds at which each part starts to arrive. */
  beats: { headline: 0, metrics: 3.2, command: 8.6 }
};
