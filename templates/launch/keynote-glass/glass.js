/**
 * Solid glass in front of a printed wall, traced per pixel in one WebGL2 pass.
 *
 * The wall is flat: a background colour, one ink, one accent. The glass is real: every
 * ray is bent on the way in, bounced if it cannot get out, bent again on the way out, and
 * lands somewhere else on the print. All shading is in hard steps, so nothing glows.
 *
 * draw() is a pure function of its arguments. Units are stage pixels: x right, y down,
 * z towards the viewer, print at z = 0.
 */

const MAX = 12;

/** Towards the light. */
const SUN = [-0.34, -0.46, 0.82];

/** A cylinder that runs off both ends of the frame. `tilt` in degrees from vertical. */
export const rod = (x, y, r, { z = r, tilt = 0, ior = 1.5 } = {}) => {
  const a = (tilt * Math.PI) / 180;
  return { kind: 0, c: [x, y, z], m: [Math.sin(a), -Math.cos(a), 0, r, 0, 0, 0, 0, 0, 0, 0, 0], ior, inside: 0 };
};

/** `inside: 1` shows the next wall through the ball, whatever is behind it. */
export const ball = (x, y, r, { z = r, ior = 1.5, inside = 0 } = {}) => ({
  kind: 1, c: [x, y, z], m: [0, 0, 0, r, 0, 0, 0, 0, 0, 0, 0, 0], ior, inside
});

/** `turn` is [about x, about y, about z] in degrees, applied in that order. */
export const block = (x, y, size, { z = size, turn = [0, 0, 0], ior = 1.5 } = {}) => {
  const [a, b, c] = turn.map((d) => (d * Math.PI) / 180);
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  const h = size / 2;
  return {
    kind: 2,
    c: [x, y, z],
    m: [cc * cb, sc * cb, -sb, h, cc * sb * sa - sc * ca, sc * sb * sa + cc * ca, cb * sa, h, cc * sb * ca + sc * sa, sc * sb * ca - cc * sa, cb * ca, h],
    ior,
    inside: 0
  };
};

