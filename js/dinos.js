// All the dinosaurs: every one as a card, narrowed down by when they lived and what they ate.
// The choices go into the address (dinos.html?when=jurassic&ate=carnivore), so a filtered list can be shared or bookmarked.
{
const $ = id => document.getElementById(id);
const mid = d => (d.start + d.end) / 2;
const q = new URLSearchParams(location.search);
const state = {
  when: PERIODS.some(p => p.id === q.get("when")) ? q.get("when") : "all",
  ate: DIETS[q.get("ate")] ? q.get("ate") : "all",
  sort: ["old", "az", "big"].includes(q.get("sort")) ? q.get("sort") : "old"
};

// Only offer diets that some dinosaur on the site actually has.
const diets = Object.keys(DIETS).filter(k => DINOS.some(d => d.diet === k));
const button = (group, value, label, dot) =>
  `<button type="button" data-group="${group}" data-value="${value}"${dot ? ` style="--chip:${dot}"` : ""}>${dot ? "<i></i>" : ""}${label}</button>`;
$("when").innerHTML = button("when", "all", "Any time") + PERIODS.map(p => button("when", p.id, p.name, p.color)).join("");
$("ate").innerHTML = button("ate", "all", "Anything") + diets.map(k => button("ate", k, DIETS[k].label)).join("");
$("sort").value = state.sort;

const SORTS = {
  old: (a, b) => mid(b) - mid(a) || a.name.localeCompare(b.name),
  az: (a, b) => a.name.localeCompare(b.name),
  big: (a, b) => b.weightKg - a.weightKg
};

function show() {
  for (const b of document.querySelectorAll(".filter-buttons button")) b.setAttribute("aria-pressed", String(state[b.dataset.group] === b.dataset.value));
  const list = DINOS
    .filter(d => state.when === "all" || periodOf(d).id === state.when)
    .filter(d => state.ate === "all" || d.diet === state.ate)
    .sort(SORTS[state.sort]);
  $("list").innerHTML = list.map(d => dinoCard(d, `<p class="small">${fmtAgo(`${d.start}–${d.end}`)}</p>`)).join("");
  $("none").hidden = list.length > 0;
  $("count").textContent = list.length === DINOS.length ? `All ${DINOS.length} dinosaurs` : `${list.length} of ${DINOS.length} dinosaurs`;
  renderTimeline($("timeline"), list.length ? list.slice().sort(SORTS.old) : []);
  // Keep the address in step, without adding a history entry for every click.
  const p = new URLSearchParams();
  if (state.when !== "all") p.set("when", state.when);
  if (state.ate !== "all") p.set("ate", state.ate);
  if (state.sort !== "old") p.set("sort", state.sort);
  history.replaceState(null, "", p.size ? `?${p}` : location.pathname);
}

document.querySelector(".filters").addEventListener("click", e => {
  const b = e.target.closest("button[data-group]");
  if (!b) return;
  state[b.dataset.group] = b.dataset.value;
  show();
});
$("sort").addEventListener("change", e => { state.sort = e.target.value; show(); });
$("reset").addEventListener("click", () => { state.when = state.ate = "all"; show(); });
show();
}
