/* Tiny chiptune sounds, made on the fly. */
let ctx = null, muted = false;
try { muted = localStorage.getItem("gift:muted") === "1"; } catch {}
const TUNES = {
  tap: [[520, .05]], eat: [[880, .03]], star: [[660, .06], [990, .1]], bump: [[180, .12], [110, .18]],
  yum: [[523, .07], [659, .07], [784, .12]], nope: [[220, .09], [196, .12]],
  win: [[523, .1], [659, .1], [784, .1], [1047, .22]], lose: [[392, .14], [330, .14], [262, .26]],
  tick: [[740, .06]], jingle: [[659, .13], [659, .13], [659, .26], [659, .13], [659, .13], [659, .26], [659, .13], [784, .13], [523, .18], [587, .08], [659, .4]]
};
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; try { localStorage.setItem("gift:muted", muted ? "1" : "0"); } catch {} return muted; }
export function play(name) {
  if (muted || !TUNES[name]) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume();
    let t = ctx.currentTime + .01;
    for (const [f, d] of TUNES[name]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square"; o.frequency.value = f;
      g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d); t += d;
    }
  } catch {}
}
