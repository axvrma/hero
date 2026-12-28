// A small WebGL2 container yard. Thirty-two containers spell "av.", scatter,
// then settle into a tidy block as the scene's progress moves from 0 to 1.

const VERTEX = `#version 300 es
in vec3 position; in vec3 normal;
uniform mat4 viewProjection; uniform mat3 rotation; uniform vec3 offset; uniform vec3 size;
out vec3 local; out vec3 face; out vec3 world;
void main() {
  local = position * size;
  face = normal;
  world = rotation * local + offset;
  gl_Position = viewProjection * vec4(world, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 local; in vec3 face; in vec3 world;
uniform mat3 rotation; uniform vec3 size; uniform vec3 color; uniform vec3 eye; uniform float shadow;
out vec4 result;
float line(float distance, float width) {
  float blur = fwidth(distance) * 1.2;
  return 1.0 - smoothstep(width, width + blur, abs(distance));
}
void main() {
  if (shadow < 0.0) {
    // Yard floor: slot markings that line up with the finished stack, fading into the dark.
    vec2 slot = abs(fract(local.xz / vec2(1.02, 2.28) + .5) - .5) * vec2(1.02, 2.28);
    vec2 blur = fwidth(local.xz) * 1.3;
    vec2 mark = 1.0 - smoothstep(vec2(.004), vec2(.004) + blur, slot);
    result = vec4(1.0, 1.0, 1.0, .2 * max(mark.x, mark.y) * (1.0 - smoothstep(3.0, 13.0, length(local.xz))));
    return;
  }
  if (shadow > 0.0) {
    vec2 q = abs(local.xz) - (size.xz * .5 - .85);
    float d = length(max(q, 0.0));
    result = vec4(0.0, 0.0, 0.0, shadow * pow(1.0 - smoothstep(0.0, .85, d), 1.5));
    return;
  }
  vec3 side = abs(face);
  vec3 bump = face;
  float shade = 1.0;
  vec2 uv; vec2 extent;
  if (side.z > .5) { uv = local.xy; extent = size.xy * .5; }
  else if (side.x > .5) { uv = local.zy; extent = size.zy * .5; }
  else { uv = local.zx; extent = size.zx * .5; }
  vec2 edge = extent - abs(uv);
  float frame = 1.0 - smoothstep(.055, .055 + fwidth(edge.x) + .004, min(edge.x, edge.y));
  if (side.z > .5) {
    // Doors: a centre seam, four locking bars and their handles.
    shade -= .55 * line(uv.x, .008) * (1.0 - frame);
    float bars = max(line(abs(uv.x) - .15, .014), line(abs(uv.x) - .34, .014)) * (1.0 - frame);
    shade += .35 * bars;
    shade -= .28 * max(line(abs(uv.x) - .182, .012), line(abs(uv.x) - .372, .012)) * (1.0 - frame);
    shade += .3 * line(uv.y + .1, .016) * step(.1, abs(uv.x)) * step(abs(uv.x), .4) * (1.0 - frame);
  } else {
    // Corrugated steel, faded out before it can alias.
    float wave = cos(uv.x * 34.0);
    float slope = smoothstep(.3, .75, wave) - smoothstep(.3, .75, -wave);
    float detail = 1.0 - smoothstep(.35, 1.4, fwidth(uv.x * 34.0));
    bump.z += slope * .62 * detail * (1.0 - frame);
    shade -= .1 * (1.0 - smoothstep(-.6, .2, wave)) * detail * (1.0 - frame);
  }
  shade += .1 * frame;
  vec3 n = normalize(rotation * bump);
  vec3 view = normalize(eye - world);
  vec3 key = normalize(vec3(.5, .85, .72));
  float diffuse = max(dot(n, key), 0.0);
  float fill = max(dot(n, normalize(vec3(-.8, .2, .5))), 0.0);
  float sky = .5 + .5 * n.y;
  float highlight = pow(max(dot(n, normalize(key + view)), 0.0), 42.0);
  float grounded = mix(.74, 1.0, smoothstep(0.0, 1.6, world.y));
  vec3 lit = color * shade * (.2 + .26 * sky + .82 * diffuse + .2 * fill) * grounded + highlight * .13 + frame * vec3(.075);
  result = vec4(pow(lit, vec3(1.0 / 2.2)), 1.0);
}`;