const VERT = `#version 300 es
void main(){ gl_Position = vec4(vec2((gl_VertexID<<1)&2, gl_VertexID&2)*2.-1., 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uStage; uniform float uPx;
uniform sampler2D uPrintA, uPrintB;
uniform vec3 uInkA[5], uInkB[5];
uniform vec3 uViewA, uViewB, uEdge, uRow[4];
uniform int uCount;
uniform vec4 uC[${MAX}];       // centre, kind: 0 rod, 1 ball, 2 block
uniform vec4 uM[${MAX * 3}];   // rod: axis, radius. ball: -, radius. block: three axes, half size
uniform vec4 uS[${MAX}];       // rod: across its shadow. w: bounding radius
uniform vec2 uP[${MAX}];       // index of refraction, shows the next wall
out vec4 o;

const vec3 SUN = vec3(${SUN.join(', ')});

/* Where a ray enters and leaves body i, and the outward normals there. */
bool span(int i, vec3 ro, vec3 rd, out float t0, out float t1, out vec3 n0, out vec3 n1){
  vec3 q = ro - uC[i].xyz;
  int kind = int(uC[i].w);
  vec4 m = uM[i*3];
  if (kind == 2) {
    mat3 R = mat3(m.xyz, uM[i*3+1].xyz, uM[i*3+2].xyz);
    vec3 p = q*R, d = rd*R;
    d += vec3(lessThan(abs(d), vec3(1e-6)))*1e-6;
    vec3 a = (-m.w - p)/d, b = (m.w - p)/d, lo = min(a, b), hi = max(a, b);
    t0 = max(lo.x, max(lo.y, lo.z)); t1 = min(hi.x, min(hi.y, hi.z));
    if (t0 >= t1) return false;
    n0 = R*(-sign(d)*vec3(equal(lo, vec3(t0))));
    n1 = R*(sign(d)*vec3(equal(hi, vec3(t1))));
    return true;
  }
  vec3 d = rd, p = q;
  if (kind == 0) { d -= m.xyz*dot(d, m.xyz); p -= m.xyz*dot(p, m.xyz); }
  float A = dot(d, d), B = dot(p, d), C = dot(p, p) - m.w*m.w, D = B*B - A*C;
  if (D <= 0.) return false;
  D = sqrt(D);
  t0 = (-B - D)/A; t1 = (-B + D)/A;
  n0 = (p + d*t0)/m.w; n1 = (p + d*t1)/m.w;
  return true;
}

/* Hard shadow, with the bright core that solid glass throws into the middle of it. */
bool shaded(vec2 at, int skip){
  for (int i = 0; i < uCount; i++) {
    if (i == skip || uP[i].x < 1.25) continue;
    vec3 q = vec3(at, 0.) - uC[i].xyz;
    int kind = int(uC[i].w);
    float r = uM[i*3].w;
    if (kind == 2) {
      float t0, t1; vec3 n0, n1;
      float along = dot(q, SUN);
      if (dot(q, q) - along*along < uS[i].w*uS[i].w && span(i, vec3(at, 0.), SUN, t0, t1, n0, n1) && t1 > 0.) return true;
    } else {
      float along = dot(q, SUN), off = kind == 0 ? dot(q, uS[i].xyz) : sqrt(max(0., dot(q, q) - along*along));
      if (abs(off) < r && abs(off) > r*.3) return true;
    }
  }
  return false;
}

/* Wall colours: 0 wall, 1 the wall seen through glass, 2 shade, 3 ink, 4 accent. */
vec3 paint(int i, bool next){ return next ? uInkB[i] : uInkA[i]; }

vec3 wall(vec2 p, bool next, float lod, int ground){
  vec3 v = next ? uViewB : uViewA;
  vec2 q = (p - v.xy)/v.z + v.xy;
  float l = max(0., lod - log2(v.z));
  vec2 c = next ? textureLod(uPrintB, q/uStage, l).rg : textureLod(uPrintA, q/uStage, l).rg;
  if (any(lessThan(q, vec2(0.))) || any(greaterThan(q, uStage))) c = vec2(0.);
  if (next) for (int i = 0; i < 4; i++) if (q.y >= uRow[i].x && q.y < uRow[i].y && q.x > uRow[i].z) c = vec2(0.);
  return mix(mix(paint(ground, next), paint(3, next), c.r), paint(4, next), c.g);
}

/* Where one ray ends up on the wall, and which flat tone it picked up on the way. */
struct Hit { vec2 p; bool next; bool stop; bool shine; int ground; };

Hit trace(vec2 px){
  Hit h; h.p = px; h.stop = false; h.shine = false; h.ground = 0;
  vec3 ro = vec3(px, 4000.), rd = vec3(0., 0., -1.), n = vec3(0.);
  int who = -1; float near = 1e9;
  for (int i = 0; i < uCount; i++) {
    float t0, t1; vec3 n0, n1;
    if (span(i, ro, rd, t0, t1, n0, n1) && t0 < near && t0 > 0.) { near = t0; n = n0; who = i; }
  }
  bool inside = false, block = false;
  if (who >= 0) {
    int kind = int(uC[who].w);
    float ior = uP[who].x, face = n.z;
    inside = uP[who].y > .5;
    block = kind == 2;
    ro += rd*near;
    if (ior > 1.25) {
      if (block) {
        // Facets take a tone each, by how they face the light, and the edges are drawn.
        vec3 q = abs((ro - uC[who].xyz)*mat3(uM[who*3].xyz, uM[who*3+1].xyz, uM[who*3+2].xyz));
        float e = uM[who*3].w*.994 - 2.5, lit = dot(n, SUN);
        h.shine = int(q.x > e) + int(q.y > e) + int(q.z > e) > 1;
        h.ground = lit > .80 ? 1 : lit > .38 ? 0 : 2;
      } else {
        // A window, mirrored: hard white, no falloff.
        vec3 r = reflect(rd, n);
        vec2 w = r.xy/max(.05, 1. + r.z), a = vec2(-uM[who*3].y, uM[who*3].x);
        h.shine = kind == 0 ? abs(dot(w, a) + .40) < .045 || abs(dot(w, a) + .29) < .014
                            : abs(w.x + .36) < .13 && abs(w.y + .40) < .13 && abs(w.x + .36) > .012;
        h.ground = face < .34 ? 2 : 1;
      }
    }
    h.stop = !block && face < .10 && ior > 1.25;
    if (!h.stop && !h.shine) {
      rd = refract(rd, n, 1./ior);
      h.stop = true;
      for (int j = 0; j < 4 && h.stop; j++) {
        float t0, t1; vec3 n0, n1;
        span(who, ro, rd, t0, t1, n0, n1);
        ro += rd*t1;
        vec3 r = refract(rd, -n1, ior);
        if (dot(r, r) > .5) { rd = r; h.stop = false; }
        else { rd = reflect(rd, -n1); if (!block) h.ground = 2; }
      }
      if (rd.z > -.06) h.stop = true;
      else h.p = ro.xy - rd.xy*ro.z/rd.z;
    }
  }
  h.next = inside || dot(h.p, uEdge.xy) > uEdge.z;
  if (h.ground < 2 && !h.stop && !h.shine && shaded(h.p, block ? who : -1)) h.ground = 2;
  return h;
}

vec3 tone(Hit h, float lod){
  return h.shine ? vec3(1.) : h.stop ? paint(2, h.next) : wall(h.p, h.next, lod, h.ground);
}

/* Four rays, and how far neighbours land apart says how small the print has become. */
vec3 four(vec2 px, float flip, out float spread){
  vec2 f = vec2(flip, 1.)*uPx;
  Hit a = trace(px + vec2(-.125, -.375)*f), b = trace(px + vec2(.375, -.125)*f);
  Hit c = trace(px + vec2(-.375, .125)*f), d = trace(px + vec2(.125, .375)*f);
  float base = log2(uPx*2.) - 1.;
  float l0 = clamp(base + log2(max(distance(a.p, b.p)/(uPx*.56), 1e-3)), 0., 4.);
  float l1 = clamp(base + log2(max(distance(c.p, d.p)/(uPx*.56), 1e-3)), 0., 4.);
  vec3 p = tone(a, l0), q = tone(b, l0), r = tone(c, l1), s = tone(d, l1);
  vec3 lo = min(min(p, q), min(r, s)), hi = max(max(p, q), max(r, s));
  spread = max(hi.x - lo.x, max(hi.y - lo.y, hi.z - lo.z));
  return (p + q + r + s)*.25;
}

/* Is there glass, a shadow or the edge of a wall anywhere near this pixel? */
bool busy(vec2 px){
  float pad = 2.*uPx;
  if (abs(dot(px, uEdge.xy) - uEdge.z) < pad) return true;
  for (int i = 0; i < uCount; i++) {
    vec3 q = vec3(px, 0.) - uC[i].xyz;
    float r = uS[i].w + pad, along = dot(q, SUN);
    if (int(uC[i].w) == 0) {
      if (abs(dot(q.xy, vec2(-uM[i*3].y, uM[i*3].x))) < r || abs(dot(q, uS[i].xyz)) < r) return true;
    } else if (dot(q.xy, q.xy) < r*r || dot(q, q) - along*along < r*r) return true;
  }
  return false;
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, uStage.y/uPx - gl_FragCoord.y)*uPx;
  // Most of a flat picture is flat: only pixels whose rays disagree are worth four more.
  // Written as a loop because software renderers skip an idle loop, but not an idle branch.
  vec3 c = vec3(0.); float n = 0.; bool more = busy(px);
  for (int k = 0; k < 2 && more; k++) {
    float spread;
    c += four(px, k == 0 ? 1. : -1., spread);
    n += 1.; more = spread > .02;
  }
  c = n > 0. ? c/n : wall(px, dot(px, uEdge.xy) > uEdge.z, log2(uPx*2.), 0);
  o = vec4(c, 1.);
}`;

