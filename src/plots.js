// Plotted artwork: every surface is a field of dots, drawn from one small
// function per kind. (u, v) runs 0 to 1; each returns x, y and 1 for a red dot.

const TAU = Math.PI * 2;
const smooth = (t) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
const noise = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

const kinds = {
  // Loose dots on the left fall into rows on the right.
  sort: { size: [110, 13], at(u, v, t, i, j) {
    const x = (u + t * .012) % 1;
    const order = smooth(x * 1.9 - .55);
    const drift = noise(i * 13 + j * 57) + Math.sin(t * .5 + i) * .03;
    return [x, .1 + .8 * (drift * (1 - order) + v * order), noise(i + j * 91) > .93 ? 1 : 0];
  } },
  // One ground, several different peaks.
  terrain: { size: [64, 26], at(u, v, t) {
    const peak = (cx, cy, h) => h * Math.exp(-(((u - cx) / .12) ** 2 + ((v - cy) / .2) ** 2));
    const lift = peak(.24, .55, .3 + .04 * Math.sin(t)) + peak(.53, .3, .42 + .05 * Math.sin(t * .8 + 2)) + peak(.8, .62, .24 + .05 * Math.sin(t * 1.1 + 4));
    return [.5 + (u - .5) * (.72 + v * .5), .42 + v * .5 - lift, lift > .24 ? 1 : 0];
  } },
  // Two strands that keep crossing until they run as one.
  braid: { size: [120, 14], at(u, v, t, i, j) {
    const strand = j % 2 ? 1 : -1;
    const together = 1 - smooth(u * 1.3 - .1);
    const wave = Math.sin(u * 9 - t * .7) * strand * .28 * together;
    return [u, .5 + wave + (v - .5) * (.12 + .3 * (1 - together) + .16 * Math.abs(Math.cos(u * 9 - t * .7)) * together), strand > 0 ? 0 : 1];
  } },
  // Eight hours around a clock, with a sweeping hand.
  dial: { size: [96, 9], at(u, v, t) {
    const angle = u * TAU - Math.PI / 2;
    const hour = Math.abs(((u * 8) % 1) - .5) > .44;
    const r = (hour ? .24 : .32) + v * (hour ? .2 : .12);
    const behind = (((t * .05) % 1) - u + 1) % 1;
    return [.5 + Math.cos(angle) * r, .5 + Math.sin(angle) * r, behind < .12 ? 1 : 0, true];
  } },
  // A floor that runs to the horizon.
  horizon: { size: [90, 24], at(u, v, t, i, j) {
    const near = v ** 2.2;
    const swell = Math.sin(u * 7 + t * .5 + v * 3) * .1 * (1 - v * .4);
    return [.5 + (u - .5) * (1 + near * 1.6), .3 + near * .72 + swell * (.3 + near), (i * 7 + j * 3) % 29 === 0 ? 1 : 0];
  } },
};

export function startPlots({ animated }) {
  const plots = [...document.querySelectorAll("canvas[data-plot]")].map((canvas) => ({
    canvas, context: canvas.getContext("2d"), kind: kinds[canvas.dataset.plot], near: false, x: -1, y: -1, pull: 0, over: false, colors: [],
  })).filter(({ context }) => context);
  let clock = 3;
  let last = 0;
  let frame = null;
  let moving = animated;

  function measure(plot) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const { clientWidth, clientHeight } = plot.canvas;
    if (!clientWidth || !clientHeight) return;
    Object.assign(plot, { width: clientWidth, height: clientHeight, ratio });
    plot.canvas.width = Math.round(clientWidth * ratio);
    plot.canvas.height = Math.round(clientHeight * ratio);
    draw(plot);
  }

  function readColors() {
    for (const plot of plots) {
      const style = getComputedStyle(plot.canvas);
      plot.colors = [style.getPropertyValue("--plot"), style.getPropertyValue("--tick")];
    }
  }

  function draw(plot) {
    const { context, kind, width, height, ratio, colors } = plot;
    if (!width) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    const [columns, rows] = kind.size;
    const square = Math.min(width, height);
    for (const wanted of [0, 1]) {
      context.fillStyle = colors[wanted];
      for (let i = 0; i < columns; i += 1) for (let j = 0; j < rows; j += 1) {
        const [px, py, red, round] = kind.at(i / (columns - 1), j / (rows - 1), clock, i, j);
        if (red !== wanted) continue;
        let x = round ? width / 2 + (px - .5) * square * 1.05 : px * width;
        let y = round ? height / 2 + (py - .5) * square * 1.05 : py * height;
        if (plot.pull > .01) {
          // The surface leans away from the pointer.
          const [dx, dy] = [x - plot.x, y - plot.y];
          const near = Math.exp(-(dx * dx + dy * dy) / 5200) * plot.pull;
          x += dx * near * .55;
          y += dy * near * .55;
        }
        context.fillRect(x - .8, y - .8, 1.7, 1.7);
      }
    }
  }

  function tick(now) {
    frame = null;
    clock += Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    for (const plot of plots) {
      if (!plot.near) continue;
      plot.pull += ((plot.over ? 1 : 0) - plot.pull) * .1;
      draw(plot);
    }
    if (moving && plots.some(({ near }) => near)) schedule();
  }
  const schedule = () => { frame ??= requestAnimationFrame(tick); };

  readColors();
  const sizes = new ResizeObserver((entries) => entries.forEach(({ target }) => measure(plots.find(({ canvas }) => canvas === target))));
  const sight = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) plots.find(({ canvas }) => canvas === target).near = isIntersecting;
    if (moving) schedule();
  });
  for (const plot of plots) {
    sizes.observe(plot.canvas);
    sight.observe(plot.canvas);
    const area = plot.canvas.closest("[data-plot-area]") ?? plot.canvas;
    area.addEventListener("pointermove", ({ clientX, clientY, pointerType }) => {
      if (pointerType === "touch") return;
      const { left, top } = plot.canvas.getBoundingClientRect();
      Object.assign(plot, { over: true, x: clientX - left, y: clientY - top });
    }, { passive: true });
    area.addEventListener("pointerleave", () => { plot.over = false; });
  }
  return {
    setMoving(value) { moving = value; if (value) schedule(); },
    recolor() { readColors(); plots.forEach(draw); },
  };
}
