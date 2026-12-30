{
const $ = id => document.getElementById(id), M = window.MEMORIES, ART = window.ART, N = M.length;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let inside = false;

// ---------- words ----------
$('dear').textContent = INVITE.dear; $('body').textContent = INVITE.body; $('sign').textContent = INVITE.sign;
INVITE.to.forEach((t, i) => $('to' + (i + 1)).textContent = t);

// ---------- snow outside ----------
{
  const s = $('snow'), c = s.getContext('2d'); let f = [];
  const size = () => { s.width = innerWidth; s.height = innerHeight; f = Array.from({ length: Math.round(innerWidth * innerHeight / 7000) }, () => ({ x: Math.random() * s.width, y: Math.random() * s.height, r: 1.5 + Math.random() * 4, v: 22 + Math.random() * 45, p: Math.random() * 6 })); };
  size(); addEventListener('resize', size);
  let last = 0; const step = t => {
    const d = Math.min(.05, (t - last) / 1000); last = t; c.clearRect(0, 0, s.width, s.height); c.fillStyle = '#ffffffe0';
    for (const q of f) { if (!calm) { q.y += q.v * d; q.x += Math.sin(t / 1400 + q.p) * 14 * d; } if (q.y > s.height + 6) { q.y = -6; q.x = Math.random() * s.width; } c.beginPath(); c.arc(q.x, q.y, q.r, 0, 7); c.fill(); }
    if (!inside) requestAnimationFrame(step);
  }; requestAnimationFrame(step);
}

// ---------- songs ----------
// On an ordinary website the real Spotify player appears here and changes song by itself.
// Where embeds are blocked, the little record card links to the song instead.
let player = null, wanted = -1, playing = -1;
function showSong(i) {
  if (i === playing) return; playing = i; const m = M[i];
  $('sname').textContent = m.song; $('sartist').textContent = m.artist; $('song').href = 'https://open.spotify.com/track/' + m.spotify;
  if (player) { player.loadUri('spotify:track:' + m.spotify); player.play(); }
}
function startPlayer() {
  if (/claude/i.test(location.hostname) || window.NO_EMBED) return;
  window.onSpotifyIframeApiReady = api => api.createController($('embed').appendChild(document.createElement('div')), { uri: 'spotify:track:' + M[0].spotify, width: '100%', height: 80 }, p => {
    p.addListener('ready', () => { $('song').hidden = true; if (player) return; player = p; const i = Math.max(0, playing); playing = -1; if (inside) showSong(i); });
  });
  const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; document.body.append(s);
}

// ---------- entrance ----------
$('door').onclick = () => { $('outside').classList.add('open'); setTimeout(() => { $('outside').hidden = true; $('invite').hidden = false; $('card').focus({ preventScroll: true }); }, calm ? 50 : 1900); };
$('card').onclick = () => $('card').classList.toggle('turned');
$('go').onclick = () => {
  $('invite').classList.add('bye'); $('hall').classList.remove('blur'); inside = true; $('ui').hidden = false;
  setTimeout(() => $('invite').hidden = true, 900); pos.t = 1.6; showSong(0);
};

// ---------- the hallway ----------
const HW = 3.4, BAY = 6.4, FIRST = -4.4, bayZ = k => FIRST - BAY * k, END = bayZ(3) - BAY / 2 - 4.6, H = 5.6;
const pos = { z: 5.2, t: 5.2 }, look = { y: 0, t: 0 }; let near = -1, W = 1, Hh = 1, cam, scene, gl;
const works = [], hits = [];

function build() {
  gl = new THREE.WebGLRenderer({ canvas: $('hall'), antialias: true }); gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.setClearColor(0xfdeee6);
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xfff3ea, 16, 52); cam = new THREE.PerspectiveCamera(58, 1, .05, 90); cam.rotation.order = 'YXZ';
  const an = gl.capabilities.getMaxAnisotropy();
  const tex = (src, rx, ry) => { const t = src instanceof HTMLImageElement ? new THREE.Texture(src) : new THREE.CanvasTexture(src); t.anisotropy = an; if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } else { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; } t.needsUpdate = true; return t; };
  const mat = (t, o) => new THREE.MeshBasicMaterial({ map: t, ...o });
  const plane = (w, h, m, x, y, z, ry = 0, rx = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); scene.add(p); return p; };
  const cut = { transparent: true, alphaTest: .02, depthWrite: false };

  // floor, carpet, glass roof
  const len = 7 - END, mid = (7 + END) / 2;
  plane(HW * 2, len, mat(tex(floorTile(), 1, len / 6.8)), 0, 0, mid, 0, -Math.PI / 2);
  plane(2, len, mat(tex(carpet(), 1, Math.round(len / 4))), 0, .012, mid, 0, -Math.PI / 2);
  const roof = tex(glassRoof(), 1, len / 4), rm = mat(roof, { side: THREE.DoubleSide }), sl = Math.hypot(HW, 1.3), an2 = Math.atan2(1.3, HW);
  [-1, 1].forEach(s => { const g = new THREE.PlaneGeometry(sl, len); g.rotateX(Math.PI / 2); g.rotateZ(-s * an2); const p = new THREE.Mesh(g, rm); p.position.set(s * HW / 2, H + .65, mid); scene.add(p); });

  // walls
  const wm = [0, 1].map(i => mat(tex(wallBay(i))));
  for (let k = -1; k < 5; k++) [-1, 1].forEach(s => plane(BAY, H, wm[Math.abs(k) % 2], s * HW, H / 2, bayZ(k), -s * Math.PI / 2));
  plane(HW * 2, 6.95, mat(tex(endWall())), 0, 3.47, END); plane(HW * 2, 6.95, mat(tex(backWall())), 0, 3.47, 6.9, Math.PI);

  // pilasters, beams, garlands
  const pm = mat(tex(pilaster())), dark = new THREE.MeshBasicMaterial({ color: 0xe08aa0 }), bm = mat(tex(beam())), gm = mat(tex(garland()), { ...cut, side: THREE.DoubleSide });
  for (let k = 0; k <= 4; k++) {
    const z = bayZ(k) + BAY / 2;
    [-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.BoxGeometry(.3, H, .62), [pm, pm, dark, dark, pm, pm]); b.position.set(s * (HW - .15), H / 2, z); scene.add(b); });
    const b = new THREE.Mesh(new THREE.BoxGeometry(HW * 2, .34, .5), [dark, dark, dark, dark, bm, bm]); b.position.set(0, H - .1, z); scene.add(b);
    plane(6.2, 1.68, gm, 0, H - 1.02, z + .28).renderOrder = 10 - k;
  }

  // paintings
  const sh = canvas(256, 256), sc = sh.getContext('2d'); sc.filter = 'blur(16px)'; sc.fillStyle = 'rgba(110,40,60,.5)'; sc.fillRect(40, 40, 176, 176); const sm = mat(tex(sh), cut);
  M.forEach((m, i) => {
    const s = i % 2 ? 1 : -1, k = i >> 1, z = bayZ(k), a = ART[m.art], r = a.w / a.h, h = r > 1 ? 2.5 / r : 2.25, w = h * r, cy = 2.97, g = new THREE.Group();
    const add = (pw, ph, mt, x, y, d) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mt); p.position.set(x, y, d); g.add(p); return p; };
    add(w + .95, h + .95, sm, .04, cy - .1, .012);
    const fw = w + .28, fh = h + .28, side = new THREE.MeshBasicMaterial({ color: new THREE.Color(FRAMES[i]).multiplyScalar(.82) });
    const box = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, .09), [side, side, side, side, mat(tex(frameArt(fw, fh, i))), side]); box.position.set(0, cy, .06); g.add(box);
    const front = add(w, h, new THREE.MeshBasicMaterial({ color: 0xfffaf0 }), 0, cy, .112), photo = add(w, h, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }), 0, cy, .116); photo.visible = false;
    const pl = add(2.02, .918, mat(tex(plaque(m))), 0, 1.1, .03);
    const load = (src, me) => { const im = new Image(); im.onload = () => { me.material.map = tex(im); me.material.color.set(0xffffff); me.material.needsUpdate = true; }; im.src = src; };
    load(a.paint, front); load(a.photo, photo);
    g.position.set(s * HW, 0, z); g.rotation.y = -s * Math.PI / 2; scene.add(g);
    [box, front, pl].forEach(o => { o.userData.i = i; hits.push(o); });
    works.push({ s, z, w: fw, h: fh, cy, photo, pl, on: false, stop: z + 3.6 - (i % 2) * 1.3 });
  });

  // things from the story
  [[0, 0, -1], [1, 2, 1], [2, 3, -1]].forEach(([kind, k, s]) => { const p = plane(1.08, 2.09, mat(tex(plinth(kind)), cut), s * 2.42, 1.04, bayZ(k) - BAY / 2 + .5, -s * .35); p.renderOrder = 20; });
  plane(3.1, 4.13, mat(tex(xmasTree()), cut), -1.75, 2.02, END + 1.2, .12).renderOrder = 1; plane(1.9, 1.14, mat(tex(gifts()), cut), -1.35, .55, END + 1.7, .1).renderOrder = 2;
  const e = plane(2, 2.89, mat(tex(easel()), cut), 1.55, 1.42, END + 1.7, -.16); e.renderOrder = 2; e.userData.i = N; hits.push(e);

  // snow falling past the end window
  const n = 90, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([(Math.random() - .5) * 3.6, 1.1 + Math.random() * 3.6, END + .05], i * 3);
  g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const sn = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .055 })); scene.add(sn);
  build.snow = d => { for (let i = 0; i < n; i++) { a[i * 3 + 1] -= d * (.25 + (i % 5) * .06); if (a[i * 3 + 1] < 1.1) a[i * 3 + 1] = 4.7; } g.attributes.position.needsUpdate = true; };
}

