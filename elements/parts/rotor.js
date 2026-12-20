import { kit, tau } from '../kit.js';
export function rotor(options) {
  const {
    T,
    group: g,
    node,
    band,
    plate,
    tube,
    disc,
    radial,
    lit,
    silver,
    body,
    accent,
    dark,
    finish
  } = kit('rotor', options);
  const fan = node(g);
  band(g, 0.96, 0.888, 0.145, body);
  tube(g, 0.899, 0.014, lit, 0.071);
  const p = new T.Shape();
  p.moveTo(0.166, 0.022);
  p.bezierCurveTo(0.44, 0.083, 0.59, 0.208, 0.742, 0.409);
  p.lineTo(0.821, 0.146);
  p.bezierCurveTo(0.53, -0.066, 0.34, -0.096, 0.166, -0.038);
  p.closePath();
  radial(fan, 12, (s, i) => {
    plate(s, p, 0.044, i === 0 ? accent : silver, 0, 0.008).rotation.x = 0.41;
  });
  disc(fan, 0.237, 0.201, dark);
  disc(fan, 0.187, 0.224, body);
  tube(fan, 0.145, 0.012, lit, 0.123);
  disc(fan, 0.08, 0.245, silver);
  return finish((u) => {
    fan.rotation.z = -tau * 2 * u;
  });
}
