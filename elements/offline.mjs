// Build the offline picker on demand. Only a single HTML file is needed to
// browse, assemble and export parts. No external module requests under file://.
import { readFileSync, writeFileSync } from 'node:fs';
import catalog from './catalog.json' with { type: 'json' };
import combos from './combinations.json' with { type: 'json' };

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const images = {},
  sources = {};
for (const { id, layers } of [...catalog, ...combos]) {
  const path = new URL((layers ? 'examples/' : 'assets/') + id + '.png', import.meta.url);
  images[id] = 'data:image/png;base64,' + readFileSync(path).toString('base64');
  if (!layers) sources[id] = read('parts/' + id + '.js');
}
const asset = (name, text) =>
  'document.getElementById("' +
  name +
  '").href=URL.createObjectURL(new Blob([' +
  text +
  '],{type:"text/plain;charset=utf-8"}));';
const setup = [
  'window.elementImages=' + JSON.stringify(images) + ';',
  'window.elementCode=' + JSON.stringify(sources) + ';',
  asset('bundle', 'document.getElementById("runtime").textContent'),
  asset('guide', JSON.stringify(read('README.md'))),
  'document.getElementById("guide").download="README.md";',
  'document.getElementById("offline").hidden=true;'
].join('\n');
const script = (name, js) => '<script id="' + name + '">' + js.replace(/<\/script/gi, '<\\/script') + '</script>';
const page = read('index.html')
  .replace('<script src="../dist/vibe-elements.js"></script>', () =>
    script('runtime', read('../dist/vibe-elements.js'))
  )
  .replace(
    '<script src="gallery.js"></script>',
    () => script('settings', setup) + script('picker', read('gallery.js'))
  );
writeFileSync(new URL('../dist/vibe-elements.html', import.meta.url), page);
