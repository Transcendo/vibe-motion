// The camera follows the red koi, widens to the school, then dives through the sun.
// Keep the seal to two glyphs. Use an empty array to omit it.
export const SKELETON = {
  title: '洄',
  credit: 'VIBE MOTION',
  seal: ['归', '舟'],
  duration: 18,
  keyframes: [1.62, 4.69, 6.34, 8.18, 11.84, 16.93],
  beats: { turn: 2.38, pair: 4.48, night: 8.91, dive: 12.52, land: 13.94, title: 14.55 },
  seed: 20261219,
  fishLength: 423,
  shoal: 528, // 0–1800 swimmers spread across four currents
  sun: '#dc3215',
  // Five bands of pigment from one edge of the fish to the other.
  vermilion: ['#901927', '#de3319', '#ff6321', '#f04216', '#981122'],
  ink: ['#061621', '#19333d', '#344950', '#132835', '#071925']
};