function size() { W = innerWidth; Hh = innerHeight; gl.setSize(W, Hh, false); cam.aspect = W / Hh; cam.fov = W < Hh * .9 ? 70 : 56; cam.updateProjectionMatrix(); }

// where to stand to see painting i
function spot(i) {
  if (i === N) return { x: 1.2, y: 1.85, z: END + 5.2, ry: -.06 };
  const o = works[i], tan = Math.tan(cam.fov * Math.PI / 360), tall = W < Hh * .9;
  let d, y;
  if (tall) { d = Math.max((o.w + .3) / 2 / (tan * cam.aspect), (o.h + .3) / 2 / tan / .5); d = Math.min(d, HW * 2 - .5); y = o.cy - d * tan * .2; }
  else { const top = o.cy + o.h / 2 + .08, bot = .6, a = 96 / Hh, b = 128 / Hh; const span = (top - bot) / (1 - a - b); d = Math.max(span / 2 / tan, (o.w + .4) / 2 / (tan * cam.aspect)); d = Math.min(d, HW * 2 - .5); const v = d * tan * 2; y = top + a * v - v / 2; }
  return { x: o.s * (HW - d), y, z: o.z, ry: -o.s * Math.PI / 2 };
}
const stops = i => i === N ? END + 6 : works[i].stop;

