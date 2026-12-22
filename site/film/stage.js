/**
 * A small camera for WebGL 2 that takes many exposures of each frame and adds them up.
 *
 * Every exposure moves a little: along the shutter, across the lens, inside the pixel, over the area
 * of the lamp and over the sky. The sum has motion blur, depth of field, smooth edges, soft shadows
 * and light that thins out in corners, and none of it is faked in a shader. The offsets are fixed
 * numbers, so the same t always gives the same picture.
 */
const { sin, cos, sqrt, PI, tan, hypot } = Math;

const VERTEX = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float spring;
uniform mat3 turn;
uniform vec3 offset, size;
uniform float extension;
uniform mat3 keyBasis, skyBasis;
uniform vec3 region;
uniform vec2 reach;
uniform sampler2D film;
uniform vec4 cells;   // columns, rows, how far the dice are out, how far they have flown
uniform vec4 bend;    // a strip of paper: first angle, curl per mm, length, and the part that is out
out vec3 N, P, keyAt, skyAt, local;
flat out vec3 tint;
out float along;
uniform mat3 camera;
uniform vec3 eye;
uniform vec4 lens;    // offset on the lens, distance in focus, 1/tan(half the angle)
uniform vec3 pixel;   // offset inside the pixel, near plane

// The words in the film stay flat on the key.
bool caption(vec2 uv){ return uv.x<.485&&uv.y<.32||uv.x<.41&&uv.y<.45; }
vec3 chance(int i){ uvec3 h=uvec3(i,i+7919,i+15838)*1597334677u; h^=h>>15; h*=3812015801u; h^=h>>13; return vec3(h&65535u)/65535.; }

