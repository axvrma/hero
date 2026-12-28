// One handful of dots, endless things to become. The same dots replot themselves
// as one object after another above a dotted floor, and drift apart as the
// scene's progress moves from 0 to 1.

const FLOOR = [72, 40];

const VERTEX = `#version 300 es
in vec4 from; in vec4 to; in vec3 fromNormal; in vec3 toNormal; in vec4 seed;
uniform mat4 viewProjection; uniform vec3 eye; uniform vec3 pointer; uniform float aspect;
uniform float blend; uniform float leave; uniform float clock; uniform float pulse; uniform float grow; uniform float dot_; uniform bool ground;
out float accent; out float strength;
float ease(float t) { t = clamp(t, 0.0, 1.0); return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
void main() {
  vec3 at;
  if (ground) {
    ivec2 cell = ivec2(gl_VertexID % ${FLOOR[0]}, gl_VertexID / ${FLOOR[0]});
    vec2 plan = (vec2(cell) / vec2(${FLOOR[0] - 1}.0, ${FLOOR[1] - 1}.0) - .5) * vec2(27.0, 17.0);
    float far = length(plan);
    at = vec3(plan.x, -3.95 + sin(plan.x * .55 + clock * .6) * .13 + sin(plan.y * .8 - clock * .45) * .1, plan.y);
    // Each rebuild, and each tap, sends a ring across the floor.
    float ring = far - blend * 12.0;
    float tap = far - pulse * 12.0;
    at.y += exp(-ring * ring * .7) * sin(blend * 3.1416) * .75 + exp(-tap * tap * .7) * sin(pulse * 3.1416) * .9;
    accent = step(.965, fract(sin(float(gl_VertexID) * 12.9898) * 43758.5453));
    strength = .8 * (1.0 - smoothstep(2.0, 11.5, far)) * grow * (1.0 - leave);
  } else {
    float b = ease(blend * 1.5 - seed.x * .5);
    float l = ease(leave * 1.4 - seed.y * .4);
    float air = sin(b * 3.14159);
    vec3 object = mix(from.xyz, to.xyz, b);
    // Swirl outwards between one object and the next.
    float angle = air * (1.1 + seed.y);
    object.xz = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * object.xz * (1.0 + air * (.3 + seed.z * .7));
    object.y += air * (seed.w - .5) * 2.6;
    float turn = seed.x * 6.2832 + clock * .12;
    float radius = 3.2 + seed.y * 5.6;
    vec3 loose = vec3(cos(turn) * radius, (seed.z - .5) * 8.5 + sin(clock * .8 + seed.w * 20.0) * .2, sin(turn) * radius);
    at = mix(object, loose, l);
    at.y += (1.0 - ease(grow * 1.8 - seed.x * .8)) * -(object.y + 3.95);
    float ring = length(at.xy) - pulse * 14.0;
    at += normalize(at + vec3(.001)) * exp(-ring * ring * 1.2) * step(.001, pulse) * (1.0 - pulse) * .9;
    // Dots on the far side fade, so an object reads as solid without being filled in.
    vec3 normal = normalize(mix(fromNormal, toNormal, b) + vec3(.0001));
    float facing = smoothstep(-.12, .4, dot(normal, normalize(eye - at)));
    strength = mix(mix(.1, 1.0, facing), .7, max(air, l));
    accent = mix(mix(max(from.w, 0.0), max(to.w, 0.0), b), step(.93, seed.w), l);
    // Spare dots wait unseen inside a visible one until the next object needs them.
    strength *= mix(mix(max(step(0.0, from.w), air), max(step(0.0, to.w), air), b), 1.0, l);
  }
  gl_Position = viewProjection * vec4(at, 1.0);
  // The drawing leans away from the pointer.
  vec2 away = (gl_Position.xy / gl_Position.w - pointer.xy) * vec2(aspect, 1.0);
  float near = exp(-dot(away, away) * 26.0) * pointer.z;
  gl_Position.xy += away / vec2(aspect, 1.0) * near * .38 * gl_Position.w;
  gl_PointSize = dot_ * (ground ? 1.0 : 1.0 + accent * .5);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in float accent; in float strength;
uniform vec3 base; uniform vec3 glow;
out vec4 result;
void main() {
  result = vec4(mix(base, glow, step(.5, accent)) * strength, strength);
}`;