function step(i) {
  i = clamp(i, 0, N); if (near >= 0 && near < N) photo(near, false); near = i; $('ui').classList.add('near');
  $('prev').style.visibility = i ? '' : 'hidden'; $('next').style.visibility = i < N ? '' : 'hidden'; $('flip').hidden = i === N; $('flip').textContent = 'See the photo';
  pos.t = stops(i); if (i < N) { showSong(i); const m = M[i], c = $('caption'); c.hidden = false; c.children[0].textContent = m.title; c.children[1].textContent = m.date; c.children[2].textContent = m.text; } else $('caption').hidden = true;
}
function away() { if (near < 0) return; if (near < N) photo(near, false); near = -1; look.t = 0; $('ui').classList.remove('near'); }
function photo(i, on) { works[i].on = on; $('flip').textContent = on ? 'See the painting' : 'See the photo'; }

let cur = { x: 0, y: 2.3, z: 5.2, ry: 0 }, lastSong = 0, last = 0;
function frame(t) {
  requestAnimationFrame(frame); if (document.hidden) return;
  const d = Math.min(.05, (t - last) / 1000); last = t; const e = calm ? 1 : 1 - Math.exp(-d * 3.4);
  if (keys.size && inside) { const v = (keys.has('ArrowUp') || keys.has('w') ? 1 : 0) - (keys.has('ArrowDown') || keys.has('s') ? 1 : 0); if (v) { away(); walk(-v * d * 5.5); } }
  pos.z += (pos.t - pos.z) * e;
  let g;
  if (near >= 0) { g = spot(near); look.y = 0; } else { look.y += (look.t - look.y) * e; g = { x: 0, y: 2.3 + (calm ? 0 : Math.sin(pos.z * 2.6) * .025), z: pos.z, ry: look.y }; }
  for (const k in g) cur[k] += (g[k] - cur[k]) * (near < 0 && k === 'z' ? Math.max(e, .16) : e);
  cam.position.set(cur.x, cur.y, cur.z); cam.rotation.y = cur.ry;
  for (const o of works) { const m = o.photo.material; m.opacity += ((o.on ? 1 : 0) - m.opacity) * (calm ? 1 : 1 - Math.exp(-d * 5)); o.photo.visible = m.opacity > .01; o.pl.visible = !(W < Hh * .9 && near === works.indexOf(o)); }
  if (!calm) build.snow(d);
  if (inside) {
    const p = place(near >= 0 ? stops(near) : pos.z); $('fill').style.width = $('us').style.left = p + '%';
    if (near < 0 && t - lastSong > 1200) { let b = 0; works.forEach((o, i) => { if (pos.z <= o.stop + .5) b = i; }); if (b !== playing) { showSong(b); lastSong = t; } }
    dots.forEach((b, i) => b.classList.toggle('on', near === i));
  }
  gl.render(scene, cam);
}
// position along the timeline, with the eight dots evenly spaced
function place(z) { let a = 1.6; for (let i = 0; i <= N; i++) { const b = stops(i); if (z >= b) return (i + clamp((a - z) / (a - b), 0, 1)) / (N + 1) * 100; a = b; } return 100; }
const walk = dz => { pos.t = clamp(pos.t + dz, END + 5, 1.6); };

