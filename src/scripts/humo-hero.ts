// Humo cálido para el fondo blanco del hero: volutas naranjas y durazno muy suaves que
// se mueven lento, más presentes abajo y a los costados para no ensuciar el texto.
// El cursor empuja levemente el humo. Sin WebGL, el hero queda con su halo de siempre.

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uT;
uniform vec2 uCursor;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;          // y hacia arriba
  vec2 q = vec2(uv.x * uRes.x / uRes.y, uv.y);
  vec2 c = vec2(uCursor.x * uRes.x / uRes.y, uCursor.y);

  // El cursor desplaza el campo de humo un poco
  vec2 empuje = (q - c) * 0.18 * exp(-dot(q - c, q - c) * 3.0);

  // Volutas: ruido deformado por otro ruido (domain warping) que sube lento
  vec2 p = q * 1.6 + empuje;
  vec2 w = vec2(fbm(p + vec2(0.0, -uT * 0.05)), fbm(p + vec2(5.2, 1.3) + vec2(uT * 0.03, 0.0)));
  float n = fbm(p * 1.3 + w * 1.8 + vec2(uT * 0.02, -uT * 0.06));
  float humo = smoothstep(0.38, 0.88, n);

  // Presencia: fuerte abajo y en los costados, casi nula detrás del texto (arriba al centro)
  float abajo = 1.0 - smoothstep(0.05, 0.7, uv.y);
  float costados = smoothstep(0.18, 0.5, abs(uv.x - 0.5));
  float zonaTexto = (1.0 - smoothstep(0.12, 0.42, abs(uv.x - 0.5))) * smoothstep(0.5, 0.75, uv.y);
  float presencia = clamp(abajo * 0.9 + costados * 0.6 + 0.15, 0.0, 1.0) * (1.0 - zonaTexto * 0.85);

  float a = humo * presencia;
  // Durazno en lo tenue, naranja de marca en lo denso
  vec3 durazno = vec3(0.992, 0.906, 0.847);
  vec3 naranja = vec3(0.949, 0.376, 0.047);
  vec3 tinte = mix(durazno, naranja, smoothstep(0.5, 1.0, n) * 0.45);
  float alfa = a * 0.5;

  gl_FragColor = vec4(tinte * alfa, alfa); // alfa premultiplicado sobre el blanco del hero
}`;

export function iniciarHumo(canvas: HTMLCanvasElement, hero: HTMLElement): boolean {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return false;

  const compilar = (tipo: number, src: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uT = gl.getUniformLocation(prog, 'uT');
  const uCursor = gl.getUniformLocation(prog, 'uCursor');

  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // El humo es difuso: se dibuja a menor resolución y el navegador lo escala
  const escala = 0.5;
  const cursor = { x: 0.5, y: 0.3 };
  const meta = { x: 0.5, y: 0.3 };
  let visible = true;
  let raf = 0;
  let previo = performance.now();
  const t0 = previo;

  const medir = () => {
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * escala));
    canvas.height = Math.max(1, Math.round(r.height * escala));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  };

  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = canvas.getBoundingClientRect();
    meta.x = (e.clientX - r.left) / r.width;
    meta.y = 1 - (e.clientY - r.top) / r.height;
  });
  hero.addEventListener('pointerleave', () => {
    meta.x = 0.5;
    meta.y = 0.3;
  });

  const dibujar = (ahora: number) => {
    const dt = Math.min((ahora - previo) / 1000, 0.1);
    previo = ahora;
    const k = 1 - Math.pow(0.08, dt);
    cursor.x += (meta.x - cursor.x) * k;
    cursor.y += (meta.y - cursor.y) * k;
    gl.uniform1f(uT, quieto ? 20 : (ahora - t0) / 1000);
    gl.uniform2f(uCursor, cursor.x, cursor.y);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (visible && !quieto) raf = requestAnimationFrame(dibujar);
  };

  const arrancar = () => {
    cancelAnimationFrame(raf);
    previo = performance.now();
    raf = requestAnimationFrame(dibujar);
  };

  medir();
  new ResizeObserver(() => {
    medir();
    arrancar();
  }).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) arrancar();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    visible = document.visibilityState === 'visible';
    if (visible) arrancar();
  });

  arrancar();
  return true;
}
