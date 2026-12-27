/* Shared by both games: a pixel-sharp canvas, swipe control and the game clock. */
export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function createGame(stage, cols, rows, { onSwipe, update, draw, onPause }) {
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
  stage.replaceChildren(canvas);
  const area = stage.closest(".screen");
  let tile = 20, alive = true, paused = false, last = 0, raf = 0;

  function size() {
    const r = stage.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 3);
    tile = Math.max(12, Math.floor(Math.min(r.width / cols, r.height / rows)));
    canvas.style.width = `${tile * cols}px`; canvas.style.height = `${tile * rows}px`;
    canvas.width = Math.round(tile * cols * dpr); canvas.height = Math.round(tile * rows * dpr);
    ctx.setTransform(dpr * tile, 0, 0, dpr * tile, 0, 0); // 1 unit = 1 square
    ctx.imageSmoothingEnabled = false;
  }
  function frame(t) {
    if (!alive || paused) return;
    let dt = Math.min((t - last) / 1000, .1); last = t;
    while (alive && dt > 0) { const s = Math.min(dt, 1 / 60); update(s); dt -= s; }
    if (!alive) return;
    draw(ctx, t / 1000); raf = requestAnimationFrame(frame);
  }
  const run = () => { last = performance.now(); raf = requestAnimationFrame(frame); };

  // Swipes work anywhere on the screen, and one long finger movement can turn several times.
  let from = null;
  const down = (e) => { from = { x: e.clientX, y: e.clientY }; };
  const move = (e) => {
    if (!from) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
    from = { x: e.clientX, y: e.clientY };
    onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  };
  const up = () => { from = null; };
  const key = (e) => { const d = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }[e.key]; if (d) { e.preventDefault(); onSwipe(d); } };
  const listeners = [[area, "pointerdown", down], [area, "pointermove", move], [window, "pointerup", up], [window, "pointercancel", up], [window, "keydown", key], [window, "resize", size]];
  listeners.forEach(([t, n, f]) => t.addEventListener(n, f));

  size(); run();
  return {
    destroy() { alive = false; cancelAnimationFrame(raf); listeners.forEach(([t, n, f]) => t.removeEventListener(n, f)); },
    pause() { if (alive && !paused) { paused = true; cancelAnimationFrame(raf); onPause(); } },
    resume() { if (alive && paused) { paused = false; run(); } }
  };
}
/* Draws a sprite centred on a square. */
export function sprite(ctx, img, x, y, size, flip = false) {
  ctx.save(); ctx.translate(x + .5, y + .5); if (flip) ctx.scale(-1, 1);
  const h = size * img.height / img.width; ctx.drawImage(img, -size / 2, -h / 2, size, h); ctx.restore();
}
export const clock = (s) => `0:${String(Math.max(0, Math.ceil(s))).padStart(2, "0")}`.replace("0:60", "1:00");
