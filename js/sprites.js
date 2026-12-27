/* All pixel art is drawn from these little letter grids. */
const mirror = (rows) => rows.map((r) => r + [...r].reverse().join(""));

const CAT = mirror([
  "...KK.....",
  "..KFFK....",
  "..KFPFK...",
  "..KFPPFKKK",
  "..KFFFFFFD",
  ".KFFFFFFFD",
  ".KFFFFFFFD",
  ".KFFFFFFFF",
  ".KFFFFFFFF",
  ".KDFFFFFFF",
  ".KFFFFFFWW",
  ".KDFFFFWWN",
  "..KFFFFWWW",
  "...KKFFFWW",
  ".....KKKKK",
  "....KRRRRR",
  "...KFFFWWY",
  "..KFFFWWWW",
  "..KDFFWWWW",
  "..KFFFWWWW",
  "..KDFFFWWW",
  "..KFFFFKWW",
  "..KFWWFKWW",
  "...KKKKKKK"
]);
// Each face paints a few pixels over the plain cat: [row, column, letters]
const FACES = {
  idle: [[7, 4, "EE"], [8, 4, "EE"], [9, 4, "EE"], [7, 5, "S"], [7, 14, "EE"], [8, 14, "EE"], [9, 14, "EE"], [7, 15, "S"], [12, 8, "K"], [12, 11, "K"], [13, 9, "KK"]],
  happy: [[7, 4, "KK"], [8, 3, "K"], [8, 6, "K"], [7, 14, "KK"], [8, 13, "K"], [8, 16, "K"], [10, 3, "PP"], [10, 15, "PP"], [12, 8, "KPPK"], [13, 9, "PP"]],
  hungry: [[6, 4, "EE"], [7, 4, "EE"], [8, 4, "EE"], [9, 4, "EE"], [6, 5, "S"], [6, 14, "EE"], [7, 14, "EE"], [8, 14, "EE"], [9, 14, "EE"], [6, 15, "S"], [12, 8, "KKKK"], [13, 8, "KPPK"]],
  sad: [[6, 3, "KK"], [6, 15, "KK"], [5, 5, "K"], [5, 14, "K"], [7, 4, "EE"], [8, 4, "EE"], [9, 4, "EE"], [7, 5, "S"], [7, 14, "EE"], [8, 14, "EE"], [9, 14, "EE"], [7, 15, "S"], [10, 4, "T"], [11, 4, "T"], [10, 15, "T"], [12, 9, "KK"], [13, 8, "K"], [13, 11, "K"]]
};
const HAT = ["......RRRR....", "....RRRRRRR...", "...RRRRRRRRR..", "..RRRRRRRR.WW.", ".RRRRRRRRR.WW.", "WWWWWWWWWWW...", "WWWWWWWWWWW..."];
export const COATS = {
  ginger: { K: "#3a1420", F: "#ff9a3c", D: "#d9641e", W: "#fff1dc", P: "#ff8fa3", N: "#d9415d", E: "#1d1030", S: "#fff", R: "#19a974", Y: "#ffd23f", T: "#7de8ff" },
  smokey: { K: "#1a1a33", F: "#8f9bc4", D: "#5f6a99", W: "#e6ebff", P: "#ffb3c7", N: "#d9647e", E: "#10102a", S: "#fff", R: "#ff3d5e", Y: "#ffd23f", T: "#7de8ff" },
  socks: { K: "#0c0718", F: "#4a3b63", D: "#352848", W: "#fff", P: "#ff9fb5", N: "#ff6b88", E: "#ffd23f", S: "#fff", R: "#ff3d5e", Y: "#ffd23f", T: "#7de8ff" }
};
export const ITEMS = {
  fish: { g: ["....BBBB....", "K..BBBBBBB..", "BK.BBBBBBSB.", "BBBBLLBBKBBB", "BBBBLLBBBBB.", "BK.BBBBBBB..", "K...BBBB...."], c: { B: "#4cc9f0", L: "#a8ecff", K: "#1f7fae", S: "#fff" } },
  milk: { g: ["...WWWW...", "...BBBB...", "...WWWW...", "..WWWWWW..", ".WWWWWWWW.", ".WBBBBBBW.", ".WBWWWWBW.", ".WBBBBBBW.", ".WWWWWWWW.", ".WWWWWWWW.", ".WWWWWWWW."], c: { W: "#f4f7ff", B: "#4c7dff" } },
  drumstick: { g: ["......AAAA..", ".....AAAAAA.", "....AALAAAAA", "....ALAAAAAA", "....AAAAAAAA", "....AAAAAAA.", "...WAAAAA...", "..WW........", "WWW.........", "WWW........."], c: { A: "#c96a2b", L: "#f0a35c", W: "#fff1dc" } },
  heart: { g: [".RR.RR.", "RSRRRRR", "RRRRRRR", ".RRRRR.", "..RRR..", "...R..."], c: { R: "#ff3d5e", S: "#ffc2cd" } },
  present: { g: [".YY..YY.", "..YYYY..", "RRRYYRRR", "RRRYYRRR", "YYYYYYYY", "RRRYYRRR", "RRRYYRRR", "RRRYYRRR"], c: { Y: "#ffd23f", R: "#ff3d5e" } },
  star: { g: ["....Y....", "....Y....", "...YYY...", "YYYYYYYYY", ".YYYYYYY.", "..YYYYY..", "..YYYYY..", ".YYY.YYY.", ".Y.....Y."], c: { Y: "#ffd23f" } },
  snowball: { g: ["...WWWWW...", ".WWWWWWWWW.", ".WWWWWWWWW.", "WKKWWWWWKKW", "WWKKWWWKKWW", "WWEEWWWEEWW", "WWEEWWWEEWW", "WWWWWWWWWWW", ".WWWKKKWWW.", ".IWKWWWKWI.", "..IIIIIII.."], c: { W: "#eaf6ff", I: "#9cc9ee", K: "#28406b", E: "#ff3d5e" } },
  dizzy: { g: ["...BBBBB...", ".BBBBBBBBB.", ".BBBBBBBBB.", "BKBKBBBKBKB", "BBKBBBBBKBB", "BKBKBBBKBKB", "BBBBBBBBBBB", "BBBBBBBBBBB", ".BBKBKBKBB.", ".IBBKBKBBI.", "..IIIIIII.."], c: { B: "#6f8dff", I: "#4560cc", K: "#fff" } },
  kitten: { g: [".K.......K.", "KFK.....KFK", "KFFKKKKKFFK", "KFFFDDDFFFK", "KFFFFDFFFFK", "KFEEFFFEEFK", "KFEEFFFEEFK", "KFFFWNWFFFK", "KFFWWWWWFFK", ".KFFWKWFFK.", "..KKKKKKK.."], c: COATS.ginger },
  kittenOpen: { g: [".K.......K.", "KFK.....KFK", "KFFKKKKKFFK", "KFFFDDDFFFK", "KFEEFFFEEFK", "KFEEFFFEEFK", "KFFFWNWFFFK", "KFFKKKKKFFK", "KFFKPPPKFFK", ".KFFKKKFFK.", "..KKKKKKK.."], c: COATS.ginger }
};

