// Two passes in WebGL2. Render depth from the softbox, then shade the same
// vertices from the moving camera. No environment images or model loaders.
const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float spring;
uniform vec3 offset;
uniform float focus, extension, span;
uniform mat3 camera;
out vec3 N, eye, shadow, local;

const vec3 lamp = normalize(vec3(-.72,1.,.48));
const vec3 xAxis = normalize(cross(vec3(0,1,0),lamp));
const vec3 yAxis = cross(lamp,xAxis);

void main(){
  local=position;
  vec3 p=position+offset+vec3(0,spring*extension-focus,0);
  vec3 light=vec3(dot(xAxis,p),dot(yAxis,p),-dot(lamp,p))/vec3(42.,42.,84.);
  shadow=light*.5+.5;
#ifdef DEPTH_PASS
  gl_Position=vec4(light,1);
#else
  N=normal;
  float dist=span*2.8;
  eye=camera[2]*dist-p;
  vec3 view=p*camera;
  gl_Position=vec4(view.xy*vec2(.5625,1)*5.6,-view.z,dist-view.z);
#endif
}`;

const shade = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 N, eye, shadow, local;
uniform sampler2DShadow depthMap;
uniform vec3 pigment;
uniform float metal, cap, lift;
uniform vec3 offset;
uniform vec3 seats;
out vec4 colour;

float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}

// Nine bilinear depth comparisons. Slope bias keeps grazing bevels clean.
float visible(float nl) {
  if(any(greaterThan(abs(shadow.xy-.5),vec2(.498)))) return 1.;
  float sum=0.;
  vec3 q=shadow-vec3(0,0,.00035+.0018*(1.-nl));
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++)
    sum+=texture(depthMap,q+vec3(vec2(i,j)*.0011,0));
  return sum/9.;
}

void main(){
  vec3 n=normalize(N), v=normalize(eye), r=reflect(-v,n);
  vec3 l=normalize(vec3(-.72,1.,.48));
  float nl=max(0.,dot(n,l)), nv=clamp(dot(n,v),0.,1.);
  float sun=visible(nl);
  float fresnel=pow(1.-nv,4.);
  vec3 fill=vec3(.24,.27,.34)+vec3(.16,.17,.19)*n.y;
  fill+=vec3(.20,.21,.245)*max(dot(n,normalize(vec3(.82,.08,-.66))),0.);
  vec3 key=vec3(.91,.87,.79)*sun*nl;
  float rim=pow(max(dot(r,normalize(vec3(.73,.54,-.58))),0.),15.);
  float glint=pow(max(dot(r,l),0.),28.)*sun;
  float edge=pow(max(dot(r,normalize(vec3(-.9,.35,-.3))),0.),10.);
  float grain=hash(gl_FragCoord.xy)-.5;
  vec3 linearColour=pow(pigment,vec3(2.2));
  vec3 plastic=linearColour*(fill+key)*(.76+.24*sun);
  plastic+=vec3(.65,.79,1.)*(.32*rim+.23*edge)+(.18*glint+.125*fresnel)*(.6+.4*sun);
  // Matte PBT gets a faint, fine stipple, strongest in the highlight.
  plastic*=1.+grain*(.05+.1*glint);
  // A pair of luminous long cards and the black slot between them reflect
  // in the wire, contacts and retaining strips as the camera moves.
  float band=dot(r,normalize(vec3(.2,.84,.5)));
  float white=smoothstep(.23,.41,band)+.97*(1.-smoothstep(.065,.16,abs(band+.61)));
  float stripe=1.-smoothstep(.06,.21,abs(dot(r,vec3(.85,.02,.51))+.06));
  vec3 alloy=linearColour*(.083+.4*sun*nl+1.17*white+1.05*stripe);
  alloy+=vec3(1.,.95,.82)*(.11*white+.7*glint+.22*fresnel);
  vec3 col=mix(plastic,alloy,metal);
  // Approximate skylight blocked by the keycap and case. The clearance
  // between the pieces changes during both the press and the teardown.
  float y=local.y+offset.y;
  vec3 clearance=seats-vec3(y);
  vec3 occluded=smoothstep(vec3(.0),vec3(.55),clearance)/(1.+clearance*clearance*.09);
  float shade=dot(occluded,vec3(.54,.4,.34));
  float cavity=1.-smoothstep(.78,2.66,y);
  float wall=smoothstep(3.,6.2,max(abs(local.x),abs(local.z)));
  col*=max(.27,1.-shade-.41*cavity*wall);
  col*=mix(.87,1.08,smoothstep(-8.,8.,local.z));
  col+=.08*linearColour*max(n.x,0.);
  col+=.11*linearColour*max(0.,dot(v,n));
  // Soft shoulder on white plastic and the bright reflections in brass.
  vec3 excess=max(col-.75,vec3(0));
  col=min(col,vec3(.75))+excess/(1.+excess*4.);
  // Light falls off between adjacent keys and below their skirts.
  float crevice=smoothstep(6.7,13.2,local.y);
  col*=mix(1.,.28+.72*crevice,cap*(1.-lift));
  colour=vec4(pow(max(col,vec3(0)),vec3(1./2.2)),1.);
}`;

