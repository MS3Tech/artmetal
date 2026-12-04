/* Onda de partículas atrás da primeira dobra, WebGL puro. Cores lidas dos tokens da paleta ativa.
   30 fps, pausa fora da tela, em aba oculta, pelo botão e com movimento reduzido (fica um quadro parado). */

const VS = `
attribute vec2 a_uv; attribute float a_rnd;
uniform float u_t; uniform float u_aspect; uniform float u_dpr; uniform float u_narrow;
varying float v_a; varying float v_c;
void main() {
  float x = (a_uv.x - 0.5) * 2.6 * max(u_aspect, 0.9);
  float z = (a_uv.y - 0.5) * 2.2;
  float y = 0.15 * sin(x * 1.3 + u_t * 0.45) + 0.11 * sin(z * 2.1 - u_t * 0.32) + 0.05 * sin((x + z) * 3.0 + u_t * 0.7);
  float c = cos(0.62), s = sin(0.62);
  vec3 p = vec3(x, c * y - s * z - mix(0.42, 0.78, u_narrow), s * y + c * z);
  float d = 3.2 - p.z;
  vec2 ndc = vec2(p.x * 2.4 / d / u_aspect, p.y * 2.4 / d);
  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = u_dpr * (1.2 + 1.6 * fract(a_rnd * 7.0)) * (3.2 / d);
  float textMask = mix(mix(0.3, 1.0, smoothstep(-0.5, 0.3, ndc.x)), 0.55, u_narrow);
  v_a = (0.3 + 0.7 * smoothstep(4.8, 2.2, d)) * textMask;
  v_c = a_rnd;
}`;
const FS = `
precision mediump float;
varying float v_a; varying float v_c;
uniform vec3 u_ink; uniform vec3 u_acc; uniform vec3 u_two;
void main() {
  vec2 q = gl_PointCoord - 0.5; float r = dot(q, q);
  if (r > 0.25) discard;
  vec3 col = v_c < 0.7 ? u_ink : (v_c < 0.92 ? u_acc : u_two);
  gl_FragColor = vec4(col, v_a * smoothstep(0.25, 0.14, r));
}`;

/* resolve qualquer cor CSS (inclusive oklch) para RGB de 0 a 1 */
function rgb(css: string): [number, number, number] {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) return [0.1, 0.1, 0.12];
  x.fillStyle = css; x.fillRect(0, 0, 1, 1);
  const d = x.getImageData(0, 0, 1, 1).data;
  return [(d[0] ?? 0) / 255, (d[1] ?? 0) / 255, (d[2] ?? 0) / 255];
}

export function initWave(canvas: HTMLCanvasElement) {
  let gl: WebGLRenderingContext | null = null;
  try { gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); } catch { gl = null; }
  if (!gl) return { setPaused() {}, recolor() {}, destroy() {} };
  const g = gl;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let prog: WebGLProgram | null = null, buf: WebGLBuffer | null = null, count = 0;
  let loc: Record<string, WebGLUniformLocation | null> = {};
  let raf = 0, last = 0, t = 8, paused = false, visible = true, lost = false, dpr = 1;

  const recolor = () => {
    if (!prog) return;
    const css = getComputedStyle(document.documentElement);
    g.uniform3fv(loc['u_ink']!, rgb(css.getPropertyValue('--ink-2')));
    g.uniform3fv(loc['u_acc']!, rgb(css.getPropertyValue('--accent')));
    g.uniform3fv(loc['u_two']!, rgb(css.getPropertyValue('--human')));
  };
  const build = () => {
    const sh = (type: number, src: string) => { const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); return s; };
    prog = g.createProgram()!;
    g.attachShader(prog, sh(g.VERTEX_SHADER, VS)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FS));
    g.linkProgram(prog); g.useProgram(prog);
    const narrow = innerWidth < 960;
    const cols = narrow ? 100 : 180, rows = narrow ? 56 : 90;
    count = cols * rows;
    const data = new Float32Array(count * 3);
    let seed = 7;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let j = 0, k = 0; j < rows; j++) for (let i = 0; i < cols; i++, k++) {
      data[k * 3] = (i + rand() * 0.6) / (cols - 1); data[k * 3 + 1] = (j + rand() * 0.6) / (rows - 1); data[k * 3 + 2] = rand();
    }
    buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);
    const uv = g.getAttribLocation(prog, 'a_uv'), rn = g.getAttribLocation(prog, 'a_rnd');
    g.enableVertexAttribArray(uv); g.vertexAttribPointer(uv, 2, g.FLOAT, false, 12, 0);
    g.enableVertexAttribArray(rn); g.vertexAttribPointer(rn, 1, g.FLOAT, false, 12, 8);
    loc = {};
    for (const u of ['u_t', 'u_aspect', 'u_dpr', 'u_narrow', 'u_ink', 'u_acc', 'u_two']) loc[u] = g.getUniformLocation(prog, u);
    g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0);
    recolor();
  };
  const draw = () => {
    if (lost || !prog) return;
    g.viewport(0, 0, canvas.width, canvas.height);
    g.clear(g.COLOR_BUFFER_BIT);
    g.uniform1f(loc['u_t']!, t);
    g.uniform1f(loc['u_aspect']!, canvas.width / Math.max(canvas.height, 1));
    g.uniform1f(loc['u_dpr']!, dpr);
    g.uniform1f(loc['u_narrow']!, innerWidth < 960 ? 1 : 0);
    g.drawArrays(g.POINTS, 0, count);
  };
  const size = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
    draw();
  };
  const step = (now: number) => {
    raf = 0;
    if (paused || reduced || !visible || document.hidden || lost) return;
    if (now - last >= 31) { t += Math.min((now - last) / 1000, 0.05); last = now; draw(); }
    raf = requestAnimationFrame(step);
  };
  const play = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const onVis = () => play();
  const onLost = (e: Event) => { e.preventDefault(); lost = true; canvas.classList.remove('on'); };
  const onRestored = () => { lost = false; build(); size(); canvas.classList.add('on'); play(); };

  build();
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; play(); }); io.observe(canvas);
  document.addEventListener('visibilitychange', onVis);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  size(); canvas.classList.add('on'); play();

  return {
    setPaused(p: boolean) { paused = p; play(); },
    recolor() { recolor(); draw(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (buf) g.deleteBuffer(buf);
      if (prog) g.deleteProgram(prog);
    },
  };
}