function paint(ctx, rows, colours, ox = 0, oy = 0) {
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (colours[ch]) { ctx.fillStyle = colours[ch]; ctx.fillRect(ox + x, oy + y, 1, 1); }
  }));
}
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; c.className = "px"; return c; }

export function cat(coat, face = "idle", hat = false) {
  const c = canvas(22, 30), ctx = c.getContext("2d"), colours = COATS[coat], top = 6;
  // tail
  ctx.fillStyle = colours.K; ctx.fillRect(17, top + 13, 4, 9);
  ctx.fillStyle = colours.F; ctx.fillRect(18, top + 14, 2, 7); ctx.fillStyle = colours.D; ctx.fillRect(18, top + 16, 2, 1);
  paint(ctx, CAT, colours, 0, top);
  ctx.fillStyle = colours.F; ctx.fillRect(16, top + 19, 3, 2); // where the tail joins
  for (const [r, x, letters] of FACES[face]) paint(ctx, [letters], colours, x, top + r);
  if (hat) paint(ctx, HAT, { R: "#ff3d5e", W: "#fff" }, 5, 3);
  c.setAttribute("aria-hidden", "true");
  return c;
}
export function item(name) {
  const { g, c: colours } = ITEMS[name], c = canvas(Math.max(...g.map((r) => r.length)), g.length);
  paint(c.getContext("2d"), g, colours); c.setAttribute("aria-hidden", "true");
  return c;
}
