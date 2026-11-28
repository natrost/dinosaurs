// The homepage timeline: drag or swipe sideways through time. Every dinosaur's card sits over its dot on the line.
// The line is to scale except where dinosaurs crowd together: there it stretches just enough for the cards to fit.
{
const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mid = d => (d.start + d.end) / 2;
const LINE = DINOS.slice().sort((a, b) => mid(b) - mid(a) || a.name.localeCompare(b.name)); // oldest first
const sec = $("tl"), sc = $("tl-scroller"), track = $("tl-track");
const FIRST = 252, LAST = 66;
const END = { id: "end", name: "The asteroid", color: "#141414",
  blurb: "A rock about 10 km wide hit Earth. Three out of every four kinds of living things died out, and the only dinosaurs left were birds." };

let lead = 0, x66 = 0, anchors = [], items = [], words = [], cw = 200;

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

function build() {
  const H = sc.clientHeight, V = sc.clientWidth;
  // Cards are as big as half the height allows.
  cw = Math.round(Math.max(128, Math.min(230, (H / 2 - 70) / 1.16)));
  sec.style.setProperty("--cw", `${cw}px`);
  const S = Math.max(30, cw / 5), gap = cw * .14;
  lead = Math.max(V * .55, 420);
  const xs = [];
  LINE.forEach((d, i) => {
    let x = lead + (FIRST - mid(d)) * S;
    if (i) x = Math.max(x, xs[i - 1] + cw * .58);
    if (i > 1) x = Math.max(x, xs[i - 2] + cw + gap);
    xs.push(x);
  });
  x66 = Math.max(lead + (FIRST - LAST) * S, xs[xs.length - 1] + cw * .9);
  anchors = [[FIRST, lead]];
  LINE.forEach((d, i) => { if (mid(d) < anchors[anchors.length - 1][0]) anchors.push([mid(d), xs[i]]); });
  anchors.push([LAST, x66]);
  const endW = Math.max(V, 760);
  track.style.width = `${x66 + endW}px`;

  // the ruler: a small tick every million years where there's room, a number every 10
  let ticks = "", lastLabel = -1e9, lastTick = -1e9;
  for (let ma = FIRST; ma >= LAST; ma--) {
    const x = xOf(ma), big = ma % 10 === 0;
    if (!big && (ma % 5 ? x - lastTick < 9 : x - lastTick < 5)) continue;
    lastTick = x;
    ticks += `<i class="${big ? "is-big" : ma % 5 ? "" : "is-mid"}" style="left:${x.toFixed(1)}px"></i>`;
    if (big && x - lastLabel > 70) { ticks += `<span style="left:${x.toFixed(1)}px">${ma}</span>`; lastLabel = x; }
  }
  const wordHTML = PERIODS.map(p => {
    const l = xOf(Math.min(FIRST, p.start)), r = xOf(p.end);
    return `<div class="tl-word" style="left:${l.toFixed(0)}px;width:${(r - l).toFixed(0)}px"><span>${p.name}</span></div>`;
  }).join("");
  track.innerHTML = `
    <div class="tl-start" style="width:${lead}px"><p>Drag or swipe to travel through time</p><svg viewBox="0 0 120 24" aria-hidden="true"><path d="M2 12h112M102 3l12 9-12 9"/></svg></div>
    ${wordHTML}
    <div class="tl-line" style="left:${lead - 40}px;width:${x66 - lead + 40}px"></div>
    <div class="tl-ticks">${ticks}<span class="is-end" style="left:${x66}px">66</span></div>
    ${LINE.map((d, i) => `
      <div class="tl-item ${i % 2 ? "is-down" : "is-up"}" style="left:${(xs[i] - cw / 2).toFixed(1)}px">
        <i class="tl-dot" style="left:${cw / 2}px"></i>
        ${dinoCard(d, `<p class="tl-date">${d.start === d.end ? d.start : `${d.start}–${d.end}`} million years ago</p>`)}
      </div>`).join("")}
    <div class="tl-end" style="left:${x66}px;width:${endW}px">
      <i class="tl-rock" aria-hidden="true"></i>
      <div><h2>Then an asteroid hit.</h2><p>${END.blurb}</p><a class="button" href="timemachine.html#all">See all ${DINOS.length} dinosaurs</a></div>
    </div>`;
  items = [...track.querySelectorAll(".tl-item")].map(el => el.offsetLeft);
  words = [...track.querySelectorAll(".tl-word")].map(el => ({ el: el.firstElementChild, x: el.offsetLeft, w: el.offsetWidth }));
  for (const img of track.querySelectorAll("img")) img.draggable = false;

  $("tl-map").innerHTML = [...PERIODS, { ...END, start: LAST, end: 50 }].map(p =>
    `<span style="flex:${p.start - p.end};--c:${p.color}">${p.id === "end" ? "" : p.name}</span>`).join("") + `<i id="tl-view"></i>`;
  update();
}

// ── Where are we? ────────────────────────────────────────────
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => `rgb(${hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t)).join(",")})`;
function update() {
  if (!anchors.length) return;
  const V = sc.clientWidth, c = sc.scrollLeft + V / 2, ma = maOf(c);
  const zones = [...PERIODS.map(p => ({ p, at: xOf(p.end) })), { p: END, at: Infinity }];
  const k = zones.findIndex(z => c < z.at), here = zones[k].p, fade = V * .35;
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
  const span = FIRST - 50, l = (FIRST - maOf(sc.scrollLeft)) / span, r = (FIRST - maOf(sc.scrollLeft + V)) / span;
  const right = sc.scrollLeft + V > x66 ? r + (sc.scrollLeft + V - x66) / (track.offsetWidth - x66) * (LAST - 50) / span : r;
  const view = $("tl-view");
  view.style.left = `${l * 100}%`; view.style.width = `${Math.max(1.2, (right - l) * 100)}%`;
  // each period's big name waits at the left edge until its period is over
  for (const w of words) w.el.style.transform = `translateX(${Math.max(0, Math.min(w.w - w.el.offsetWidth - w.el.offsetLeft, sc.scrollLeft - w.x))}px)`;
}
let queued = false;
sc.addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } }, { passive: true });

// ── Moving ───────────────────────────────────────────────────
// Touch and trackpads scroll it natively. With a mouse, you can grab it and throw it.
let drag = null, moved = 0, coast = 0;
sc.addEventListener("pointerdown", e => {
  if (e.pointerType !== "mouse" || e.button) return;
  cancelAnimationFrame(coast);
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
  if (calm) return;
  const glide = () => { if (Math.abs(v) < .4) return; sc.scrollLeft -= v; v *= .94; coast = requestAnimationFrame(glide); };
  coast = requestAnimationFrame(glide);
});
// A drag isn't a click on the card under it.
sc.addEventListener("click", e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true);
sc.addEventListener("dragstart", e => e.preventDefault());

const center = x => sc.scrollTo({ left: x - sc.clientWidth / 2, behavior: calm ? "instant" : "smooth" });
function step(dir) {
  const c = sc.scrollLeft + sc.clientWidth / 2, half = cw / 2;
  const target = dir > 0 ? items.find(x => x + half > c + 8) : items.slice().reverse().find(x => x + half < c - 8);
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

new ResizeObserver(() => { const f = sc.scrollLeft / Math.max(1, track.offsetWidth); build(); sc.scrollLeft = f * track.offsetWidth; }).observe(sc);
document.fonts.ready.then(update);
build();

// ── Keep exploring ───────────────────────────────────────────
$("door-compare").innerHTML = ["triceratops", "tyrannosaurus"].map(id => silhouetteSVG(findDino(id), "var(--ink)")).join("");
}
