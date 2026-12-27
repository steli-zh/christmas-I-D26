import { configured, firebaseBackend, previewBackend } from "./sync.js";
import { cat, item } from "./sprites.js";
import { play, isMuted, toggleMute } from "./sfx.js";
import * as maze from "./maze.js";
import * as snake from "./snake.js";
import * as cats from "./cats.js";

const cfg = window.GIFT_CONFIG, T = cfg.text, NAMES = cfg.players;
const params = new URLSearchParams(location.search), PREVIEW = params.has("preview");
const app = document.getElementById("app"), hud = document.getElementById("hud"), net = document.getElementById("net");
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
const partner = (p) => (p === "p1" ? "p2" : "p1");

/* ---------- what this phone remembers ---------- */
const KEY = PREVIEW ? "gift:preview" : "gift:v1";
let local = {};
try { if (!PREVIEW) local = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const remember = (patch) => { local = { ...local, ...patch }; try { localStorage.setItem(KEY, JSON.stringify(local)); } catch {} };
const forget = () => { local = {}; try { localStorage.removeItem(KEY); } catch {} };

/* ---------- small DOM helpers ---------- */
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k === "class" ? (n.className = v) : k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
  n.append(...kids.filter((k) => k != null)); return n;
}
const btn = (label, onclick, cls = "") => el("button", { class: `btn ${cls}`, onclick: (e) => { play("tap"); onclick(e); } }, label);
const art = (node, cls = "") => el("div", { class: `art ${cls}` }, node);
const screen = (cls, ...kids) => { const s = el("section", { class: `screen ${cls}` }, ...kids); app.replaceChildren(s); return s; };

/* ---------- which screen should be showing? ---------- */
let backend, view = null, running = null, ticker = null, lastSaved = "";
const me = () => Object.keys(NAMES).find((p) => backend.state.players[p]?.uid === backend.state.uid);

function currentView() {
  const s = backend.state;
  if (!s.loaded) return "loading";
  const p = me();
  if (!p) { if (local.pid) forget(); return "pick"; }          // new player, or the game was reset
  if (local.pid !== p) { forget(); remember({ pid: p, step: 0 }); }
  const mine = s.players[p], other = s.players[partner(p)];
  const step = Math.max(mine.step || 0, local.step || 0);
  if (step !== local.step) remember({ step });
  if (step > (mine.step || 0) || (step === 5 && !mine.ready)) save(p, step);
  if (step < 5) return ["maze", "reward", "cats", "snake", "question"][step];
  if (!(mine.ready && other?.ready)) return "wait";
  if (!s.unlockAt) { if (s.connected) backend.openTogether(cfg.difficulty.countdownSeconds); return "wait"; }
  if (s.unlockAt > backend.now()) return "countdown";
  return local.code ? "final" : "code";
}
function save(p, step) {
  const k = `${p}:${step}:${backend.state.connected}`;
  if (k === lastSaved) return; // already on its way
  lastSaved = k; backend.save(p, step, step === 5);
}
function goTo(step) { remember({ step }); save(me(), step); update(); }

function update() {
  if (!backend) return;
  const v = currentView();
  if (v !== view) {
    running?.destroy(); running = null; clearInterval(ticker); view = v;
    document.body.dataset.view = v;
    SCREENS[v](); window.scrollTo(0, 0);
  }
  if (v === "pick") drawPick();
  if (v === "wait") drawWait();
  drawHud(); drawNet();
}

/* ---------- top bar: one string of lights per player, a bulb per finished step ---------- */
function drawHud() {
  const p = me(); hud.hidden = !p || view === "final";
  if (!p) return;
  hud.replaceChildren(...["p1", "p2"].map((q) => {
    const s = backend.state.players[q], step = q === p ? local.step : s ? s.step : -1;
    return el("div", { class: `lights ${q}${s && s.online === false && q !== p ? " away" : ""}`, role: "img", "aria-label": `${NAMES[q]}: ${Math.max(0, step)} / 5` },
      el("span", { class: "lights-name" }, NAMES[q]),
      el("span", { class: "wire" }, ...[0, 1, 2, 3, 4].map((i) => el("i", { class: i < step ? "on" : i === step ? "now" : "" }))));
  }), el("button", { class: "mute", "aria-label": isMuted() ? "Sound on" : "Sound off", onclick: () => { toggleMute(); drawHud(); } }, isMuted() ? "♪̸" : "♪"));
}
let netTimer = null;
function drawNet() {
  const off = !backend.state.connected && view !== "final";
  if (!off) { clearTimeout(netTimer); netTimer = null; net.hidden = true; }
  else netTimer ??= setTimeout(() => { net.hidden = false; }, 1500);
}

