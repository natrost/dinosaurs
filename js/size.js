// People for the size charts, and the "How tall are you?" box.
const PERSON_RATIO = { adult: 204 / 640, kid: 114 / 371 };
const ADULT_M = 1.75;
const BUS_M = { length: 12, height: 3.2 };

// Side views, drawn facing right. span: how much ground it covers for each meter of length along the body.
const SIZE_ART = {
  eoraptor: { src: "images/side/eoraptor.webp", w: 1200, h: 481, span: .96 },
  herrerasaurus: { src: "images/side/herrerasaurus.webp", w: 1200, h: 457, span: .96 },
  coelophysis: { src: "images/side/coelophysis.webp", w: 1200, h: 389, span: .96 },
  dilophosaurus: { src: "images/side/dilophosaurus.webp", w: 1200, h: 516, span: .96 },
  stegosaurus: { src: "images/side/stegosaurus.webp", w: 1200, h: 580, span: .96 },
  allosaurus: { src: "images/side/allosaurus.webp", w: 1200, h: 524, span: .96 },
  brachiosaurus: { src: "images/side/brachiosaurus.webp", w: 1200, h: 807, span: .96 },
  plateosaurus: { src: "images/side/plateosaurus.webp", w: 1200, h: 545, span: .96 },
  diplodocus: { src: "images/side/diplodocus.webp", w: 1200, h: 240, span: .96 },
  archaeopteryx: { src: "images/side/archaeopteryx.webp", w: 1200, h: 579, span: .96 },
  iguanodon: { src: "images/side/iguanodon.webp", w: 1200, h: 504, span: .96 },
  parasaurolophus: { src: "images/side/parasaurolophus.webp", w: 1200, h: 500, span: .96 },
  spinosaurus: { src: "images/side/spinosaurus.webp", w: 1200, h: 543, span: .96 },
  velociraptor: { src: "images/side/velociraptor.webp", w: 1200, h: 608, span: .96 },
  ankylosaurus: { src: "images/side/ankylosaurus.webp", w: 1200, h: 410, span: .96 },
  pachycephalosaurus: { src: "images/side/pachycephalosaurus.webp", w: 1200, h: 571, span: .96 },
  triceratops: { src: "images/side/triceratops.webp", w: 1200, h: 608, span: .96 },
  tyrannosaurus: { src: "images/side/tyrannosaurus.webp", w: 1200, h: 526, span: .96 },
  dakotaraptor: { src: "images/side/dakotaraptor.webp", w: 1200, h: 580, span: .96 },
  argentinosaurus: { src: "images/side/argentinosaurus.webp", w: 1200, h: 386, span: .96 }
};
function sizeArt(d, color) {
  const art = SIZE_ART[d.id];
  if (!art) return silhouetteOf(d, color);
  const h = (art.h / art.w) * 100;
  return { real: true, h, span: art.span, shape: `<image href="${art.src}" width="100" height="${h}" preserveAspectRatio="none"/>` };
}

function personSVG(x, ground, heightM, cls) {
  const width = PERSON_RATIO[cls] * heightM;
  const file = cls === "adult" ? "adult" : "child";
  return `<image class="${cls}" href="images/size/${file}.webp" x="${x}" y="${ground - heightM}" width="${width}" height="${heightM}" preserveAspectRatio="none"/>`;
}

let kidHeight = 48;
try {
  const saved = Number(localStorage.getItem("dino-kid-height-in"));
  if (Number.isInteger(saved) && saved >= 24 && saved <= 90) kidHeight = saved;
} catch {}
function getKidInches() { return kidHeight; }

function fmtHeight(m) {
  const inches = Math.round(m * 39.37);
  return `${Math.round(m * 100) / 100} m (${Math.floor(inches / 12)} ft ${inches % 12} in)`;
}

function heightFormHTML() {
  const inches = getKidInches();
  return `
    <form class="height-form" onsubmit="return false">
      How tall are you?
      <input id="ft" type="number" min="2" max="7" step="1" required value="${Math.floor(inches / 12)}" aria-label="Your height, feet"> ft
      <input id="in" type="number" min="0" max="11" step="1" required value="${inches % 12}" aria-label="Your height, inches"> in
      <span id="height-error" class="small" role="status" hidden>Enter a height from 2 ft to 7 ft 6 in, using whole numbers.</span>
    </form>`;
}

// Saves the height on this device and calls onChange when it's a sensible number.
function startHeightForm(onChange) {
  const ft = document.getElementById("ft"), inch = document.getElementById("in");
  const update = () => {
    const f = Number(ft.value), n = Number(inch.value), total = f * 12 + n;
    const valid = ft.value !== "" && inch.value !== "" && Number.isInteger(f) && Number.isInteger(n) && f >= 2 && f <= 7 && n >= 0 && n <= 11 && total <= 90;
    const error = document.getElementById("height-error");
    error.hidden = valid;
    ft.setAttribute("aria-invalid", String(!valid));
    inch.setAttribute("aria-invalid", String(!valid));
    if (!valid) return;
    kidHeight = total;
    try { localStorage.setItem("dino-kid-height-in", String(total)); } catch {}
    onChange();
  };
  ft.addEventListener("input", update);
  inch.addEventListener("input", update);
}
