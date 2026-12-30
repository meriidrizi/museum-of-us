// Hand-drawn look: every shape is a watercolour wash with a wobbly ink line on top.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const wob = a => (rnd() - .5) * 2 * a;
const INK = '#33232a';

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
function oval(x, y, rx, ry = rx, a = 0, b = Math.PI * 2, n = 40) {
  const p = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; p.push([x + Math.cos(t) * rx, y + Math.sin(t) * ry]); } return p;
}
const arch = (x, y, w, h, r = w / 2) => [[x, y + h], ...oval(x + w / 2, y + r, w / 2, r, Math.PI, Math.PI * 2, 26), [x + w, y + h]];
function heart(x, y, s) {
  const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 2; p.push([x + s * Math.pow(Math.sin(t), 3), y - s * (.81 * Math.cos(t) - .31 * Math.cos(2 * t) - .125 * Math.cos(3 * t) - .06 * Math.cos(4 * t))]); } return p;
}
function trace(c, p, close) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); }

function wash(c, p, col, o = {}) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
  c.save(); trace(c, p, true); c.fillStyle = col; c.fill(); c.clip();
  const n = o.n || 9, k = o.k == null ? .16 : o.k;
  for (let i = 0; i < n; i++) {
    const bx = x + rnd() * w, by = y + rnd() * h, r = Math.max(20, (.15 + rnd() * .35) * Math.max(w, h));
    const g = c.createRadialGradient(bx, by, 0, bx, by, r), t = i % 2 ? '255,255,255' : '120,50,70', a = (i % 2 ? k * 1.7 : k * .55);
    g.addColorStop(0, `rgba(${t},${a})`); g.addColorStop(.8, `rgba(${t},${a * .6})`); g.addColorStop(1, `rgba(${t},0)`);
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  trace(c, p, true); c.strokeStyle = 'rgba(90,30,50,.13)'; c.lineWidth = o.edge || 9; c.stroke();
  c.restore();
}
function ink(c, p, w = 3, close = false, col = INK) {
  const q = close ? [...p, p[0]] : p; c.strokeStyle = col; c.lineCap = 'round';
  for (let i = 1; i < q.length; i++) {
    const [ax, ay] = q[i - 1], [bx, by] = q[i], d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(d / 34)), j = Math.min(1.7, d / 30);
    let px = ax, py = ay;
    for (let s = 1; s <= n; s++) {
      const t = s / n, nx = ax + (bx - ax) * t + (s < n ? wob(j) : 0), ny = ay + (by - ay) * t + (s < n ? wob(j) : 0);
      c.lineWidth = w * (.7 + rnd() * .55); c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke(); px = nx; py = ny;
    }
  }
}
function shape(c, p, col, w = 3, o) { wash(c, p, col, o); if (w) ink(c, p, w, true); }
const line = (c, x1, y1, x2, y2, w = 2.4, col) => ink(c, [[x1, y1], [x2, y2]], w, false, col);
function script(c, t, x, y, size, col = INK, align = 'center') { c.font = `${size}px "La Belle Aurore", cursive`; c.textAlign = align; c.fillStyle = col; c.fillText(t, x, y); }
function wrap(c, t, x, y, w, lh) {
  let l = ''; for (const s of t.split(' ')) { if (c.measureText(l + s).width > w && l) { c.fillText(l.trim(), x, y); y += lh; l = ''; } l += s + ' '; } c.fillText(l.trim(), x, y); return y;
}
function snowcap(c, x, y, w, d = 14) {
  const p = [[x - 5, y + 3]]; for (let i = 0; i <= w; i += 26) p.push([x + i, y - 9 - rnd() * 7]); p.push([x + w + 5, y + 3]);
  for (let i = w; i >= 0; i -= 22) p.push([x + i, y + 3 + rnd() * d]);
  wash(c, p, '#ffffff', { k: .02, edge: 3 }); ink(c, p, 1.500, true, 'rgba(70,60,90,.5)');
}
function bricks(c, x, y, w, h, n) {
  for (let i = 0; i < n; i++) { const bx = x + rnd() * (w - 44), by = y + Math.floor(rnd() * (h / 19)) * 19; wash(c, rect(bx, by, 40, 15), '#e78fa3', { n: 1, edge: 2 }); ink(c, rect(bx, by, 40, 15), 1.500, true, '#8c4459'); }
}
function leaf(c, x, y, r, col) { const p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; p.push([x + Math.cos(a) * r * (i % 2 ? 1 : .72), y + Math.sin(a) * r * (i % 2 ? .95 : .7)]); } shape(c, p, col, 1.700, { n: 3, edge: 4 }); }