const rgb = (css) => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.fillStyle = css;
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v / 255);
};

/**
 * Photograph a DOM wall: text becomes a two-channel print, ink in red, accent in green.
 * The DOM stays the single source of layout, so what `lint` measures is what gets printed.
 */
export function printWall(el, stage) {
  const S = 2;
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  const canvas = Object.assign(document.createElement('canvas'), { width: W * S, height: H * S });
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W * S, H * S);
  const home = stage.getBoundingClientRect();
  const k = home.width / W;
  for (const node of el.querySelectorAll('[data-print]')) {
    const css = getComputedStyle(node);
    ctx.fillStyle = node.dataset.print === 'accent' ? '#0f0' : '#f00';
    const box = node.getBoundingClientRect();
    const x = (box.left - home.left) / k;
    const y = (box.top - home.top) / k;
    if (!node.textContent) {
      ctx.fillRect(x * S, y * S, (box.width / k) * S, (box.height / k) * S);
      continue;
    }
    ctx.font = `${css.fontWeight} ${parseFloat(css.fontSize) * S}px ${css.fontFamily}`;
    ctx.letterSpacing = css.letterSpacing === 'normal' ? '0px' : `${parseFloat(css.letterSpacing) * S}px`;
    ctx.textBaseline = 'alphabetic';
    const range = document.createRange();
    range.selectNodeContents(node);
    const line = range.getBoundingClientRect();
    ctx.fillText(node.textContent, x * S, ((line.top - home.top) / k) * S + ctx.measureText('x').fontBoundingBoxAscent);
  }
  const css = getComputedStyle(el);
  return { canvas, inks: new Float32Array(['--wall', '--through', '--shade', '--ink', '--accent'].flatMap((v) => rgb(css.getPropertyValue(v).trim()))) };
}

