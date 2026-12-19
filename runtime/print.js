/**
 * Type that is real text and also repeats to the pixel.
 *
 * Chrome antialiases moving DOM text a little differently depending on the frame before it, so a
 * frame reached by seeking backwards is not quite the frame reached by playing. A 2D canvas drawn
 * in software from a blank page has no such memory. Each line here is both: a DOM element that the
 * linter measures and a screen reader reads, and the same line painted on a canvas above it.
 */
export function createPrinter(canvas, { family, weight = 700 }) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const layer = document.createElement('div');
  canvas.before(layer);
  const lines = [];
  const pen = document.createElement('canvas').getContext('2d');

  const font = (line, size) => `${line.weight ?? weight} ${size}px ${line.family ?? family}`;

  /** Metrics of a text at size 1: advance width, cap height and the depth of its descenders. */
  function measure(text, style = {}) {
    pen.font = font(style, 100);
    pen.letterSpacing = `${(style.tracking ?? 0) * 100}px`;
    const m = pen.measureText(text);
    const cap = pen.measureText('H').actualBoundingBoxAscent / 100;
    return {
      width: m.width / 100 - (style.tracking ?? 0),
      cap,
      drop: Math.max(0, m.actualBoundingBoxDescent / 100),
      ascent: m.fontBoundingBoxAscent / 100,
      descent: m.fontBoundingBoxDescent / 100
    };
  }

  /** Register a line. style: { family, weight, tracking (em), bleed: may leave the frame }. */
  function line(text, style = {}) {
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;left:0;top:0;white-space:pre;visibility:hidden';
    if (style.bleed) el.dataset.allowBleed = '';
    layer.append(el);
    const made = { ...style, el, text: null };
    setText(made, text);
    lines.push(made);
    return made;
  }

  function setText(line, text) {
    if (line.text === text) return line;
    line.text = text;
    line.el.textContent = text;
    Object.assign(line, measure(text, line));
    return line;
  }

  /** Paint a line with its baseline starting at (x, y), turned by `angle` radians about that point. */
  function paint(line, x, y, size, color, { align = 0, angle = 0, to = ctx } = {}) {
    if (!line.text || size <= 0) return;
    to.save();
    to.font = font(line, size);
    to.letterSpacing = `${(line.tracking ?? 0) * size}px`;
    to.fillStyle = color;
    to.translate(x, y);
    if (angle) to.rotate(angle);
    to.fillText(line.text, -align * line.width * size, 0);
    to.restore();
  }

  /**
   * Put the DOM twin of a line where the picture shows it. `bend` is [sideways step, height] of one
   * unit down the surface the line is printed on, for type on something that leans or folds.
   */
  function place(line, x, y, size, color, { align = 0, angle = 0, bend = null } = {}) {
    if (!line.text || size <= 0) return;
    const shift = -align * line.width * size;
    const lead = line.cap + 0.24;
    const rise = (line.ascent + (lead - line.ascent - line.descent) / 2) * size;
    line.el.style.cssText =
      `position:absolute;white-space:pre;visibility:visible;color:${color};left:${x + shift}px;top:${y - rise}px;` +
      `font:${font(line, size)};line-height:${lead * size}px;letter-spacing:${(line.tracking ?? 0) * size}px;` +
      (angle || bend ? `transform-origin:${-shift}px ${rise}px;` : '') +
      (bend ? `transform:matrix(1,0,${bend[0]},${bend[1]},0,0);` : angle ? `transform:rotate(${angle}rad);` : '');
  }

  function print(line, x, y, size, color, options) {
    paint(line, x, y, size, color, options);
    place(line, x, y, size, color, options);
  }

  /** Start a frame: one flat colour, no type. */
  function clear(color) {
    for (const { el } of lines) el.style.visibility = 'hidden';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  return { ctx, clear, line, setText, print, paint, place, measure };
}
