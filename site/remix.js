/**
 * A template as a page of its own, with some lines of its skeleton.js changed.
 *
 * `edits` is a Map (or a list of pairs) from a path such as 'features.0.title' to its new value.
 * The files stay as they are: an import map puts a module in front of skeleton.js that loads the
 * original and changes it. The result goes into an iframe's srcdoc.
 */
export function remix(html, base, edits, query) {
  const own = `${base}skeleton.js`;
  const lines = [...edits].map(([path, value]) => `put(S, ${JSON.stringify(path.split('.'))}, ${JSON.stringify(value)});`);
  const code = `import { SKELETON as S } from ${JSON.stringify(`${own}?own`)};
    const put = (o, [k, ...rest], v) => { if (rest.length) put(o[k], rest, v); else o[k] = v; };
    ${lines.join('\n')}
    export const SKELETON = S;`;
  const map = { imports: { [own]: `data:text/javascript,${encodeURIComponent(code)}` } };
  const head = `<base href="${base}"><script type="importmap">${JSON.stringify(map).replaceAll('<', '\\u003c')}</script>`;
  return html
    .replace('<html', () => `<html data-query="${query.replaceAll('&', '&amp;')}"`)
    // Not every page spells out its <head>.
    .replace(/<head>|<html[^>]*>(?![^]*<head>)/, (tag) => tag + head);
}
