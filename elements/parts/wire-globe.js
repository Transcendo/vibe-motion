import { kit, tau, cos, sin } from '../kit.js';
export function wireGlobe(options) {
  const { group: g, node, tube, ball, finish, silver, accent, lit } = kit('wire-globe', options);
  const globe = node(g);
  for (let i = 0; i < 8; i++) tube(globe, 0.707, 0.009, silver).rotation.y = (i * Math.PI) / 8;
  for (let j = -4; j <= 4; j++) {
    const a = (j * Math.PI) / 10;
    const r = tube(globe, 0.707 * cos(a), j ? 0.009 : 0.016, j ? silver : accent);
    r.rotation.x = Math.PI / 2;
    r.position.y = 0.707 * sin(a);
  }
  for (const s of [-1, 1]) ball(globe, 0.048, lit, 0, s * 0.707, 0);
  const orbit = node(g);
  orbit.rotation.x = 0.83;
  tube(orbit, 0.924, 0.013, accent);
  const track = node(orbit);
  ball(track, 0.078, lit, 0.924);
  return finish((u) => {
    globe.rotation.y = tau * u;
    track.rotation.z = tau * u * 2;
  });
}
