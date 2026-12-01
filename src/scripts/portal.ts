// The portal, in WebGL with flat shading: a noise swirl cut into four flat colors.
// No dependencies. It pauses when it is off screen, when the tab is hidden, and on request.

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform vec3 uHi;
uniform vec3 uMid;
uniform vec3 uLo;
uniform vec3 uDeep;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}

void main() {
  float px = 2.0 / min(uRes.x, uRes.y);
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) * px;
  uv -= uPointer * 0.035;
  float r = length(uv);
  float a = atan(uv.y, uv.x);

  // an uneven edge, as if drawn by hand
  float wob = 0.030 * sin(a * 3.0 + uTime * 0.55)
            + 0.020 * sin(a * 7.0 - uTime * 0.80)
            + 0.018 * sin(a * 13.0 + uTime * 1.30);
  float R = 0.80 + wob;

  // the swirl: more twist near the center
  float sa = a + 2.4 / (r + 0.32) - uTime * 0.32;
  vec2 q = vec2(cos(sa), sin(sa)) * r;
  float n = fbm(q * 2.7 + vec2(3.1, uTime * 0.07));
  float arms = 0.5 + 0.5 * sin(sa * 3.0 + r * 5.5);
  float v = n * 0.62 + arms * 0.38 + (0.42 - r) * 0.30;

  // four flat colors, with one pixel of smoothing between bands
  float aa = px * 1.6;
  vec3 col = uDeep;
  col = mix(col, uLo, smoothstep(0.34 - aa, 0.34 + aa, v));
  col = mix(col, uMid, smoothstep(0.47 - aa, 0.47 + aa, v));
  col = mix(col, uHi, smoothstep(0.66 - aa, 0.66 + aa, v));

  // a dark ring just inside the edge
  col = mix(col, uDeep, smoothstep(R - 0.085, R - 0.035, r) * 0.9);

  float alpha = 1.0 - smoothstep(R - px, R + px, r);

  // drops that orbit outside the edge
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float da = fi * 1.0472 + 0.4 + 0.25 * sin(uTime * 0.21 + fi * 2.1);
    float dr = 0.90 + 0.035 * sin(uTime * 0.6 + fi * 1.7);
    float size = 0.020 + 0.016 * fract(fi * 0.37);
    float d = length(uv - vec2(cos(da), sin(da)) * dr);
    float drop = 1.0 - smoothstep(size - px, size + px, d);
    col = mix(col, uMid, drop * (1.0 - alpha));
    alpha = max(alpha, drop);
  }

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

type RGB = [number, number, number];
const PALETTES: Record<string, RGB[]> = {
  morty: [
    [1.0, 0.945, 0.722],
    [0.953, 0.804, 0.353],
    [0.753, 0.561, 0.173],
    [0.29, 0.204, 0.063],
  ],
  c137: [
    [0.827, 0.969, 0.769],
    [0.561, 0.863, 0.525],
    [0.247, 0.604, 0.322],
    [0.071, 0.227, 0.133],
  ],
};

export function startPortal(host: HTMLElement) {
  const canvas = host.querySelector('canvas');
  const pauseBtn = host.querySelector<HTMLButtonElement>('[data-portal-pause]');
  const pauseLabel = host.querySelector<HTMLElement>('[data-portal-pause-label]');
  if (!canvas) return;

  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return;

  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(prog, name);
  const uRes = u('uRes');
  const uTime = u('uTime');
  const uPointer = u('uPointer');
  const uCols = [u('uHi'), u('uMid'), u('uLo'), u('uDeep')];

  host.dataset.gl = '';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dimNow = () => (document.documentElement.dataset.dim === 'c137' ? 'c137' : 'morty');
  let from = PALETTES[dimNow()];
  let to = from;
  let mixStart = -1;
  let userPaused = false;
  try {
    userPaused = localStorage.getItem('portal') === 'paused';
  } catch {
    /* No storage: start in motion. */
  }
  let onScreen = true;
  let raf = 0;
  let clock = 14.0; // Start with the swirl already formed.
  let last = 0;
  let speed = 1;
  let speedTarget = 1;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const size = Math.max(1, Math.round(canvas.clientWidth * dpr));
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
      gl.viewport(0, 0, size, size);
    }
  };

  const draw = (now: number) => {
    resize();
    let t = 1;
    if (mixStart >= 0) {
      t = Math.min(1, (now - mixStart) / 420);
      if (t >= 1) {
        from = to;
        mixStart = -1;
      }
    }
    const e = 1 - Math.pow(1 - t, 3);
    uCols.forEach((l, i) => {
      const a = from[i];
      const b = to[i];
      gl.uniform3f(l, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e);
    });
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, clock);
    gl.uniform2f(uPointer, pointer.x, pointer.y);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const running = () => !userPaused && !reduced.matches && onScreen && !document.hidden;

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    speed += (speedTarget - speed) * Math.min(1, dt * 4);
    clock += dt * speed;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5);
    draw(now);
    raf = running() ? requestAnimationFrame(frame) : 0;
  };

  const sync = () => {
    if (running()) {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    } else {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      // Draw one still frame, so that a color change still shows while paused.
      requestAnimationFrame((now) => {
        draw(now);
        if (mixStart >= 0) sync();
      });
    }
    if (pauseBtn && pauseLabel) {
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseLabel.textContent = userPaused ? 'Resume the portal' : 'Pause the portal';
    }
  };

  if (pauseBtn) {
    pauseBtn.hidden = reduced.matches;
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      try {
        localStorage.setItem('portal', userPaused ? 'paused' : 'playing');
      } catch {
        /* The choice lasts for this visit only. */
      }
      sync();
    });
  }

  window.addEventListener('dimchange', () => {
    from = from.map((c, i) => {
      // Start from the color that is on screen at this moment.
      const t = mixStart >= 0 ? Math.min(1, (performance.now() - mixStart) / 420) : 1;
      const e = 1 - Math.pow(1 - t, 3);
      return c.map((v, k) => v + (to[i][k] - v) * e) as RGB;
    });
    to = PALETTES[dimNow()];
    mixStart = performance.now();
    sync();
  });

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    host.addEventListener('pointermove', (ev) => {
      const box = canvas.getBoundingClientRect();
      pointer.tx = ((ev.clientX - box.left) / box.width) * 2 - 1;
      pointer.ty = -(((ev.clientY - box.top) / box.height) * 2 - 1);
      speedTarget = 1.8;
    });
    host.addEventListener('pointerleave', () => {
      pointer.tx = 0;
      pointer.ty = 0;
      speedTarget = 1;
    });
  }

  new IntersectionObserver((entries) => {
    onScreen = entries[0].isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', () => {
    if (pauseBtn) pauseBtn.hidden = reduced.matches;
    sync();
  });
  new ResizeObserver(() => {
    if (!raf) requestAnimationFrame(draw);
  }).observe(canvas);

  sync();
}
