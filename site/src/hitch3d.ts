/* Engate regulável em 3D, WebGL puro e sem biblioteca. O modelo é montado por código (haste, trilho com furos,
   suporte, pinos e esfera) em milímetros; as cotas são pontos do modelo projetados na tela a cada quadro.
   As medidas são de exemplo até a Artmetal enviar o desenho técnico de cada peça. */

export type Finish = 'Cromado' | 'Preto fosco' | 'Vermelho';
type V3 = [number, number, number];
type Dim = { a: V3; b?: V3; text: string };

const FINISH: Record<Finish, { base: V3; metal: number }> = {
  'Cromado': { base: [0.93, 0.94, 0.96], metal: 1 },
  'Preto fosco': { base: [0.1, 0.1, 0.115], metal: 0.12 },
  'Vermelho': { base: [0.7, 0.07, 0.1], metal: 0.28 },
};

const PITCH = 38;

function buildModel(holes: number) {
  const d: number[] = [];
  const tri = (p: V3[], n: V3[], m: number) => { for (let i = 0; i < 3; i++) d.push(...p[i]!, ...n[i]!, m); };
  const quad = (a: V3, b: V3, c: V3, e: V3, n: V3, m: number) => { tri([a, b, c], [n, n, n], m); tri([a, c, e], [n, n, n], m); };
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: number) => {
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], m);
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], m);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], m);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], m);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], m);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], m);
  };
  /* cilindro ao longo de Y ('y') ou de Z ('z'), centrado em (cx, cy, cz) */
  const cyl = (axis: 'y' | 'z', cx: number, cy: number, cz: number, r: number, len: number, m: number, seg = 28) => {
    const at = (u: number, v: number, w: number): V3 => (axis === 'y' ? [cx + u, cy + w, cz + v] : [cx + u, cy + v, cz + w]);
    const dir = (u: number, v: number, w: number): V3 => (axis === 'y' ? [u, w, v] : [u, v, w]);
    const h = len / 2;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2;
      const a1 = ((i + 1) / seg) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const n0 = dir(c0, s0, 0), n1 = dir(c1, s1, 0);
      tri([at(r * c0, r * s0, -h), at(r * c1, r * s1, -h), at(r * c1, r * s1, h)], [n0, n1, n1], m);
      tri([at(r * c0, r * s0, -h), at(r * c1, r * s1, h), at(r * c0, r * s0, h)], [n0, n1, n0], m);
      const up = dir(0, 0, 1), dn = dir(0, 0, -1);
      tri([at(0, 0, h), at(r * c0, r * s0, h), at(r * c1, r * s1, h)], [up, up, up], m);
      tri([at(0, 0, -h), at(r * c1, r * s1, -h), at(r * c0, r * s0, -h)], [dn, dn, dn], m);
    }
  };
  const sphere = (cx: number, cy: number, cz: number, r: number, m: number, lon = 28, lat = 18) => {
    const pt = (i: number, j: number): V3 => {
      const th = (j / lat) * Math.PI, ph = (i / lon) * Math.PI * 2;
      return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
    };
    const pos = (n: V3): V3 => [cx + n[0] * r, cy + n[1] * r, cz + n[2] * r];
    for (let j = 0; j < lat; j++) for (let i = 0; i < lon; i++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), e = pt(i, j + 1);
      tri([pos(a), pos(b), pos(c)], [a, b, c], m);
      tri([pos(a), pos(c), pos(e)], [a, c, e], m);
    }
  };

  /* materiais: 0 acabamento, 1 furo, 2 aço polido (esfera e pinos), 3 haste */
  const top = 30;
  const bottom = -(holes * PITCH) - 6;
  const holeY = (i: number) => -19 - i * PITCH;

  box(-250, 0, -25, 25, -25, 25, 3);                       /* haste de encaixe, 2 polegadas */
  cyl('z', -205, 0, 0, 8.5, 50.8, 1, 20);
  box(0, 14, bottom, top, -31, 31, 0);                     /* costas do trilho */
  box(0, 75, bottom, top, 19, 31, 0);                      /* chapas laterais */
  box(0, 75, bottom, top, -31, -19, 0);
  for (let i = 0; i < holes; i++) cyl('z', 44, holeY(i), 0, 9, 62.8, 1, 22);

  const hi = holes - 2, lo = holes - 1;
  const blockTop = holeY(hi) + 19, blockBottom = holeY(lo) - 19;
  box(14, 75, blockBottom, blockTop, -18.5, 18.5, 0);      /* corrediça entre as chapas */
  box(60, 190, blockBottom, blockBottom + 24, -30, 30, 0); /* mesa da esfera */
  for (const i of [hi, lo]) {                              /* pinos de trava */
    cyl('z', 44, holeY(i), 0, 8, 92, 2, 22);
    cyl('z', 44, holeY(i), 49, 13, 6, 2, 22);
    cyl('z', 44, holeY(i), -47, 4, 10, 2, 12);
  }
  const tableTop = blockBottom + 24;
  cyl('y', 152, tableTop + 4, 0, 24, 8, 2);
  cyl('y', 152, tableTop + 16, 0, 14, 20, 2);
  sphere(152, tableTop + 46, 0, 25.4, 2);

  const height = top - bottom;
  const dims: Dim[] = [
    { a: [-12, top, 58], b: [-12, bottom, 58], text: `Altura ${height} mm` },
    { a: [-250, top + 42, 0], b: [190, top + 42, 0], text: 'Comprimento 440 mm' },
    { a: [152, tableTop + 46 + 25.4, 0], text: 'Esfera de 2 pol (50,8 mm)' },
    { a: [-250, -25, 25], text: 'Encaixe de 2 pol' },
    { a: [44, holeY(0), -32], text: `${holes} furos, passo de ${PITCH} mm` },
  ];
  const center: V3 = [-30, (top + bottom) / 2 + 22, 0];
  return { data: new Float32Array(d), count: d.length / 7, center, radius: Math.hypot(230, height / 2 + 30), dims };
}

