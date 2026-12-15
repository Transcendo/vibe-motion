/**
 * Episodic scene skeleton — directly compatible with SoulReel scene script JSON beats.
 */
export const SKELETON = {
  duration: 12,
  keyframes: [1.0, 3.6, 6.4, 9.2, 11.2],
  episodeTag: 'EPISODE 01 · DORM ROOM 402 · 07:54 AM',
  sceneTitle: 'Six Minutes Before the 8 AM Lecture',
  characters: {
    lin: { name: 'Lin', role: 'CS Senior', color: '#38bdf8', x: 520 },
    zhou: { name: 'Zhou', role: 'Roommate', color: '#fb923c', x: 1400 }
  },
  lines: [
    {
      start: 0.4,
      end: 3.2,
      speaker: 'lin',
      mood: 'panic',
      text: 'Why did my alarm ring in my dream as background music?!'
    },
    {
      start: 3.3,
      end: 6.2,
      speaker: 'zhou',
      mood: 'calm',
      text: 'Relax. Attendance check only takes thirty seconds.'
    },
    {
      start: 6.3,
      end: 9.0,
      speaker: 'lin',
      mood: 'shock',
      text: 'Wait — thirty seconds left, or starts in thirty seconds?!'
    },
    {
      start: 9.1,
      end: 11.8,
      speaker: 'zhou',
      mood: 'smug',
      text: 'Good news: the professor just posted in group chat. Wrong classroom.'
    }
  ]
};
