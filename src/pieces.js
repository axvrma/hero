// One handful of pieces, endless things to become. The same instanced cubes
// rebuild themselves as one object after another, and drift apart as the
// scene's progress moves from 0 to 1.

const VERTEX = `#version 300 es
in vec3 position; in vec3 normal;
in vec4 from; in vec4 to; in vec4 seed;
uniform mat4 viewProjection; uniform float blend; uniform float leave;
uniform float clock; uniform float pulse; uniform float grow; uniform float cell;
out vec3 face; out vec3 local; out float accent; out float tone; out vec3 world;
mat3 turn(vec3 a) {
  vec3 c = cos(a), s = sin(a);
  return mat3(c.y*c.z, c.y*s.z, -s.y, s.x*s.y*c.z-c.x*s.z, s.x*s.y*s.z+c.x*c.z, s.x*c.y, c.x*s.y*c.z+s.x*s.z, c.x*s.y*s.z-s.x*c.z, c.x*c.y);
}
float ease(float t) { t = clamp(t, 0.0, 1.0); return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
void main() {
  float b = ease(blend * 1.5 - seed.x * .5);
  float l = ease(leave * 1.4 - seed.y * .4);
  // Swirl outwards between one object and the next.
  float air = sin(b * 3.14159);
  vec3 object = mix(from.xyz, to.xyz, b);
  float angle = air * (1.1 + seed.y);
  object.xz = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * object.xz * (1.0 + air * (.35 + seed.z * .9));
  object.y += air * (seed.w - .5) * 3.0;
  float turnAt = seed.x * 6.2832 + clock * .12;
  float radius = 3.2 + seed.y * 5.6;
  vec3 loose = vec3(cos(turnAt) * radius, (seed.z - .5) * 8.5 + sin(clock * .8 + seed.w * 20.0) * .2, sin(turnAt) * radius);
  vec3 at = mix(object, loose, l);
  float ring = length(at.xy) - pulse * 14.0;
  at += normalize(at + vec3(.001)) * exp(-ring * ring * 1.2) * step(.001, pulse) * (1.0 - pulse) * 1.1;
  float spare = mix(max(step(0.0, from.w), air), max(step(0.0, to.w), air), b);
  float size = cell * mix(spare, 1.0, l) * ease(grow * 1.8 - seed.x * .8);
  mat3 spin = turn((seed.xyz - .5) * 9.0 * max(air * .7, l));
  local = position; face = spin * normal; accent = mix(max(from.w, 0.0), max(to.w, 0.0), b);
  accent = mix(accent, step(.93, seed.w), l);
  tone = seed.w;
  world = spin * position * size + at;
  gl_Position = viewProjection * vec4(world, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 face; in vec3 local; in float accent; in float tone; in vec3 world;
uniform vec3 eye; uniform vec3 base; uniform vec3 light; uniform vec3 glow;
out vec4 result;
void main() {
  vec3 n = normalize(face);
  vec3 key = normalize(vec3(.45, .8, .65));
  vec3 view = normalize(eye - world);
  float diffuse = max(dot(n, key), 0.0);
  float rim = pow(1.0 - max(dot(n, view), 0.0), 3.0);
  float shine = pow(max(dot(n, normalize(key + view)), 0.0), 36.0);
  vec3 paint = mix(base, light, tone * tone * tone);
  vec3 lit = paint * (.16 + .2 * (.5 + .5 * n.y) + .95 * diffuse) + shine * .1 + rim * .05;
  lit = mix(lit, glow * (.62 + .5 * diffuse), accent);
  result = vec4(pow(lit, vec3(1.0 / 2.2)), 1.0);
}`;

const CELL = .25;
const box = (x, y, z, w, h, d) => Math.abs(x) <= w && Math.abs(y) <= h && Math.abs(z) <= d;
const segment = (x, y, ax, ay, bx, by) => {
  const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
};
const polygon = (x, y, points) => points.reduce((inside, [ax, ay], i) => {
  const [bx, by] = points[(i + 1) % points.length];
  return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !inside : inside;
}, false);