void main(){
  local=position; tint=vec3(0); along=spring;
  vec3 at=position*size+vec3(0,spring*extension,0), face=normal;
  if(cells.x>0.){                      // one die for each square of the film that is not background
    int columns=int(cells.x);
    vec2 c=(vec2(gl_InstanceID%columns,gl_InstanceID/columns)+.5)/cells.xy;
    vec2 uv=mix(vec2(.34,.03),vec2(.995,.885),c);
    tint=textureLod(film,uv,2.).rgb;
    vec3 r=chance(gl_InstanceID);
    float out_=smoothstep(0.,1.,cells.z*1.7-c.x*.7);
    if(distance(tint,textureLod(film,vec2(.3,.62),2.).rgb)<.16||out_<=0.||caption(uv)){ gl_Position=vec4(2,2,2,1); return; }
    float tall=out_*(mix(.35,1.05,tint.r)+.14*r.x), fly=cells.w*(.55+.9*r.y);
    vec3 cube=vec3(size.x,mix(tall,size.x,min(1.,cells.w*5.)),size.x);
    vec3 axis=normalize(r-.5+vec3(.001,0,0));
    float a=fly*7.; mat3 k=mat3(0,axis.z,-axis.y,-axis.z,0,axis.x,axis.y,-axis.x,0);
    mat3 tumble=mat3(1)+sin(a)*k+(1.-cos(a))*k*k;
    vec2 home=(uv-.5)*vec2(21.6,12.15), pull=home-vec2(3.8,-.3);
    float w=fly*(1.2+1.3*r.z); pull=mat2(cos(w),sin(w),-sin(w),cos(w))*pull*(1.+fly*(.7+1.6*r.x));
    at=tumble*((position)*cube)+vec3(pull.x+3.8,cube.y*.5+fly*fly*(9.+20.*r.z)+fly*3.*r.y,pull.y-.3);
    face=tumble*normal;
  }
  if(bend.z>0.){                       // paper: an arc, as long as what has been printed
    float s=min(spring,bend.w)*bend.z, t=bend.x+bend.y*s;
    at=vec3(position.x*size.x,(sin(t)-sin(bend.x))/bend.y,(cos(t)-cos(bend.x))/bend.y);
    face=vec3(0,sin(t),cos(t)); along=min(spring,bend.w);
  }
  vec3 p=turn*at+offset;
  P=p; N=turn*face;
  vec3 q=p-region;
  keyAt=vec3((q*keyBasis).xy/reach.x,-(q*keyBasis).z/260.)*.5+.5;
  skyAt=vec3((q*skyBasis).xy/reach.y,-(q*skyBasis).z/260.)*.5+.5;
#ifdef KEY_PASS
  gl_Position=vec4(keyAt*2.-1.,1);
#elif defined(SKY_PASS)
  gl_Position=vec4(skyAt*2.-1.,1);
#else
  vec3 v=(p-eye)*camera;
  float z=-v.z;
  v.xy+=lens.xy*(z/lens.z-1.);
  float n=pixel.z, f=1600.;
  gl_Position=vec4(v.xy*lens.w*vec2(.5625,1)+pixel.xy*z,(f+n)/(f-n)*z-2.*f*n/(f-n),z);
#endif
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 N, P, keyAt, skyAt, local;
flat in vec3 tint;
in float along;
uniform sampler2DShadow keyMap, skyMap;
uniform sampler2D film;
uniform vec4 crop;
uniform vec3 pigment, ground, eye, keyDir, skyDir, keyHome;
uniform float kind, studio, bore, blank, slot;
out vec4 colour;

float seen(sampler2DShadow map, vec3 at, float bias, float soft){
  if(any(greaterThan(abs(at-.5),vec3(.495)))) return 1.;
  float s=0.;
  vec3 q=at-vec3(0,0,bias);
  for(int i=0;i<4;i++) s+=texture(map,q+vec3((vec2(i&1,i>>1)-.5)*soft,0));
  return s*.25;
}
bool caption(vec2 uv){ return uv.x<.485&&uv.y<.32||uv.x<.41&&uv.y<.45; }
float card(float x,float edge,float soft){ return smoothstep(edge+soft,edge-soft,abs(x)); }

// The studio, as a shiny part sees it: one big lamp, two strips, a pale wall, and the coloured floor.
vec3 room(vec3 r,float blur){
  vec3 X=normalize(cross(vec3(0,1,0),keyHome)), Y=cross(keyHome,X);
  float d=dot(r,keyHome);
  vec2 b=vec2(dot(r,X),dot(r,Y))/max(d,.001);
  float lamp=step(0.,d)*card(b.x,.62,.04+blur)*card(b.y,.4,.04+blur);
  float side=card(dot(r,normalize(vec3(.86,.1,-.5)))-.93,.05,.02+blur*.5);
  float back=card(r.y-.32,.07,.02+blur*.4)*smoothstep(.1,-.5,r.z);
  vec3 wall=mix(vec3(.16,.19,.27),vec3(.52,.56,.64),smoothstep(-.05,.9,r.y));
  vec3 c=mix(ground*.75,wall,smoothstep(-.06-blur,.06+blur,r.y));
  return c+vec3(1.,.97,.92)*3.2*lamp+vec3(.8,.9,1.)*1.5*side+vec3(1.,.95,.9)*1.1*back;
}
vec3 shoulder(vec3 c){ vec3 over=max(c-.72,vec3(0)); return min(c,vec3(.72))+over/(1.+over*3.4); }

void main(){
  vec3 own=kind>6.5?tint:pigment;
  if(kind<.5&&length(P.xz)<bore) discard;
  if(kind>4.5&&kind<6.5&&texture(film,crop.xy+crop.zw*(local.xz+.5)).a<.5) discard;
  if(kind>7.5){                                  // the paper, cut out of the pink it is filmed on
    own=texture(film,vec2(.5+local.x*.852,slot-along*.66)).rgb;
    if(own.r-own.g>.22&&own.b-own.g>.08) discard;
    own=min(own*1.02,vec3(1));
  }
  vec3 n=normalize(N), v=normalize(eye-P);
  if(dot(n,v)<0.) n=-n;
  float nk=dot(n,keyDir), ns=dot(n,skyDir);
  float key=nk>0.?seen(keyMap,keyAt,.0006+.0016*(1.-nk),.0009):0.;
  float sky=ns>0.?seen(skyMap,skyAt,.0030+.0050*(1.-ns),.0075):0.;
  float nv=max(dot(n,v),0.);
  vec3 r=reflect(-v,n);

  if(kind<.5||(kind>5.5&&kind<6.5)){             // the floor, and what is printed on it: one flat colour and its shadows
    float lit=1.-.56*(1.-key)*nk/keyHome.y-.44*(1.-sky)*2.*ns;  // exactly 1 where nothing is in the way
    colour=vec4(own*mix(vec3(.10,.13,.34),vec3(1),lit),1); return;
  }
  if(kind>2.5&&kind<4.5){                                  // a film: its own pixels, then the room on the glass
    vec2 uv=crop.xy+crop.zw*(local.xz+.5);
    if(slot>0.&&uv.y<slot) uv.x=.015;            // the printed strip has left the picture
    vec3 c=texture(film,uv).rgb;
    if(blank>0.&&uv.x>.335&&uv.y<.888&&!caption(uv)){ vec3 b=textureLod(film,vec2(.3,.62),2.).rgb; c=distance(c,b)>.03?b:c; }
    if(kind<3.5){
      float shade=.62*key*max(nk,0.)/keyHome.y+.38*sky*2.*max(ns,0.);
      c*=mix(1.,.32+.68*shade,studio);
      c+=studio*(.012+.30*pow(1.-nv,5.))*room(r,.05)*(.35+.65*key);
    }
    colour=vec4(c,1); return;
  }
  vec3 h=normalize(keyDir+v);
  float nh=max(dot(n,h),0.);
  float up=n.y*.5+.5;
  vec3 bounce=ground*(1.-up)*.30*smoothstep(-22.,6.,-P.y+16.)*smoothstep(3.2,9.,length(P.xz));
  vec3 light=vec3(1.,.96,.89)*.98*key*max(nk,0.)+vec3(.93,.96,1.)*.86*sky*2.*max(ns,0.)*(.62+.38*skyDir.y)+bounce+vec3(.95,.97,1.)*.25*(.45+.55*nv)*smoothstep(-6.,7.,P.y);
  if(kind>7.5) light+=.42;                       // paper lets light through
  // The film at the bottom lights the well from below.
  light+=vec3(1.,.95,.86)*1.15*smoothstep(1.5,-7.,P.y)*step(length(P.xz),4.);
  vec3 c;
  if(kind<1.5||kind>4.5){                        // plastic, or ink on it
    float a=.09, d=nh*nh*(a-1.)+1.;
    float gloss=a/(3.14*d*d)*key*max(nk,0.);
    float f=.04+.55*pow(1.-nv,5.);
    c=own*light+(kind>7.5?vec3(0):vec3(1.,.98,.95)*gloss*.07+f*room(r,.22)*(.15+.85*max(key,sky)));
  } else {                                       // metal
    vec3 tint=pigment+(1.-pigment)*pow(1.-nv,5.);
    c=tint*room(r,.02)*(.30+.70*max(key*step(0.,nk),sky))+pigment*light*.12;
  }
  colour=vec4(shoulder(c),1);
}`;

const SCREEN = `#version 300 es
void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.);}`;
const ADD = `#version 300 es
precision highp float; uniform sampler2D shot; uniform float share; out vec4 colour;
void main(){ colour=vec4(texelFetch(shot,ivec2(gl_FragCoord.xy),0).rgb*share,1.); }`;
const DEVELOP = `#version 300 es
precision highp float; uniform sampler2D sum; out vec4 colour;
void main(){
  vec3 c=clamp(texelFetch(sum,ivec2(gl_FragCoord.xy),0).rgb,0.,1.);
  c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
  colour=vec4(c,1.);
}`;

const norm = (a) => a.map((x) => x / hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
const frac = (x) => x - Math.floor(x);
/** Three axes with `d` as the third. */
function frame(d) {
  const x = norm(cross(Math.abs(d[1]) > 0.999 ? [0, 0, 1] : [0, 1, 0], d));
  return [x, cross(d, x), d];
}

export function createStage(canvas, parts, palette) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('This film needs WebGL 2.');
  gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float');
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  const [W, H] = [canvas.width, canvas.height];

  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const at = new Map();
    return { use: () => gl.useProgram(p), at: (name) => (at.has(name) ? at.get(name) : (at.set(name, gl.getUniformLocation(p, name)), at.get(name))) };
  }
  const NOTHING = '#version 300 es\nvoid main(){}';
  const keyPass = program(VERTEX.replace('\n', '\n#define KEY_PASS\n'), NOTHING);
  const skyPass = program(VERTEX.replace('\n', '\n#define SKY_PASS\n'), NOTHING);
  const main = program(VERTEX, FRAGMENT);
  const add = program(SCREEN, ADD);
  const develop = program(SCREEN, DEVELOP);
  const empty = gl.createVertexArray();

  const meshes = Object.fromEntries(
    Object.entries(parts).map(([name, { vertices, indices }]) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(([slot, n, from]) => {
        gl.enableVertexAttribArray(slot);
        gl.vertexAttribPointer(slot, n, gl.FLOAT, false, 28, from);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
      return [name, { vao, count: indices.length }];
    })
  );
  gl.bindVertexArray(null);

  const T = gl.TEXTURE_2D;
  function texture(format, w, h, filter, levels = 1) {
    const t = gl.createTexture();
    gl.bindTexture(T, t);
    gl.texStorage2D(T, levels, format, w, h);
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : filter);
    gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function target(colour, depth) {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    if (colour) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T, colour, 0);
    else {
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
    }
    if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, T, depth, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('This graphics card cannot add up exposures.');
    return f;
  }
  const shadow = (size) => {
    const map = texture(gl.DEPTH_COMPONENT32F, size, size, gl.LINEAR);
    gl.texParameteri(T, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    return { size, map, to: target(null, map) };
  };
  const keyShadow = shadow(2048);
  const skyShadow = shadow(2048);
  const shot = texture(gl.RGBA16F, W, H, gl.NEAREST);
  const shotTo = target(shot, texture(gl.DEPTH_COMPONENT32F, W, H, gl.NEAREST));
  const sum = texture(gl.RGBA16F, W, H, gl.NEAREST);
  const sumTo = target(sum);

  const pixel = new Float32Array(4);
  const films = new Map();
  /** Put the current picture of a film on its texture. */
  function show(name, source) {
    let film = films.get(name);
    if (!film) {
      film = { t: texture(gl.SRGB8_ALPHA8, source.width, source.height, gl.LINEAR, 1 + Math.floor(Math.log2(Math.max(source.width, source.height)))) };
      if (sharp) gl.texParameterf(T, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 16);
      films.set(name, film);
    }
    gl.bindTexture(T, film.t);
    gl.texSubImage2D(T, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(T);
  }

  const pigments = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, linear(v)]));
  const ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const KINDS = { floor: 0, plastic: 1, metal: 2, film: 3, pond: 4, ink: 5, mark: 6, dice: 7, paper: 8 };
  const FLAT = new Set(['floor', 'film', 'pond', 'ink', 'mark']); // these cast no shadow
  const NONE = [0, 0, 0, 0];

  function draw(pass, items, lit) {
    for (const it of items) {
      if (!lit && FLAT.has(it.kind)) continue;
      const m = meshes[it.part];
      gl.bindVertexArray(m.vao);
      gl.uniformMatrix3fv(pass.at('turn'), false, it.turn ?? ONE);
      gl.uniform3fv(pass.at('offset'), it.at ?? [0, 0, 0]);
      gl.uniform3fv(pass.at('size'), it.size ?? [1, 1, 1]);
      gl.uniform1f(pass.at('extension'), it.extension ?? 0);
      gl.uniform4fv(pass.at('cells'), it.cells ?? NONE);
      gl.uniform4fv(pass.at('bend'), it.bend ?? NONE);
      if (it.film) {
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(T, films.get(it.film).t);
      }
      if (lit) {
        gl.uniform1f(pass.at('kind'), KINDS[it.kind]);
        gl.uniform1f(pass.at('blank'), it.blank ?? 0);
        gl.uniform1f(pass.at('slot'), it.slot ?? 0);
        if (it.crop) gl.uniform4fv(pass.at('crop'), it.crop);
        if (it.pigment) gl.uniform3fv(pass.at('pigment'), pigments[it.pigment]);
      }
      if (it.cells) gl.drawElementsInstanced(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0, it.cells[0] * it.cells[1]);
      else gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
    }
  }

  /** `scene(k)` gives the camera and the parts at k, from -0.5 to 0.5 of one frame. */
  return {
    show,
    render(scene, exposures, shutter = 0.5) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, sumTo);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (let i = 0; i < exposures; i++) {
        const u = (i + 0.5) / exposures;
        const one = exposures === 1;
        const { camera: c, items, region, reach, studio, lamp } = scene(one ? 0 : (u - 0.5) * shutter);
        // Fixed, evenly spread numbers for each thing that moves between exposures.
        const spin = (k) => frac(0.5 + (i + 1) * k);
        const [l1, l2] = [spin(0.7548776662), spin(0.5698402910)];
        const [p1, p2] = [spin(0.8191725134), spin(0.6710436067)];
        const [k1, k2] = [spin(0.6180339887), spin(0.3247179572)];
        const [s1, s2] = [frac(u + 0.37), spin(0.4142135624)];
        const lr = one ? 0 : c.lens * sqrt(l1);
        const home = norm(lamp);
        const [kx, ky, kz] = frame(home);
        const kr = one ? 0 : 0.15 * sqrt(k1);
        const key = norm(kz.map((z, j) => z + kx[j] * kr * cos(2 * PI * k2) + ky[j] * kr * sin(2 * PI * k2)));
        const high = one ? 0.9 : 0.06 + 0.94 * s1;
        const low = sqrt(1 - high * high);
        const sky = [low * cos(2 * PI * s2), high, low * sin(2 * PI * s2)];
        const [kb, sb] = [frame(key).flat(), frame(sky).flat()];

        for (const [pass, s] of [[keyPass, keyShadow], [skyPass, skyShadow]]) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, s.to);
          gl.viewport(0, 0, s.size, s.size);
          gl.enable(gl.DEPTH_TEST);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          pass.use();
          gl.uniform1i(pass.at('film'), 2);
          gl.uniformMatrix3fv(pass.at('keyBasis'), false, kb);
          gl.uniformMatrix3fv(pass.at('skyBasis'), false, sb);
          gl.uniform3fv(pass.at('region'), region);
          gl.uniform2f(pass.at('reach'), reach, reach * 1.2);
          draw(pass, items, false);
        }

        gl.bindFramebuffer(gl.FRAMEBUFFER, shotTo);
        gl.viewport(0, 0, W, H);
        gl.clearColor(...pigments.ground, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        main.use();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(T, keyShadow.map);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(T, skyShadow.map);
        gl.uniform1i(main.at('keyMap'), 0);
        gl.uniform1i(main.at('skyMap'), 1);
        gl.uniform1i(main.at('film'), 2);
        gl.uniformMatrix3fv(main.at('keyBasis'), false, kb);
        gl.uniformMatrix3fv(main.at('skyBasis'), false, sb);
        gl.uniform3fv(main.at('region'), region);
        gl.uniform2f(main.at('reach'), reach, reach * 1.2);
        gl.uniform3fv(main.at('keyDir'), key);
        gl.uniform3fv(main.at('keyHome'), home);
        gl.uniform3fv(main.at('skyDir'), sky);
        gl.uniform3fv(main.at('ground'), pigments.ground);
        gl.uniformMatrix3fv(main.at('camera'), false, [...c.right, ...c.up, ...c.back]);
        const [lx, ly] = [lr * cos(2 * PI * l2), lr * sin(2 * PI * l2)];
        gl.uniform3fv(main.at('eye'), c.eye);
        gl.uniform4f(main.at('lens'), lx, ly, c.focus, 1 / tan(c.angle / 2));
        gl.uniform3f(main.at('pixel'), one ? 0 : ((p1 - 0.5) * 2) / W, one ? 0 : ((p2 - 0.5) * 2) / H, c.near ?? 0.2);
        gl.uniform1f(main.at('studio'), studio);
        gl.uniform1f(main.at('bore'), 3.05);
        draw(main, items, true);

        gl.bindFramebuffer(gl.FRAMEBUFFER, sumTo);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        add.use();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(T, shot);
        gl.uniform1i(add.at('shot'), 0);
        gl.uniform1f(add.at('share'), 1 / exposures);
        gl.bindVertexArray(empty);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.BLEND);
        // Wait for the card now and then. A browser drops a page that hands it seconds of work at once.
        if (i % 24 === 23) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, pixel);
      }
      if (gl.isContextLost()) throw new Error('The graphics card dropped this page. Try fewer exposures.');
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      develop.use();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(T, sum);
      gl.uniform1i(develop.at('sum'), 0);
      gl.bindVertexArray(empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}