// ---------- the outside of the museum ----------
function windowGlow(c, x, y, w, h) {
  shape(c, arch(x - 16, y - 16, w + 32, h + 22), '#f7c3cc', 3);
  shape(c, arch(x, y, w, h), '#ffe89a', 3);
  line(c, x + w / 2, y + 4, x + w / 2, y + h, 5, '#a8455e');
  [.38, .69].forEach(t => line(c, x + 2, y + h * t, x + w - 2, y + h * t, 4, '#a8455e'));
  // little tree lights inside
  wash(c, [[x + w * .7, y + h * .5], [x + w * .92, y + h], [x + w * .48, y + h]], 'rgba(90,140,90,.55)', { n: 2 });
  for (let i = 0; i < 6; i++) { c.fillStyle = ['#d9365e', '#fff', '#f29a2e'][i % 3]; c.beginPath(); c.arc(x + w * (.62 + rnd() * .16), y + h * (.7 + rnd() * .26), 3, 0, 7); c.fill(); }
  shape(c, rect(x - 24, y + h + 2, w + 48, 16), '#e98fa4', 2.500); snowcap(c, x - 24, y + h + 3, w + 48, 6);
}
function facade(c, closed) {
  seed = 11;
  const sky = c.createLinearGradient(0, 0, 0, 900); sky.addColorStop(0, '#9fcfeb'); sky.addColorStop(1, '#e9f3f7'); c.fillStyle = sky; c.fillRect(0, 0, 1600, 1000);
  wash(c, rect(-10, -10, 1620, 1020), 'rgba(255,255,255,0)', { n: 16, k: .13, edge: .1 });
  // neighbours in the distance
  [[40, 560, 150, '#cfdcea'], [170, 620, 120, '#e4d3e2'], [1310, 590, 130, '#d7dfee'], [1430, 540, 160, '#ead2dc']].forEach(([x, y, w, col]) => { shape(c, [[x, 890], [x, y], [x + w / 2, y - 55], [x + w, y], [x + w, 890]], col, 1.600); snowcap(c, x + w * .1, y - 10, w * .8, 6); });
  // body
  shape(c, rect(300, 372, 1000, 508), '#fbd3d6', 4, { n: 18 });
  bricks(c, 330, 400, 940, 420, 46);
  // side towers
  [[282, 200], [1118, 200]].forEach(([x, w]) => { shape(c, rect(x, 300, w, 80), '#ee97ab', 3.500); shape(c, rect(x + 30, 262, w - 60, 40), '#f4aebd', 3); snowcap(c, x, 301, w); snowcap(c, x + 30, 263, w - 60, 8); });
  // curved gable with a heart window
  const gable = [[500, 372], [500, 300], ...oval(800, 300, 300, 215, Math.PI, Math.PI * 2, 50), [1100, 372]];
  shape(c, gable, '#ee97ab', 4, { n: 14 });
  ink(c, oval(800, 304, 268, 184, Math.PI, Math.PI * 2, 44), 2.200);
  shape(c, heart(800, 193, 50), '#fff0a8', 3.500); line(c, 800, 178, 800, 238, 2.500, '#a8455e'); line(c, 756, 184, 844, 184, 2.500, '#a8455e');
  // snow on the gable
  const cap = [...oval(800, 300, 306, 223, Math.PI * 1.02, Math.PI * 1.98, 40), ...oval(800, 303, 290, 203, Math.PI * 1.02, Math.PI * 1.98, 40).reverse().map(p => [p[0], p[1] + rnd() * 9])];
  wash(c, cap, '#fff', { k: .02, edge: 2 }); ink(c, cap, 1.500, true, 'rgba(70,60,90,.5)');
  // name plate
  shape(c, rect(592, 268, 416, 88), '#fff4ea', 3.500); let fs = 66; c.font = `${fs}px "La Belle Aurore", cursive`; while (c.measureText('The Museum of Us').width > 372) c.font = `${--fs}px "La Belle Aurore", cursive`; script(c, 'The Museum of Us', 800, 332, fs);
  shape(c, rect(272, 372, 1056, 34), '#e5839b', 3.500); snowcap(c, 272, 373, 1056, 16);
  // columns
  [[318, 56], [572, 60], [968, 60], [1226, 56]].forEach(([x, w]) => {
    shape(c, rect(x, 436, w, 420), '#f3a9b8', 3.500); [.3, .5, .7].forEach(t => line(c, x + w * t, 448, x + w * t, 846, 1.700, '#9c4e64'));
    shape(c, rect(x - 11, 408, w + 22, 28), '#ee97ab', 3); shape(c, rect(x - 11, 852, w + 22, 28), '#ee97ab', 3);
  });
  windowGlow(c, 416, 530, 116, 268); windowGlow(c, 1068, 530, 116, 268);
  // doorway
  shape(c, arch(652, 472, 296, 408, 148), '#e5839b', 4); shape(c, arch(668, 488, 264, 392, 132), '#f9ccd2', 3);
  const g = c.createRadialGradient(800, 700, 20, 800, 700, 240); g.addColorStop(0, '#fffbe2'); g.addColorStop(1, '#ffd36b');
  c.save(); trace(c, arch(680, 500, 240, 380, 120), true); c.fillStyle = g; c.fill(); c.clip();
  // a peek at the hallway
  c.strokeStyle = '#d99a54'; c.lineWidth = 2; [[680, 880, 770, 740], [920, 880, 830, 740], [680, 520, 770, 640], [920, 520, 830, 640]].forEach(l => { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); }); c.strokeRect(770, 640, 60, 100);
  [[700, 620, 26, 110], [736, 640, 18, 80], [874, 620, 26, 110], [846, 640, 18, 80]].forEach((r, i) => { c.fillStyle = ['#f3a9b8', '#a9cfe6', '#c8dca6', '#f5c98b'][i]; c.fillRect(...r); c.strokeRect(...r); });
  c.restore(); ink(c, arch(680, 500, 240, 380, 120), 3);
  if (closed) { [0, 1].forEach(i => { const l = canvas(240, 720); leafDraw(l.getContext('2d'), i); c.drawImage(l, 680 + i * 120, 500, 120, 360); }); }
  // wreath light over the door
  line(c, 800, 406, 800, 430, 3); shape(c, oval(800, 446, 17, 20), '#fff0a8', 3);
  // steps, railings, ground
  wash(c, [[0, 905], [0, 1000], [1600, 1000], [1600, 905], [1200, 878], [400, 878]], '#ffffff', { k: .07, n: 16 }); ink(c, [[0, 905], [400, 879], [610, 879]], 2, false, '#8a8aa5'); ink(c, [[990, 879], [1200, 879], [1600, 905]], 2, false, '#8a8aa5');
  [[640, 860, 320, 24], [618, 882, 364, 27], [592, 908, 416, 32]].forEach(r => { shape(c, rect(...r), '#c5a6b4', 3); });
  snowcap(c, 592, 909, 90, 8); snowcap(c, 918, 909, 90, 8);
  [[604, -1], [996, 1]].forEach(([x, s]) => { line(c, x, 930, x, 806, 6); line(c, x, 808, x - s * 52, 762, 5); line(c, x - s * 52, 762, x - s * 52, 862, 5); [18, 35].forEach(d => line(c, x - s * d, 806 - d * .85, x - s * d, 895, 2.500)); shape(c, oval(x, 798, 10), '#4a3a44', 2); });
  // little trees with lights
  [[222, 890, 1], [1378, 890, 1.05]].forEach(([x, y, k]) => { shape(c, rect(x - 11, y - 34, 22, 40), '#9b6b4d', 2.500); [0, 1, 2].forEach(i => { const w = (104 - i * 27) * k, t = y - 30 - i * 62 * k; shape(c, [[x - w, t], [x, t - 112 * k], [x + w, t]], ['#6f9d69', '#7eae72', '#8fbd7e'][i], 3); snowcap(c, x - w * .55, t - 42 * k, w * 1.1, 14); }); for (let i = 0; i < 13; i++) { const q = rnd(); c.fillStyle = ['#d9365e', '#ffe07a', '#fff'][i % 3]; c.beginPath(); c.arc(x + wob(80 * (1 - q)), y - 42 - q * 160, 4.500, 0, 7); c.fill(); } });
  // a branch leaning in, like in the brownstone painting
  ink(c, [[1600, 210], [1480, 150], [1360, 128], [1250, 78]], 13, false, '#7b5140'); ink(c, [[1480, 150], [1420, 70], [1330, 20]], 8, false, '#7b5140'); ink(c, [[1360, 128], [1300, 170], [1262, 176]], 6, false, '#7b5140');
  for (let i = 0; i < 30; i++) leaf(c, 1270 + rnd() * 330, 5 + rnd() * 165, 17 + rnd() * 13, ['#8db56b', '#7aa65e', '#a6c67c'][i % 3]);
}
// one door leaf, 240x720, hinge outside
function leafDraw(c, right) {
  seed = 21 + right; c.save(); if (right) { c.translate(240, 0); c.scale(-1, 1); }
  const out = [[6, 716], ...oval(240, 240, 234, 234, Math.PI, Math.PI * 1.5, 20), [237, 6], [237, 716]];
  shape(c, out, '#c33c5f', 6, { n: 8 });
  const top = [[40, 250], ...oval(240, 240, 200, 200, Math.PI, Math.PI * 1.44, 14), [212, 250]];
  shape(c, top, '#ffe89a', 5); shape(c, rect(40, 282, 172, 168), '#ffe89a', 5); shape(c, rect(40, 486, 172, 190), '#d85a7a', 5); ink(c, rect(60, 508, 132, 146), 3.500, true);
  line(c, 126, 90, 126, 248, 5, '#8d2745'); line(c, 126, 284, 126, 448, 5, '#8d2745'); shape(c, oval(218, 466, 11), '#f7d36a', 4);
  c.restore();
}

