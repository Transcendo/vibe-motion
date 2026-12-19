/**
 * Episodic scene skeleton, directly compatible with SoulReel scene script JSON beats.
 * Shots, cuts, word timing and acting are worked out from `lines`.
 */
export const SKELETON = {
  duration: 12,
  keyframes: [0.6, 2.9, 5.4, 8, 9.9, 11.6],
  episodeTag: 'Episode 1',
  sceneTitle: 'Six minutes to class.',
  /** What the clock on the wall says. */
  clock: '07:54',

  /**
   * Two or three characters. `color` fills the frame behind their close-ups, `x` is where they stand
   * in the wide shot. `look` is optional; without it each one is dressed from a default set.
   * hair: spiky | bob | beanie | curly
   */
  characters: {
    lin: { name: 'Lin', role: 'CS senior', color: '#FF5470', x: 520, look: { skin: '#F2B68C', hair: 'spiky', hairColor: '#17122B', shirt: '#2A3FD0', glasses: true } },
    zhou: { name: 'Zhou', role: 'Roommate', color: '#00A88F', x: 1400, look: { skin: '#E39A6B', hair: 'beanie', hairColor: '#FF7A1A', shirt: '#FFF6E5', glasses: false } }
  },

  /** mood: calm | panic | shock | smug. The last sentence of a line gets the cut-in. */
  lines: [
    { start: 1.5, end: 4.2, speaker: 'lin', mood: 'panic', text: 'My alarm was in my dream. As the soundtrack!' },
    { start: 4.2, end: 6.4, speaker: 'zhou', mood: 'calm', text: 'Relax. Roll call takes thirty seconds.' },
    { start: 6.4, end: 8.6, speaker: 'lin', mood: 'shock', text: 'Takes thirty? Or is in thirty?!' },
    { start: 8.6, end: 10.4, speaker: 'zhou', mood: 'smug', text: "Neither. It's Sunday." }
  ]
};
