/* Cookie Maze: a kitten collects cookies while grumpy snowballs roll after it. */
import { createGame, sprite, clock, DIRS } from "./engine.js";
import { item } from "./sprites.js";
import { play } from "./sfx.js";

// Left half and middle column; the right half is a mirror image. # hedge, . cookie, * star
export const HALF = [
  "########",
  "#.......",
  "#.##.##.",
  "#*#.....",
  "#.#.##.#",
  "#...#...",
  "###.#.##",
  "#.......",
  "#.##.#.#",
  "#.#..#..",
  "#...##.#",
  "###.....",
  "#...##.#",
  "#.#..#..",
  "#*##.##.",
  "#.......",
  "########"
];
export const MAP = HALF.map((r) => r + [...r.slice(0, -1)].reverse().join(""));
const COLS = MAP[0].length, ROWS = MAP.length;
const open = (x, y) => MAP[y]?.[x] !== undefined && MAP[y][x] !== "#";
const HOME = { x: 7, y: 15 }, LAIRS = [{ x: 7, y: 1 }, { x: 1, y: 1 }, { x: 13, y: 1 }];

export function mount(stage, { cfg, info, onWin, onLose, onPause }) {
  const art = Object.fromEntries(["kitten", "kittenOpen", "snowball", "dizzy", "star"].map((n) => [n, item(n)]));
  const food = new Map();
  MAP.forEach((r, y) => [...r].forEach((c, x) => { if (c !== "#" && !(x === HOME.x && y === HOME.y)) food.set(`${x},${y}`, c); }));
  const cookies = [...food.values()].filter((c) => c === ".").length, goal = Math.min(cfg.cookiesToWin, cookies);

  let time = cfg.seconds, lives = cfg.lives, eaten = 0, dizzy = 0, grace = 1.2, ended = false, wish = null;
  const mover = (at) => ({ x: at.x, y: at.y, dir: null, t: 0 });
  let cat = mover(HOME), flip = false;
  const chasers = LAIRS.slice(0, cfg.chasers).map((at, i) => ({ ...mover(at), home: at, i, wait: i * 2.5 }));
  const pos = (m) => { const d = DIRS[m.dir] || [0, 0]; return [m.x + d[0] * m.t, m.y + d[1] * m.t]; };
  const can = (m, d) => d && open(m.x + DIRS[d][0], m.y + DIRS[d][1]);
  const back = { up: "down", down: "up", left: "right", right: "left" };

  function step(m, dist, choose) {
    while (dist > 0) {
      if (m.t === 0) { m.dir = choose(m); if (!m.dir) return; }
      const go = Math.min(dist, 1 - m.t); m.t += go; dist -= go;
      if (m.t > 1 - 1e-6) { m.x += DIRS[m.dir][0]; m.y += DIRS[m.dir][1]; m.t = 0; m.onTile?.(); }
    }
  }
  cat.onTile = eat;
  function eat() {
    const k = `${cat.x},${cat.y}`, f = food.get(k);
    if (!f) return;
    food.delete(k);
    if (f === "*") { dizzy = cfg.dizzySeconds; play("star"); return; }
    eaten++; play("eat"); hudText();
    if (eaten >= goal) { ended = true; setTimeout(onWin, 350); }
  }
  function hunt(m) {
    let ways = Object.keys(DIRS).filter((d) => can(m, d) && d !== back[m.dir]);
    if (!ways.length) ways = Object.keys(DIRS).filter((d) => can(m, d));
    if (dizzy > 0 || Math.random() < .22) return ways[Math.floor(Math.random() * ways.length)];
    const ahead = m.i === 1 && cat.dir ? 4 : 0, d0 = DIRS[cat.dir] || [0, 0];
    const tx = cat.x + d0[0] * ahead, ty = cat.y + d0[1] * ahead;
    const far = (d) => (m.x + DIRS[d][0] - tx) ** 2 + (m.y + DIRS[d][1] - ty) ** 2;
    return ways.sort((a, b) => far(a) - far(b))[0];
  }
  const hudText = () => { info.replaceChildren(...[`${eaten}/${goal}`, clock(time), "♥".repeat(lives)].map((t) => { const s = document.createElement("span"); s.textContent = t; return s; })); };

  let shownSecond = null;
  function update(dt) {
    if (ended) return;
    if (grace > 0) { grace -= dt; }
    if (cat.dir || wish) time -= dt;                         // the clock starts with the first swipe
    if (dizzy > 0) dizzy -= dt;
    if (Math.ceil(time) !== shownSecond) { shownSecond = Math.ceil(time); hudText(); }
    if (time <= 0) { ended = true; return onLose("time"); }

    // Turning straight back works at once, other turns at the next square.
    if (wish && cat.t > 0 && wish === back[cat.dir]) { cat.x += DIRS[cat.dir][0]; cat.y += DIRS[cat.dir][1]; cat.t = 1 - cat.t; cat.dir = wish; }
    step(cat, cfg.playerSpeed * dt, (m) => (can(m, wish) ? wish : can(m, m.dir) ? m.dir : null));
    if (cat.dir === "left") flip = true; else if (cat.dir === "right") flip = false;
    if (ended || grace > 0) return;

    const [cx, cy] = pos(cat);
    for (const c of chasers) {
      if (c.wait > 0) { c.wait -= dt; continue; }
      step(c, cfg.chaserSpeed * (dizzy > 0 ? .55 : 1) * dt, hunt);
      const [x, y] = pos(c);
      if (Math.hypot(x - cx, y - cy) > .65) continue;
      if (dizzy > 0) { Object.assign(c, mover(c.home), { wait: 3 }); play("star"); continue; }
      lives--; play("bump"); hudText();
      if (lives <= 0) { ended = true; return onLose("lost"); }
      cat = { ...mover(HOME), onTile: eat }; wish = null; grace = 1.2;
      chasers.forEach((k) => Object.assign(k, mover(k.home), { wait: k.i * 1.5 }));
      return;
    }
  }

  const BULBS = ["#ff3d5e", "#ffd23f", "#7de8ff", "#ff8fe0"];
  function draw(ctx, now) {
    ctx.fillStyle = "#0d0620"; ctx.fillRect(0, 0, COLS, ROWS);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (open(x, y)) continue;
      ctx.fillStyle = "#0e4a3c"; ctx.fillRect(x, y, 1.01, 1.01);
      ctx.fillStyle = "#17705a"; ctx.fillRect(x + .25, y + .25, .125, .125); ctx.fillRect(x + .6, y + .6, .125, .125);
      ctx.fillStyle = "#2ee59d"; const e = .1;
      if (open(x, y - 1)) { ctx.fillStyle = "#e9fbff"; ctx.fillRect(x, y, 1, .16); ctx.fillStyle = "#2ee59d"; } // snow on top
      if (open(x, y + 1)) ctx.fillRect(x, y + 1 - e, 1, e);
      if (open(x - 1, y)) ctx.fillRect(x, y, e, 1);
      if (open(x + 1, y)) ctx.fillRect(x + 1 - e, y, e, 1);
      if ((x * 7 + y * 5) % 6 === 0) { const i = (x + y) % 4; ctx.globalAlpha = Math.floor(now * 1.5 + i) % 3 ? 1 : .3; ctx.fillStyle = BULBS[i]; ctx.fillRect(x + .38, y + .38, .26, .26); ctx.globalAlpha = 1; }
    }
    for (const [k, f] of food) {
      const [x, y] = k.split(",").map(Number);
      if (f === "*") sprite(ctx, art.star, x, y, .8 + Math.sin(now * 6) * .1);
      else { ctx.fillStyle = "#e2a35a"; ctx.fillRect(x + .36, y + .36, .28, .28); ctx.fillStyle = "#7a4420"; ctx.fillRect(x + .43, y + .43, .08, .08); }
    }
    for (const c of chasers) {
      const [x, y] = pos(c), ending = dizzy > 0 && dizzy < 1.5 && Math.floor(now * 8) % 2;
      sprite(ctx, dizzy > 0 && !ending ? art.dizzy : art.snowball, x, y + (c.wait > 0 ? Math.sin(now * 8) * .05 : 0), 1.02);
    }
    if (grace <= 0 || Math.floor(now * 8) % 2 || !cat.dir) {
      const [x, y] = pos(cat); sprite(ctx, cat.dir && Math.floor(now * 9) % 2 ? art.kittenOpen : art.kitten, x, y, 1.12, flip);
    }
  }
  hudText();
  return createGame(stage, COLS, ROWS, { onSwipe: (d) => { if (!ended) wish = d; }, update, draw, onPause });
}
