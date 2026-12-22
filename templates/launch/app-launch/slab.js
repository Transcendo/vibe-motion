/**
 * Screens as solid slabs in front of a printed wall, drawn in one WebGL 2 pass.
 *
 * Units are stage pixels: x right, y down, z towards the viewer, the wall at z = 0. Colours are
 * flat and shadows have hard edges. A screenshot keeps its own colours: only shadow darkens it.
 */

const CASTERS = 6;
/** Towards the light. */
const SUN = [-0.42, -0.5, 0.76];

/* ---- matrices: 16 numbers, column by column */

export function pose({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 }) {
  const [a, b, c] = [rx, ry, rz].map((d) => (d * Math.PI) / 180);
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  // Spin in the plane of the screen first, then lean it back, then turn it.
  const r = [
    cb * cc + sb * sa * sc, ca * sc, -sb * cc + cb * sa * sc,
    -cb * sc + sb * sa * cc, ca * cc, sb * sc + cb * sa * cc,
    sb * ca, -sa, cb * ca
  ];
  return [r[0] * s, r[1] * s, r[2] * s, 0, r[3] * s, r[4] * s, r[5] * s, 0, r[6] * s, r[7] * s, r[8] * s, 0, x, y, z, 1];
}

/** Where a point of a posed slab is on the stage, before perspective. */
export const point = (m, [x, y, z]) => [0, 1, 2].map((i) => m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i]);

/** World to local for a pose: turn back, then undo the scale. */
function inverse(m) {
  const k = 1 / (m[0] ** 2 + m[1] ** 2 + m[2] ** 2);
  const r = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]].map((v) => v * k);
  const t = [m[12], m[13], m[14]];
  return [r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, ...[0, 1, 2].map((i) => -(r[i] * t[0] + r[3 + i] * t[1] + r[6 + i] * t[2])), 1];
}

/* ---- shapes */

/** A rounded slab: face at z = 0, body behind it, the edge taken off all round. */
function slabShape(w, h, r, depth) {
  const bevel = Math.min(depth * 0.3, 5);
  const ring = [];
  const turns = 10;
  for (const [cx, cy, a0] of [[w / 2 - r, h / 2 - r, 0], [r - w / 2, h / 2 - r, 90], [r - w / 2, r - h / 2, 180], [w / 2 - r, r - h / 2, 270]])
    for (let i = 0; i <= turns; i++) {
      const a = ((a0 + (90 * i) / turns) * Math.PI) / 180;
      ring.push([cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)]);
    }
  const out = [];
  const put = (x, y, z, nx, ny, nz, face) => out.push(x, y, z, nx, ny, nz, x / w + 0.5, y / h + 0.5, face);
  const n = Math.SQRT1_2;
  const layer = (q, k) => [
    [q[0] - q[2] * bevel, q[1] - q[3] * bevel, 0],
    [q[0], q[1], -bevel],
    [q[0], q[1], -depth]
  ][k];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    put(0, 0, 0, 0, 0, 1, 1); put(...layer(a, 0), 0, 0, 1, 1); put(...layer(b, 0), 0, 0, 1, 1);
    put(0, 0, -depth, 0, 0, -1, 0); put(...layer(a, 2), 0, 0, -1, 0); put(...layer(b, 2), 0, 0, -1, 0);
    for (const [k, slope] of [[0, n], [1, 0]]) {
      const [na, nb] = [a, b].map((q) => [q[2] * (slope || 1), q[3] * (slope || 1), slope]);
      const quad = [[layer(a, k), na], [layer(b, k), nb], [layer(b, k + 1), nb], [layer(a, k), na], [layer(b, k + 1), nb], [layer(a, k + 1), na]];
      for (const [p, normal] of quad) put(...p, ...normal, 0);
    }
  });
  return new Float32Array(out);
}

/* ---- shaders */

