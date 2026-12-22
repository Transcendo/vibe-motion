/**
 * Set a text as large as it goes inside a box, trying every sensible line break.
 * Chinese and Japanese have no spaces to break at, so the browser finds the words.
 */
export const CJK = /[\u3000-\u9fff\uac00-\ud7af\uf900-\uffef]/;

export function wordsOf(text, split = /(?<=\s)/) {
  if (!CJK.test(text)) return text.split(split);
  return [...new Intl.Segmenter('zh', { granularity: 'word' }).segment(text)].reduce((out, w) => {
    // Punctuation and spaces stay with the word before them.
    if (out.length && !w.isWordLike) out[out.length - 1] += w.segment;
    else out.push(w.segment);
    return out;
  }, []);
}

/** Every way of breaking `words` into `n` lines, keeping the widest line as short as possible. */
function breakInto(words, n, width) {
  if (n === 1) return [words.join('')];
  let best = null;
  for (let i = 1; i <= words.length - n + 1; i++) {
    const rows = [words.slice(0, i).join(''), ...breakInto(words.slice(i), n - 1, width)];
    const worst = Math.max(...rows.map((r) => width(r.trimEnd())));
    if (!best || worst < best.worst) best = { rows, worst };
  }
  return best.rows;
}

/**
 * `measure` is the one from createPrinter. Returns { rows, size, step, height }: the lines, the type
 * size, the distance between baselines, and how tall the block is from cap height to last baseline.
 */
export function fitText(measure, text, { w, h, max = 2000, lines = 4, lead = 0.96, tracking = -0.045, weight }) {
  const wide = CJK.test(text);
  const style = { tracking: wide ? tracking / 3 : tracking, weight };
  const gap = wide ? Math.max(lead, 1.14) : lead;
  const { cap, drop } = measure(text, style);
  const words = wordsOf(text);
  const width = (row) => measure(row, style).width;
  let best = null;
  for (let n = 1; n <= Math.min(lines, words.length); n++) {
    const rows = breakInto(words, n, width).map((r) => r.trimEnd());
    const size = Math.min(max, w / Math.max(...rows.map(width)), h / (cap + (n - 1) * gap));
    // One more line has to earn its place.
    if (!best || size > best.size * 1.03) best = { rows, size };
  }
  const { rows, size } = best;
  return { rows, size, style, cap: cap * size, step: gap * size, height: (cap + (rows.length - 1) * gap) * size, drop: drop * size };
}