const SCALE = .25;
const TAU = Math.PI * 2;
const range = (from, to, step) => Array.from({ length: Math.floor((to - from) / step + 1.001) }, (_, i) => from + i * step);
const segment = (x, y, ax, ay, bx, by) => {
  const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
};
const inside = (x, y, points) => points.reduce((odd, [ax, ay], i) => {
  const [bx, by] = points[(i + 1) % points.length];
  return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !odd : odd;
}, false);

// Plotting tools. Each returns dots as [x, y, z, accent, normal x, y, z].

/** A turned shape: rings of evenly spaced dots around the upright axis. */
function turned(bottom, top, radius, paint = () => 0, [row, gap] = [.62, .62]) {
  return range(bottom, top, row).flatMap((y) => {
    const r = radius(y);
    const count = Math.max(1, Math.round((TAU * r) / gap));
    const slope = (radius(Math.min(top, y + .1)) - radius(Math.max(bottom, y - .1))) / .2;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * TAU;
      const at = [Math.sin(a) * r, y, Math.cos(a) * r];
      return [...at, paint(...at), Math.sin(a), -slope, Math.cos(a)];
    });
  });
}

/** Six dotted faces. */
function block([cx, cy, cz], [w, h, d], paint = () => 0, step = .66) {
  const size = [w, h, d];
  return [0, 1, 2].flatMap((axis) => [1, -1].flatMap((sign) => {
    const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
    const lines = (half) => { const n = Math.max(1, Math.round((half * 2) / step)); return range(0, n, 1).map((i) => (i / n) * half * 2 - half); };
    return lines(size[u]).flatMap((a) => lines(size[v]).map((b) => {
      const at = [0, 0, 0];
      at[axis] = sign * size[axis];
      at[u] = a;
      at[v] = b;
      const normal = [0, 0, 0];
      normal[axis] = sign;
      return [at[0] + cx, at[1] + cy, at[2] + cz, paint(at[0], at[1], at[2]), ...normal];
    }));
  }));
}

/** A flat outline given thickness: dotted front and back, with ruled edges. */
function cutout(points, depth, paint = () => 0, step = .6) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const faces = range(Math.min(...ys) + step / 2, Math.max(...ys), step).flatMap((y) => range(Math.min(...xs) + step / 2, Math.max(...xs), step)
    .filter((x) => inside(x, y, points)).flatMap((x) => [[x, y, depth, paint(x, y), 0, 0, 1], [x, y, -depth, 0, 0, 0, -1]]));
  const edges = points.flatMap(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length];
    const length = Math.hypot(bx - ax, by - ay);
    const count = Math.max(1, Math.round(length / (step * .7)));
    return range(0, count - 1, 1).flatMap((k) => range(-depth, depth, depth / 2).map((z) => [
      ax + ((bx - ax) * k) / count, ay + ((by - ay) * k) / count, z, 0, (by - ay) / length, (ax - bx) / length, Math.sign(z) * .8]));
  });
  return [...faces, ...edges];
}

const rounded = (w, h, r) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx, sy], corner) => range(0, 5, 1).map((i) => {
  const a = ((corner + i / 5) * Math.PI) / 2;
  return [sx * (w - r) + Math.cos(a) * r, sy * (h - r) + Math.sin(a) * r];
}));

