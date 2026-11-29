// The homepage timeline: drag or swipe sideways through time. Every dinosaur's card sits over its dot on the line.
// The line is to scale except where dinosaurs crowd together: there it stretches just enough for the cards to fit.
// Behind it the world changes: the continents drift, the plants change and the temperature rises and falls.
{
const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mid = d => (d.start + d.end) / 2;
const LINE = DINOS.slice().sort((a, b) => mid(b) - mid(a) || a.name.localeCompare(b.name)); // oldest first
const sec = $("tl"), sc = $("tl-scroller"), track = $("tl-track");
const FIRST = 252, LAST = 66, ZMAX = 4;
const END = { id: "end", name: "The asteroid", color: "#141414",
  blurb: "A rock about 10 km wide hit Earth. Three out of every four kinds of living things died out, and the only dinosaurs left were birds." };

let lead = 0, x66 = 0, anchors = [], items = [], words = [], cw = 200, z = 1, zMin = .3, lives = [], moments = [];

// date → place on the track, and back again
function xOf(ma) {
  if (ma >= anchors[0][0]) return anchors[0][1] - (ma - anchors[0][0]) * 40;
  for (let i = 1; i < anchors.length; i++) {
    const [A, a] = anchors[i - 1], [B, b] = anchors[i];
    if (ma >= B) return a + (b - a) * (A - ma) / (A - B || 1);
  }
  return anchors[anchors.length - 1][1];
}
function maOf(x) {
  if (x <= anchors[0][1]) return FIRST;
  for (let i = 1; i < anchors.length; i++) {
    const [A, a] = anchors[i - 1], [B, b] = anchors[i];
    if (x <= b) return A - (A - B) * (x - a) / (b - a || 1);
  }
  return LAST;
}

// ── Layout ───────────────────────────────────────────────────
// Zoom stretches the scale. Zoomed out, the cards shrink to pictures so the whole age fits on screen.
function layout(zz, H, V) {
  const cw0 = Math.round(clamp((H / 2 - 70) / 1.16, 128, 230));
  const cw = Math.round(cw0 * clamp(zz, .32, 1));
  const S = Math.max(30, cw0 / 5) * zz, gap = cw * .14;
  const L1 = Math.max(V * .55, 420);
  const lead = zz >= 1 ? L1 : V * .12 + (L1 - V * .12) * clamp((zz - .25) / .75, 0, 1);
  const xs = [];
  LINE.forEach((d, i) => {
    let x = lead + (FIRST - mid(d)) * S;
    if (i) x = Math.max(x, xs[i - 1] + cw * .58);
    if (i > 1) x = Math.max(x, xs[i - 2] + cw + gap);
    xs.push(x);
  });
  return { cw, S, lead, xs, x66: Math.max(lead + (FIRST - LAST) * S, xs[xs.length - 1] + cw * .9) };
}
// The most zoomed-out view is the one where 252 to 66 million years fits on the screen.
function fitZoom(H, V) {
  let lo = .05, hi = 1;
  if (layout(hi, H, V).x66 <= V * .94) return 1;
  for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; layout(m, H, V).x66 <= V * .94 ? lo = m : hi = m; }
  return lo;
}

// Plants that grew in each stretch of time: [kind, from, to, how common]
const FLORA = [["seedfern", 252, 200, 1], ["horsetail", 252, 66, .8], ["fern", 252, 66, 1.1], ["cycad", 245, 66, 1], ["ginkgo", 230, 66, .7],
  ["conifer", 225, 66, 1.1], ["flower", 128, 66, 0], ["palm", 85, 66, 1]];
const rand = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// The painted plants in the near layer: [file, from, to, how common, height range as a share of the timeline]
const PAINTED = [["pleuromeia", 252, 238, 1.4, [.26, .36]], ["dicroidium", 250, 201, 1.3, [.32, .44]], ["voltzia", 252, 201, 1, [.4, .54]],
  ["horsetail", 252, 66, .7, [.3, .42]], ["tree-fern", 240, 66, .8, [.44, .58]], ["araucaria", 205, 66, 1.1, [.5, .66]],
  ["williamsonia", 201, 90, 1.1, [.34, .46]], ["archaefructus", 130, 118, 2.5, [.22, .3]], ["water-lily", 125, 66, .45, [.18, .24]],
  ["magnolia", 105, 66, 0, [.42, .56]]];
