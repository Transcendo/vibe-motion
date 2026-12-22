/** Words on canvases. The stage prints them on the keys, the case and the floor. */
import { SKELETON as S } from './skeleton.js';

const SANS = '"Helvetica Neue", Helvetica, Inter, Arial, sans-serif';
const MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, "JetBrains Mono", Consolas, monospace';

export function label(text, { width, height, size, track, x = 0 }) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const pen = canvas.getContext('2d');
  pen.font = `700 ${size}px ${SANS}`;
  pen.letterSpacing = `${track}px`;
  pen.fillText(text, x, height / 2 + size * 0.34);
  return canvas;
}

/** The words next to the pad, as far as they have been typed at beat b. */
const sheet = Object.assign(document.createElement('canvas'), { width: 4000, height: 2080 });
export const typed = (b) => {
  const { name, line, command } = S.type;
  const count = (n, { at, step }) => Math.max(0, Math.min(n, Math.floor((b - at) / step + 1e-6) + 1));
  const words = line.text.join(' ').split(' ').length;
  return [count(name.text.length, name), count(words, line), count(command.text.length, command)];
};
export function type([letters, words, keys]) {
  const { name, line, command } = S.type;
  const pen = sheet.getContext('2d');
  pen.clearRect(0, 0, sheet.width, sheet.height);
  const write = (text, y, font, track, x = 0) => {
    pen.font = font;
    pen.letterSpacing = `${track}px`;
    pen.fillText(text, x, y);
  };
  // As wide as the sheet, in whichever of the fonts this computer has.
  pen.font = `700 800px ${SANS}`;
  pen.letterSpacing = '-34px';
  const k = Math.min(1.02, 3990 / pen.measureText(name.text).width);
  write(name.text.slice(0, letters), 575, `700 ${800 * k}px ${SANS}`, -34 * k);
  let left = words;
  line.text.forEach((row, i) => {
    const all = row.split(' ');
    write(all.slice(0, Math.max(0, left)).join(' '), 1000 + i * 164, `500 133px ${SANS}`, -2.6, 8);
    left -= all.length;
  });
  if (keys) write(command.text.slice(0, keys), 1905, `600 84px ${MONO}`, 0, 8);
  return sheet;
}
