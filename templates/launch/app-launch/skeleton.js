/**
 * Everything you normally edit for `app-launch`: your screenshot, what to lift out of it, the words.
 */
export const SKELETON = {
  /** '16:9' or '9:16'. */
  format: '16:9',
  duration: 15,
  keyframes: [0.5, 2.8, 4.9, 6.8, 10.6, 14],

  /** Your screenshot, next to this file: './screen.png'. Leave it null for the made-up demo app. */
  screen: null,

  name: 'Dawnlog',
  tagline: 'The field notebook that listens.',

  /** One to four. `focus` is the piece to lift out: [x, y, width, height] in shares of the screenshot. */
  features: [
    { title: 'It hears every bird.', focus: [0.195, 0.145, 0.488, 0.4375] },
    { title: 'It knows who is singing.', focus: [0.699, 0.145, 0.2735, 0.811] },
    { title: 'It keeps the whole dawn.', focus: [0.195, 0.6075, 0.488, 0.349] }
  ],

  action: 'dawnlog.example',
  note: 'Free for your first hundred birds.',

  /** One flat wall per part, and the ink printed on it. Features take turns with the middle ones. */
  walls: {
    open: ['#FF8A5B', '#13203B'],
    features: [['#FFC93C', '#13203B'], ['#2F4BFF', '#FFFFFF'], ['#9FE0C0', '#0D3B2C'], ['#FF8A5B', '#13203B']],
    apart: ['#FFB3C7', '#13203B'],
    action: ['#FFF4E0', '#13203B']
  },
  /**
   * `body` is the material of the slab, `socket` the flat inside you see where a piece came out.
   * `corner` rounds the lifted pieces: match the cards in your design, as a share of the screenshot's shorter side.
   */
  slab: { body: '#F2EADB', socket: '#FF5A36', corner: 0.02 },

  /** Seconds at which each part begins. The music runs at 128 beats a minute, so a bar is 1.875 s. */
  beats: { open: 0, features: 3.75, apart: 9.375, action: 11.25 }
};