function paintedAt(ma, r) {
  const alive = PAINTED.filter(([, a, b]) => ma <= a && ma >= b).map(p => [p, p[0] === "magnolia" ? .5 + 1.6 * (105 - ma) / 39 : p[3]]);
  let pick = r() * alive.reduce((s, [, w]) => s + w, 0);
  for (const [p, w] of alive) if ((pick -= w) <= 0) return p;
  return alive[0][0];
}
function plantAt(ma, r) {
  const alive = FLORA.filter(([, a, b]) => ma <= a && ma >= b).map(([k, a, b, w]) => [k, k === "flower" ? .4 + 2 * (128 - ma) / 62 : w]);
  let pick = r() * alive.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of alive) if ((pick -= w) <= 0) return k;
  return alive[0][0];
}

const cards = document.createElement("div"), dyn = document.createElement("div");
cards.className = "tl-cards"; dyn.className = "tl-dyn";
cards.innerHTML = LINE.map((d, i) => `
  <div class="tl-item ${i % 2 ? "is-down" : "is-up"}">
    <i class="tl-dot"></i>
    ${dinoCard(d, `<p class="tl-date">${d.start === d.end ? d.start : `${d.start}–${d.end}`} million years ago</p>`)}
  </div>`).join("");
track.append(dyn, cards);
const itemEls = [...cards.children];
for (const img of track.querySelectorAll("img")) img.draggable = false;

