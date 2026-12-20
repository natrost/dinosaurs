// The dig: brush the dirt off a buried skeleton. Skeletons are images/bones/<id>.webp, all facing left.
{
const $ = id => document.getElementById(id);
const DIGS = ["coelophysis", "eoraptor", "herrerasaurus", "dilophosaurus", "stegosaurus", "allosaurus", "brachiosaurus", "plateosaurus", "diplodocus", "dakotaraptor"];
const DONE = .86; // how much of the skeleton has to show
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const site = $("dig-site"), bones = $("dig-bones"), dirt = $("dig-dirt"), dust = $("dig-dust");
const W = 1600;
const canvasHeight = () => Math.max(1, Math.round(W * site.clientHeight / Math.max(1, site.clientWidth)));
let H = canvasHeight(); // phones get a squarer dig
for (const c of [bones, dirt]) { c.width = W; c.height = H; }
dust.width = W / 2; dust.height = H / 2;
const B = bones.getContext("2d"), D = dirt.getContext("2d", { willReadFrequently: false }), P = dust.getContext("2d");
// A small copy, for measuring how much of the skeleton shows.
const SW = 160;
let SH = Math.max(1, Math.round(SW * H / W));
const small = document.createElement("canvas"), sm = small.getContext("2d", { willReadFrequently: true });
small.width = SW; small.height = SH;
let found = [];
try { found = JSON.parse(localStorage.getItem("dino-dig")) || []; } catch {}
found = Array.isArray(found) ? found.filter(id => DIGS.includes(id)) : [];
let now = null, mask = [], total = 1, ready = false, over = false, shown = 0, generation = 0, failed = false, resizeTimer;

// The same random numbers each time, so a dig looks the same if it's redrawn.
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// One soil photograph for both layers; mirror and shade the exposed ground beneath the bones.
const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const TEX = load("images/dig/soil-photo.webp");
let dirtImg = null;
function cover(c, img, rnd, fallback) {
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  if (!img) { c.fillStyle = fallback; c.fillRect(0, 0, W, H); return; }
  const k = Math.max(W / img.width, H / img.height) * (1 + rnd() * .25), w = img.width * k, h = img.height * k;
  c.drawImage(img, -rnd() * (w - W), -rnd() * (h - H), w, h);
}
function drawRock(rnd) {
  B.save();
  B.translate(W, 0); B.scale(-1, 1);
  cover(B, dirtImg, rnd, "#887665");
  B.restore();
  // Keep the same grains and stones; only a subtle darker tone for exposed soil.
  B.fillStyle = "rgba(24,20,16,.16)"; B.fillRect(0, 0, W, H);
  const g = B.createRadialGradient(W * .55, H * .56, 0, W * .55, H * .56, W * .6);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(24,20,16,.09)");
  B.fillStyle = g; B.fillRect(0, 0, W, H);
}
function drawDirt(rnd) { cover(D, dirtImg, rnd, "#887665"); }

function start(id, restoreFound = false, resized = false) {
  now = id; ready = false; over = false; shown = 0; failed = false;
  $("dig-all").textContent = "Dust it all off";
  const round = ++generation, rnd = dice(DIGS.indexOf(id) * 977 + 131), img = new Image();
  site.classList.add("is-loading");
  site.classList.remove("is-brushing", "is-hover");
  last = null; specks = []; P.clearRect(0, 0, dust.width, dust.height);
  // Reset the opaque topsoil before bringing any new fossil into view.
  // Removing is-found now snaps the dirt back to full opacity, rather than fading it in.
  drawDirt(rnd); drawRock(rnd);
  site.classList.remove("is-found"); $("dig-found").hidden = true; $("dig-all").hidden = false;
  $("dig-all").disabled = true;
  meter();
  $("dig-status").textContent = resized ? "Screen changed — brush again" : "Start brushing";
  const fail = () => {
    if (round !== generation) return;
    failed = true;
    ready = false;
    site.classList.remove("is-loading");
    $("dig-status").textContent = "Fossil unavailable. Try another.";
    $("dig-all").textContent = "Try another dig";
    $("dig-all").disabled = false;
  };
  const timeout = setTimeout(fail, 15000);
  img.onerror = () => { clearTimeout(timeout); fail(); };
  img.onload = () => {
    clearTimeout(timeout);
    if (round !== generation || failed) return;
    const tall = H > W * .8, w = W * (tall ? .9 : .7), h = w * img.height / img.width, k = Math.min(1, H * (tall ? .84 : .62) / h), turn = tall ? -.5 + rnd() * .16 : (rnd() - .5) * .14;
    const place = c => { c.translate(c.canvas.width * (tall ? .5 : .56), c.canvas.height * (tall ? .55 : .58)); c.scale(c.canvas.width / W, c.canvas.width / W); c.rotate(turn); c.drawImage(img, -w * k / 2, -h * k / 2, w * k, h * k); };
    B.save(); B.shadowColor = "rgba(0,0,0,.7)"; B.shadowBlur = 16; B.shadowOffsetY = 7; place(B); B.restore();
    sm.clearRect(0, 0, SW, SH); sm.save(); place(sm); sm.restore();
    const px = sm.getImageData(0, 0, SW, SH).data;
    mask = [];
    for (let i = 0; i < SW * SH; i++) if (px[i * 4 + 3] > 90) mask.push(i);
    total = mask.length || 1; ready = true;
    site.classList.remove("is-loading"); $("dig-all").disabled = false;
    if (restoreFound) reveal();
  };
  img.src = `images/bones/${id}.webp`;
}
function meter() {
  $("dig-fill").style.width = `${Math.min(100, shown / DONE * 100)}%`;
}
function measure() {
  if (!ready || over) return;
  sm.clearRect(0, 0, SW, SH); sm.drawImage(dirt, 0, 0, SW, SH);
  const px = sm.getImageData(0, 0, SW, SH).data;
  let n = 0;
  for (const i of mask) if (px[i * 4 + 3] < 130) n++;
  shown = n / total;
  meter();
  const left = DONE - shown;
  $("dig-status").textContent = shown < .02 ? "Start brushing" : shown < .2 ? "I see something" : shown < .45 ? "Those are bones!" : left > .12 ? "Keep going" : "Almost there";
  if (shown >= DONE) reveal();
}
function reveal() {
  if (over || !ready) return;
  over = true; shown = DONE; meter();
  const d = findDino(now);
  site.classList.add("is-found"); site.classList.remove("is-brushing", "is-hover");
  $("dig-status").textContent = `You found ${d.name}!`;
  $("dig-name").textContent = d.name;
  $("dig-fact").textContent = d.fact;
  $("dig-go").textContent = `Meet ${d.name} →`; $("dig-go").href = `dino.html?id=${d.id}`;
  $("dig-found").hidden = false; $("dig-all").hidden = true;
  if (!found.includes(now)) { found.push(now); try { localStorage.setItem("dino-dig", JSON.stringify(found)); } catch {} }
  showCase();
}
function showCase() {
  $("dig-case").innerHTML = DIGS.map(id => {
    const got = found.includes(id);
    return `<li${got ? ` class="is-got"` : ""}><img src="images/bones/${id}.webp" width="1400" height="600" alt="" loading="lazy">${got ? findDino(id).name : "Not found yet"}</li>`;
  }).join("");
  $("dig-next").textContent = found.length === DIGS.length ? "Dig again" : "Dig somewhere else";
}
function next() {
  const rest = DIGS.filter(id => !found.includes(id) && id !== now), any = DIGS.filter(id => id !== now), from = rest.length ? rest : any;
  start(from[Math.floor(Math.random() * from.length)]);
}

// ── Brushing ─────────────────────────────────────────────────
// A compact, textured bristle stamp. The centre clears naturally while the
// irregular feathered edge leaves fine grains rather than a circular cookie cut.
const stamp = document.createElement("canvas");
stamp.width = stamp.height = 96;
const S = stamp.getContext("2d"), pixels = S.createImageData(96, 96), grit = dice(7183);
for (let j = 0; j < 96; j++) for (let i = 0; i < 96; i++) {
  const x = (i - 47.5) / 46, y = (j - 47.5) / 46;
  const angle = Math.atan2(y, x);
  const distance = Math.hypot(x, y) / (1 + .04 * Math.sin(angle * 7) + .03 * Math.cos(angle * 11));
  const edge = Math.max(0, Math.min(1, (1 - distance) / .34));
  pixels.data[(j * 96 + i) * 4 + 3] = Math.round(255 * edge * (.78 + .22 * grit()));
}
S.putImageData(pixels, 0, 0);
function dab(x, y, R) {
  D.globalCompositeOperation = "destination-out";
  D.globalAlpha = .91;
  D.drawImage(stamp, x - R, y - R * .84, R * 2, R * 1.68);
  D.globalAlpha = 1;
  D.globalCompositeOperation = "source-over";
}
let last = null, specks = [], flying = false, due = 0, pointerKind = "mouse";
const DUST = ["#b2a18b", "#978571", "#7c6c5a", "#d1c0aa", "#6e5e4c"];
const spot = e => { const r = dirt.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
const size = () => {
  const width = dirt.getBoundingClientRect().width;
  const px = pointerKind === "touch" ? 24 : Math.min(19, Math.max(13, width * .014));
  return W / width * px;
};
function sweep(x0, y0, x1, y1) {
  const R = size(), far = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(far / (R * .32)));
  for (let i = 1; i <= n; i++) dab(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, R);
  if (!calm) {
    for (let i = 0; i < Math.min(5, 1 + far / 18) && specks.length < 120; i++) {
      const a = Math.random() * 6.283, v = 1 + Math.random() * 4;
      specks.push({ x: x1 / 2 + (Math.random() - .5) * R * .8, y: y1 / 2 + (Math.random() - .5) * R * .7, vx: Math.cos(a) * v + (x1 - x0) * .03, vy: Math.sin(a) * v - 1.5, r: .25 + Math.random() * 1.35, t: 1, c: DUST[Math.floor(Math.random() * DUST.length)] });
    }
    if (!flying) { flying = true; requestAnimationFrame(fly); }
  }
  const t = performance.now();
  if (t > due) { due = t + 140; measure(); }
}
function fly() {
  P.clearRect(0, 0, dust.width, dust.height);
  specks = specks.filter(s => (s.t -= .03) > 0);
  for (const s of specks) {
    s.x += s.vx; s.y += s.vy; s.vy += .22; s.vx *= .97;
    P.globalAlpha = s.t * .65; P.fillStyle = s.c;
    P.beginPath(); P.arc(s.x, s.y, s.r, 0, 7); P.fill();
  }
  P.globalAlpha = 1;
  flying = specks.length > 0;
  if (flying) requestAnimationFrame(fly);
}
function moveBrush(e) {
  const r = site.getBoundingClientRect(), b = $("dig-brush"), lean = last && !calm ? Math.sin(performance.now() / 60) * 7 : 0;
  // The tip of the bristles sits under the pointer.
  b.style.transform = `translate(${e.clientX - r.left - site.clientLeft - b.clientWidth * .145}px, ${e.clientY - r.top - site.clientTop - b.clientHeight * .845}px) rotate(${lean}deg)`;
}
dirt.addEventListener("pointerdown", e => {
  if (!ready || over || e.button) return;
  try { dirt.setPointerCapture(e.pointerId); } catch {}
  pointerKind = e.pointerType; last = spot(e); site.classList.add("is-brushing"); moveBrush(e);
  sweep(...last, last[0] + .1, last[1]);
});
dirt.addEventListener("pointermove", e => {
  if (!ready || over) return;
  site.classList.toggle("is-hover", e.pointerType === "mouse");
  moveBrush(e);
  if (!last) return;
  for (const c of e.getCoalescedEvents ? [...e.getCoalescedEvents(), e] : [e]) { const p = spot(c); sweep(...last, ...p); last = p; }
});
const lift = () => { if (last) { last = null; measure(); } site.classList.remove("is-brushing"); };
for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) dirt.addEventListener(t, lift);
dirt.addEventListener("pointerleave", () => site.classList.remove("is-hover"));

$("dig-all").addEventListener("click", () => {
  if (failed) { next(); return; }
  reveal(); $("dig-go").focus({ preventScroll: true });
});
$("dig-next").addEventListener("click", () => { next(); $("dig-all").focus({ preventScroll: true }); });
function resizeDig() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const h = canvasHeight();
    if (Math.abs(h - H) / H < .05) return;
    const wasFound = over, id = now;
    H = h; SH = Math.max(1, Math.round(SW * H / W));
    bones.height = dirt.height = H;
    dust.height = Math.max(1, Math.round(H / 2));
    small.height = SH;
    if (id) start(id, wasFound, !wasFound);
  }, 200);
}
if (typeof ResizeObserver !== "undefined") new ResizeObserver(resizeDig).observe(site);
else addEventListener("resize", resizeDig);
showCase();
TEX.then(d => { dirtImg = d; next(); });
}