const LETTERS = [
  "01110010001", "10001010001", "10001010001", "11111010001",
  "10001010001", "10001001010", "10001000100",
];
const SIZE = [.96, .98, 2.2];
const PAINT = ["#2b2e33", "#3d4148", "#1f2226", "#555a62", "#2b2e33", "#dadbdf", "#33373d", "#1f2226"];
const linear = (hex) => [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);
const clamp = (value) => Math.min(1, Math.max(0, value));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const settle = (t) => 1 - (1 - t) ** 4;

function containers() {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const cells = LETTERS.flatMap((row, y) => [...row].flatMap((on, x) => (on === "1" ? [[x, 6 - y]] : [])));
  cells.push([12, 0]);
  // The orange full stop always takes the last slot, on the top front corner.
  const slots = cells.slice(0, -1).map((_, index) => index).sort(() => random() - .5);
  slots.sort((a, b) => Math.floor(a / 8) - Math.floor(b / 8));
  const order = cells.slice(0, -1).map((_, index) => index).sort(() => random() - .5);
  return cells.map(([x, y], index) => {
    const last = index === cells.length - 1;
    const slot = last ? 31 : slots[order[index]];
    const angle = random() * Math.PI * 2;
    const radius = 3.2 + random() * 4.4;
    return {
      last, slot,
      color: linear(last ? "#ff7a17" : PAINT[Math.floor(random() * PAINT.length)]),
      delay: random(),
      letter: [x - 6, y * 1.01 + .49, 0],
      loose: [Math.cos(angle) * radius, 4.2 + (random() - .5) * 8, Math.sin(angle) * radius * .7],
      spin: [random() - .5, random() - .5, random() - .5].map((turn) => turn * Math.PI * 1.7),
      stacked: [(slot % 4 - 1.5) * 1.02, Math.floor(slot / 8) * 1.01 + .49, slot % 8 < 4 ? -1.14 : 1.14],
    };
  });
}

function rotate([x, y, z]) {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  return [cy * cz, cy * sz, -sy, sx * sy * cz - cx * sz, sx * sy * sz + cx * cz, sx * cy, cx * sy * cz + sx * sz, cx * sy * sz - sx * cz, cx * cy];
}

function camera(yaw, pitch, distance, target, aspect, lift) {
  const eye = [
    target[0] + Math.sin(yaw) * Math.cos(pitch) * distance,
    target[1] + Math.sin(pitch) * distance,
    target[2] + Math.cos(yaw) * Math.cos(pitch) * distance,
  ];
  const [r00, r02] = [Math.cos(yaw), -Math.sin(yaw)];
  const up = [-Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), -Math.cos(yaw) * Math.sin(pitch)];
  const back = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
  const dot = (a) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
  const right = [r00, 0, r02];
  const f = 1 / TAN;
  const [near, far] = [1, 120];
  const [a, b] = [(near + far) / (near - far), (2 * near * far) / (near - far)];
  const rows = [right, up, back].map((axis) => [...axis, dot(axis)]);
  const matrix = new Float32Array(16);
  for (let column = 0; column < 4; column += 1) {
    const [x, y, z] = [rows[0][column], rows[1][column], rows[2][column]];
    matrix.set([x * f / aspect, y * f - lift * z, a * z + (column === 3 ? b : 0), -z], column * 4);
  }
  return { eye, matrix };
}
const TAN = Math.tan(Math.PI / 13);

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

function cube(gl, built) {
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
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  ["position", "normal"].forEach((name, index) => {
    const at = gl.getAttribLocation(built, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 24, index * 12);
  });
}

