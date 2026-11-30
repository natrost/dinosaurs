// The homepage. The flight through time at the top is in fly.js, and the dig is in bones.js.

// ── Keep exploring ───────────────────────────────────────────
document.getElementById("door-compare").innerHTML = ["triceratops", "tyrannosaurus"].map(id => silhouetteSVG(findDino(id), "var(--ink)")).join("");