const backdrop = `#version 300 es
precision highp float;
uniform vec3 paper;
uniform float lift, wide, macro;
out vec4 colour;
void main(){
  vec2 q=gl_FragCoord.xy/vec2(1920,1080)-.5;
  float hot=exp(-2.8*dot(q-vec2(-.22,.29),q-vec2(-.22,.29)));
  vec3 col=mix(paper*.89,vec3(1.,.995,.98),.73*hot);
  vec2 p=(q+vec2(-.027,.398))*vec2(4.,19.);
  float occlusion=exp(-dot(p,p))*.23*lift*(1.-wide);
  col=mix(vec3(.12,.15,.19),col,smoothstep(.07,.83,lift));
  col=mix(col,mix(vec3(.025,.049,.08),vec3(.23,.29,.36),hot),macro);
  colour=vec4(col-occlusion,1.);
}`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs]
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(p, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const slots = new Map();
  return {
    use: () => gl.useProgram(p),
    at(name) {
      if (!slots.has(name)) slots.set(name, gl.getUniformLocation(p, name));
      return slots.get(name);
    }
  };
}

function basis({ azimuth: a, elevation: b, roll: r }) {
  const { sin, cos } = Math;
  const x = [cos(a), 0, -sin(a)],
    y = [-sin(a) * sin(b), cos(b), -cos(a) * sin(b)];
  return [
    ...x.map((v, i) => v * cos(r) + y[i] * sin(r)),
    ...y.map((v, i) => v * cos(r) - x[i] * sin(r)),
    sin(a) * cos(b),
    sin(b),
    cos(a) * cos(b)
  ];
}

export function createStudio(canvas, model, palette) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: true });
  if (!gl) throw new Error('Inside a switch requires WebGL 2.');
  const light = program(gl, vertex.replace('\n', '\n#define DEPTH_PASS\n'), '#version 300 es\nvoid main(){}');
  const main = program(gl, vertex, shade);
  const bg = program(
    gl,
    `#version 300 es
    void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.);}`,
    backdrop
  );
  const rgb = (key) => [1, 3, 5].map((i) => parseInt(palette[key].slice(i, i + 2), 16) / 255);
  const meshes = model.map(({ group, material, vertices, indices }) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    for (const [loc, dim, start] of [
      [0, 3, 0],
      [1, 3, 3],
      [2, 1, 6]
    ]) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, dim, gl.FLOAT, false, 28, start * 4);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    return { group, material, vao, count: indices.length, colour: rgb(material) };
  });
  const size = 1536,
    map = gl.createTexture(),
    target = gl.TEXTURE_2D;
  gl.bindTexture(target, map);
  gl.texStorage2D(target, 1, gl.DEPTH_COMPONENT24, size, size);
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(target, axis, gl.CLAMP_TO_EDGE);
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(target, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, target, map, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw new Error('Shadow map unavailable');

  function geometry(pass, pose) {
    pass.use();
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(pass.at('extension'), pose.extension);
    gl.uniform1f(pass.at('focus'), pose.focus);
    if (pass === main) {
      gl.uniformMatrix3fv(pass.at('camera'), false, basis(pose));
      gl.uniform1f(pass.at('span'), pose.span);
      gl.uniform1f(pass.at('lift'), pose.lift);
      gl.uniform3f(pass.at('seats'), pose.offsets.cap + 6.7, pose.offsets.cover + 2.71, pose.offsets.slider + 4.6);
    }
    for (const m of meshes) {
      gl.bindVertexArray(m.vao);
      if (pass === main) {
        gl.uniform3fv(pass.at('pigment'), m.colour);
        gl.uniform1f(pass.at('metal'), +['brass', 'steel'].includes(m.material));
        gl.uniform1f(pass.at('cap'), +(m.group === 'cap'));
      }
      gl.uniform3f(pass.at('offset'), 0, pose.offsets[m.group], 0);
      gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
      if (m.material === 'key' && pose.neighbours.length) {
        if (pass === main) gl.uniform3fv(pass.at('pigment'), rgb('neighbours'));
        for (const p of pose.neighbours) {
          gl.uniform3fv(pass.at('offset'), p);
          gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
        }
      }
    }
  }

  return (pose) => {
    gl.bindTexture(target, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, size, size);
    geometry(light, pose);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(target, map);
    gl.bindVertexArray(null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.DEPTH_TEST);
    bg.use();
    gl.uniform3fv(bg.at('paper'), rgb('field'));
    gl.uniform1f(bg.at('lift'), pose.lift);
    gl.uniform1f(bg.at('wide'), pose.wide);
    gl.uniform1f(bg.at('macro'), pose.macro);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    geometry(main, pose);
  };
}
