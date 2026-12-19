/**
 * Everything you normally edit for `swiss-grid`.
 * Two short statements that answer each other, then two to four supporting points.
 */
export const SKELETON = {
  duration: 10,
  keyframes: [0.9, 2.7, 4.8, 6.35, 8, 9.6],

  indexCode: 'No. 01',
  dateStamp: 'MIT licensed',

  /** The last word of statement A slips off the grid. Statement B never moves. */
  statementA: 'Prompts drift.',
  statementB: 'Templates hold.',

  pillars: [
    { num: '1', title: 'Pure seek(t)', body: 'Every pixel is a function of time and nothing else.' },
    { num: '2', title: 'Any model', body: 'Claude, Codex, Gemini and DeepSeek start from the same floor.' },
    { num: '3', title: 'No API key', body: 'It runs inside the coding agent you already use.' }
  ],

  /** Seconds at which each part begins. */
  beats: { drift: 0, hold: 3.1, pillars: 6 }
};