const OBJECTS = {
  idea() {
    const glass = (y) => (y >= -3.2 ? Math.sqrt(Math.max(.02, 8 ** 2 - (y - 3.4) ** 2)) : 4.45 - (-3.2 - y) * .24);
    const rays = range(0, 6, 1).flatMap((i) => {
      const a = (i / 6) * Math.PI;
      return range(10.6, 13.6, .5).flatMap((r) => [-.3, .3].map((side) => [Math.cos(a) * r - Math.sin(a) * side, 3.4 + Math.sin(a) * r + Math.cos(a) * side, 0, 1, 0, .2, 1]));
    });
    return [...turned(-6.4, 11.3, glass), ...turned(-11.6, -7.2, (y) => 3.3 + Math.cos((y + 7.2) * 2.85) * .35, (x, y) => (Math.cos((y + 7.2) * 2.85) > .2 ? 1 : 0), [.44, .6]), ...rays];
  },
  rocket() {
    const hull = (y) => (y > 3 ? 4.6 * Math.sqrt(Math.max(.002, 1 - (y - 3) / 10.6)) : 4.6 - Math.max(0, -y - 2) * .16);
    const porthole = (x, y, z) => { const r = Math.hypot(x, y - 3.4); return z > 0 && r > 1 && r < 2.2 ? 1 : 0; };
    const fins = [0, 1, 2, 3].flatMap((i) => {
      const [c, n] = [Math.round(Math.cos((i * Math.PI) / 2)), Math.round(Math.sin((i * Math.PI) / 2))];
      return cutout([[4.2, -1.6], [10.4, -9.8], [10.4, -11.4], [3.6, -8.6]], .5, undefined, .66).map(([x, y, z, a, nx, ny, nz]) => [x * c + z * n, y, z * c - x * n, a, nx * c + nz * n, ny, nz * c - nx * n]);
    });
    return [...turned(-8, 13.6, hull, porthole), ...fins, ...turned(-14, -8.6, (y) => .2 + (y + 14) * .5, () => 1, [.55, .55])];
  },
  robot() {
    const face = (x, y, z) => {
      if (z < 4.9) return 0;
      return Math.hypot(Math.abs(x) - 3.4, y - .9) < 1.6 || (Math.abs(y + 2.9) < .4 && Math.abs(x) < 3) ? 1 : 0;
    };
    return [
      ...block([0, 5, 0], [8, 5, 5], face), ...block([-9, 5, 0], [1, 2, 2]), ...block([9, 5, 0], [1, 2, 2]),
      ...turned(10.2, 12.4, () => .3, undefined, [.5, .5]), ...turned(12.4, 15, (y) => Math.sqrt(Math.max(.02, 1.3 ** 2 - (y - 13.7) ** 2)), () => 1, [.4, .5]),
      ...turned(-1.8, -.2, () => 2), ...block([0, -7, 0], [6, 5, 3.4], (x, y, z) => (z > 3.3 && Math.hypot(x, y - 1) < 1.5 ? 1 : 0)),
      ...block([-8, -6.6, 0], [1, 4, 1.4]), ...block([8, -6.6, 0], [1, 4, 1.4]),
    ];
  },
  heart() {
    const beat = [[-13, .6], [-4, .6], [-2, 5], [1, -5.4], [3, .6], [13, .6]];
    const level = (x, y, z) => { const [u, v, w] = [x / 9.6, (y + 1) / 9.6, z / 7.4]; return (u * u + 2.25 * w * w + v * v - 1) ** 3 - u * u * v ** 3 - .1125 * w * w * v ** 3; };
    const rim = range(0, 129, 1).map((i) => {
      const [dx, dy] = [Math.sin((i / 130) * TAU), Math.cos((i / 130) * TAU)];
      let [low, high] = [0, 16];
      for (let k = 0; k < 24; k += 1) { const m = (low + high) / 2; if (level(dx * m, dy * m, 0) < 0) low = m; else high = m; }
      return [dx * low, dy * low, 0, 0, dx, dy, .5];
    });
    return [...rim, ...range(-11, 11.4, .58).flatMap((y) => range(-11.6, 11.6, .58).filter((x) => level(x, y, 0) < 0).flatMap((x) => {
      let [low, high] = [0, 8];
      for (let i = 0; i < 22; i += 1) { const z = (low + high) / 2; if (level(x, y, z) < 0) low = z; else high = z; }
      const line = beat.some(([bx, by], i) => i && segment(x, y, ...beat[i - 1], bx, by) < .52) ? 1 : 0;
      return [1, -1].map((side) => [x, y, low * side, side > 0 ? line : 0, x * .06, y * .06, side]);
    }))];
  },
  phone() {
    const play = [[-2.2, 3.6], [-2.2, -3.6], [4, 0]];
    const button = (x, y) => (inside(x, y, play) ? 1 : 0);
    return cutout(rounded(7, 13, 2.4), 1.1, button).filter(([x, y, z]) => !(z === 1.1 && Math.abs(y - 11.2) < .5 && Math.abs(x) < 2));
  },
  cursor() {
    const arrow = [[-7, 13], [-7, -8], [-2.2, -3.6], [1.2, -11.4], [4.8, -9.8], [1.5, -2.2], [8, -2]];
    const middle = (x, y) => (arrow.some(([ax, ay], i) => segment(x, y, ax, ay, ...arrow[(i + 1) % arrow.length]) < 1.25) ? 0 : 1);
    return cutout(arrow, 1.6, middle, .56);
  },
};