function build() {
  const H = sc.clientHeight, V = sc.clientWidth;
  zMin = fitZoom(H, V); z = clamp(z, zMin, ZMAX);
  const L = layout(z, H, V), xs = L.xs;
  ({ cw, lead, x66 } = L);
  sec.style.setProperty("--cw", `${cw}px`);
  sec.classList.toggle("is-overview", z < .7);
  anchors = [[FIRST, lead]];
  LINE.forEach((d, i) => { if (mid(d) < anchors[anchors.length - 1][0]) anchors.push([mid(d), xs[i]]); });
  anchors.push([LAST, x66]);
  const endW = Math.max(V, 760);
  track.style.width = `${x66 + endW}px`;
  itemEls.forEach((el, i) => { el.style.left = `${(xs[i] - cw / 2).toFixed(1)}px`; });
  items = xs.map(x => x - cw / 2);

  // moments between the cards
  moments = MOMENTS.map(m => ({ ...m, x: xOf(m.ma) }));
  // labels that would bump into the one before drop to a second row
  let prevRight = -1e9, prevLow = false;
  for (const m of moments) {
    const half = (m.name.length * (z < .7 ? 6.6 : 7.4) + 18) / 2;
    m.low = m.x - half < prevRight + 6 && !prevLow;
    if (!m.low) prevRight = m.x + half; prevLow = m.low;
  }
  const nearMoment = x => moments.some(m => Math.abs(m.x - x) < 46);

  // the ruler: ticks where there's room, numbers every 10, 5 or 1 million years as the zoom allows
  let ticks = "", lastLabel = -1e9, lastTick = -1e9;
  for (let ma = FIRST; ma >= LAST; ma--) {
    const x = xOf(ma), per = xOf(ma - 1) - x, big = ma % 10 === 0;
    if (!big && (ma % 5 ? x - lastTick < 9 : x - lastTick < 5)) continue;
    lastTick = x;
    ticks += `<i class="${big ? "is-big" : ma % 5 ? "" : "is-mid"}" style="left:${x.toFixed(1)}px"></i>`;
    const want = big || (ma % 5 === 0 && per > 13) || per > 44;
    if (want && x - lastLabel > 46 && ma !== LAST && !nearMoment(x)) { ticks += `<span style="left:${x.toFixed(1)}px">${ma}</span>`; lastLabel = x; }
  }
  // finer divisions, once there's room to name them
  const rows = (list, cls) => list.map(([name, a, b]) => {
    const l = xOf(Math.min(FIRST, a)), r = xOf(b), w = r - l;
    return `<div class="${cls}${w > name.length * 7.2 + 18 ? "" : " is-mute"}" style="left:${l.toFixed(0)}px;width:${w.toFixed(0)}px"><span>${name}</span></div>`;
  }).join("");
  const stages = (z >= 1.25 ? rows(EPOCHS, "tl-epoch") : "") + (z >= 1.8 ? rows(STAGES, "tl-stage") : "");

  // each dinosaur's lifespan, stacked into lanes just above the line
  const ends = [];
  lives = LINE.map((d, i) => {
    const l = xOf(Math.min(FIRST, d.start)), r = Math.max(xOf(d.end), l + 8);
    let lane = ends.findIndex(e => e < l - 6);
    if (lane < 0) { lane = ends.length; ends.push(0); }
    ends[lane] = r;
    return { i, l, r, lane, d };
  });

  // the temperature strip, colored by how warm Earth was
  const tint = c => { const S = [[17, [94, 160, 196]], [22, [240, 222, 150]], [27, [232, 128, 74]], [32, [170, 48, 30]]];
    for (let k = 1; k < S.length; k++) if (c <= S[k][0] || k === S.length - 1) { const [a, ca] = S[k - 1], [b, cb] = S[k], u = clamp((c - a) / (b - a), 0, 1); return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * u)).join(",")})`; } };
  const climate = CLIMATE.map(([ma, c]) => `${tint(c)} ${((xOf(ma) - lead) / (x66 - lead) * 100).toFixed(2)}%`).join(",");

  const wordHTML = PERIODS.map(p => {
    const l = xOf(Math.min(FIRST, p.start)), r = xOf(p.end);
    return `<div class="tl-word" style="left:${l.toFixed(0)}px;width:${(r - l).toFixed(0)}px"><span>${p.name}</span></div>`;
  }).join("");
  dyn.innerHTML = `
    <div class="tl-start" style="width:${lead}px"><p>Drag or swipe to travel through time</p><svg viewBox="0 0 120 24" aria-hidden="true"><path d="M2 12h112M102 3l12 9-12 9"/></svg></div>
    ${wordHTML}
    <div class="tl-climate" style="left:${lead}px;width:${x66 - lead}px;background:linear-gradient(90deg,${climate})"><span>Earth’s temperature</span></div>
    <div class="tl-line" style="left:${lead - 40}px;width:${x66 - lead + 40}px"></div>
    <div class="tl-ticks">${ticks}<span class="is-end" style="left:${x66}px">66</span></div>
    ${stages}
    ${lives.map(s => `<i class="tl-life" style="left:${s.l.toFixed(1)}px;width:${(s.r - s.l).toFixed(1)}px;--lane:${s.lane}" title="${s.d.name}"></i>`).join("")}
    ${moments.map(m => `<button type="button" class="tl-moment${m.low ? " is-low" : ""}" style="left:${m.x.toFixed(1)}px"><i></i><span>${m.name}</span><em>${m.text} <b>About ${Math.round(m.ma)} million years ago.</b></em></button>`).join("")}
    <div class="tl-end" style="left:${x66}px;width:${endW}px">
      <i class="tl-rock" aria-hidden="true"></i>
      <div><h2>Then an asteroid hit.</h2><p>${END.blurb}</p><a class="button" href="timemachine.html#all">See all ${DINOS.length} dinosaurs</a></div>
    </div>`;
  lives.forEach((s, k) => { s.el = dyn.querySelectorAll(".tl-life")[k]; });
  moments.forEach((m, k) => { m.el = dyn.querySelectorAll(".tl-moment")[k]; });
  words = [...dyn.querySelectorAll(".tl-word")].map(el => ({ el: el.firstElementChild, x: el.offsetLeft, w: el.offsetWidth }));

  buildFlora(V);
  $("tl-map").innerHTML = [...PERIODS, { ...END, start: LAST, end: 50 }].map(p =>
    `<span style="flex:${p.start - p.end};--c:${p.color}">${p.id === "end" ? "" : p.name}</span>`).join("") + `<i id="tl-view"></i>`;
  $("tl-in").disabled = z >= ZMAX - .01; $("tl-out").disabled = z <= zMin + .01;
  lastMa = null;
  update();
}

// ── Plants, in two layers that move slower than the line ─────
const flora = $("tl-flora"), LAYERS = [{ f: .32, gap: [120, 220], h: [.18, .3], o: .07 }, { f: .62, gap: [190, 340], painted: true }];
function buildFlora(V) {
  const H = sec.clientHeight;
  flora.innerHTML = LAYERS.map((Lr, k) => {
    const r = rand(7 + k * 101); let html = "";
    for (let x = Lr.f * lead - 60; x < Lr.f * x66 + 80; x += Lr.gap[0] + r() * (Lr.gap[1] - Lr.gap[0])) {
      const ma = clamp(maOf(x / Lr.f), LAST, FIRST);
      if (Lr.painted) {
        const [file, , , , hr] = paintedAt(ma, r), h = H * .76 * (hr[0] + r() * (hr[1] - hr[0]));
        html += `<img class="tl-painted" src="images/flora/${file}.webp" alt="" loading="lazy" decoding="async" draggable="false" style="left:${x.toFixed(0)}px;height:${h.toFixed(0)}px">`;
        continue;
      }
      const kind = plantAt(ma, r), h = H * (Lr.h[0] + r() * (Lr.h[1] - Lr.h[0]));
      html += `<i class="tl-plant is-${kind}" style="left:${x.toFixed(0)}px;height:${h.toFixed(0)}px;--flip:${r() < .5 ? -1 : 1};--tilt:${((r() - .5) * 8).toFixed(1)}deg"></i>`;
    }
    return `<div class="tl-flora-layer" style="--o:${Lr.o}">${html}</div>`;
  }).join("");
  LAYERS.forEach((Lr, k) => { Lr.el = flora.children[k]; });
}

// ── The drifting continents: frames every 4 million years, blended ─
const earth = $("tl-earth"), ectx = earth.getContext("2d"), sprite = new Image();
let earthReady = false, earthMa = null;
sprite.src = "images/home/drift.webp";
sprite.decode().then(() => { earthReady = true; earthMa = null; update(); }, () => {});
function drawEarth(ma) {
  const f = clamp((FIRST - ma) / 4, 0, 47), key = Math.round(f * 20) / 20;
  if (!earthReady || key === earthMa) return;
  earthMa = key;
  const s = earth.clientWidth, dpr = Math.min(2, devicePixelRatio || 1), px = Math.round(s * dpr);
  if (earth.width !== px) earth.width = earth.height = px;
  ectx.clearRect(0, 0, px, px);
  ectx.beginPath(); ectx.arc(px / 2, px / 2, px / 2 - dpr * 1.5, 0, 7);
  ectx.fillStyle = "rgba(255,255,255,.12)"; ectx.fill();
  ectx.lineWidth = 1.5 * dpr; ectx.strokeStyle = "rgba(0,0,0,.28)"; ectx.stroke();
  const i = Math.floor(key), u = key - i, one = (k, a) => { if (k > 47 || a <= 0) return; ectx.globalAlpha = a * .62; ectx.drawImage(sprite, (k % 8) * 256, Math.floor(k / 8) * 256, 256, 256, 0, 0, px, px); };
  one(i, 1 - u); one(i + 1, u); ectx.globalAlpha = 1;
}

// ── Where are we? ────────────────────────────────────────────
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => `rgb(${hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t)).join(",")})`;
const tempAt = ma => { for (let i = 1; i < CLIMATE.length; i++) { const [A, a] = CLIMATE[i - 1], [B, b] = CLIMATE[i]; if (ma >= B) return a + (b - a) * (A - ma) / (A - B); } return CLIMATE[CLIMATE.length - 1][1]; };
let lastMa = null, lastPassed = null, lastTouch = 0;
function update() {
  if (!anchors.length) return;
  const V = sc.clientWidth, s = sc.scrollLeft, c = s + V / 2, ma = maOf(c);
  const zones = [...PERIODS.map(p => ({ p, at: xOf(p.end) })), { p: END, at: Infinity }];
  const k = zones.findIndex(zn => c < zn.at), here = zones[k].p, fade = V * .35;
  let color = here.color;
  const prevAt = k ? zones[k - 1].at : -Infinity, nextAt = zones[k].at;
  if (c - prevAt < fade / 2) color = mix(zones[k - 1].p.color, here.color, .5 + (c - prevAt) / fade);
  else if (nextAt - c < fade / 2) color = mix(here.color, zones[k + 1].p.color, .5 - (nextAt - c) / fade);
  sec.style.setProperty("--bg", color);
  sec.classList.toggle("is-dark", here === END);
  $("tl-ma").textContent = Math.round(ma);
  if ($("tl-period").dataset.id !== here.id) {
    $("tl-period").dataset.id = here.id;
    $("tl-period").textContent = here === END ? "66 million years ago" : `The ${here.name}`;
    $("tl-blurb").textContent = here.blurb;
  }
  // the little to-scale map: the window shows what's on screen
  const span = FIRST - 50, l = (FIRST - maOf(s)) / span, r = (FIRST - maOf(s + V)) / span;
  const right = s + V > x66 ? r + (s + V - x66) / (track.offsetWidth - x66) * (LAST - 50) / span : r;
  const view = $("tl-view");
  view.style.left = `${l * 100}%`; view.style.width = `${Math.max(1.2, (right - l) * 100)}%`;
  // each period's big name waits at the left edge until its period is over
  for (const w of words) w.el.style.transform = `translateX(${Math.max(0, Math.min(w.w - w.el.offsetWidth - w.el.offsetLeft, s - w.x))}px)`;
  // plants: the far layer moves slowest
  for (const Lr of LAYERS) if (Lr.el) Lr.el.style.transform = `translateX(${(-Lr.f * s + V / 2 * (1 - Lr.f)).toFixed(1)}px)`;
  drawEarth(ma);

  // who was alive at this moment? Everyone else fades.
  const scrub = c > lead && c < x66, key = scrub ? Math.round(ma * 4) / 4 : -1;
  if (key !== lastMa) {
    lastMa = key;
    sec.classList.toggle("is-scrub", scrub);
    LINE.forEach((d, i) => {
      const on = !scrub || (d.start >= ma - .3 && d.end <= ma + .3);
      itemEls[i].classList.toggle("is-off", !on);
      if (lives[i]) lives[i].el.classList.toggle("is-on", scrub && on);
    });
    const t = tempAt(clamp(ma, LAST, FIRST));
    $("tl-temp").textContent = `${Math.round(t)} °C`;
    $("tl-temp-f").textContent = `${Math.round(t * 9 / 5 + 32)} °F · today 15 °C`;
  }
  // the nearest moment tells its story
  let near = null;
  for (const m of moments) if (Math.abs(m.x - c) < Math.min(V * .16, 140) && (!near || Math.abs(m.x - c) < Math.abs(near.x - c))) near = m;
  for (const m of moments) m.el.classList.toggle("is-near", m === near);
  // a tiny tick under your finger as you pass each dinosaur (Android only; iPhones don't allow it)
  const passed = items.filter(x => x + cw / 2 < c).length;
  if (lastPassed !== null && passed !== lastPassed && performance.now() - lastTouch < 1200 && navigator.vibrate) navigator.vibrate(8);
  lastPassed = passed;
}
let queued = false;
sc.addEventListener("scroll", () => {
  if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); }
  clearTimeout(idleT); idleT = setTimeout(settle, 170);
}, { passive: true });

// ── Settling: when the line stops near a card, it eases the card to the middle ─
let idleT = 0, settling = 0, touching = false, zoomedAt = 0;
function settle() {
  if (drag || touching || pinch || performance.now() - settling < 600 || performance.now() - zoomedAt < 400) return;
  const c = sc.scrollLeft + sc.clientWidth / 2;
  let best = null;
  for (const x of items) { const d = x + cw / 2 - c; if (!best || Math.abs(d) < Math.abs(best)) best = d; }
  if (best === null || Math.abs(best) < 2 || Math.abs(best) > cw * .45) return;
  settling = performance.now();
  sc.scrollTo({ left: sc.scrollLeft + best, behavior: calm ? "instant" : "smooth" });
}

// ── Moving ───────────────────────────────────────────────────
// Touch and trackpads scroll it natively. With a mouse, you can grab it and throw it.
let drag = null, moved = 0, coast = 0;
sc.addEventListener("pointerdown", e => {
  if (e.pointerType !== "mouse" || e.button) return;
  cancelAnimationFrame(coast); cancelAnimationFrame(wheelRaf);
  drag = { x: e.clientX, left: sc.scrollLeft, v: 0, t: performance.now(), lx: e.clientX };
  moved = 0;
});
addEventListener("pointermove", e => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 4 && !sec.classList.contains("is-grabbing")) { sec.classList.add("is-grabbing"); }
  moved = Math.max(moved, Math.abs(dx));
  sc.scrollLeft = drag.left - dx;
  const t = performance.now();
  drag.v = drag.v * .6 + (e.clientX - drag.lx) / Math.max(1, t - drag.t) * .4;
  drag.t = t; drag.lx = e.clientX;
});
addEventListener("pointerup", () => {
  if (!drag) return;
  let v = performance.now() - drag.t < 80 ? drag.v * 16 : 0;
  drag = null; sec.classList.remove("is-grabbing");
  if (calm) return settle();
  const glide = () => { if (Math.abs(v) < .4) return settle(); sc.scrollLeft -= v; v *= .94; coast = requestAnimationFrame(glide); };
  coast = requestAnimationFrame(glide);
});
// A drag isn't a click on the card under it.
sc.addEventListener("click", e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true);
sc.addEventListener("dragstart", e => e.preventDefault());

// A mouse wheel moves the line sideways. Trackpads already swipe sideways, so they're left alone,
// and once the line reaches either end (or the page is already scrolling) the wheel scrolls the page again.
let wheelGoal = null, wheelRaf = 0;
sc.addEventListener("wheel", e => {
  if (e.ctrlKey) { e.preventDefault(); zoomTo(z * Math.exp(-e.deltaY * .012), e.clientX); return; }
  const mouse = e.deltaMode !== 0 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 40);
  if (!mouse || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || scrollY > 40) return;
  const max = sc.scrollWidth - sc.clientWidth, dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
  const from = wheelGoal ?? sc.scrollLeft;
  if ((dy > 0 && from >= max - 1) || (dy < 0 && from <= 0)) return;
  e.preventDefault(); cancelAnimationFrame(coast);
  wheelGoal = clamp(from + dy * 2.2, 0, max);
  if (calm) { sc.scrollLeft = wheelGoal; wheelGoal = null; return; }
  cancelAnimationFrame(wheelRaf);
  const glide = () => { const d = wheelGoal - sc.scrollLeft; if (Math.abs(d) < 1) { sc.scrollLeft = wheelGoal; wheelGoal = null; return; } sc.scrollLeft += d * .18; wheelRaf = requestAnimationFrame(glide); };
  wheelRaf = requestAnimationFrame(glide);
}, { passive: false });

// ── Zoom: buttons, + and − keys, pinch, or ctrl/⌘ + scroll ─────
// The date under your finger (or the middle of the screen) stays put.
function zoomTo(nz, clientX) {
  const r = sc.getBoundingClientRect(), ax = clientX == null ? sc.clientWidth / 2 : clamp(clientX - r.left, 0, sc.clientWidth);
  const x = sc.scrollLeft + ax, ma = maOf(x), past = x > x66 ? x - x66 : 0, before = x < lead ? x / Math.max(1, lead) : null;
  const old = z;
  z = clamp(nz, zMin, ZMAX);
  if (Math.abs(z - old) < .001) return;
  zoomedAt = performance.now(); cancelAnimationFrame(wheelRaf); wheelGoal = null;
  build();
  const nx = before !== null ? before * lead : past ? x66 + past : xOf(ma);
  sc.scrollLeft = nx - ax;
  update();
}
function zoomBy(f) {
  const from = z, to = clamp(z * f, zMin, ZMAX), t0 = performance.now();
  if (calm) return zoomTo(to);
  const step = now => { const u = Math.min(1, (now - t0) / 260), e = 1 - (1 - u) ** 3; zoomTo(from * (to / from) ** e); if (u < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
$("tl-in").addEventListener("click", () => zoomBy(1.8));
$("tl-out").addEventListener("click", () => zoomBy(1 / 1.8));
sc.addEventListener("keydown", e => {
  if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomBy(1.8); }
  if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomBy(1 / 1.8); }
});
let pinch = null;
const spread = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
sc.addEventListener("touchstart", e => {
  touching = true; lastTouch = performance.now();
  if (e.touches.length === 2) pinch = { d: spread(e.touches), z, x: (e.touches[0].clientX + e.touches[1].clientX) / 2 };
}, { passive: true });
sc.addEventListener("touchmove", e => {
  lastTouch = performance.now();
  if (pinch && e.touches.length === 2) zoomTo(pinch.z * spread(e.touches) / pinch.d, pinch.x);
}, { passive: true });
const lift = e => { if (e.touches.length < 2) pinch = null; if (!e.touches.length) { touching = false; clearTimeout(idleT); idleT = setTimeout(settle, 170); } };
sc.addEventListener("touchend", lift, { passive: true });
sc.addEventListener("touchcancel", lift, { passive: true });

const center = x => sc.scrollTo({ left: x - sc.clientWidth / 2, behavior: calm ? "instant" : "smooth" });
function step(dir) {
  const c = sc.scrollLeft + sc.clientWidth / 2, half = cw / 2;
  const target = dir > 0 ? items.find(x => x + half > c + 8) : items.slice().reverse().find(x => x + half < c - 8);
  settling = performance.now();
  if (target !== undefined) center(target + half);
  else center(dir > 0 ? track.offsetWidth : 0);
}
$("tl-prev").addEventListener("click", () => step(-1));
$("tl-next").addEventListener("click", () => step(1));
// Click or drag on the little map to jump.
const jump = e => {
  const r = $("tl-map").getBoundingClientRect(), f = (e.clientX - r.left) / r.width, ma = FIRST - f * (FIRST - 50);
  sc.scrollLeft = (ma >= LAST ? xOf(ma) : x66 + (LAST - ma) / (LAST - 50) * (track.offsetWidth - x66)) - sc.clientWidth / 2;
};
$("tl-map").addEventListener("pointerdown", e => { cancelAnimationFrame(coast); $("tl-map").setPointerCapture(e.pointerId); jump(e); });
$("tl-map").addEventListener("pointermove", e => { if (e.buttons) jump(e); });

// Keep the same moment in the middle when the window changes size.
let lastSize = "";
new ResizeObserver(() => {
  const size = `${sc.clientWidth}x${sc.clientHeight}`;
  if (size === lastSize) return;
  lastSize = size;
  const c = sc.scrollLeft + sc.clientWidth / 2, ma = anchors.length ? maOf(c) : FIRST, start = !anchors.length || c <= lead;
  build();
  if (!start) sc.scrollLeft = xOf(ma) - sc.clientWidth / 2;
}).observe(sc);
document.fonts.ready.then(update);
build();

// ── Keep exploring ───────────────────────────────────────────
$("door-compare").innerHTML = ["triceratops", "tyrannosaurus"].map(id => silhouetteSVG(findDino(id), "var(--ink)")).join("");
}
