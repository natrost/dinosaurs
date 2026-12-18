// A reversible scroll-driven deck. Time is interpolated between chronologically sorted cards;
// extra space between distant dates is compressed so long gaps don't feel empty.
(() => {
  const $ = id => document.getElementById("time-" + id);
  const section = $("flight"), stage = $("stage"), world = $("world");
  if (!section || !stage || !world) return;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const mid = d => (d.start + d.end) / 2;
  const period = ma => PERIODS.find(p => ma <= p.start + .1 && ma >= p.end) || PERIODS[0];
  const eventType = m => m.name === "Mass extinction" ? "extinction" : m.name === "Pangaea splits" ? "world" :
    /flowers|grasses/i.test(m.name) ? "botany" : "evolution";
  const events = MOMENTS.map(m => ({ ...m, type: eventType(m) }));
  events.push({ ma: 145, name: "The Cretaceous begins", text: PERIODS[2].blurb, type: "period" });
  const deck = [
    { ma: 252, name: "The age of dinosaurs", text: "Travel 186 million years through Earth's past. Scroll to meet the dinosaurs and discover the events that changed their world.", type: "intro" },
    ...DINOS.map(d => ({ ma: mid(d), name: d.name, type: "dino", d })),
    ...events,
    { ma: 66, name: "The end of an era", text: "An asteroid struck Earth, ending the age of non-avian dinosaurs. Birds are the dinosaurs that survive today.", type: "extinction", ending: true }
  ].sort((a, b) => b.ma - a.ma);
  // Each lane has a fixed focus point and a fixed travel direction.
  // Upper and lower lanes are offset to one side of the viewer, not directly in their face.
  const lanes = [
    { anchor: [-1,-.58], direction: [-1,0] },
    { anchor: [1,.58], direction: [1,0] },
    { anchor: [-.78,-1], direction: [0,-1] },
    { anchor: [.78,1], direction: [0,1] },
    { anchor: [1,-.55], direction: [1,0] },
    { anchor: [-1,.55], direction: [-1,0] },
    { anchor: [.78,-1], direction: [0,-1] },
    { anchor: [-.78,1], direction: [0,1] }
  ];
  const center = { anchor: [0,0], direction: [0,0] };
  let z = 0;
  deck.forEach((item, i) => {
    if (i) z += 1.02 + .13 * Math.sqrt(Math.max(0, deck[i-1].ma - item.ma));
    item.z = z;
    item.lane = i === 0 || i === deck.length - 1 ? center : lanes[(i-1) % lanes.length];
  });
  const end = z;
  const label = item => item.type === "dino" ? "Dinosaur" :
    ({intro:"The Mesozoic", extinction:"Mass extinction", world:"A changing Earth", botany:"Plant evolution", evolution:"Evolution", period:"New period"})[item.type];
  const art = d => HERO_ART[d.id]
    ? `<img src="${HERO_ART[d.id].src}" alt="" decoding="async" loading="lazy">`
    : silhouetteSVG(d, "#161713");
  const eventArt = item => {
    if (item.name === "First flowers") return '<img src="images/flora/magnolia.webp" alt="" loading="lazy" decoding="async">';
    if (item.name === "First birds") {
      const d = DINOS.find(d => d.id === "archaeopteryx");
      if (d) return art(d);
    }
    return "";
  };
  function cardHTML(item) {
    const p = item.d ? periodOf(item.d) : period(item.ma);
    const ma = item.d ? `${item.d.start}–${item.d.end} Ma` : `${item.ma} Ma`;
    const head = `<div class="tc-meta"><span>${label(item)}</span><span>${ma}</span></div>`;
    if (item.d) {
      const d = item.d;
      return `<a class="tc-card tc-dino" href="dino.html?id=${d.id}" style="--accent:${p.color}">${head}
          <div class="tc-art"><div class="tc-disc"></div>${art(d)}</div>
          <div class="tc-copy"><h2>${d.name}</h2><p>${d.fact}</p>
          <div class="tc-bottom"><span>${DIETS[d.diet].label} · ${d.lengthM} m long</span><span class="tc-arrow" aria-hidden="true">↗</span></div></div></a>`;
    }
    const image = eventArt(item);
    const action = item.ending ? '<a class="tc-action" href="dinos.html">Meet the dinosaurs ↗</a>' : "";
    return `<article class="tc-card tc-event tc-${item.type}${image ? " has-art" : ""}" style="--accent:${p.color}">${head}
      <div class="tc-event-visual" aria-hidden="true"><span>${item.ma}</span>${image}</div>
      <div class="tc-copy"><h2>${item.name}</h2><p>${item.text}</p>${action}</div></article>`;
  }
  // A semantic, static deck is the reduced-motion experience and stays usable if motion is changed.
  $("list-grid").innerHTML = deck.map(item => `<div class="tc-static"${item.d ? ` id="list-${item.d.id}"` : ""}>${cardHTML(item)}</div>`).join("");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) {
    const id = location.hash.slice(1);
    if (id) document.getElementById("list-" + id)?.scrollIntoView();
    return;
  }
  section.classList.add("is-enhanced");
  deck.forEach(item => {
    const el = document.createElement("div");
    el.className = "tc-slot";
    el.innerHTML = cardHTML(item);
    el.inert = true;
    el.setAttribute("aria-hidden", "true");
    world.appendChild(el);
    item.el = el;
  });

  // The scrubber is real geological time, even though scroll distance is compressed.
  const percent = ma => (252 - ma) / 186 * 100;
  $("bands").innerHTML = PERIODS.map(p => `<button type="button" style="flex:${p.start - p.end};--accent:${p.color}" data-ma="${p.start}">${p.name}</button>`).join("");
  const range = $("range"), prev = $("prev"), next = $("next");
  let W, H, top, step, cam = 0, active = -1, queued = false;
  const atScroll = value => top + clamp(value, 0, end) * step;
  function maAt(value) {
    for (let i = 1; i < deck.length; i++) {
      const a = deck[i-1], b = deck[i];
      if (value <= b.z) return a.ma + (b.ma - a.ma) * clamp((value - a.z)/(b.z - a.z));
    }
    return 66;
  }
  function zAt(ma) {
    for (let i = 1; i < deck.length; i++) {
      const a = deck[i-1], b = deck[i];
      if (ma >= b.ma) return a.z + (b.z-a.z) * clamp((a.ma-ma)/(a.ma-b.ma || 1));
    }
    return end;
  }
  function draw() {
    queued = false;
    cam = clamp((scrollY - top) / step, 0, end);
    const ma = maAt(cam), p = period(ma);
    const nearest = deck.reduce((best, item, i) =>
      Math.abs(item.z - cam) < Math.abs(deck[best].z - cam) ? i : best, 0);
    $("year").textContent = Math.round(ma);
    $("period").textContent = p.name;
    stage.style.setProperty("--accent", p.color);
    range.value = ma;
    range.setAttribute("aria-valuetext", `${Math.round(ma)} million years ago, ${p.name}`);
    range.style.setProperty("--position", percent(ma) + "%");
    if (nearest !== active) {
      active = nearest;
      $("current").textContent = deck[active].name;
      prev.disabled = active === 0;
      next.disabled = active === deck.length - 1;
    }
    const mobile = W < 700;
    // All slots share a size; read layout once before the transform writes.
    const availableX = Math.max(0, (W - deck[0].el.offsetWidth) / 2 - (mobile ? 12 : 36));
    const availableY = Math.max(0, (world.clientHeight - deck[0].el.offsetHeight) / 2 - 10);
    const laneX = Math.min(W * (mobile ? .10 : .30), availableX);
    const laneY = Math.min(H * (mobile ? .07 : .19), availableY);
    for (let i = 0; i < deck.length; i++) {
      const item = deck[i], el = item.el, dz = item.z - cam;
      // In front: grow and move past the camera. Behind: shrink, recede and blur.
      const far = dz > 7.2 || dz < -1.22;
      const focused = i === active;
      el.inert = !focused;
      el.setAttribute("aria-hidden", String(!focused));
      if (far) { el.style.visibility = "hidden"; continue; }
      const ahead = Math.max(0, dz), behind = Math.max(0, -dz);
      // Approach in perspective, then move beyond the corresponding screen edge.
      // Only the travel axis changes: vertical lanes go directly up/down,
      // horizontal lanes go directly left/right. No path reverses or crosses the viewer.
      const scale = dz >= 0 ? 1 / (1 + .60 * ahead) : 1 + .60 * behind;
      const [ax, ay] = item.lane.anchor;
      const [dx, dy] = item.lane.direction;
      const focusX = ax * laneX, focusY = ay * laneY;
      const travelX = dz >= 0 ? (scale - 1) * Math.abs(focusX) : behind * .60 * Math.abs(focusX) + behind * behind * W * .65;
      const travelY = dz >= 0 ? (scale - 1) * Math.abs(focusY) : behind * .60 * Math.abs(focusY) + behind * behind * H * .95;
      const x = focusX + dx * travelX;
      const y = focusY + dy * travelY;
      // The centered opening card passes the lens itself, so clear it before it obscures the field.
      const exitFade = item.type === "intro" ? clamp(1 - behind / .48) : clamp(1 - Math.max(0, behind - .24) / .88);
      const opacity = exitFade * clamp(1 - Math.max(0, ahead - .9) / 7.1);
      const blur = Math.min(10, Math.max(0, ahead - .36) * 1.85 + Math.max(0, behind - .38) * 4);
      el.style.visibility = "visible";
      el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px),calc(-50% + ${y.toFixed(2)}px),0) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = blur > .25 ? `blur(${blur.toFixed(1)}px)` : "none";
      el.style.zIndex = String(1000 - Math.round(dz * 100));
      el.style.pointerEvents = focused ? "auto" : "none";
    }
  }
  function size(keep = false) {
    const old = cam;
    W = stage.clientWidth; H = stage.clientHeight;
    step = Math.max(310, H * .64);
    top = section.getBoundingClientRect().top + scrollY;
    section.style.height = `${H + end * step}px`;
    if (keep && old > 0 && old < end) scrollTo(0, atScroll(old));
    draw();
  }
  function go(index) {
    const item = deck[clamp(index, 0, deck.length - 1)];
    scrollTo({top: atScroll(item.z), behavior: "smooth"});
  }
  prev.onclick = () => go(active - 1);
  next.onclick = () => go(active + 1);
  range.addEventListener("input", () => scrollTo(0, atScroll(zAt(Number(range.value)))));
  $("bands").addEventListener("click", e => {
    const button = e.target.closest("button");
    if (button) scrollTo({top:atScroll(zAt(Number(button.dataset.ma))),behavior:"smooth"});
  });
  addEventListener("scroll", () => {
    if (!queued) { queued = true; requestAnimationFrame(draw); }
  }, {passive:true});
  addEventListener("resize", () => {
    if (W !== stage.clientWidth || Math.abs(H - stage.clientHeight) > 120) size(true);
  });
  // If the preference changes during a visit, restore the static experience without trapping scroll.
  reduced.addEventListener("change", () => location.reload());
  size();
  const linked = deck.findIndex(item => item.d && "#" + item.d.id === location.hash);
  if (linked >= 0) { history.scrollRestoration = "manual"; scrollTo(0, atScroll(deck[linked].z)); draw(); }
})();