// ---------- the hallway ----------
// wall: 6.4 x 5.6 units drawn at 180px per unit
function wallBay(kind) {
  const W = 1152, H = 1008, u = 180, k = canvas(W, H), c = k.getContext('2d'); seed = 40 + kind;
  wash(c, rect(0, 0, W, H), '#fdf0e6', { n: 22, k: .12, edge: .1 });
  shape(c, rect(-9, 0, W + 18, 26), '#ee97ab', 3); wash(c, rect(-9, 26, W + 18, 12), '#fbd3d6', { n: 3 });
  [0, 1, 2].forEach(i => { const x = 150 + i * 312; shape(c, arch(x, 62, 228, 162, 90), '#f7c3cc', 3); shape(c, arch(x + 16, 78, 196, 146, 80), '#bfe0f2', 2.600); line(c, x + 114, 80, x + 114, 222, 3, '#a8455e'); line(c, x + 18, 160, x + 210, 160, 3, '#a8455e'); snowcap(c, x + 18, 222, 192, 3); });
  shape(c, rect(-9, 240, W + 18, 20), '#f3a9b8', 2.600);
  ink(c, rect(66, 292, W - 132, 512), 3.200, true, '#c26a80'); ink(c, rect(82, 308, W - 164, 480), 1.800, true, '#d99aa8');
  [[82, 308], [W - 82, 308], [82, 788], [W - 82, 788]].forEach(p => shape(c, heart(p[0], p[1] + 2, 13), '#ee97ab', 2));
  shape(c, rect(-9, 838, W + 18, 20), '#ee97ab', 3); wash(c, rect(-9, 858, W + 18, 150), '#f9ccd2', { n: 9 });
  for (let x = 40; x < W; x += 184) ink(c, rect(x, 880, 152, 84), 2, true, '#c26a80');
  shape(c, rect(-9, 978, W + 18, 40), '#e5839b', 3);
  return k;
}
function floorTile() {
  const k = canvas(1024, 1024), c = k.getContext('2d'); seed = 60;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { wash(c, rect(i * 256, j * 256, 256, 256), (i + j) % 2 ? '#fbe3dc' : '#fff6ec', { n: 5, k: .12, edge: 5 }); }
  for (let i = 0; i <= 4; i++) { line(c, i * 256, 0, i * 256, 1024, 2.200, '#c99a98'); line(c, 0, i * 256, 1024, i * 256, 2.200, '#c99a98'); }
  return k;
}
function carpet() {
  const k = canvas(512, 1024), c = k.getContext('2d'); seed = 61;
  wash(c, rect(0, -20, 512, 1064), '#d9617f', { n: 18, k: .13, edge: .1 }); wash(c, rect(34, -20, 14, 1064), '#ffe3b8', { n: 2, edge: 2 }); wash(c, rect(464, -20, 14, 1064), '#ffe3b8', { n: 2, edge: 2 });
  line(c, 3, 0, 3, 1024, 5); line(c, 509, 0, 509, 1024, 5); [34, 48, 464, 478].forEach(x => line(c, x, 0, x, 1024, 2));
  for (let y = 128; y < 1024; y += 256) { ink(c, heart(256, y, 34), 3, true, '#ffd9df'); [150, 362].forEach(x => ink(c, heart(x, y + 128, 18), 2.500, true, '#f3a9b8')); }
  return k;
}
function glassRoof() {
  const k = canvas(1024, 1024), c = k.getContext('2d'); seed = 62;
  wash(c, rect(0, 0, 1024, 1024), '#b5daf0', { n: 26, k: .2, edge: .1 });
  for (let i = 0; i <= 4; i++) { line(c, i * 256, 0, i * 256, 1024, 9, '#fff6ec'); line(c, i * 256, 0, i * 256, 1024, 2.500, '#c26a80'); line(c, 0, i * 256, 1024, i * 256, 9, '#fff6ec'); line(c, 0, i * 256, 1024, i * 256, 2.500, '#c26a80'); }
  for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(rnd() * 1024, rnd() * 1024, 2 + rnd() * 5, 0, 7); c.fill(); }
  return k;
}
function pilaster() { const k = canvas(256, 1024), c = k.getContext('2d'); seed = 63; shape(c, rect(3, 3, 250, 1018), '#f3a9b8', 5, { n: 10 }); [.28, .5, .72].forEach(t => line(c, 256 * t, 120, 256 * t, 850, 4, '#b7647b')); shape(c, rect(3, 3, 250, 56), '#ee97ab', 5); shape(c, rect(3, 60, 250, 22), '#fdf0e6', 4); shape(c, rect(3, 880, 250, 141), '#ee97ab', 5); return k; }
function beam() { const k = canvas(1024, 96), c = k.getContext('2d'); seed = 64; shape(c, rect(-9, 3, 1042, 90), '#f7b9c5', 5); line(c, 0, 26, 1024, 26, 3, '#b7647b'); line(c, 0, 70, 1024, 70, 3, '#b7647b'); return k; }
function garland() {
  const k = canvas(1400, 380), c = k.getContext('2d'); seed = 65;
  const y = x => 40 + 210 * (1 - Math.pow(Math.abs(((x % 700) - 350) / 350), 2));
  for (let x = 4; x < 1398; x += 13) for (let j = 0; j < 2; j++) leaf(c, x + wob(6), y(Math.min(x, 1399)) + wob(17), 12 + rnd() * 8, ['#6f9d69', '#7eae72', '#9ac384'][(x + j) % 3]);
  for (let x = 24; x < 1390; x += 62) { const h = y(x) + 30; const g = c.createRadialGradient(x, h, 2, x, h, 30); g.addColorStop(0, 'rgba(255,240,160,.95)'); g.addColorStop(1, 'rgba(255,225,120,0)'); c.fillStyle = g; c.fillRect(x - 30, h - 30, 60, 60); shape(c, oval(x, h, 7, 9, 0, 6.283, 12), '#fff3b0', 1.500, { n: 1 }); }
  const bow = (x, b, s) => { [-1, 1].forEach(d => { shape(c, [[x, b], [x + d * 58 * s, b - 34 * s], [x + d * 66 * s, b + 26 * s]], '#c33c5f', 3, { n: 3 }); shape(c, [[x, b], [x + d * 16 * s, b + 8], [x + d * 44 * s, b + 118 * s], [x + d * 22 * s, b + 108 * s], [x + d * 14 * s, b + 122 * s]], '#d85a7a', 3, { n: 3 }); }); shape(c, oval(x, b, 13 * s), '#a82d4e', 3); };
  bow(700, 56, 1.300); return k;
}
function endWall() {
  const S = 1400, k = canvas(S, S), c = k.getContext('2d'); seed = 70;
  wash(c, rect(0, 0, S, S), '#fdf0e6', { n: 18, edge: .1 });
  shape(c, arch(260, 210, 880, 990, 440), '#ee97ab', 5); const w = arch(300, 250, 800, 950, 400);
  c.save(); trace(c, w, true); c.clip(); const g = c.createLinearGradient(0, 250, 0, 1200); g.addColorStop(0, '#5f7cc0'); g.addColorStop(.6, '#c5b3dd'); g.addColorStop(1, '#f7c7bd'); c.fillStyle = g; c.fillRect(300, 250, 800, 950);
  wash(c, rect(290, 240, 820, 970), 'rgba(255,255,255,0)', { n: 14, k: .12, edge: .1 }); shape(c, oval(880, 460, 52), '#fff6cf', 2.500);
  [[310, 930, 150, '#b9718f'], [450, 850, 130, '#d58d92'], [575, 960, 170, '#a87ba8'], [740, 880, 140, '#c97f86'], [870, 940, 210, '#9b7fb4']].forEach(([x, y, q, col]) => { shape(c, [[x, 1210], [x, y], [x + q / 2, y - 70], [x + q, y], [x + q, 1210]], col, 3); snowcap(c, x + q * .16, y - 18, q * .68, 12); for (let i = 0; i < 4; i++) shape(c, rect(x + 22 + (i % 2) * (q - 78), y + 30 + (i >> 1) * 84, 30, 44), '#ffe28a', 2, { n: 2 }); });
  wash(c, rect(290, 1130, 820, 90), '#fff', { k: .05 }); c.restore(); ink(c, w, 5, true);
  [500, 700, 900].forEach(x => { const t = 650 - Math.sqrt(400 * 400 - (x - 700) ** 2); line(c, x, t, x, 1200, 13, '#fbd3d6'); line(c, x - 6, t, x - 6, 1200, 2.500); line(c, x + 6, t, x + 6, 1200, 2.500); });
  line(c, 300, 720, 1100, 720, 13, '#fbd3d6'); line(c, 300, 714, 1100, 714, 2.500); line(c, 300, 726, 1100, 726, 2.500);
  shape(c, rect(-9, 1200, S + 18, 26), '#ee97ab', 4); wash(c, rect(-9, 1226, S + 18, 180), '#f9ccd2'); shape(c, rect(-9, 1360, S + 18, 50), '#e5839b', 4);
  return k;
}
function backWall() { const k = canvas(1024, 1024), c = k.getContext('2d'); seed = 71; wash(c, rect(0, 0, 1024, 1024), '#fdf0e6', { n: 14, edge: .1 }); shape(c, arch(330, 380, 364, 644, 182), '#e5839b', 5); [0, 1].forEach(i => { const l = canvas(240, 720); leafDraw(l.getContext('2d'), i); c.drawImage(l, 352 + i * 160, 402, 160, 610); }); script(c, 'Come back soon', 512, 330, 76, '#b3274e'); return k; }

