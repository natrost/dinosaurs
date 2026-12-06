// Fly through time: the top of the homepage. Scrolling moves you forward from 252 to 66 million years ago.
// Depth is measured in "steps" of the camera's focal length (P); everything is placed along that path and projected each frame.
(() => {
  const $ = id => document.getElementById("fly-" + id);
  if (!$("stage")) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const q = new URLSearchParams(location.search);
  // A dinosaur with no painting yet flies past as its silhouette.
  const shadow = id => { const d = DINOS.find(x => x.id === id), s = silhouetteOf(d, "#000");
    return SILHOUETTES[id] ? `images/silhouettes/${id}.svg` : `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${s.h}">${s.shape}</svg>`)}`; };
  const ART = q.get("art") === "side" ? id => `images/side/${id}.webp` : id => HERO_ART[id] ? HERO_ART[id].src : shadow(id);
  const ARTSIZE = q.get("art") === "side" ? () => [1200, 524] : id => HERO_ART[id] ? [HERO_ART[id].w, HERO_ART[id].h] : [100, silhouetteOf(DINOS.find(x => x.id === id), "").h];
  if (q.has("tune")) $("tune").hidden = false;
  const section = document.getElementById("fly");
  // On the homepage the flight is a single still scene that leads to the Time machine page.
  const teaser = section.hasAttribute("data-teaser");

  const mid = d => (d.start + d.end) / 2;
  const dinos = DINOS.slice().sort((a, b) => mid(b) - mid(a));

  // The calm list, for people who turn motion off.
  $("list-grid").innerHTML = dinos.map(d => dinoCard(d, `<p class="small">${d.start}–${d.end} million years ago</p>`)).join("");
  if (calm && !teaser) return;

  // ── Where everything sits along the path ──────────────────
  // Depth is measured in "steps" of the camera's focal length (P). Gaps in time become stretches of empty flight,
  // but long gaps are squeezed (square root) so the flight never drags.
  const gap = dma => 1.05 + 0.6 * Math.sqrt(Math.max(0, dma));
  const keys = [[0, 252]]; // [depth in steps, Ma]
  let z = 0, last = 252;
  const items = dinos.map((d, n) => {
    z += gap(last - mid(d)); last = mid(d);
    keys.push([z, mid(d)]);
    return { d, z, side: n % 2 ? 1 : -1 };
  });
  z += gap(last - 66); keys.push([z, 66]);
  const Z_END = z;
  const maAt = s => { if (s <= 0) return 252; for (let i = 1; i < keys.length; i++) if (s <= keys[i][0]) { const [z0, m0] = keys[i - 1], [z1, m1] = keys[i]; return m0 + (m1 - m0) * (s - z0) / (z1 - z0); } return 66; };
  const zAt = ma => { for (let i = 1; i < keys.length; i++) if (ma >= keys[i][1]) { const [z0, m0] = keys[i - 1], [z1, m1] = keys[i]; return m0 === m1 ? z0 : z0 + (z1 - z0) * (m0 - ma) / (m0 - m1); } return Z_END; };

  // ── Build the world ───────────────────────────────────────
  const world = $("world");
  for (const it of items) {
    const p = periodOf(it.d);
    const el = document.createElement("div");
    el.className = `fly-item ${it.side < 0 ? "is-left" : "is-right"}`;
    el.innerHTML = `<img alt="" decoding="async">
      <a class="fly-card" href="dino.html?id=${it.d.id}" style="--c:${p.color}">
        <div class="when"><i></i>${it.d.start}–${it.d.end} million years ago</div>
        <h2>${it.d.name}</h2>
        <p>${it.d.fact}</p>
        <span class="go">Meet ${it.d.name}</span>
      </a>`;
    world.appendChild(el);
    it.el = el; it.img = el.querySelector("img"); it.card = el.querySelector(".fly-card");
    const [w, h] = ARTSIZE(it.d.id); it.aspect = w / h;
    // Bigger animals are drawn bigger, but squeezed, so Eoraptor is still visible next to Argentinosaurus.
    it.size = Math.min(1.3, Math.max(0.42, Math.pow(it.d.lengthM / 12, 0.42)));
    // Tabbing to a card flies you to it.
    it.card.addEventListener("focus", () => teaser || scrollTo({ top: scrollFor(it.z - FOCUS), behavior: "instant" }));
  }
  const moments = MOMENTS.map(m => {
    const el = document.createElement("div");
    el.className = "fly-moment";
    el.innerHTML = `<b>${m.ma} million years ago</b><strong>${m.name}</strong><span>${m.text}</span>`;
    world.appendChild(el);
    return { m, z: zAt(m.ma) + 0.5, el };
  });

  // Plants line both sides of the path, chosen for the time they grew in.
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const floraFor = ma => ma > 201 ? ["dicroidium", "horsetail", "voltzia", "pleuromeia", "williamsonia"]
    : ma > 145 ? ["araucaria", "tree-fern", "williamsonia", "horsetail"]
    : ma > 128 ? ["araucaria", "tree-fern", "williamsonia"]
    : ["magnolia", "araucaria", "tree-fern", "archaefructus"];
  const plants = [];
  for (let s = 0.6; s < Z_END; s += 0.34 + rnd() * 0.3) {
    const list = floraFor(maAt(s)), file = list[Math.floor(rnd() * list.length)];
    const el = document.createElement("div"); el.className = "fly-plant";
    el.innerHTML = `<img src="images/flora/${file}.webp" alt="" decoding="async" loading="lazy">`;
    world.appendChild(el);
    plants.push({ z: s, side: rnd() < .5 ? -1 : 1, x: 0.5 + rnd() * 0.45, h: 0.28 + rnd() * 0.32, el });
  }

  // The rail on the left: real time, not flight distance.
  const railPos = ma => (252 - ma) / (252 - 66) * 100;
  // Side-by-side lanes, so dinosaurs that lived at the same time don't hide each other.
  const lanes = [];
  for (const it of items.slice().sort((a, b) => b.d.start - a.d.start)) {
    let lane = lanes.findIndex(end => end - 2 >= it.d.start);
    if (lane < 0) { lane = lanes.length; lanes.push(0); }
    lanes[lane] = it.d.end; it.lane = lane;
  }
  // The same again for the lines on the ground, one set of lanes on each side of the road.
  for (const side of [-1, 1]) {
    const used = [];
    for (const it of items.filter(i => i.side === side).sort((a, b) => b.d.start - a.d.start)) {
      let lane = used.findIndex(end => end - 1 >= it.d.start);
      if (lane < 0) { lane = used.length; used.push(0); }
      used[lane] = it.d.end; it.groundLane = lane;
    }
  }
  $("rail").innerHTML = PERIODS.map(p => `<div class="seg" style="top:${railPos(Math.min(252, p.start))}%;height:${railPos(p.end) - railPos(Math.min(252, p.start))}%;background:${p.color}"><span>${p.name}</span></div>`).join("")
    + items.map(it => `<button class="life" tabindex="-1" style="--x:${18 + it.lane * 11}px;left:var(--x);top:${railPos(it.d.start)}%;height:${railPos(it.d.end) - railPos(it.d.start)}%;--c:${periodOf(it.d).color}" data-z="${it.z}" data-id="${it.d.id}" title="${it.d.name}"><i></i><b>${it.d.name}<small>about ${+(it.d.start - it.d.end).toFixed(1)} million years</small></b></button>`).join("")
    + `<div class="now" id="fly-now"></div>`;
  $("rail").style.setProperty("--labels", `${18 + lanes.length * 11 + 10}px`);
  $("rail").addEventListener("click", e => { const b = e.target.closest(".life"); if (b && teaser) { location.href = `timemachine.html#${b.dataset.id}`; return; } if (b) { jumpTo = Math.round(scrollFor(Number(b.dataset.z) - FOCUS)); scrollTo({ top: jumpTo, behavior: "smooth" }); } });

  // ── Camera ────────────────────────────────────────────────
  // Each dinosaur stands on its own lifespan line. Animals on the same side that overlapped in time get lanes further out.
  const laneX = (it, narrow) => it.side * ((narrow ? W * 0.07 : Math.min(W * 0.2, W / 2 - 320)) + it.groundLane * (narrow ? W * 0.035 : W * 0.05));
  const TEASER_TO = 1.05; let teaserCam = 0;
  let jumpTo = null; // where a click on the rail is flying you; the settle waits until you get there
  const FOCUS = 0.18;              // the sweet spot, in steps ahead of the camera
  const FAR = 9;                   // how far ahead you can see
  let W, H, P, top0 = 0, speed = 0.55, blurOn = true, plantsOn = true, settleOn = true;
  // Where on the page a point along the flight is. The flight starts when the top of this section reaches the top of the window.
  const scrollFor = s => top0 + s * P * speed;
  function size() {
    W = $("stage").clientWidth; H = $("stage").clientHeight;
    P = Math.max(560, H * 0.95);
    if (!teaser) section.style.height = `${Z_END * P * speed + 1.2 * P * speed + H}px`;
    top0 = section.getBoundingClientRect().top + scrollY;
    const r = devicePixelRatio || 1;
    for (const c of [$("ground"), $("meteor")]) { c.width = W * r; c.height = H * r; c.getContext("2d").setTransform(r, 0, 0, r, 0, 0); }
    draw();
  }

  const tints = PERIODS.map(p => [p.start, p.color]);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function tintAt(ma) {
    // Fade between period colours over a few million years around each boundary.
    const cols = PERIODS.map(p => hex(p.color));
    let a = cols[0], b = cols[0], t = 0;
    for (let i = 0; i < PERIODS.length - 1; i++) {
      const edge = PERIODS[i].end;
      if (ma <= edge + 4 && ma >= edge - 4) { a = cols[i]; b = cols[i + 1]; t = (edge + 4 - ma) / 8; break; }
      if (ma < edge - 4) { a = b = cols[i + 1]; }
    }
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
  }

  // Depth of field: sharp in a band around the sweet spot, softer far away, and soft again when almost too close.
  function blurAt(dz) {
    if (!blurOn) return 0;
    if (dz > FOCUS + 0.55) return Math.min(7, (dz - FOCUS - 0.55) * 2.2);
    if (dz < FOCUS - 0.4) return Math.min(12, (FOCUS - 0.4 - dz) * 22);
    return 0;
  }
  const fadeAt = (dz, near = -0.55) => Math.max(0, Math.min(1, (FAR - dz) / 2.5, (dz - near) / 0.25));

  let cam = 0;
  function project(dz) { return 1 / (1 + dz); } // scale, with depth in steps of P
  function place(el, x, y, w, h, s, o, blur, origin) {
    if (o <= 0.01) { if (el.style.display !== "none") el.style.display = "none"; return false; }
    el.style.display = "block";
    el.style.width = `${w}px`; el.style.height = `${h}px`;
    el.style.transform = `translate3d(${x - w / 2}px, ${y - (origin === "top" ? 0 : h)}px, 0) scale(${s})`;
    el.style.opacity = o.toFixed(3);
    const f = blur > 0.25 ? `blur(${(Math.round(blur * 2) / 2)}px)` : "none";
    if (el._f !== f) { el.style.filter = f; el._f = f; }
    return true;
  }

  function draw() {
    cam = teaser ? teaserCam : Math.max(0, (scrollY - top0) / (P * speed));
    const horizon = H * 0.42, eye = H * 0.36;
    const stage = $("stage"); stage.style.setProperty("--horizon", `${(horizon / H * 100).toFixed(1)}%`);
    const ma = maAt(cam + FOCUS), tint = tintAt(ma);
    stage.style.setProperty("--tint", tint);
    $("year").textContent = Math.round(ma);
    $("per").textContent = (PERIODS.find(p => ma <= p.start + .01 && ma >= p.end) || PERIODS[0]).name;
    $("now").style.top = `${railPos(ma)}%`;
    const here = items.reduce((a, b) => Math.abs(b.z - cam - FOCUS) < Math.abs(a.z - cam - FOCUS) ? b : a);
    for (const it of items) {
      if (!it.bar) it.bar = $("rail").querySelector(`[data-z="${it.z}"]`);
      const f = Math.max(0, Math.min(1, (it.d.start - ma) / (it.d.start - it.d.end)));
      if (it._f !== f) { it.bar.style.setProperty("--f", `${(f * 100).toFixed(1)}%`); it._f = f; }
      it.bar.classList.toggle("is-alive", ma <= it.d.start && ma >= it.d.end);
      it.bar.classList.toggle("is-here", it === here && Math.abs(it.z - cam - FOCUS) < 0.9);
    }
    $("start").style.opacity = teaser ? 1 : Math.max(0, 1 - cam * 1.4);
    const narrow = W < 700;

    // Dinosaurs
    let cardShown = 0;
    for (const it of items) {
      const dz = it.z - cam;
      if (dz > FAR + 1.5 || dz < -0.9) { it.el.style.display = "none"; continue; }
      if (!it.img.src) it.img.src = ART(it.d.id);
      const s = project(dz);
      let h = H * 0.38 * it.size, w = h * it.aspect;
      const maxW = (narrow ? 0.86 : 0.44) * W; if (w > maxW) { w = maxW; h = w / it.aspect; }
      const x = W / 2 + laneX(it, narrow) * s;
      const y = horizon + eye * s;
      place(it.el, x, y, w, h, s, fadeAt(dz), blurAt(dz));
      // Words come in as the animal gets close, and leave before it gets too close to read.
      const words = Math.max(0, Math.min(1, (dz - FOCUS + 0.44) / 0.22, (2.6 - dz) / 0.8));
      cardShown = Math.max(cardShown, words);
      if (it._w !== words) { it.card.style.opacity = words.toFixed(2); it.card.style.visibility = words < .02 ? "hidden" : "visible"; it._w = words; }
      it.el.style.zIndex = Math.round(1000 - dz * 100);
    }
    // Moments float overhead, then pass above you.
    for (const mo of moments) {
      const dz = mo.z - cam, s = project(dz);
      if (dz > FAR || dz < -0.4) { mo.el.style.display = "none"; continue; }
      const y = horizon - H * (narrow ? 0.12 : 0.2) * s;
      place(mo.el, W / 2, y, 360, 120, s * (narrow ? 0.8 : 1), fadeAt(dz, -0.4) * Math.max(0, Math.min(1, (dz + 0.28) / 0.3)) * (narrow ? 1 - cardShown : 1), // on phones they'd sit on top of a card, so they step aside
         dz > 0 ? blurAt(dz) * 0.8 : 0, "top");
      mo.el.style.zIndex = Math.round(1000 - dz * 100);
    }
    // Plants
    for (const pl of plants) {
      const dz = pl.z - cam;
      if (!plantsOn || dz > FAR || dz < -0.75) { pl.el.style.display = "none"; continue; }
      const s = project(dz), h = H * pl.h, w = h * 0.8;
      place(pl.el, W / 2 + pl.side * W * pl.x * s, horizon + eye * s, w, h, s, fadeAt(dz, -0.75) * 0.95, 0);
      pl.el.style.zIndex = Math.round(1000 - dz * 100);
    }
    // The asteroid: it shows up far off in the sky while T. rex is still coming toward you, behind everything,
    // and falls toward the horizon. When it lands, the light washes everything out.
    const dzR = Z_END - cam;
    const rex = items[items.length - 1], from = rex.z - FOCUS - 1.3, impact = Z_END - 0.45;
    const t = Math.max(0, Math.min(1, (cam - from) / (impact - from)));
    drawMeteor(t, horizon, narrow);
    const boom = Math.max(0, Math.min(1, (cam - impact) / 0.3));
    $("flash").style.opacity = (boom * 0.92).toFixed(3);
    $("end").style.opacity = Math.max(0, Math.min(1, (cam - impact - 0.15) / 0.35));

    // The ground: a road to the horizon, with a mark every million years and a number every ten.
    const g = $("ground").getContext("2d");
    g.clearRect(0, 0, W, H);
    g.strokeStyle = "#000"; g.fillStyle = "#000";
    g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, horizon); g.lineTo(W / 2, H); g.stroke();
    g.font = `900 13px gotham, Archivo, sans-serif`; g.textBaseline = "middle";
    const top = Math.floor(maAt(cam - 0.9)), bottom = Math.ceil(maAt(cam + FAR));
    for (let m = top; m >= bottom; m--) {
      const dz = zAt(m) - cam; if (dz < -0.9 || dz > FAR) continue;
      const s = project(dz), y = horizon + eye * s; if (y > H + 20) continue;
      const big = m % 10 === 0, mid5 = m % 5 === 0, half = (big ? 70 : mid5 ? 40 : 16) * s;
      g.globalAlpha = Math.min(1, fadeAt(dz, -0.9)) * (big ? 1 : 0.55);
      g.lineWidth = Math.max(1, (big ? 4 : 2) * s);
      g.beginPath(); g.moveTo(W / 2 - half, y); g.lineTo(W / 2 + half, y); g.stroke();
      if (big && s > 0.12) { g.font = `900 ${Math.round(Math.min(40, 13 * s * 1.6))}px gotham, Archivo, sans-serif`; g.fillText(String(m), W / 2 + half + 10 * s, y); }
    }
    g.globalAlpha = 1;

    // Each dinosaur's lifespan, as a quiet line on the ground. Only the animals alive around now get one: it appears
    // just before the animal does, runs under you while it's alive, and fades once it's gone.
    for (const it of items) {
      let a = zAt(it.d.start) - cam, b = zAt(it.d.end) - cam;
      const show = Math.max(0, Math.min(1, 1 - (a - FOCUS) / 1.2, 1 - (FOCUS - b) / 0.5));
      if (show <= 0.01 || b < -0.85) continue;
      const cutA = a < -0.85, cutB = b > FAR;
      a = Math.max(a, -0.85); b = Math.min(b, FAR);
      const X = laneX(it, narrow), half = narrow ? 2 : 2.5;
      const sA = project(a), sB = project(b);
      const pt = (s, k) => [W / 2 + (X + k * half) * s, horizon + eye * s];
      g.globalAlpha = 0.85 * show; g.fillStyle = periodOf(it.d).color;
      g.beginPath();
      g.moveTo(...pt(sA, -1)); g.lineTo(...pt(sA, 1)); g.lineTo(...pt(sB, 1)); g.lineTo(...pt(sB, -1)); g.closePath(); g.fill();
      // A small round end where it stops, so you can see how much longer it has.
      if (!cutB) { const [x, y] = pt(sB, 0); g.beginPath(); g.ellipse(x, y, half * 2.4 * sB, half * 1.1 * sB, 0, 0, Math.PI * 2); g.fill(); }
    }
    g.globalAlpha = 1;
  }

  // A rock with a glowing front, a plasma halo and a long burning trail, drawn fresh each frame.
  const ROCK = Array.from({ length: 22 }, (_, i) => 0.78 + 0.22 * Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1));
  function drawMeteor(t, horizon, narrow) {
    const g = $("meteor").getContext("2d");
    g.clearRect(0, 0, W, H);
    if (t <= 0) return;
    const e = t * t * (3 - 2 * t);                                     // ease in and out
    // It comes in from the upper right, toward T. rex, and lands on the horizon just behind it.
    const rexX = W / 2 + laneX(items[items.length - 1], narrow);
    const sx = W * 0.95, sy = -H * 0.03, ex = rexX + W * 0.04, ey = horizon;
    const x = sx + (ex - sx) * e, y = sy + (ey - sy) * e;
    const dx = ex - sx, dy = ey - sy, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len; // direction of travel
    const r = 3 + Math.pow(t, 2.2) * H * 0.07;                         // grows as it gets closer
    const heat = 0.55 + 0.45 * t, fade = Math.min(1, t * 6);
    g.save(); g.globalAlpha = fade;

    // Smoke left behind, then the burning trail.
    const tail = r * 18 + W * 0.35 * t, X0 = x, Y0 = y;
    const streak = (w0, color0, color1, length, back = 0) => {
      const x = X0 - ux * back, y = Y0 - uy * back;
      const tx = x - ux * length, ty = y - uy * length, nx = -uy, ny = ux;
      const grad = g.createLinearGradient(x, y, tx, ty); grad.addColorStop(0, color0); grad.addColorStop(1, color1);
      g.fillStyle = grad; g.beginPath();
      g.moveTo(x + nx * w0, y + ny * w0); g.lineTo(tx, ty); g.lineTo(x - nx * w0, y - ny * w0);
      g.arc(x, y, w0, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false); g.fill();
    };
    g.filter = `blur(${Math.max(1, r * 0.45).toFixed(1)}px)`;   // soft edges, like hot gas
    streak(r * 2.2, "rgba(90,80,72,.26)", "rgba(90,80,72,0)", tail * 1.15, r * 2.5);
    g.globalCompositeOperation = "lighter";
    streak(r * 1.9, `rgba(232,115,80,${0.55 * heat})`, "rgba(232,115,80,0)", tail);
    streak(r * 1.15, `rgba(240,166,47,${0.75 * heat})`, "rgba(240,166,47,0)", tail * 0.7);
    streak(r * 0.55, `rgba(255,248,220,${0.9 * heat})`, "rgba(255,248,220,0)", tail * 0.4);

    g.filter = "none";
    // Halo of glowing air pushed ahead of the rock.
    const halo = g.createRadialGradient(x + ux * r * .3, y + uy * r * .3, r * 0.3, x, y, r * 4.2);
    halo.addColorStop(0, `rgba(255,250,230,${0.95 * heat})`); halo.addColorStop(0.3, `rgba(255,214,140,${0.55 * heat})`);
    halo.addColorStop(0.65, `rgba(240,140,60,${0.2 * heat})`); halo.addColorStop(1, "rgba(240,140,60,0)");
    g.fillStyle = halo; g.beginPath(); g.arc(x, y, r * 4.2, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "source-over";

    // The rock itself: lumpy, dark, lit hot on its leading face.
    g.beginPath();
    ROCK.forEach((k, i) => { const a = i / ROCK.length * Math.PI * 2, px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k * 0.9; i ? g.lineTo(px, py) : g.moveTo(px, py); });
    g.closePath();
    const body = g.createRadialGradient(x + ux * r * 0.5, y + uy * r * 0.5, r * 0.1, x, y, r * 1.1);
    body.addColorStop(0, "#fff1c4"); body.addColorStop(0.28, "#f0a62f"); body.addColorStop(0.55, "#6b4630"); body.addColorStop(1, "#211913");
    g.fillStyle = body; g.fill();
    g.restore();
  }

  // ── Scrolling ─────────────────────────────────────────────
  let queued = false, settleTimer = 0, touching = false;
  const frame = () => { queued = false; draw(); };
  if (!teaser) addEventListener("scroll", () => {
    // Past the flight, nothing here needs drawing.
    if (scrollY > top0 + section.offsetHeight + 50 && cam > Z_END + 1) return;
    if (!queued) { queued = true; requestAnimationFrame(frame); }
    clearTimeout(settleTimer); settleTimer = setTimeout(settle, 170);
  }, { passive: true });
  for (const t of ["wheel", "keydown"]) addEventListener(t, () => { jumpTo = null; }, { passive: true });
  addEventListener("touchstart", () => { touching = true; jumpTo = null; clearTimeout(settleTimer); }, { passive: true });
  addEventListener("touchend", () => { touching = false; clearTimeout(settleTimer); settleTimer = setTimeout(settle, 220); }, { passive: true });
  // When you stop near a dinosaur, drift the last little way so it sits in the sweet spot. In long gaps, nothing pulls.
  function settle() {
    if (teaser) return;
    if (jumpTo !== null) { if (Math.abs(scrollY - jumpTo) > 3) return; jumpTo = null; }
    if (!settleOn || touching || cam <= 0.05 || cam > Z_END - 1) return;
    const near = items.map(it => ({ it, d: it.z - FOCUS - cam })).sort((a, b) => Math.abs(a.d) - Math.abs(b.d))[0];
    if (near && Math.abs(near.d) < 0.42 && Math.abs(near.d) > 0.01) scrollTo({ top: scrollFor(near.it.z - FOCUS), behavior: "smooth" });
  }
  // Phones change height as the address bar slides away; only start over for a real change of size.
  let lastW = 0, lastH = 0;
  addEventListener("resize", () => {
    const w = $("stage").clientWidth, h = $("stage").clientHeight;
    if (w === lastW && Math.abs(h - lastH) < 150) return;
    const at = cam; lastW = w; lastH = h; size(); if (at > 0) scrollTo(0, scrollFor(at));
  });
  lastW = $("stage").clientWidth; lastH = $("stage").clientHeight;
  if ($("t-blur")) {
    $("t-blur").onchange = e => { blurOn = e.target.checked; draw(); };
    $("t-plants").onchange = e => { plantsOn = e.target.checked; draw(); };
    $("t-settle").onchange = e => { settleOn = e.target.checked; };
    $("t-speed").oninput = e => { const at = cam; speed = Number(e.target.value); size(); scrollTo(0, scrollFor(at)); };
  }
  // Fonts arrive after the first drawing; draw again so the numbers on the ground use them.
  document.fonts && document.fonts.ready.then(draw);
  size();
  // A link like timemachine.html#stegosaurus starts the flight right in front of that dinosaur.
  const asked = !teaser && items.find(it => `#${it.d.id}` === location.hash);
  if (asked) { history.scrollRestoration = "manual"; scrollTo({ top: scrollFor(asked.z - FOCUS), behavior: "instant" }); }
  // The homepage scene glides a little way forward when it first comes into view, then holds still.
  if (teaser && !calm) {
    let t0 = null;
    const glide = now => { t0 ??= now; const t = Math.min(1, (now - t0) / 4200); teaserCam = TEASER_TO * (1 - Math.pow(1 - t, 3)); draw(); if (t < 1) requestAnimationFrame(glide); };
    new IntersectionObserver((seen, io) => { if (seen[0].isIntersecting) { io.disconnect(); requestAnimationFrame(glide); } }, { threshold: 0.3 }).observe(section);
  } else if (teaser) { teaserCam = TEASER_TO; draw(); }
})();
