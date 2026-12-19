import { kit } from '../kit.js';
export function dimension(options) {
  const { group: g, node, box, link, silver, lit, body, finish } = kit('dimension', options);
  const line = box(g, 1, 0.027, 0.036, silver);
  const ends = [-1, 1].map((side) => {
    const end = node(g);
    box(end, 0.052, 0.587, 0.082, body);
    for (const y of [-0.274, 0.274]) box(end, 0.105, 0.06, 0.105, silver, 0, y, 0);
    link(end, 0.093, lit, [-side * 0.205, 0, 0], [-side * 0.045, 0, 0], true);
    return end;
  });
  return finish((u, v) => {
    const d = 0.346 + 0.596 * v;
    line.scale.x = 2 * d;
    ends[0].position.x = -d;
    ends[1].position.x = d;
  });
}