// ---------- things standing in the hallway ----------
function xmasTree() {
  const k = canvas(900, 1200), c = k.getContext('2d'); seed = 80;
  shape(c, rect(405, 1010, 90, 90), '#9b6b4d', 4); shape(c, [[340, 1070], [560, 1070], [530, 1185], [370, 1185]], '#d85a7a', 5);
  [0, 1, 2, 3].forEach(i => { const w = 370 - i * 78, t = 1030 - i * 210, p = [[450, t - 330]]; for (let x = w; x >= -w; x -= w / 5) p.push([450 + x, t + (Math.round((x + w) / (w / 5)) % 2 ? -26 : 10)]); shape(c, p, ['#5f9160', '#6fa36b', '#80b277', '#92c085'][i], 4.500, { n: 12 }); for (let j = 0; j < 26 - i * 5; j++) { const q = rnd(), x = 450 + wob(w * q * .82), y = t - 310 * (1 - q); line(c, x, y, x + wob(12), y + 18, 2.200, '#3f6b47'); } });
  for (let i = 0; i < 34; i++) { const q = .1 + rnd() * .86, x = 450 + wob(330 * q), y = 130 + q * 870; if (i % 2) { const g = c.createRadialGradient(x, y, 1, x, y, 26); g.addColorStop(0, '#fff4b8'); g.addColorStop(1, 'rgba(255,230,130,0)'); c.fillStyle = g; c.fillRect(x - 26, y - 26, 52, 52); } else shape(c, i % 4 ? heart(x, y, 19) : oval(x, y, 17, 17, 0, 6.283, 18), ['#d9365e', '#f3a9b8', '#ffd36b'][i % 3], 2.500, { n: 2 }); }
  const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 24 : 56; st.push([450 + Math.cos(a) * r, 78 + Math.sin(a) * r]); } shape(c, st, '#ffd95e', 4);
  return k;
}
function gifts() { const k = canvas(700, 420), c = k.getContext('2d'); seed = 81; [[40, 190, 220, 210, '#a9cfe6', '#c33c5f'], [240, 250, 260, 150, '#f3a9b8', '#fff6ec'], [470, 130, 180, 270, '#ffe3a0', '#b3274e']].forEach(([x, y, w, h, a, b]) => { shape(c, rect(x, y, w, h), a, 4); shape(c, rect(x + w / 2 - 15, y, 30, h), b, 2.500); shape(c, rect(x - 8, y - 4, w + 16, 34), a, 4); [-1, 1].forEach(d => shape(c, oval(x + w / 2 + d * 32, y - 24, 32, 20, 0, 6.283, 20), b, 3)); }); return k; }
function plinth(kind) {
  const k = canvas(620, 1200), c = k.getContext('2d'); seed = 82 + kind;
  shape(c, rect(150, 690, 320, 460), '#a9cfe6', 5, { n: 10 }); shape(c, rect(120, 646, 380, 50), '#bfe0f2', 5); shape(c, rect(120, 1140, 380, 50), '#bfe0f2', 5); ink(c, rect(190, 740, 240, 356), 3, true, '#5f8fae');
  shape(c, heart(310, 910, 60), '#f3a9b8', 4);
  if (kind === 0) { shape(c, oval(310, 520, 128), '#ee8a45', 5); line(c, 310, 392, 310, 648, 5); ink(c, [[182, 520], [250, 535], [370, 535], [438, 520]], 4.500); ink(c, oval(170, 520, 100, 110, -1, 1), 4.500); ink(c, oval(450, 520, 100, 110, Math.PI - 1, Math.PI + 1), 4.500); }
  if (kind === 1) {
    [[180, 250], [440, 240], [310, 170], [240, 340], [390, 335], [120, 370], [500, 365]].forEach(([x, y]) => ink(c, [[x, y], [(x + 310) / 2 + wob(8), y + 130], [310, 560]], 7, false, '#5f9160'));
    [[150, 440, -1], [470, 440, 1]].forEach(([x, y, d]) => shape(c, [[310, 560], [x - d * 10, y + 30], [x + d * 30, y - 90], [x + d * 45, y + 10]], '#7eae72', 3.500));
    [[180, 250], [440, 240], [310, 170], [240, 340], [390, 335], [120, 370], [500, 365]].forEach(([x, y], i) => { const col = i % 3 === 2 ? '#fff6ec' : ['#ec6f93', '#f3a0b6'][i % 2]; shape(c, [[x - 46, y - 58], [x - 20, y - 34], [x, y - 74], [x + 20, y - 34], [x + 46, y - 58], [x + 44, y + 14], [x, y + 44], [x - 44, y + 14]], col, 4); ink(c, [[x - 20, y - 34], [x - 6, y + 30]], 2.500); ink(c, [[x + 20, y - 34], [x + 6, y + 30]], 2.500); });
    shape(c, [[232, 470], [388, 470], [420, 646], [200, 646]], '#e8c49a', 5); shape(c, rect(216, 560, 190, 24), '#d85a7a', 3);
  }
  if (kind === 2) { shape(c, [[206, 330], [414, 330], [384, 646], [236, 646]], '#b7cf6d', 5); shape(c, [[204, 330], [416, 330], [411, 384], [209, 384]], '#f8f4e0', 3); shape(c, rect(194, 304, 232, 30), '#fff6ec', 4.500); shape(c, [[330, 306], [372, 110], [392, 114], [352, 306]], '#4a3a44', 3.500); shape(c, heart(310, 500, 42), '#fff6ec', 3.500); }
  return k;
}
function easel() {
  const k = canvas(900, 1300), c = k.getContext('2d'); seed = 90;
  [[300, 60, 90, 1285], [600, 60, 810, 1285], [450, 40, 450, 1200]].forEach(l => { line(c, ...l, 26, '#33232a'); line(c, ...l, 18, '#b9835a'); });
  shape(c, rect(110, 190, 680, 720), '#fffaf0', 6, { n: 10, k: .07 }); shape(c, rect(90, 905, 720, 40), '#b9835a', 5);
  script(c, 'The next one', 450, 480, 116); c.font = '40px Karla, sans-serif'; c.fillStyle = INK; c.textAlign = 'center'; wrap(c, 'This one is still blank. We have so much more to paint.', 450, 590, 520, 54); ink(c, heart(450, 770, 46), 6, true, '#d9365e');
  return k;
}
function plaque(m) {
  const k = canvas(1100, 500), c = k.getContext('2d'); seed = 100 + m.title.length;
  shape(c, rect(8, 8, 1084, 484), '#fbd3d6', 5, { n: 8, k: .1 }); ink(c, rect(24, 24, 1052, 452), 2, true, '#c26a80');
  let s = 92; c.font = `${s}px "La Belle Aurore"`; while (c.measureText(m.title).width > 960) c.font = `${--s}px "La Belle Aurore"`; script(c, m.title, 66, 128, s, INK, 'left');
  c.font = '700 44px Karla, sans-serif'; c.fillStyle = '#a3204a'; c.fillText(m.date, 68, 196); c.font = '49px Karla, sans-serif'; c.fillStyle = INK; wrap(c, m.text, 68, 268, 972, 61);
  return k;
}
const FRAMES = ['#a9cfe6', '#ee97ab', '#ffd98a', '#a8cc8e', '#c9b3e0', '#d9617f', '#f3b9c4', '#e6a97a'];
function frameArt(w, h, i) {
  const k = canvas(Math.round(w * 420), Math.round(h * 420)), c = k.getContext('2d'), W = k.width, H = k.height; seed = 120 + i;
  shape(c, rect(4, 4, W - 8, H - 8), FRAMES[i], 6, { n: 14 }); ink(c, rect(18, 18, W - 36, H - 36), 2.500, true);
  const dot = (x, y) => i % 2 ? shape(c, heart(x, y, 13), '#fffaf0', 2, { n: 1 }) : shape(c, oval(x, y, 10, 10, 0, 6.283, 14), '#fffaf0', 2, { n: 1 });
  const nx = Math.round(W / 62), ny = Math.round(H / 62); for (let a = 0; a <= nx; a++) { const x = 38 + (W - 76) * a / nx; dot(x, 38); dot(x, H - 38); } for (let a = 1; a < ny; a++) { const y = 38 + (H - 76) * a / ny; dot(38, y); dot(W - 38, y); }
  ink(c, rect(58, 58, W - 116, H - 116), 5, true); return k;
}
