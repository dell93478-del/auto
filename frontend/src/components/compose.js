// Builds a finished picture of the car from its rendered layers. Light adds up, so each part (paint, wheels,
// calipers, roof, lamps) was rendered on its own and is simply multiplied by its color and summed.
// The result then goes through the same camera look the renders use. Layers are packed by pack.py.
import { CALIPERS, FRONT_LIGHTS, REAR_LIGHTS, ROOFS, WHEEL_FINISHES } from '../config/build';

const lin = (hex) => [1, 3, 5].map((i) => {
  const c = parseInt(hex.slice(i, i + 2), 16) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
const times = (c, k) => c.map((v) => v * k);
const pick = (list, id) => list.find((o) => o.id === id) || list[0];
const RIM_GAIN = { 'satin-gold': 1.1, gunmetal: 1.3, obsidian: 1.6, bronze: 1.6, 'race-white': 0.95 };
const REAR_POWER = { red: 1, smoked: 0.4, bright: 2.8 };

// Which layers a build needs, and how strongly each one counts.
export function recipe({ color, finish = 'Metallic', wheel, caliper, roof, front, rear }, set = {}) {
  const paint = lin(color);
  const parts = [];
  if (finish === 'Matte') parts.push(['restm', [1, 1, 1]], ['paintm', paint]);
  else {
    parts.push(['rest', [1, 1, 1]]);
    if (finish === 'Metallic') parts.push(['paint', paint]);
    else if (finish === 'Pearl') parts.push(['paint', times(paint, 0.45)], ['paintg', times(paint, 0.55)]);
    else parts.push(['paintg', paint]);
  }
  const w = pick(WHEEL_FINISHES, wheel);
  parts.push(['rim', w.id === 'alloy-silver' ? [0.62, 0.64, 0.66] : times(lin(w.hex), RIM_GAIN[w.id] || 1)]);
  if (set.calipers) parts.push(['cal', lin(pick(CALIPERS, caliper).hex || set.calipers)]);
  const r = pick(ROOFS, roof);
  if (r.hex) {
    // Take the body color off the roof first, then add the new one.
    if (set.paintedRoof) {
      parts.filter(([k]) => k.startsWith('paint')).forEach(([k, g]) => parts.push([k.replace('paint', 'proof'), times(g, -1)]));
    }
    if (r.weave) parts.push(['carbon', [1, 1, 1]]);
    else if (r.id !== 'black') parts.push(['roof', lin(r.hex)]);
  }
  const f = pick(FRONT_LIGHTS, front);
  parts.push(['lf', f.id === 'white' ? [1, 1, 1] : f.dark ? [0.16, 0.17, 0.2] : times(lin(f.beam), 1.5)]);
  parts.push(['lr', times([1, 1, 1], REAR_POWER[pick(REAR_LIGHTS, rear).id])]);
  return parts;
}

const MAX = 11;
const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 uv; out vec4 o; uniform sampler2DArray layers; uniform sampler2D look; uniform vec3 gain[${MAX}]; uniform int count;
vec3 tile(vec2 rg, float b){ return texture(look, vec2((b*32. + rg.x + .5)/1024., (31.5 - rg.y)/32.)).rgb; }
void main(){
  vec3 c = vec3(0.);
  for (int i = 0; i < count; i++) c += pow(texture(layers, vec3(uv, float(i))).rgb, vec3(3.2)) * 8. * gain[i];
  vec3 t = clamp((log2(max(c, vec3(1e-6))) + 11.) / 15.5, 0., 1.) * 31.;
  float b = min(floor(t.b), 30.);
  vec3 a = mix(tile(t.rg, b), tile(t.rg, b + 1.), t.b - b);
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  o = vec4(a + n / 255., 1.);
}`;

const bitmap = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
};

export class Composer {
  constructor(base) {
    this.base = base;
    this.chain = Promise.resolve();
  }

  async open() {
    const [views, look] = await Promise.all([
      fetch(`${this.base}/layers/views.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject(new Error('views')))),
      bitmap('/renders/look.png')
    ]);
    this.views = views;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('webgl2');
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, source]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(program, s);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const settings = (target) => [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(target, k, v));
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, look);
    settings(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
    settings(gl.TEXTURE_2D_ARRAY);
    gl.uniform1i(gl.getUniformLocation(program, 'layers'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'look'), 1);
    Object.assign(this, { canvas, gl, count: gl.getUniformLocation(program, 'count'), gain: gl.getUniformLocation(program, 'gain') });
    return views;
  }

  // The picture for one view, as an image ready to draw.
  async make(view, parts, wanted = () => true) {
    const pics = await Promise.all(parts.map(([k]) => bitmap(`${this.base}/layers/${view.name}-${k}.webp`)));
    // One at a time: they share the graphics canvas.
    const job = this.chain.then(async () => {
      if (!wanted()) return null;
      const { gl, canvas } = this;
      const { width, height } = pics[0];
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, width, height, MAX);
      }
      pics.forEach((p, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, width, height, 1, gl.RGBA, gl.UNSIGNED_BYTE, p));
      gl.uniform3fv(this.gain, new Float32Array(parts.flatMap(([, g]) => g)));
      gl.uniform1i(this.count, parts.length);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return new Promise((done) => { canvas.toBlob(done, 'image/jpeg', 0.94); });
    });
    this.chain = job.catch(() => {});
    const blob = await job;
    pics.forEach((p) => p.close());
    if (!blob) return null;
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.src = url;
    await img.decode();
    img.release = () => URL.revokeObjectURL(url);
    return img;
  }

  close() {
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
    this.gl = null;
  }
}
