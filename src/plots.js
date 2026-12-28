// Plotted artwork. Every drawing is a set of still curves made of fine dots,
// and only the dots move: they slide along the lines.
//
// Each kind lists families of lines. A family has a function per line that
// returns [x, y] for t from 0 to 1, and may be red, sparser, faster or reversed.

const TAU = Math.PI * 2;
const smooth = (t) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
const noise = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const lines = (count, line) => Array.from({ length: count }, (_, i) => line(i / Math.max(1, count - 1), i));

const kinds = {
  // One long ribbon that turns over twice on its way across.
  ribbon(w, h) {
    const phone = w < 640;
    const strand = (v) => (t) => {
      const turn = t * (phone ? 3.5 : 4.7) - .55;
      const spine = .5 + .13 * Math.sin(t * 3.6 + 3.5);
      const bow = Math.sin(turn) * (1 - (2 * v - 1) ** 2) * .16;
      return [t * w, h * (spine + (v - .5) * Math.cos(turn) * (phone ? .66 : .78) + bow)];
    };
    const count = phone ? 30 : 46;
    return [
      { lines: lines(count, strand) },
      { lines: lines(Math.round(count * .6), (v) => strand(.42 + v * .58)), red: true },
    ];
  },
  // Tangled lines on the left settle into rows on the right.
  sort(w, h) {
    const row = (v, i) => (t) => {
      const order = smooth(t * 1.7 - .35);
      const loose = .5 + .46 * Math.sin(t * (4 + noise(i) * 9) + noise(i + 40) * TAU) * (.45 + .55 * noise(i + 80));
      return [t * w, h * (.1 + .8 * (loose * (1 - order) + v * order))];
    };
    return [
      { lines: lines(24, row), speed: 26 },
      { lines: lines(6, (v, i) => row(v, i * 4 + 2)).slice(1, 5), red: true, speed: 26 },
    ];
  },
  // One ground, several different peaks.
  terrain(w, h) {
    const peak = (u, v, cx, cy, height) => height * Math.exp(-(((u - cx) / .1) ** 2 + ((v - cy) / .22) ** 2));
    const ridge = (v) => (t) => {
      const lift = peak(t, v, .3, .6, .34) + peak(t, v, .56, .35, .46) + peak(t, v, .83, .65, .28);
      return [w * (.5 + (t - .5) * (1.12 + v * .3)), h * (.46 + v * .52 - lift)];
    };
    return [
      { lines: lines(34, ridge), speed: 12 },
      { lines: lines(9, (v) => ridge(.3 + v * .24)), red: true, speed: 12 },
    ];
  },
  // Two strands cross, then run as one.
  braid(w, h) {
    const strand = (side) => (v) => (t) => {
      const apart = 1 - smooth(t * 1.35 - .2);
      const wave = Math.sin(t * 8.5 + .6) * side * .3 * apart;
      const spread = .34 * (1 - apart) + .34 * Math.abs(Math.cos(t * 8.5 + .6)) * apart;
      return [t * w, h * (.52 + wave + (v - .5 + side * .02 * (1 - apart)) * spread)];
    };
    return [{ lines: lines(14, strand(1)) }, { lines: lines(14, strand(-1)), red: true }];
  },
  // Eight hours of a twelve-hour clock.
  dial(w, h) {
    const size = Math.min(w, h) * .47;
    const arc = (from, to) => (v) => (t) => {
      const angle = (from + (to - from) * t) * TAU - Math.PI / 2;
      const r = size * (.42 + v * .58);
      return [w / 2 + Math.cos(angle) * r, h / 2 + Math.sin(angle) * r];
    };
    return [
      { lines: lines(13, arc(.02, 8 / 12 - .02)), speed: 10 },
      { lines: lines(13, arc(8 / 12 + .02, .98)), red: true, speed: 10 },
    ];
  },
  // Low hills running to the horizon.
  horizon(w, h) {
    const swell = (v) => (t) => {
      const near = v ** 1.9;
      return [t * w, h * (.22 + near * .8 + Math.sin(t * 5.2 + v * 2.6) * .13 * (1 - near * .5))];
    };
    return [{ lines: lines(26, swell), speed: 8 }];
  },
};

const DOT = 2;
const GAP = { blue: 2.2, red: 11 };

function trace(line, steps, shift) {
  const path = [];
  for (let k = 0; k <= steps; k += 1) path.push(line(k / steps));
  // Start each line a little further along, so neighbouring dots do not line up into bars.
  const [[ax, ay], [bx, by]] = path;
  const length = Math.hypot(bx - ax, by - ay) || 1;
  path.unshift([ax - ((bx - ax) / length) * shift, ay - ((by - ay) / length) * shift]);
  return path;
}

export function startPlots({ animated }) {
  const plots = [...document.querySelectorAll("canvas[data-plot]")].map((canvas) => ({
    canvas, context: canvas.getContext("2d"), kind: kinds[canvas.dataset.plot], near: false, families: [], colors: {},
  })).filter(({ context }) => context);
  let clock = 0;
  let last = 0;
  let frame = null;
  let moving = animated;

  function measure(plot) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const { clientWidth: width, clientHeight: height } = plot.canvas;
    if (!width || !height) return;
    Object.assign(plot, { width, height, ratio });
    plot.canvas.width = Math.round(width * ratio);
    plot.canvas.height = Math.round(height * ratio);
    plot.families = plot.kind(width, height).map(({ lines: curves, red = false, speed = 18 }) => {
      const path = new Path2D();
      const period = DOT + (red ? GAP.red : GAP.blue);
      curves.forEach((line, i) => trace(line, 90, noise(i + 7) * period).forEach(([x, y], k) => (k ? path.lineTo(x, y) : path.moveTo(x, y))));
      return { path, red, speed, period };
    });
    draw(plot);
  }

  function readColors() {
    for (const plot of plots) {
      const style = getComputedStyle(plot.canvas);
      plot.colors = { blue: style.getPropertyValue("--plot"), red: style.getPropertyValue("--plot-red") };
    }
  }

  function draw({ context, families, width, height, ratio, colors }) {
    if (!width) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.lineWidth = 1;
    for (const { path, red, speed, period } of families) {
      context.strokeStyle = red ? colors.red : colors.blue;
      context.setLineDash([DOT, period - DOT]);
      context.lineDashOffset = -((clock * speed) % period);
      context.stroke(path);
    }
  }

  function tick(now) {
    frame = null;
    clock += Math.min(.1, (now - last) / 1000 || 0);
    last = now;
    for (const plot of plots) if (plot.near) draw(plot);
    if (moving && plots.some(({ near }) => near)) schedule();
  }
  const schedule = () => { frame ??= requestAnimationFrame(tick); };

  readColors();
  const sizes = new ResizeObserver((entries) => entries.forEach(({ target }) => measure(plots.find(({ canvas }) => canvas === target))));
  const sight = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) plots.find(({ canvas }) => canvas === target).near = isIntersecting;
    if (moving) schedule();
  });
  for (const { canvas } of plots) {
    sizes.observe(canvas);
    sight.observe(canvas);
  }
  return {
    setMoving(value) { moving = value; if (value) schedule(); },
    recolor() { readColors(); plots.forEach(draw); },
  };
}