const VS = `
attribute vec3 a_p; attribute vec3 a_n; attribute float a_m;
uniform vec3 u_c; uniform vec4 u_r; uniform float u_f; uniform float u_aspect; uniform float u_dist;
varying vec3 v_n; varying float v_m;
vec3 rot(vec3 q) {
  float x = u_r.x * q.x + u_r.y * q.z;
  float z = -u_r.y * q.x + u_r.x * q.z;
  return vec3(x, u_r.z * q.y - u_r.w * z, u_r.w * q.y + u_r.z * z);
}
void main() {
  vec3 q = rot(a_p - u_c);
  float w = u_dist - q.z;
  float depth = (w - u_dist * 0.2) / (u_dist * 1.8) * 2.0 - 1.0;
  gl_Position = vec4(q.x * u_f / u_aspect, q.y * u_f, depth * w, w);
  v_n = rot(a_n); v_m = a_m;
}`;

const FS = `
precision mediump float;
varying vec3 v_n; varying float v_m;
uniform vec3 u_base; uniform float u_metal;
vec3 studio(vec3 r) {
  float h = r.y * 0.5 + 0.5;
  vec3 env = mix(vec3(0.6, 0.61, 0.64), vec3(1.0), smoothstep(0.28, 0.6, h));
  env *= 1.0 - 0.42 * smoothstep(0.07, 0.0, abs(h - 0.44));
  env *= 0.86 + 0.14 * sin(r.x * 7.0 + r.z * 3.0);
  return env;
}
void main() {
  vec3 n = normalize(v_n);
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
  float diff = 0.34 + 0.66 * max(dot(n, normalize(vec3(0.35, 0.75, 0.6))), 0.0);
  float spec = pow(max(dot(r, normalize(vec3(0.3, 0.8, 0.55))), 0.0), 26.0);
  vec3 base = u_base; float metal = u_metal;
  if (v_m > 2.5) { base = vec3(0.2, 0.2, 0.22); metal = 0.3; }
  else if (v_m > 1.5) { base = vec3(0.95, 0.96, 0.97); metal = 1.0; }
  else if (v_m > 0.5) { base = vec3(0.05, 0.05, 0.06); metal = 0.0; }
  vec3 col = base * mix(vec3(diff), studio(r) * (0.72 + 0.34 * diff), metal) + spec * mix(0.16, 0.5, metal);
  gl_FragColor = vec4(col, 1.0);
}`;

export type ViewerOptions = { holes: number; finish: Finish; dims: boolean; auto: boolean };

