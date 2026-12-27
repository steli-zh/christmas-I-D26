/* Feed the cats: drag a snack to the cat dreaming of it (tapping snack, then cat, works too). */
import { cat, item } from "./sprites.js";
import { play } from "./sfx.js";

const CATS = [
  { coat: "ginger", wants: "fish", joy: "hop" },
  { coat: "smokey", wants: "milk", joy: "sway" },
  { coat: "socks", wants: "drumstick", joy: "spin" }
];
export function mount(stage, { text, onWin }) {
  stage.innerHTML = '<div class="cats"></div><p class="cats-msg" role="status"></p><div class="snacks"></div>';
  const row = stage.querySelector(".cats"), tray = stage.querySelector(".snacks"), msg = stage.querySelector(".cats-msg");
  msg.textContent = text.catsHow;
  let fed = 0, picked = null;
  const slots = CATS.map((c, i) => {
    const el = document.createElement("button");
    el.className = "cat"; el.setAttribute("aria-label", `${text.catNames[i]}: ${c.wants}`);
    const dream = document.createElement("span"); dream.className = "dream"; dream.append(item(c.wants));
    const body = document.createElement("span"); body.className = "cat-body"; body.append(cat(c.coat, "hungry"));
    const name = document.createElement("span"); name.className = "cat-name"; name.textContent = text.catNames[i];
    el.append(dream, body, name); row.append(el);
    const slot = { ...c, el, body, fed: false };
    el.addEventListener("click", () => { if (picked) feed(slot, picked); });
    return slot;
  });
  const pick = (s) => { picked?.el.classList.remove("picked"); picked = s; s?.el.classList.add("picked"); };

  ["milk", "drumstick", "fish"].forEach((kind) => {
    const el = document.createElement("button");
    el.className = "snack"; el.setAttribute("aria-label", kind); el.append(item(kind)); tray.append(el);
    const snack = { kind, el };
    let start = null;
    const home = () => { el.style.transform = ""; el.classList.remove("drag"); slots.forEach((s) => s.el.classList.remove("over")); start = null; };
    const under = (e) => slots.find((s) => {
      const r = s.el.getBoundingClientRect();
      return !s.fed && e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 20 && e.clientY < r.bottom + 50;
    });
    el.addEventListener("pointerdown", (e) => { start = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); pick(snack); play("tap"); });
    el.addEventListener("pointermove", (e) => {
      if (!start) return;
      el.classList.add("drag");
      el.style.transform = `translate(${e.clientX - start.x}px, ${e.clientY - start.y - 24}px) scale(1.15)`;
      const over = under(e); slots.forEach((s) => s.el.classList.toggle("over", s === over));
    });
    el.addEventListener("pointerup", (e) => {
      if (!start) return;
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10, target = under(e);
      home(); if (moved && target) feed(target, snack);
    });
    el.addEventListener("pointercancel", home);
  });

  function feed(slot, snack) {
    pick(null);
    if (slot.fed) return;
    if (slot.wants !== snack.kind) {
      play("nope"); msg.textContent = text.catsWrong;
      slot.el.classList.remove("nope"); void slot.el.offsetWidth; slot.el.classList.add("nope");
      return;
    }
    slot.fed = true; fed++; snack.el.classList.add("gone"); snack.el.disabled = true;
    play("yum"); slot.body.replaceChildren(cat(slot.coat, "happy")); slot.el.classList.add("fed", slot.joy);
    for (let i = 0; i < 5; i++) {
      const h = document.createElement("span"); h.className = "heart"; h.append(item("heart"));
      h.style.left = `${10 + i * 18}%`; h.style.animationDelay = `${i * .12}s`; slot.el.append(h);
    }
    msg.textContent = fed === 3 ? text.catsDone : text.catsHow;
    if (fed === 3) setTimeout(onWin, 1700);
  }
  return { destroy() {}, pause() {}, resume() {} };
}