const STRIDE = 7;

function pieces() {
  let state = 11;
  const random = () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
  const objects = Object.values(OBJECTS).map((plot) => plot());
  const count = Math.max(FLOOR[0] * FLOOR[1], ...objects.map(({ length }) => length));
  const shapes = objects.map((dots) => {
    const data = new Float32Array(count * STRIDE);
    for (let i = 0; i < count; i += 1) {
      const spare = i >= dots.length;
      const [x, y, z, accent, ...normal] = dots[spare ? Math.floor(random() * dots.length) : i];
      data.set([x * SCALE, y * SCALE, z * SCALE, spare ? -1 : accent, ...normal], i * STRIDE);
    }
    return data;
  });
  return { count, shapes, seeds: Float32Array.from({ length: count * 4 }, random) };
}

const channels = (hex) => [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255));
const clamp = (value) => Math.min(1, Math.max(0, value));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const TAN = Math.tan(Math.PI / 13);

function camera(yaw, pitch, distance, aspect, shiftX, shiftY) {
  const eye = [Math.sin(yaw) * Math.cos(pitch) * distance, Math.sin(pitch) * distance, Math.cos(yaw) * Math.cos(pitch) * distance];
  const axes = [
    [Math.cos(yaw), 0, -Math.sin(yaw)],
    [-Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), -Math.cos(yaw) * Math.sin(pitch)],
    [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)],
  ].map((axis) => [...axis, -(axis[0] * eye[0] + axis[1] * eye[1] + axis[2] * eye[2])]);
  const [near, far] = [1, 160];
  const matrix = new Float32Array(16);
  for (let column = 0; column < 4; column += 1) {
    const [x, y, z] = axes.map((axis) => axis[column]);
    matrix.set([x / TAN / aspect - shiftX * z, y / TAN - shiftY * z, ((near + far) * z + (column === 3 ? 2 * near * far : 0)) / (near - far), -z], column * 4);
  }
  return { eye, matrix };
}

function program(gl) {
  const built = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(built, shader);
  }
  gl.linkProgram(built);
  if (!gl.getProgramParameter(built, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(built) || "Shader link failed");
  gl.useProgram(built);
  return built;
}

const HOLD = 2.8;
const MORPH = 1.4;