// ---------- moving around ----------
const keys = new Set(); let dots = [];
function controls() {
  const h = $('hall'), ray = new THREE.Raycaster(); let p = null;
  const at = e => { ray.setFromCamera(new THREE.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / Hh * 2), cam); const r = ray.intersectObjects(hits)[0]; return r ? r.object.userData.i : -1; };
  h.onpointerdown = e => { if (!inside) return; p = { x: e.clientX, y: e.clientY, m: 0 }; h.setPointerCapture(e.pointerId); };
  h.onpointermove = e => {
    if (!inside) return; if (!p) { h.style.cursor = at(e) >= 0 ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.m += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY;
    if (p.m > 8) { if (near >= 0) { if (p.m > 60) away(); return; } look.t = clamp(look.t + dx * .0042, -2.2, 2.2); if (Math.abs(dy) > Math.abs(dx) * .6) walk(dy * .022); }
  };
  h.onpointerup = e => { if (p && p.m <= 8) { const i = at(e); if (i >= 0 && i !== near) step(i); else if (i < 0) away(); } p = null; }; h.onpointercancel = () => p = null;
  addEventListener('wheel', e => { if (!inside) return; e.preventDefault(); const v = e.deltaY * (e.deltaMode ? 18 : 1); if (near >= 0) { if (Math.abs(v) > 12) away(); return; } look.t *= .9; walk(-clamp(v, -140, 140) * .008); }, { passive: false });
  addEventListener('keydown', e => {
    if (!inside) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['ArrowUp', 'ArrowDown', 'w', 's'].includes(k)) { keys.add(k); e.preventDefault(); }
    if (k === 'Escape') { away(); $('help').hidden = true; }
    if (k === 'ArrowRight' || k === 'ArrowLeft') { const d = k === 'ArrowRight' ? 1 : -1; near >= 0 ? step(near + d) : look.t = clamp(look.t - d * .5, -2.2, 2.2); }
  });
  addEventListener('keyup', e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)); addEventListener('blur', () => keys.clear());
  $('prev').onclick = () => step(near - 1); $('next').onclick = () => step(near + 1); $('back').onclick = away; $('flip').onclick = () => photo(near, !works[near].on);
  $('info').onclick = () => $('help').hidden = !$('help').hidden; $('helpok').onclick = () => $('help').hidden = true;
  $('dots').innerHTML = M.map((m, i) => `<button aria-label="Painting ${i + 1}" style="left:${(i + 1) / (N + 1) * 100}%"></button>`).join('');
  dots = [...$('dots').children]; dots.forEach((b, i) => { b.title = M[i].title; b.onclick = () => step(i); });
}

// ---------- open the museum ----------
(async () => {
  try { await Promise.race([Promise.all([document.fonts.load('60px "La Belle Aurore"'), document.fonts.load('40px Karla'), document.fonts.load('700 40px Karla')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  facade($('facade').getContext('2d'), false); leafDraw($('leafL').getContext('2d'), 0); leafDraw($('leafR').getContext('2d'), 1);
  const whole = canvas(1600, 1000); facade(whole.getContext('2d'), true);
  $('mini').getContext('2d').drawImage(whole, 120, 60, 1360, 890 * 640 / 785 , 0, 0, 1200, 640);
  { const c = $('stamp').getContext('2d'); c.fillStyle = '#fffaf2'; c.fillRect(0, 0, 220, 260); c.drawImage(whole, 520, 60, 560, 690, 16, 16, 188, 228); c.fillStyle = '#c9a7a4'; for (let i = 6; i < 260; i += 18) { [0, 220].forEach(x => { c.beginPath(); c.arc(x, i, 5, 0, 7); c.fill(); }); } for (let i = 6; i < 220; i += 18) [0, 260].forEach(y => { c.beginPath(); c.arc(i, y, 5, 0, 7); c.fill(); }); }
  startPlayer();
  try { $('hall').classList.add('blur'); build(); size(); addEventListener('resize', size); controls(); window.museum = { step, away, walk }; requestAnimationFrame(frame); }
  catch (e) { // no 3D on this device: show the paintings as a simple page
    console.error(e); $('go').onclick = () => { $('invite').hidden = true; const f = $('flat'); f.hidden = false; f.innerHTML = '<h1 class="script">The Museum of Us</h1>'; M.forEach(m => { const g = document.createElement('figure'), i = new Image(), h = document.createElement('h2'), p = document.createElement('p'), a = document.createElement('a'); i.src = ART[m.art].paint; i.alt = m.title; h.className = 'script'; h.textContent = m.title; p.textContent = m.date + '. ' + m.text; a.textContent = m.song + ', ' + m.artist; a.href = 'https://open.spotify.com/track/' + m.spotify; a.target = '_blank'; g.append(i, h, p, a); f.append(g); }); };
  }
})();
}