export function createViewer(canvas: HTMLCanvasElement, overlay: HTMLElement, opts: ViewerOptions) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl: WebGLRenderingContext | null = null;
  try { gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' }); } catch { gl = null; }
  if (!gl) { canvas.dataset['state'] = 'sem-webgl'; return { update() {}, destroy() {} }; }
  const g = gl;

  let o = { ...opts };
  let model = buildModel(o.holes);
  let prog: WebGLProgram | null = null;
  let buf: WebGLBuffer | null = null;
  let loc: Record<string, WebGLUniformLocation | null> = {};
  let yaw = -0.62, pitch = 0.2, vel = 0;
  let auto = o.auto && !reduced;
  let dragging = false, lastX = 0, lastY = 0;
  let raf = 0, last = 0, visible = true, lost = false;
  let w = 1, h = 1;
  const F = 1 / Math.tan((28 * Math.PI) / 360);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  overlay.append(svg);
  let marks: { line: SVGLineElement; label: HTMLSpanElement }[] = [];

  const setup = () => {
    const sh = (type: number, src: string) => { const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); return s; };
    prog = g.createProgram()!;
    g.attachShader(prog, sh(g.VERTEX_SHADER, VS));
    g.attachShader(prog, sh(g.FRAGMENT_SHADER, FS));
    g.linkProgram(prog);
    g.useProgram(prog);
    loc = {};
    for (const u of ['u_c', 'u_r', 'u_f', 'u_aspect', 'u_dist', 'u_base', 'u_metal']) loc[u] = g.getUniformLocation(prog, u);
    g.enable(g.DEPTH_TEST);
    g.clearColor(0, 0, 0, 0);
    upload();
  };
  const upload = () => {
    if (!prog) return;
    if (buf) g.deleteBuffer(buf);
    buf = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, model.data, g.STATIC_DRAW);
    const attr = (name: string, size: number, offset: number) => {
      const a = g.getAttribLocation(prog!, name);
      g.enableVertexAttribArray(a);
      g.vertexAttribPointer(a, size, g.FLOAT, false, 28, offset);
    };
    attr('a_p', 3, 0); attr('a_n', 3, 12); attr('a_m', 1, 24);
  };
  const buildMarks = () => {
    svg.replaceChildren();
    overlay.querySelectorAll('span').forEach((s) => s.remove());
    marks = model.dims.map((dim) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      svg.append(line);
      const label = document.createElement('span');
      label.textContent = dim.text;
      overlay.append(label);
      return { line, label };
    });
  };

  const dist = () => (model.radius / Math.sin((28 * Math.PI) / 360)) * 0.8 / Math.min(1, (w / h) * 0.92);
  const project = (p: V3): [number, number] => {
    const c = model.center, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const qx = p[0] - c[0], qy = p[1] - c[1], qz = p[2] - c[2];
    const x = cy * qx + sy * qz, z = -sy * qx + cy * qz;
    const y = cp * qy - sp * z, z2 = sp * qy + cp * z;
    const ww = dist() - z2;
    return [((x * F) / (w / h) / ww * 0.5 + 0.5) * w, (0.5 - (y * F) / ww * 0.5) * h];
  };

  const draw = () => {
    if (lost || !prog) return;
    const f = FINISH[o.finish];
    g.viewport(0, 0, canvas.width, canvas.height);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.uniform3fv(loc['u_c']!, model.center);
    g.uniform4f(loc['u_r']!, Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch));
    g.uniform1f(loc['u_f']!, F);
    g.uniform1f(loc['u_aspect']!, w / h);
    g.uniform1f(loc['u_dist']!, dist());
    g.uniform3fv(loc['u_base']!, f.base);
    g.uniform1f(loc['u_metal']!, f.metal);
    g.drawArrays(g.TRIANGLES, 0, model.count);
    overlay.hidden = !o.dims;
    if (!o.dims) return;
    model.dims.forEach((dim, i) => {
      const m = marks[i];
      if (!m) return;
      const a = project(dim.a);
      const b = dim.b ? project(dim.b) : a;
      m.line.setAttribute('x1', a[0].toFixed(1)); m.line.setAttribute('y1', a[1].toFixed(1));
      m.line.setAttribute('x2', b[0].toFixed(1)); m.line.setAttribute('y2', b[1].toFixed(1));
      m.line.style.display = dim.b ? '' : 'none';
      m.label.style.transform = `translate(${((a[0] + b[0]) / 2).toFixed(1)}px, ${((a[1] + b[1]) / 2).toFixed(1)}px) translate(-50%, -50%)`;
      m.label.classList.toggle('is-point', !dim.b);
    });
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (auto) yaw += dt * 0.32;
    if (!dragging && Math.abs(vel) > 0.0004) { yaw += vel; vel *= 0.92; } else if (!dragging) vel = 0;
    draw();
    if ((auto || vel !== 0 || dragging) && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const size = () => {
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    w = r.width; h = r.height;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    draw();
  };

  const down = (e: PointerEvent) => { dragging = true; auto = false; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); kick(); };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    vel = (e.clientX - lastX) * 0.009;
    yaw += vel;
    pitch = Math.max(-0.55, Math.min(0.95, pitch + (e.clientY - lastY) * 0.006));
    lastX = e.clientX; lastY = e.clientY;
  };
  const up = () => { dragging = false; kick(); };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
    if (!step) return;
    e.preventDefault(); auto = false;
    yaw += step[0]!; pitch = Math.max(-0.55, Math.min(0.95, pitch + step[1]!));
    draw();
  };
  const onLost = (e: Event) => { e.preventDefault(); lost = true; };
  const onRestored = () => { lost = false; setup(); size(); kick(); };
  const onVis = () => { if (!document.hidden) kick(); };

  setup(); buildMarks();
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) kick(); });
  io.observe(canvas);
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', key);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  document.addEventListener('visibilitychange', onVis);
  size(); kick();
  canvas.dataset['state'] = 'pronto';

  return {
    update(next: Partial<ViewerOptions>) {
      const rebuilt = next.holes !== undefined && next.holes !== o.holes;
      o = { ...o, ...next };
      if (next.auto !== undefined) auto = next.auto && !reduced;
      if (rebuilt) { model = buildModel(o.holes); upload(); buildMarks(); }
      draw(); kick();
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('keydown', key);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      document.removeEventListener('visibilitychange', onVis);
      if (buf) g.deleteBuffer(buf);
      if (prog) g.deleteProgram(prog);
      svg.remove();
      overlay.querySelectorAll('span').forEach((s) => s.remove());
    },
  };
}