/* ---------- screens ---------- */
const SCREENS = {
  loading() { screen("center", art(cat("smokey", "idle"), "bob"), el("p", { class: "lead", id: "load" }, T.loading)); },

  pick() {
    lastSaved = "";
    screen("center pick",
      art(cat("ginger", "idle", true), "bob"),
      el("h1", {}, T.title), el("p", { class: "lead" }, T.tagline),
      el("p", {}, T.whoAreYou), el("div", { class: "names" }), el("p", { class: "msg", role: "status" }));
    ["p1", "p2"].forEach((p) => app.querySelector(".names").append(btn(NAMES[p], async () => {
      const buttons = app.querySelectorAll(".names .btn"); buttons.forEach((b) => (b.disabled = true));
      let ok = false;
      try { ok = await backend.claim(p); } catch {}
      if (ok) { remember({ pid: p, step: 0 }); update(); }
      else if (view === "pick") { app.querySelector(".msg").textContent = T.claimFailed; drawPick(); }
    }, p)));
  },

  maze() { gameScreen("maze", maze, T.mazeTitle, fill(T.mazeHow, { n: cfg.difficulty.maze.cookiesToWin }), T.mazeLost, 1); },
  snake() { gameScreen("snake", snake, T.snakeTitle, fill(T.snakeHow, { n: cfg.difficulty.snake.presentsToWin }), T.snakeLost, 4); },

  reward() {
    screen("center", art(cat("ginger", "happy", true), "hop big"), el("h2", {}, fill(T.rewardTitle, { name: NAMES[me()] })),
      el("p", { class: "lead" }, T.rewardText), btn(T.next, () => goTo(2)));
    play("win");
  },

  cats() {
    const stage = el("div", { class: "stage" });
    screen("play", el("h2", {}, T.catsTitle), stage);
    running = cats.mount(stage, { text: T, onWin: () => goTo(3) });
  },

  question() {
    screen("center", art(cat("socks", "idle", true), "bob"), el("h2", {}, T.question),
      el("div", { class: "row" }, btn(T.yes, () => { play("win"); goTo(5); }, "yes"), btn(T.no, sad, "no")));
    function sad() {
      play("lose");
      screen("center sad", art(cat("smokey", "sad"), "shiver"), el("h2", {}, T.sadTitle), el("p", { class: "lead" }, T.sadText), btn(T.sadBack, SCREENS.question));
    }
  },

  wait() {
    const pet = el("button", { class: "pet", "aria-label": T.petTheCat }, cat("ginger", "idle", true));
    pet.addEventListener("click", () => {
      play("yum"); pet.replaceChildren(cat("ginger", "happy", true));
      const h = el("span", { class: "heart", style: `left:${20 + Math.random() * 55}%` }, item("heart")); pet.append(h);
      clearTimeout(pet.t); pet.t = setTimeout(() => pet.replaceChildren(cat("ginger", "idle", true)), 900);
    });
    screen("center", pet, el("p", { class: "small" }, T.petTheCat), el("h2", {}, T.waitTitle),
      el("p", { class: "lead" }, fill(T.waitText, { name: NAMES[partner(me())] })),
      el("div", { class: "track" }, el("div", { class: "track-fill" })), el("p", { class: "status", role: "status" }));
  },

  countdown() {
    const n = el("div", { class: "count", role: "timer" });
    screen("center", el("h2", {}, T.countdown), n);
    let shown = null;
    const tick = () => {
      const left = Math.ceil((backend.state.unlockAt - backend.now()) / 1000);
      if (left <= 0) return update();
      if (left !== shown) { shown = left; n.replaceChildren(el("span", {}, String(left))); play("tick"); }
    };
    tick(); ticker = setInterval(tick, 50);
  },

  code() {
    const boxes = [["DD", 2], ["MM", 2], ["YYYY", 4]].map(([ph, len]) =>
      el("input", { inputmode: "numeric", pattern: "[0-9]*", autocomplete: "off", maxlength: len, placeholder: ph, "aria-label": ph, class: `d${len}` }));
    boxes.forEach((b, i) => {
      b.addEventListener("input", () => {
        const digits = b.value.replace(/\D/g, "");
        b.value = digits;
        if (digits.length === b.maxLength) boxes[i + 1]?.focus();
      });
      b.addEventListener("keydown", (e) => { if (e.key === "Backspace" && !b.value) boxes[i - 1]?.focus(); });
    });
    const msg = el("p", { class: "msg", role: "status" }), open = el("button", { class: "btn", type: "submit" }, T.codeButton);
    const gift = art(item("present"), "gift");
    const form = el("form", { class: "code" }, el("div", { class: "date" }, ...boxes), open, msg);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const code = boxes.map((b) => b.value.padStart(b.value ? b.maxLength : 0, "0")).join("");
      if (code.length !== 8) { msg.textContent = T.codeIncomplete; return; }
      open.disabled = true; msg.textContent = T.checking;
      await new Promise((r) => setTimeout(r, 50)); // let "Unwrapping..." appear first
      const r = await unwrap(code);
      open.disabled = false;
      if (r.ok) { remember({ code }); update(); return; }
      msg.textContent = r.missing ? T.ticketsMissing : T.codeWrong; play("nope");
      gift.classList.remove("nope"); void gift.offsetWidth; gift.classList.add("nope");
    });
    screen("center", gift, el("h2", {}, T.codeTitle), el("p", { class: "lead" }, T.codeHint), form);
  },

  final() {
    const box = el("div", { class: "ticket" }, el("p", { class: "msg", role: "status" }, T.checking));
    screen("center final", el("div", { class: "trio" }, ...["ginger", "smokey", "socks"].map((c) => cat(c, "happy", true))),
      el("h1", {}, T.finalTitle), el("p", { class: "lead" }, T.finalText), box);
    play("jingle");
    // Always opened fresh, so a ticket link you change later shows up after a refresh.
    (async function load() {
      const r = await unwrap(local.code);
      if (view !== "final") return;
      if (r.missing) { box.firstChild.textContent = T.ticketsMissing; setTimeout(load, 4000); return; }
      if (!r.ok) { remember({ code: null }); update(); return; }
      let safe = null;
      try { const u = new URL(r.gift.url); if (/^https?:$/.test(u.protocol)) safe = u.href; } catch {}
      box.replaceChildren(...[r.gift.note && el("p", { class: "note" }, r.gift.note),
        safe && el("a", { class: "btn", href: safe, target: "_blank", rel: "noopener noreferrer" }, T.finalButton)].filter(Boolean));
    })();
  }
};