const SHADE = `
uniform mat4 uFrom[${CASTERS}];
uniform vec4 uSize[${CASTERS}];   // half width, half height, corner radius, 1 when it casts
uniform int uSkip;
const vec3 SUN = normalize(vec3(${SUN.join(', ')}));
/* 1 in the light, 0 in the hard shadow of another slab. */
float lit(vec3 p){
  float light = 1.;
  for (int i = 0; i < ${CASTERS}; i++) {
    vec3 o = (uFrom[i]*vec4(p, 1.)).xyz, d = (uFrom[i]*vec4(SUN, 0.)).xyz;
    float t = -o.z/(abs(d.z) < 1e-5 ? 1e-5 : d.z);
    vec2 q = abs(o.xy + d.xy*t) - uSize[i].xy + uSize[i].z;
    float e = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uSize[i].z;
    float soft = max(fwidth(e), 1e-4)*.75;
    if (uSize[i].w > .5 && i != uSkip && t > .5) light = min(light, smoothstep(-soft, soft, e));
  }
  return light;
}`;

const WALL_VERT = `#version 300 es
uniform vec2 uStage; out vec2 p;
void main(){ vec2 q = vec2((gl_VertexID<<1)&2, gl_VertexID&2); p = vec2(q.x, 1.-q.y)*uStage; gl_Position = vec4(q*2.-1., .999, 1.); }`;
const WALL_FRAG = `#version 300 es
precision highp float; precision highp int;
in vec2 p; out vec4 o;
uniform vec2 uStage; uniform sampler2D uA, uB; uniform vec3 uShadeA, uShadeB, uEdge;
${SHADE}
void main(){
  float side = dot(p, uEdge.xy) - uEdge.z, soft = fwidth(side)*.75;
  float next = smoothstep(-soft, soft, side), light = lit(vec3(p, 0.));
  vec2 uv = p/uStage;
  vec3 a = texture(uA, uv).rgb, b = texture(uB, uv).rgb;
  o = vec4(mix(mix(a*uShadeA, a, light), mix(b*uShadeB, b, light), next), 1.);
}`;