/** Returns null when WebGL2 is unavailable, so the caller can keep the still image. */
export function createPieces(canvas, { animated, colors, onChange }) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;
  let built;
  try {
    built = program(gl);
  } catch {
    return null;
  }
  const { count, shapes, seeds } = pieces();
  const uniform = Object.fromEntries(["viewProjection", "eye", "pointer", "aspect", "blend", "leave", "clock", "pulse", "grow", "dot_", "ground", "base", "glow"]
    .map((name) => [name, gl.getUniformLocation(built, name)]));
  function attribute(name, buffer, size, stride = 0, offset = 0) {
    const at = gl.getAttribLocation(built, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride * 4, offset * 4);
  }
  function upload(data) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  }
  attribute("seed", upload(seeds), 4);
  const buffers = shapes.map(upload);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  function paint(palette) {
    for (const name of ["base", "glow"]) gl.uniform3fv(uniform[name], channels(palette[name]));
  }
  paint(colors);

  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0, over: 0, pull: 0 };
  let progress = 0;
  let shown = 0;
  let visible = true;
  let paused = false;
  let frame = null;
  let last = 0;
  let clock = 0;
  let age = animated ? 0 : 9;
  let tapped = -9;
  let from = 0;
  let to = 0;
  let queued = null;
  let blend = 1;
  let held = 0;
  let locked = false;

  function build(index) {
    from = to;
    to = index;
    blend = 0;
    held = 0;
    for (const [name, buffer] of [["from", buffers[from]], ["to", buffers[to]]]) {
      attribute(name, buffer, 4, STRIDE);
      attribute(`${name}Normal`, buffer, 3, STRIDE, 4);
    }
    onChange?.(to);
  }
  // The first object assembles from the loose cloud.
  build(0);
  blend = 1;

  function draw() {
    const aspect = canvas.width / canvas.height;
    const wide = aspect > 1.15;
    const leave = clamp(shown);
    const half = mix(wide ? 4.5 : 5, 5.6, ease(leave));
    const distance = Math.max(half / (wide ? .78 : .5), half * .82 / aspect) / TAN;
    const centre = 1 - ease(leave);
    const yaw = mix(-.42, .5, ease(shown)) + Math.sin(clock * .35) * .22 + pointer.smoothX * .3;
    const pitch = .14 + pointer.smoothY * .12;
    const { eye, matrix } = camera(yaw, pitch, distance, aspect, wide ? .4 * centre : 0, wide ? .06 : .2);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(uniform.viewProjection, false, matrix);
    gl.uniform3fv(uniform.eye, eye);
    gl.uniform1f(uniform.blend, blend);
    gl.uniform1f(uniform.leave, leave);
    gl.uniform1f(uniform.clock, clock);
    gl.uniform1f(uniform.grow, clamp(age / 1.4));
    gl.uniform1f(uniform.pulse, clamp((clock - tapped) / .9) % 1);
    gl.uniform1f(uniform.aspect, aspect);
    gl.uniform3f(uniform.pointer, pointer.smoothX, -pointer.smoothY, pointer.pull);
    // The same small square dot as the plots further down the page.
    gl.uniform1f(uniform.dot_, (wide ? 2.4 : 2) * (canvas.width / canvas.clientWidth || 1));
    gl.uniform1i(uniform.ground, 1);
    gl.drawArrays(gl.POINTS, 0, FLOOR[0] * FLOOR[1]);
    gl.uniform1i(uniform.ground, 0);
    gl.drawArrays(gl.POINTS, 0, count);
  }

  function tick(now) {
    frame = null;
    // Keep real time even at a few frames a second, so objects stay in step with the field's red tick.
    const delta = last ? Math.min(.5, (now - last) / 1000) : 0;
    last = now;
    const follow = 1 - Math.exp(-delta * 9);
    if (animated) {
      age += delta;
      if (!paused) {
        clock += delta;
        blend = Math.min(1, blend + delta / MORPH);
        if (blend === 1) held += delta;
        if (blend === 1 && queued !== null) {
          if (queued !== to) build(queued);
          queued = null;
        } else if (held > HOLD && !locked) build((to + 1) % shapes.length);
      }
      shown += (progress - shown) * follow;
      pointer.smoothX += (pointer.x - pointer.smoothX) * follow * .5;
      pointer.smoothY += (pointer.y - pointer.smoothY) * follow * .5;
      pointer.pull += (pointer.over - pointer.pull) * follow * .5;
    }
    draw();
    const resting = paused && age > 4 && Math.abs(progress - shown) < .0005;
    if (animated && visible && !resting) schedule();
  }
  function schedule() {
    frame ??= requestAnimationFrame(tick);
  }

  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    // Redraw at once: resizing a canvas clears it.
    draw();
    schedule();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
  }).observe(canvas);

  return {
    /** Builds one object now and, while locked, stays with it. */
    show(index, lock) {
      locked = lock;
      held = 0;
      if (index === null || index === to) queued = null;
      else if (!animated) { build(index); blend = 1; draw(); }
      else queued = index;
    },
    setColors(palette) { paint(palette); schedule(); },
    setProgress(value) { progress = value; if (visible) schedule(); },
    /** Position across the canvas, -1 to 1 each way. */
    setPointer(x, y, over) { Object.assign(pointer, { x, y, over: over ? 1 : 0 }); if (visible) schedule(); },
    setPaused(value) { paused = value; schedule(); },
    pulse() { if (!animated || paused) return; tapped = clock; schedule(); },
    // For still images: draw one object at one moment, then stop.
    seek(index, amount = 1, time = 1) { build(index); blend = amount; clock = time; age = 9; draw(); },
  };
}