/** Returns null without WebGL2; the DOM walls underneath then show as plain posters. */
export function createGlass(canvas, width, height) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.bindVertexArray(gl.createVertexArray());
  const at = {};
  const u = (n) => (at[n] ??= gl.getUniformLocation(prog, n));
  gl.uniform1i(u('uPrintA'), 0);
  gl.uniform1i(u('uPrintB'), 1);
  gl.uniform2f(u('uStage'), width, height);

  const load = ({ canvas: src, inks }) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { tex, inks };
  };

  /**
   * from, to: walls from load(). edge: [nx, ny, d], `to` shows where x*nx + y*ny > d.
   * rows: up to four [top, bottom, x] on the `to` wall, blank to the right of x.
   */
  const draw = ({ from, to = from, edge = [1, 0, 1e6], rows = [], bodies = [], viewFrom = [0, 0, 1], viewTo = [0, 0, 1] }) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(u('uPx'), width / canvas.width);
    for (const [unit, w] of [[0, from], [1, to]]) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, w.tex);
    }
    gl.uniform3fv(u('uInkA'), from.inks);
    gl.uniform3fv(u('uInkB'), to.inks);
    gl.uniform3f(u('uViewA'), ...viewFrom);
    gl.uniform3f(u('uViewB'), ...viewTo);
    gl.uniform3f(u('uEdge'), ...edge);
    gl.uniform3fv(u('uRow'), Array.from({ length: 4 }, (_, i) => rows[i] || [-1, -1, 0]).flat());
    const live = bodies.filter((b) => b.ior > 1.0005).slice(0, MAX);
    const C = new Float32Array(MAX * 4);
    const M = new Float32Array(MAX * 12);
    const B = new Float32Array(MAX * 4);
    const P = new Float32Array(MAX * 2);
    live.forEach((b, i) => {
      C.set([...b.c, b.kind], i * 4);
      M.set(b.m, i * 12);
      P.set([b.ior, b.inside], i * 2);
      // Straight across a rod's shadow: at right angles to both the rod and the light.
      const [x, y] = b.m;
      const across = [y * SUN[2], -x * SUN[2], x * SUN[1] - y * SUN[0]];
      const len = Math.hypot(...across) || 1;
      B.set([...across.map((v) => v / len), b.m[3] * (b.kind === 2 ? 1.74 : 1)], i * 4);
    });
    gl.uniform1i(u('uCount'), live.length);
    gl.uniform4fv(u('uC'), C);
    gl.uniform4fv(u('uM'), M);
    gl.uniform4fv(u('uS'), B);
    gl.uniform2fv(u('uP'), P);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return { load, draw };
}