// Each object answers one question for a grid cell: 0 empty, 1 solid, 2 accent.
const OBJECTS = {
  idea(x, y, z) {
    const r = Math.hypot(x, z);
    if (Math.hypot(x, y - 3, z) <= 7.6) return 1;
    if (y < -3 && y >= -7 && r <= 4.2 - Math.max(0, -y - 5) * .2) return 1;
    if (y < -7 && y >= -12 && r <= (y % 2 ? 3.6 : 3)) return y % 2 ? 2 : 1;
    if (Math.abs(z) > .5) return 0;
    for (let i = 0; i <= 6; i += 1) {
      const a = (i / 6) * Math.PI;
      if (segment(x, y - 3, Math.cos(a) * 10.5, Math.sin(a) * 10.5, Math.cos(a) * 13, Math.sin(a) * 13) < .75) return 2;
    }
    return 0;
  },
  rocket(x, y, z) {
    const r = Math.hypot(x, z);
    const width = y > 3 ? 4.6 * Math.sqrt(Math.max(0, 1 - (y - 3) / 11)) : 4.6 - Math.max(0, -y - 2) * .16;
    if (y >= -8 && y <= 13 && r <= width) return z > 2 && Math.hypot(x, y - 3) < 2.1 ? 2 : 1;
    const fin = Math.min(Math.abs(x), Math.abs(z)) < .8 && y >= -11 && y <= -2;
    if (fin && r <= 4.5 + (-2 - y) * .62 && r >= 3.2) return 1;
    return y < -8 && y >= -14 && r <= 3 - (-8 - y) * .45 ? 2 : 0;
  },
  robot(x, y, z) {
    if (box(x, y - 5, z, 8, 5, 5)) {
      if (z > 4 && Math.abs(Math.abs(x) - 3.5) <= 1.5 && Math.abs(y - 6) <= 1.5) return 2;
      return z > 4 && y === 2 && Math.abs(x) <= 3 ? 0 : 1;
    }
    if (Math.abs(x) <= .5 && Math.abs(z) <= .5 && y > 10 && y <= 12) return 1;
    if (Math.hypot(x, y - 13.5, z) <= 1.6) return 2;
    if (Math.abs(x) <= 10 && Math.abs(x) > 8 && Math.abs(y - 5) <= 2 && Math.abs(z) <= 2) return 1;
    if (box(x, y + 1, z, 2, 1, 2)) return 1;
    if (box(x, y + 7, z, 6, 5, 3)) return z > 2 && Math.hypot(x, y + 6) < 1.6 ? 2 : 1;
    return Math.abs(Math.abs(x) - 8.5) <= 1 && y <= -3 && y >= -11 && Math.abs(z) <= 1 ? 1 : 0;
  },
  heart(x, y, z) {
    const [u, v, w] = [x / 9.4, (y + 1) / 9.4, z / 7];
    if ((u * u + 2.25 * w * w + v * v - 1) ** 3 - u * u * v ** 3 - .1125 * w * w * v ** 3 > 0) return 0;
    const beat = [[-12, 1], [-4, 1], [-2, 5], [1, -5], [3, 1], [12, 1]];
    return z > 0 && beat.some(([ax, ay], i) => i && segment(x, y, ...beat[i - 1], ax, ay) < .8) ? 2 : 1;
  },
  phone(x, y, z) {
    const corner = Math.hypot(Math.max(0, Math.abs(x) - 4), Math.max(0, Math.abs(y) - 10));
    if (Math.abs(z) > 1 || corner > 3) return 0;
    if (z === 1 && corner <= 1.4 && !polygon(x, y, [[-2, 4], [-2, -4], [4.2, 0]])) return y > 9 && Math.abs(x) < 2 ? 1 : 0;
    return z === 1 && corner <= 1.4 ? 2 : 1;
  },
  cursor(x, y, z) {
    const arrow = [[-7, 13], [-7, -8], [-2.2, -3.6], [1.2, -11.4], [4.8, -9.8], [1.5, -2.2], [8, -2]];
    if (Math.abs(z) > 1.5 || !polygon(x + .01, y + .01, arrow)) return 0;
    return z === 1 && !arrow.some(([ax, ay], i) => segment(x, y, ax, ay, ...arrow[(i + 1) % arrow.length]) < 1.3) ? 2 : 1;
  },
};