const SLAB_VERT = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aU;
uniform mat4 uPose; uniform vec2 uStage; uniform float uFar;
out vec3 vP, vN; out vec2 vU; out float vFace;
void main(){
  vec4 p = uPose*vec4(aP, 1.);
  float w = (uFar - p.z)/uFar;
  vec2 c = (p.xy - uStage*.5)/(uStage*.5);
  gl_Position = vec4(c.x, -c.y, (2.02*w - .0808)/1.98, w);
  vP = p.xyz; vN = mat3(uPose)*aN; vU = aU.xy; vFace = aU.z;
}`;
const SLAB_FRAG = `#version 300 es
precision highp float; precision highp int;
in vec3 vP, vN; in vec2 vU; in float vFace; out vec4 o;
uniform sampler2D uScreen; uniform vec4 uPart; uniform vec3 uBody, uSocket, uTint; uniform float uDim;
uniform vec4 uHole[4]; uniform vec2 uFull; uniform float uHoleR;
${SHADE}
void main(){
  float light = lit(vP + normalize(vN)*.6);
  if (vFace > .5) {
    vec3 c = mix(texture(uScreen, uPart.xy + vU*uPart.zw).rgb, uTint, uDim);
    for (int i = 0; i < 4; i++) {
      // Where a piece has been lifted out, the slab shows its flat inside.
      vec2 q = abs(vU*uFull - uHole[i].xy) - uHole[i].zw + uHoleR;
      float e = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uHoleR, soft = max(fwidth(e), 1e-4)*.75;
      if (uHole[i].z > 0.) c = mix(uSocket, c, smoothstep(-soft, soft, e));
    }
    o = vec4(c*mix(vec3(.66, .66, .74), vec3(1.), light), 1.);
    return;
  }
  float d = dot(normalize(vN), SUN);
  // Three flat tones for the edge, so the thickness reads at a glance.
  float tone = d > .55 ? 1.35 : d > -.1 ? 1. : .62;
  o = vec4(uBody*tone*mix(.72, 1., light), 1.);
}`;

/** Returns { screen, slab, wall, draw } or null without WebGL 2. */
export function createSlabs(canvas, W, H) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
  if (!gl) return null;
  const FAR = 2100;
  const program = (vert, frag) => {
    const made = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const part = gl.createShader(type);
      gl.shaderSource(part, code);
      gl.compileShader(part);
      if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(part));
      gl.attachShader(made, part);
    }
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made));
    const at = new Map();
    return { made, at: (name) => at.get(name) ?? at.set(name, gl.getUniformLocation(made, name)).get(name) };
  };
  const wallP = program(WALL_VERT, WALL_FRAG);
  const slabP = program(SLAB_VERT, SLAB_FRAG);
  const empty = gl.createVertexArray();
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');

  function texture(source) {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return made;
  }

  /** `part` is the piece of the screen it shows, as [x, y, width, height] in shares. */
  function slab({ screen, w, h, r, depth, part = [0, 0, 1, 1] }) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    const data = slabShape(w, h, r, depth);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [0, 1, 2].forEach((i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12);
    });
    return { vao, count: data.length / 9, screen, w, h, r, part };
  }

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

  /**
   * walls: [from, to] textures. edge: [nx, ny, d], the next wall where nx*x + ny*y > d.
   * things: [{ slab, m, dim, holes, casts }], drawn with depth, each shading the others.
   */
  function draw({ walls, shades, edge, things, body, socket, tint }) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    const casters = things.filter((t) => t.casts !== false).slice(0, CASTERS);
    const from = new Float32Array(16 * CASTERS);
    const size = new Float32Array(4 * CASTERS);
    casters.forEach((t, i) => {
      from.set(inverse(t.m), i * 16);
      size.set([t.slab.w / 2, t.slab.h / 2, t.slab.r, 1], i * 4);
    });
    const shared = (p, skip) => {
      gl.useProgram(p.made);
      gl.uniform2f(p.at('uStage'), W, H);
      gl.uniformMatrix4fv(p.at('uFrom'), false, from);
      gl.uniform4fv(p.at('uSize'), size);
      gl.uniform1i(p.at('uSkip'), skip);
    };

    gl.disable(gl.DEPTH_TEST);
    shared(wallP, -1);
    walls.forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(wallP.at(i ? 'uB' : 'uA'), i);
      gl.uniform3fv(wallP.at(i ? 'uShadeB' : 'uShadeA'), shades[i]);
    });
    gl.uniform3fv(wallP.at('uEdge'), edge);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0);
    for (const t of things) {
      shared(slabP, casters.indexOf(t));
      gl.bindTexture(gl.TEXTURE_2D, t.slab.screen);
      gl.uniform1i(slabP.at('uScreen'), 0);
      gl.uniform1f(slabP.at('uFar'), FAR);
      gl.uniformMatrix4fv(slabP.at('uPose'), false, t.m);
      gl.uniform4fv(slabP.at('uPart'), t.slab.part);
      gl.uniform3fv(slabP.at('uBody'), rgb(t.body ?? body));
      gl.uniform3fv(slabP.at('uSocket'), rgb(socket));
      gl.uniform3fv(slabP.at('uTint'), rgb(tint));
      gl.uniform1f(slabP.at('uDim'), t.dim ?? 0);
      const holes = new Float32Array(16);
      (t.holes ?? []).slice(0, 4).forEach((q, i) => holes.set([(q[0] + q[2] / 2) * t.slab.w, (q[1] + q[3] / 2) * t.slab.h, (q[2] * t.slab.w) / 2, (q[3] * t.slab.h) / 2], i * 4));
      gl.uniform4fv(slabP.at('uHole'), holes);
      gl.uniform2f(slabP.at('uFull'), t.slab.w, t.slab.h);
      gl.uniform1f(slabP.at('uHoleR'), t.holeR ?? 0);
      gl.bindVertexArray(t.slab.vao);
      gl.drawArrays(gl.TRIANGLES, 0, t.slab.count);
    }
  }

  return { texture, slab, draw, FAR };
}