/** Returns null when WebGL2 is unavailable, so the caller can keep the still image. */
export function createYard(canvas, { animated }) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false });
  if (!gl) return null;
  let built;
  try {
    built = program(gl);
  } catch {
    return null;
  }
  cube(gl, built);
  const at = Object.fromEntries(["viewProjection", "rotation", "offset", "size", "color", "eye", "shadow"]
    .map((name) => [name, gl.getUniformLocation(built, name)]));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const boxes = containers();
  const upright = rotate([0, 0, 0]);
  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
  let progress = 0;
  let shown = 0;
  let visible = true;
  let paused = false;
  let frame = null;
  let last = 0;
  let clock = 0;
  let age = animated ? 0 : 9;
  let pulse = -9;

  function place(box) {
    const entrance = settle(clamp((age - box.delay * .8 - (box.last ? .75 : 0)) / 1.15));
    const leave = ease(clamp((shown - .08 - box.delay * .12) / .3));
    const arrive = box.last
      ? ease(clamp((shown - .8) / .14))
      : ease(clamp((shown - .44 - (box.slot / 31) * .2 - box.delay * .04) / .22));
    const position = box.letter.map((value, axis) => mix(mix(value, box.loose[axis], leave), box.stacked[axis], arrive));
    position[1] += (1 - entrance) * 13 + Math.sin(arrive * Math.PI) * 1.4;
    const loose = leave * (1 - arrive);
    position[1] += Math.sin(clock * .9 + box.delay * 9) * .22 * loose;
    // A tap sends one small wave through the stack.
    const wave = clamp((clock - pulse - (position[0] + 7) * .055) / .55);
    position[1] += Math.sin(wave * Math.PI) * .9;
    const turn = rotate(box.spin.map((angle) => angle * loose + (1 - entrance) * angle * .25));
    return { box, position, turn };
  }

  function draw() {
    const { width, height } = canvas;
    const aspect = width / height;
    const stacked = ease(clamp((shown - .3) / .5));
    // On short windows the letters give way to the headline above them.
    const room = (canvas.clientHeight - 350) / canvas.clientHeight;
    const band = mix(Math.max(.3, Math.min(aspect < .8 ? .4 : .47, room)), .6, stacked);
    const halfHeight = mix(3.6, 3.3, stacked) / band;
    const halfWidth = mix(7.7, 3.9, stacked) / .94;
    const distance = Math.max(halfHeight, halfWidth / aspect) / TAN + 2;
    const lift = mix(aspect < .8 ? .3 : .34, .2, stacked);
    const yaw = mix(-.36, .74, ease(clamp(shown / .95))) + Math.sin(clock * .4) * .045 + pointer.smoothX * .16;
    const pitch = mix(.13, .4, stacked) + pointer.smoothY * .05;
    const { eye, matrix } = camera(yaw, pitch, distance, [0, mix(3.5, 1.9, stacked), 0], aspect, lift);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(at.viewProjection, false, matrix);
    gl.uniform3fv(at.eye, eye);
    const placed = boxes.map(place);
    gl.depthMask(false);
    gl.uniformMatrix3fv(at.rotation, false, upright);
    gl.uniform1f(at.shadow, -1);
    gl.uniform3f(at.offset, 0, -.03, 0);
    gl.uniform3f(at.size, 28, .001, 28);
    gl.drawArrays(gl.TRIANGLES, 12, 6);
    for (const { position } of placed) {
      gl.uniform1f(at.shadow, .8 * Math.exp(-Math.max(0, position[1] - .49) * .5));
      gl.uniform3f(at.offset, position[0], -.02, position[2]);
      gl.uniform3f(at.size, SIZE[0] + 1.7, .001, SIZE[2] + 1.7);
      // The cube's upward face alone: axis 1, positive sign.
      gl.drawArrays(gl.TRIANGLES, 12, 6);
    }
    gl.depthMask(true);
    gl.uniform1f(at.shadow, 0);
    gl.uniform3fv(at.size, SIZE);
    for (const { box, position, turn } of placed) {
      gl.uniformMatrix3fv(at.rotation, false, turn);
      gl.uniform3fv(at.offset, position);
      gl.uniform3fv(at.color, box.color);
      gl.drawArrays(gl.TRIANGLES, 0, 36);
    }
  }

  function tick(now) {
    frame = null;
    const delta = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    const follow = 1 - Math.exp(-delta * 9);
    if (animated) {
      age += delta;
      if (!paused) clock += delta;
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
    setProgress(value) { progress = value; if (visible) schedule(); },
    setPointer(x, y) { pointer.x = x; pointer.y = y; if (visible) schedule(); },
    setPaused(value) { paused = value; schedule(); },
    pulse() { if (!animated || paused) return; pulse = clock; schedule(); },
  };
}