function voxels(solid) {
  const cells = [];
  for (let y = -15; y <= 17; y += 1) for (let x = -15; x <= 15; x += 1) for (let z = -8; z <= 8; z += 1) {
    const kind = solid(x, y, z);
    if (!kind) continue;
    const buried = solid(x + 1, y, z) && solid(x - 1, y, z) && solid(x, y + 1, z) && solid(x, y - 1, z) && solid(x, y, z + 1) && solid(x, y, z - 1);
    if (!buried) cells.push([x * CELL, y * CELL, z * CELL, kind - 1]);
  }
  return cells;
}

function pieces() {
  let state = 11;
  const random = () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
  const objects = Object.values(OBJECTS).map(voxels);
  const count = Math.max(...objects.map(({ length }) => length));
  // Spare pieces hide inside a visible one until the next object needs them.
  const shapes = objects.map((cells) => {
    const data = new Float32Array(count * 4);
    for (let i = 0; i < count; i += 1) {
      const at = i < cells.length ? cells[i] : [...cells[Math.floor(random() * cells.length)].slice(0, 3), -1];
      data.set(at, i * 4);
    }
    return data;
  });
  const seeds = Float32Array.from({ length: count * 4 }, random);
  return { count, shapes, seeds };
}

const linear = (hex) => [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);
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

function cube() {
  const data = [];
  for (const axis of [0, 1, 2]) for (const sign of [1, -1]) {
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      const point = [0, 0, 0];
      const normal = [0, 0, 0];
      point[axis] = sign / 2;
      point[(axis + 1) % 3] = u * sign / 2;
      point[(axis + 2) % 3] = v / 2;
      normal[axis] = sign;
      data.push(...point, ...normal);
    }
  }
  return new Float32Array(data);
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
  const uniform = Object.fromEntries(["viewProjection", "blend", "leave", "clock", "pulse", "grow", "cell", "eye", "base", "light", "glow"]
    .map((name) => [name, gl.getUniformLocation(built, name)]));
  function attribute(name, buffer, size, stride = 0, offset = 0, divisor = 1) {
    const at = gl.getAttribLocation(built, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset);
    gl.vertexAttribDivisor(at, divisor);
  }
  function upload(data) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  }
  const cubeBuffer = upload(cube());
  attribute("position", cubeBuffer, 3, 24, 0, 0);
  attribute("normal", cubeBuffer, 3, 24, 12, 0);
  attribute("seed", upload(seeds), 4);
  const buffers = shapes.map(upload);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  function paint(palette) {
    for (const name of ["base", "light", "glow"]) gl.uniform3fv(uniform[name], linear(palette[name]));
  }
  paint(colors);
  gl.uniform1f(uniform.cell, CELL * .8);

  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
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
    attribute("from", buffers[from], 4);
    attribute("to", buffers[to], 4);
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
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(uniform.viewProjection, false, matrix);
    gl.uniform3fv(uniform.eye, eye);
    gl.uniform1f(uniform.blend, blend);
    gl.uniform1f(uniform.leave, leave);
    gl.uniform1f(uniform.clock, clock);
    gl.uniform1f(uniform.grow, clamp(age / 1.4));
    gl.uniform1f(uniform.pulse, clamp((clock - tapped) / .9) % 1);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);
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
    setPointer(x, y) { pointer.x = x; pointer.y = y; if (visible) schedule(); },
    setPaused(value) { paused = value; schedule(); },
    pulse() { if (!animated || paused) return; tapped = clock; schedule(); },
    // For still images: draw one object at one moment, then stop.
    seek(index, amount = 1, time = 1) { build(index); blend = amount; clock = time; age = 9; draw(); },
  };
}
