// Scrub the whole loop in seconds. Distances in model.js are in millimetres.
// The example is a stylised cutaway, not a fabrication drawing.
export const SKELETON = {
  duration: 12,
  keyframes: [0.38, 2.56, 4.83, 6.23, 8.27, 10.4],
  beats: { press: 0.56, lift: 1.2, open: 2.6, macro: 5.36, close: 8.7, return: 10.35 },
  palette: {
    key: '#ff541a',
    mark: '#fff9e5',
    shell: '#f4f0df',
    stem: '#ff6421',
    base: '#233040',
    inset: '#101a29',
    brass: '#e69b44',
    steel: '#d0d9e7',
    field: '#abb8c7',
    neighbours: '#d3d7dc'
  },
  spokes: 8, // Number of arms on the keycap inlay
  turns: 7, // Spring turns
  travel: 1.45, // Key travel, 0–1.6 mm
  spread: 1, // Exploded spacing, 0.9–1.25
  tilt: 62 // Angle of the exploded stack on screen, in degrees
};
