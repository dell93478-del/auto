import { useEffect, useRef, useState } from 'react';

const FACES = ['front', 'back', 'right', 'left', 'up', 'down'];
const VERT = `#version 300 es
in vec2 p; out vec2 q; void main(){ q = p; gl_Position = vec4(p, 0., 1.); }`;
// Six flat pictures form a complete sphere around the seat. For each pixel, find the picture it looks into.
const FRAG = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 q; out vec4 c; uniform sampler2DArray pics; uniform vec4 view; // yaw, pitch, tan(half height), width/height
const vec3 F[6] = vec3[6](vec3(0,1,0), vec3(0,-1,0), vec3(1,0,0), vec3(-1,0,0), vec3(0,0,1), vec3(0,0,-1));
const vec3 U[6] = vec3[6](vec3(0,0,1), vec3(0,0,1), vec3(0,0,1), vec3(0,0,1), vec3(0,-1,0), vec3(0,1,0));
void main(){
  float cy = cos(view.x), sy = sin(view.x), cp = cos(view.y), sp = sin(view.y);
  vec3 f = vec3(sy*cp, cy*cp, sp), r = vec3(cy, -sy, 0.), u = cross(r, f);
  vec3 d = f + r*q.x*view.z*view.w + u*q.y*view.z;
  int b = 0; float m = -1e9;
  for (int i = 0; i < 6; i++) { float k = dot(d, F[i]); if (k > m) { m = k; b = i; } }
  vec2 t = vec2(dot(d, cross(F[b], U[b])), dot(d, U[b])) / m;
  c = texture(pics, vec3(t.x*.5+.5, .5-t.y*.5, float(b)));
}`;

export default function CabinView({ base, seat, leather, label }) {
  const canvas = useRef(null);
  const box = useRef(null);
  const gfx = useRef(null);
  const look = useRef({ yaw: 0, pitch: 0, fov: 66, gy: 0, gp: 0, gf: 66 });
  const [state, setState] = useState('loading');

  useEffect(() => {
    const el = canvas.current;
    const gl = el.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) {
      setState('unsupported');
      return undefined;
    }
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, source]) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      gl.attachShader(program, sh);
    });
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const view = gl.getUniformLocation(program, 'view');
    let frame = 0;
    const tick = () => {
      const l = look.current;
      l.yaw += (l.gy - l.yaw) * 0.22;
      l.pitch += (l.gp - l.pitch) * 0.22;
      l.fov += (l.gf - l.fov) * 0.2;
      if (gfx.current?.texture) {
        gl.viewport(0, 0, el.width, el.height);
        const tall = el.width / el.height < 1 ? 1.2 : 1;
        gl.uniform4f(view, (l.yaw * Math.PI) / 180, (l.pitch * Math.PI) / 180, Math.tan((l.fov * tall * Math.PI) / 360), el.width / el.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      const moving = Math.abs(l.gy - l.yaw) + Math.abs(l.gp - l.pitch) + Math.abs(l.gf - l.fov) > 0.02;
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    gfx.current = { gl, wake, texture: null };
    const watch = new ResizeObserver(() => {
      const r = box.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      el.width = Math.max(1, Math.round(r.width * dpr));
      el.height = Math.max(1, Math.round(r.height * dpr));
      wake();
    });
    watch.observe(box.current);
    const wheel = (e) => {
      const l = look.current;
      const next = Math.min(80, Math.max(32, l.gf + e.deltaY * 0.03));
      if (next === l.gf) return;
      e.preventDefault();
      l.gf = next;
      wake();
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      frame = 1;
      watch.disconnect();
      el.removeEventListener('wheel', wheel);
      if (gfx.current?.texture) gl.deleteTexture(gfx.current.texture);
      gfx.current = null;
    };
  }, []);

  useEffect(() => {
    Object.assign(look.current, { yaw: seat.yaw - 14, gy: seat.yaw, pitch: seat.pitch, gp: seat.pitch, gf: 66 });
    gfx.current?.wake();
  }, [seat]);

  useEffect(() => {
    let live = true;
    (async () => {
      const pics = await Promise.all(FACES.map(async (f) => {
        const img = new Image();
        img.src = `${base}/cabin/${leather}/${seat.id}-${f}.webp`;
        await img.decode();
        return img;
      }));
      const g = gfx.current;
      if (!live || !g) return;
      const { gl } = g;
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
      const size = pics[0].width;
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, size, size, 6);
      pics.forEach((p, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, p));
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v));
      if (g.texture) gl.deleteTexture(g.texture);
      g.texture = texture;
      setState('ready');
      g.wake();
    })().catch(() => live && setState((s) => (s === 'ready' ? s : 'failed')));
    return () => { live = false; };
  }, [base, seat, leather]);

  const hold = useRef(null);
  const turn = (dx, dy) => {
    const l = look.current;
    const k = l.fov / box.current.clientHeight;
    l.gy -= dx * k;
    if (seat.reach) l.gy = Math.max(-seat.reach, Math.min(seat.reach, l.gy));
    l.gp = Math.max(-75, Math.min(60, l.gp + dy * k));
    gfx.current?.wake();
  };
  const keys = (e) => {
    const m = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 50], ArrowDown: [0, -50] }[e.key];
    if (!m) return;
    e.preventDefault();
    turn(...m);
  };

  return (
    <div ref={box} className="turn-view">
      <canvas
        ref={canvas}
        role="img"
        tabIndex={0}
        aria-label={`Inside the ${label}. Drag or use the arrow keys to look around.`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          hold.current = [e.clientX, e.clientY];
        }}
        onPointerMove={(e) => {
          if (!hold.current) return;
          turn(e.clientX - hold.current[0], e.clientY - hold.current[1]);
          hold.current = [e.clientX, e.clientY];
        }}
        onPointerUp={() => { hold.current = null; }}
        onPointerCancel={() => { hold.current = null; }}
        onKeyDown={keys}
      />
      {state !== 'ready' && (
        <p className="turn-wait" role="status">
          {{ loading: 'Loading the interior', failed: 'The interior couldn’t load. Check your connection and reload.', unsupported: 'Your browser can’t show the interior view.' }[state]}
        </p>
      )}
    </div>
  );
}