async function unwrap(code) {
  try {
    const locked = await backend.ticket();
    if (!locked) return { missing: true };
    const gift = await window.GiftCrypto.decrypt(locked, code);
    return gift ? { ok: true, gift } : { ok: false };
  } catch { return { missing: true }; }
}

function drawPick() {
  app.querySelectorAll(".names .btn").forEach((b, i) => {
    const p = i ? "p2" : "p1", taken = Boolean(backend.state.players[p]);
    b.disabled = taken || !backend.state.connected;
    b.replaceChildren(NAMES[p], ...(taken ? [el("small", {}, T.taken)] : []));
  });
}
function drawWait() {
  const o = partner(me()), s = backend.state.players[o], step = s ? s.step : -1;
  app.querySelector(".track-fill").style.width = `${Math.max(0, step) * 20}%`;
  app.querySelector(".status").textContent = `${NAMES[o]} ${step < 0 ? T.notStarted : T.steps[step]}`;
}

/* ---------- shared frame for both games ---------- */
function gameScreen(id, game, title, how, lostText, nextStep) {
  const stage = el("div", { class: `stage ${id}` }), info = el("div", { class: "info" }), over = el("div", { class: "over" });
  screen("play", el("h2", {}, title), info, el("div", { class: "frame" }, stage, over));
  const losses = () => local.losses?.[id] || 0;
  const skip = () => (losses() >= cfg.difficulty.lossesBeforeSkip ? btn(T.continueAnyway, () => goTo(nextStep), "quiet") : null);
  const card = (...kids) => { over.replaceChildren(el("div", { class: "card" }, ...kids.filter(Boolean))); over.hidden = false; };
  const begin = () => {
    over.hidden = true; running?.destroy();
    running = game.mount(stage, {
      cfg: cfg.difficulty[id], info,
      onWin() { play("win"); goTo(nextStep); },
      onLose(why) {
        play("lose");
        remember({ losses: { ...local.losses, [id]: losses() + 1 } });
        card(el("h3", {}, why === "time" ? T.timeUp : lostText), btn(T.tryAgain, begin), skip());
      },
      onPause() { card(el("h3", {}, T.paused), btn(T.resume, () => { over.hidden = true; running?.resume(); })); }
    });
  };
  card(el("p", {}, how), btn(T.start, begin), skip());
}
document.addEventListener("visibilitychange", () => { if (document.hidden) running?.pause(); });

/* ---------- start ---------- */
const isPhone = matchMedia("(pointer: coarse)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
document.addEventListener("gesturestart", (e) => e.preventDefault());

if (!isPhone && !PREVIEW && !params.has("desktop")) {
  document.body.dataset.view = "desktop";
  screen("center", art(cat("socks", "idle", true)), el("h1", {}, T.desktop), el("p", { class: "lead" }, T.desktopHint),
    el("img", { class: "qr", src: "qr.svg", alt: "QR code" }));
} else if (!PREVIEW && !configured()) {
  screen("center", art(cat("smokey", "sad")), el("p", { class: "lead" }, T.setup));
} else {
  const onChange = (s) => {
    if (!backend) return;
    update();
    const load = document.getElementById("load");
    if (load) load.textContent = s.error ? T.signInFailed : T.loading;
  };
  screen("center", el("p", { class: "lead" }, T.loading));
  (PREVIEW ? previewBackend : firebaseBackend)(onChange).then((b) => { backend = b; update(); })
    .catch(() => { app.querySelector(".lead").textContent = T.reconnecting; setTimeout(() => location.reload(), 4000); });
}
document.querySelector("#rotate p").textContent = T.rotate;
net.textContent = T.reconnecting;
document.title = T.title;
