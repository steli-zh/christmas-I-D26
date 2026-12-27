/* Present Express: a little train that grows a wagon for every present. */
import { createGame, sprite, clock, DIRS } from "./engine.js";
import { item } from "./sprites.js";
import { play } from "./sfx.js";

const COLS = 13, ROWS = 15, BOWS = ["#ff3d5e", "#2ee59d", "#4c9dff", "#ff8fe0", "#ff9a3c"];

export function mount(stage, { cfg, info, onWin, onLose, onPause }) {
  const present = item("present"), kitten = item("kitten");
  let train = [{ x: 6, y: 8 }, { x: 5, y: 8 }, { x: 4, y: 8 }], dir = "right", turns = [], started = false;
  let time = cfg.seconds, got = 0, t = 0, ended = false, gift = null, shownSecond = null, pop = 0;
  const wrap = (v, n) => (v + n) % n;
  const place = () => {
    const free = [];
    for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (!train.some((s) => s.x === x && s.y === y)) free.push({ x, y });
    gift = free[Math.floor(Math.random() * free.length)];
  };
  const hudText = () => { info.replaceChildren(...[`${got}/${cfg.presentsToWin}`, clock(time)].map((s) => { const e = document.createElement("span"); e.textContent = s; return e; })); };
  const opposite = (a, b) => DIRS[a][0] === -DIRS[b][0] && DIRS[a][1] === -DIRS[b][1];

  function advance() {
    if (turns.length) dir = turns.shift();
    let x = train[0].x + DIRS[dir][0], y = train[0].y + DIRS[dir][1];
    if (cfg.wallsWrap) { x = wrap(x, COLS); y = wrap(y, ROWS); }
    const hitWall = x < 0 || y < 0 || x >= COLS || y >= ROWS, eats = x === gift.x && y === gift.y;
    const body = eats ? train : train.slice(0, -1); // the last wagon moves out of the way
    if (hitWall || body.some((s) => s.x === x && s.y === y)) { ended = true; play("bump"); return onLose("lost"); }
    train = [{ x, y }, ...body];
    if (!eats) return;
    got++; pop = .3; play("yum"); hudText();
    if (got >= cfg.presentsToWin) { ended = true; setTimeout(onWin, 350); } else place();
  }
  function update(dt) {
    if (ended || !started) return;
    time -= dt; pop = Math.max(0, pop - dt);
    if (Math.ceil(time) !== shownSecond) { shownSecond = Math.ceil(time); hudText(); }
    if (time <= 0) { ended = true; return onLose("time"); }
    t += dt * (cfg.startSpeed + got * cfg.speedUpPerPresent);
    if (t >= 1) { t -= 1; advance(); }
  }
  function draw(ctx, now) {
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { ctx.fillStyle = (x + y) % 2 ? "#1c3354" : "#21395e"; ctx.fillRect(x, y, 1.01, 1.01); }
    ctx.fillStyle = "#e9fbff"; for (let i = 0; i < 26; i++) ctx.fillRect((i * 5.3) % COLS, (i * 3.7) % ROWS, .08, .08);
    if (!cfg.wallsWrap) { ctx.strokeStyle = "#ff3d5e"; ctx.lineWidth = .2; ctx.strokeRect(.1, .1, COLS - .2, ROWS - .2); }
    if (gift && !ended) sprite(ctx, present, gift.x, gift.y + Math.sin(now * 5) * .06, .92);
    for (let i = train.length - 1; i > 0; i--) {
      const s = train[i], n = train[i - 1], dx = n.x - s.x, dy = n.y - s.y;
      ctx.fillStyle = "#0b1730";
      if (Math.abs(dx) + Math.abs(dy) === 1) ctx.fillRect(s.x + .42 + Math.min(0, dx) * .5, s.y + .42 + Math.min(0, dy) * .5, .16 + Math.abs(dx) * .5, .16 + Math.abs(dy) * .5); // coupling
      ctx.fillStyle = BOWS[i % BOWS.length]; ctx.fillRect(s.x + .1, s.y + .1, .8, .8);
      ctx.fillStyle = "#ffd23f"; ctx.fillRect(s.x + .42, s.y + .1, .16, .8); ctx.fillRect(s.x + .1, s.y + .42, .8, .16);
    }
    const h = train[0]; ctx.fillStyle = "#ff3d5e"; ctx.fillRect(h.x, h.y, 1, 1); ctx.fillStyle = "#ffd23f"; ctx.fillRect(h.x, h.y + .86, 1, .14);
    sprite(ctx, kitten, h.x, h.y - .06, .95 + pop, dir === "left");
  }
  place(); hudText();
  return createGame(stage, COLS, ROWS, {
    onSwipe(d) {
      if (ended) return;
      const prev = turns.at(-1) || dir;
      if (!started) { started = true; if (d === dir || opposite(d, dir)) return; }
      if (d !== prev && !opposite(d, prev) && turns.length < 3) turns.push(d);
    }, update, draw, onPause
  });
}
