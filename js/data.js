// ─────────────────────────────────────────────────────────────
// All the site's content lives here. To add a dinosaur, copy one
// entry in DINOS, change the values, and save. Pages update by themselves.
// Ages are in millions of years ago (Ma) and are approximate.
// ─────────────────────────────────────────────────────────────

const PERIODS = [
  {
    id: "triassic", name: "Triassic", start: 251.9, end: 201.4, color: "#e87350",
    blurb: "All the land was joined into one giant supercontinent called Pangaea. It was hot and dry. Dinosaurs were brand new, and most were small."
  },
  {
    id: "jurassic", name: "Jurassic", start: 201.4, end: 145, color: "#7aa557",
    blurb: "Pangaea was splitting apart. The world was warm and wet, with forests of ferns and conifer trees. Giant long-necked sauropods roamed."
  },
  {
    id: "cretaceous", name: "Cretaceous", start: 145, end: 66, color: "#f0a62f",
    blurb: "The continents drifted toward where they are today and the first flowers bloomed. It ended when a huge asteroid hit Earth 66 million years ago."
  }
];

// A simple family tree. Each dinosaur below points at one of the
// bottom-level groups with its `group` field.
const FAMILY_TREE = {
  id: "dinosauria", name: "Dinosaurs", children: [
    {
      id: "saurischia", name: "Saurischians", note: "\"lizard-hipped\"", children: [
        { id: "early", name: "Early dinosaurs", note: "the very first dinosaurs; scientists still debate where they fit" },
        { id: "theropoda", name: "Theropods", note: "walked on two legs, mostly meat-eaters. Birds are theropods!" },
        { id: "sauropodomorpha", name: "Sauropods & relatives", note: "long necks, plant-eaters" }
      ]
    },
    {
      id: "ornithischia", name: "Ornithischians", note: "\"bird-hipped\" plant-eaters. Oddly, birds came from the other branch", children: [
        { id: "thyreophora", name: "Armored dinosaurs", note: "plates, spikes and armor" },
        { id: "ornithopoda", name: "Ornithopods", note: "beaked plant-eaters, including duck-bills" },
        { id: "marginocephalia", name: "Horns, frills & domes", note: "horned and dome-headed dinosaurs" }
      ]
    }
  ]
};

const DIETS = {
  herbivore: { label: "Plant-eater" },
  carnivore: { label: "Meat-eater" },
  piscivore: { label: "Fish-eater" },
  omnivore:  { label: "Plants & meat" }
};

// body: which placeholder silhouette to draw — "biped", "longneck" or "quad"
const DINOS = [
  {
    id: "eoraptor", name: "Eoraptor", say: "EE-oh-RAP-tor", meaning: "dawn plunderer",
    start: 231, end: 228, group: "early", diet: "omnivore", body: "biped",
    lengthM: 1, weightKg: 10, found: "Argentina", continents: ["South America"],
    fact: "One of the very first dinosaurs. It lived when dinosaurs were still small and rare.",
    about: "A small, quick two-legged hunter from the Valley of the Moon in Argentina, where some of the oldest dinosaurs are found. Its teeth came in two kinds, curved blades and leaf shapes, so it probably ate both small animals and plants. Scientists still argue about where it sits on the family tree."
  },
  {
    id: "herrerasaurus", name: "Herrerasaurus", say: "herr-AIR-uh-SORE-us", meaning: "Herrera's lizard",
    start: 231, end: 229, group: "early", diet: "carnivore", body: "biped",
    lengthM: 4.5, weightKg: 250, found: "Argentina", continents: ["South America"],
    fact: "It's named after Victorino Herrera, the goat herder who found its bones.",
    about: "One of the first big meat-eating dinosaurs, and the top hunter of its valley in Argentina. It had a long, narrow skull, sharp serrated teeth, and a jaw with an extra joint that helped it grip struggling prey. It probably hunted the stocky plant-eating reptiles that lived alongside it."
  },
  {
    id: "coelophysis", name: "Coelophysis", say: "SEE-low-FYE-sis", meaning: "hollow form",
    start: 215, end: 208, group: "theropoda", diet: "carnivore", body: "biped",
    lengthM: 3, weightKg: 20, found: "New Mexico & Arizona, USA", continents: ["North America"],
    fact: "Hundreds of Coelophysis skeletons were found together at Ghost Ranch in New Mexico.",
    about: "A slim, fast hunter about 3 meters (10 feet) long, but lighter than a ten-year-old. It had a long neck, a narrow snout full of small, sharp teeth, and hollow bones, which is what its name means. It probably ate lizards, small reptiles and fish. It is the state fossil of New Mexico."
  },
  {
    id: "plateosaurus", name: "Plateosaurus", say: "PLAT-ee-oh-SORE-us", meaning: "broad lizard",
    start: 214, end: 204, group: "sauropodomorpha", diet: "herbivore", body: "biped",
    lengthM: 8, weightKg: 700, found: "Germany, Switzerland & France", continents: ["Europe"],
    fact: "An early cousin of the giant sauropods. It walked on two legs and grabbed plants with its clawed hands.",
    about: "One of the first really big dinosaurs, and one of the best known: so many got stuck in mud that whole skeletons are common in Germany and Switzerland. It had a small head, a long neck and leaf-shaped teeth for stripping plants. Its family would later grow into the giant long-necks."
  },
  {
    id: "dilophosaurus", name: "Dilophosaurus", say: "dye-LOFF-oh-SORE-us", meaning: "two-crested lizard",
    start: 196, end: 184, group: "theropoda", diet: "carnivore", body: "biped",
    lengthM: 7, weightKg: 400, found: "Arizona, USA", continents: ["North America"],
    fact: "In the movies it spits venom and has a neck frill, but there's no evidence for either!",
    about: "The biggest hunter of its time in North America, about as long as a car and a half. Two thin bony crests ran along the top of its head, probably for showing off rather than fighting. Its first bones were found in 1942 on the Navajo Nation in Arizona."
  },
  {
    id: "stegosaurus", name: "Stegosaurus", say: "STEG-oh-SORE-us", meaning: "roof lizard",
    start: 155, end: 145, group: "thyreophora", diet: "herbivore", body: "quad",
    lengthM: 9, weightKg: 5000, found: "Western USA & Portugal", continents: ["North America", "Europe"],
    fact: "The spikes on its tail are nicknamed the \"thagomizer\", a name that started as a joke in a cartoon.",
    about: "A slow plant-eater with two rows of tall, flat plates along its back. The plates may have helped it look bigger, attract a mate, or warm up in the sun. Its head was tiny for its body, and it most likely ate ferns and other low plants."
  },
  {
    id: "allosaurus", name: "Allosaurus", say: "AL-oh-SORE-us", meaning: "different lizard",
    start: 155, end: 145, group: "theropoda", diet: "carnivore", body: "biped",
    lengthM: 9.5, weightKg: 2000, found: "Western USA & Portugal", continents: ["North America", "Europe"],
    fact: "The top predator of the Jurassic. It probably hunted Stegosaurus.",
    about: "The most common big hunter of the Late Jurassic in North America. It had a large, light skull, sharp serrated teeth and three strong claws on each hand. More than 40 were found in a single quarry in Utah, so we know it better than almost any other big meat-eater."
  },
  {
    id: "brachiosaurus", name: "Brachiosaurus", say: "BRAK-ee-oh-SORE-us", meaning: "arm lizard",
    start: 154, end: 150, group: "sauropodomorpha", diet: "herbivore", body: "longneck",
    lengthM: 22, weightKg: 40000, found: "Colorado & Utah, USA", continents: ["North America"],
    fact: "Its front legs were longer than its back legs, so it stood tall like a giraffe.",
    about: "A giant long-neck that could reach leaves about 9 meters (30 feet) up, higher than a three-story building. It held its neck high, like a giraffe, and ate from the tops of trees that other plant-eaters couldn’t reach. Its fossils are rare: only a few skeletons have ever been found."
  },
  {
    id: "diplodocus", name: "Diplodocus", say: "dih-PLOD-oh-kus", meaning: "double beam",
    start: 154, end: 152, group: "sauropodomorpha", diet: "herbivore", body: "longneck",
    lengthM: 26, weightKg: 15000, found: "Western USA", continents: ["North America"],
    fact: "Its tail was so long that some scientists think it could crack it like a whip.",
    about: "One of the longest dinosaurs, though slim for its size. It held its neck out low, sweeping across the ground to eat ferns and low plants, and its peg-like teeth stripped leaves off branches like a comb. Copies of one skeleton, nicknamed Dippy, stand in museums around the world."
  },
  {
    id: "archaeopteryx", name: "Archaeopteryx", say: "ar-kee-OP-ter-iks", meaning: "ancient wing",
    start: 149, end: 148, group: "theropoda", diet: "carnivore", dietNote: "insects and small animals", body: "biped",
    lengthM: 0.5, weightKg: 1, found: "Germany", continents: ["Europe"],
    fact: "It had feathers and wings like a bird, but teeth and a long bony tail like a dinosaur.",
    about: "About the size of a crow, it lived on islands in a warm, shallow sea that once covered southern Germany. Its first skeleton was found in 1861, just after Darwin’s book on evolution came out, and it became one of the first signs that birds came from reptiles. It could probably fly, at least in short bursts."
  },
  {
    id: "iguanodon", name: "Iguanodon", say: "ig-WAH-no-don", meaning: "iguana tooth",
    start: 126, end: 122, group: "ornithopoda", diet: "herbivore", body: "biped",
    lengthM: 10, weightKg: 3500, found: "Western Europe", continents: ["Europe"],
    fact: "Scientists first put its thumb spike on its nose, like a horn!",
    about: "One of the very first dinosaurs ever named, in 1825, from teeth that looked like a giant iguana’s. It was a big plant-eater that could walk on two legs or four. In 1878, miners in Belgium found more than 30 skeletons together deep in a coal mine."
  },
  {
    id: "spinosaurus", name: "Spinosaurus", say: "SPY-no-SORE-us", meaning: "spine lizard",
    start: 100, end: 94, group: "theropoda", diet: "piscivore", body: "biped",
    lengthM: 14, weightKg: 7000, found: "Northern Africa", continents: ["Africa"],
    fact: "Longer than T.\u00a0rex! It spent lots of time in rivers, hunting giant fish.",
    about: "A huge hunter with a sail on its back made of spines up to 1.6 meters (5 feet) tall, and a long, narrow snout like a crocodile’s. Its bones were dense, which may have helped it stay underwater. The first skeleton ever found was destroyed in a bombing raid during World War II."
  },
  {
    id: "argentinosaurus", name: "Argentinosaurus", say: "ar-jen-TEEN-oh-SORE-us", meaning: "Argentina lizard",
    start: 97, end: 93, group: "sauropodomorpha", diet: "herbivore", body: "longneck",
    lengthM: 35, weightKg: 70000, found: "Argentina", continents: ["South America"],
    fact: "One of the biggest animals ever to walk on land. A single bone from its back was as tall as a grown-up.",
    about: "A titanosaur, the last and largest group of long-necked dinosaurs. Only a few bones have been found, from its back, hips and legs, so scientists work out its size by comparing it with relatives. The first bone was found in 1987 by a rancher, who thought it was a piece of petrified wood."
  },
  {
    id: "parasaurolophus", name: "Parasaurolophus", say: "PAR-uh-sore-OL-off-us", meaning: "near crested lizard",
    start: 77, end: 73, group: "ornithopoda", diet: "herbivore", body: "biped",
    lengthM: 9.5, weightKg: 2500, found: "Western USA & Canada", continents: ["North America"],
    fact: "Its long hollow crest may have worked like a trumpet, making loud honking calls.",
    about: "A duck-billed dinosaur that ate plants with a beak at the front and hundreds of grinding teeth at the back. It could walk on two legs or four, and it probably lived in herds. Its crest was a curved tube of bone that ran back from its nose, longer than a person’s arm."
  },
  {
    id: "velociraptor", name: "Velociraptor", say: "veh-LOSS-ih-RAP-tor", meaning: "swift thief",
    start: 75, end: 71, group: "theropoda", diet: "carnivore", body: "biped",
    lengthM: 2, weightKg: 15, found: "Mongolia & China", continents: ["Asia"],
    fact: "The real Velociraptor was about the size of a turkey and covered in feathers.",
    about: "A quick, feathered hunter from the deserts of Mongolia, with a big curved claw on each foot. Bumps on its arm bones show where long feathers were attached, though it was too heavy to fly. One famous fossil caught it in a fight with a Protoceratops, the two locked together."
  },
  {
    id: "ankylosaurus", name: "Ankylosaurus", say: "an-KYE-loh-SORE-us", meaning: "fused lizard",
    start: 68, end: 66, group: "thyreophora", diet: "herbivore", body: "quad",
    lengthM: 8, weightKg: 6000, found: "Montana, USA & Canada", continents: ["North America"],
    fact: "Its tail ended in a heavy bony club it could swing at attackers.",
    about: "A low, wide plant-eater built like a tank. Bony plates covered its back, sides and head, set so close together they worked like a shell. It ate low plants with a small beak. Despite how famous it is, only a few partial skeletons have ever been found."
  },
  {
    id: "pachycephalosaurus", name: "Pachycephalosaurus", say: "PAK-ee-SEF-uh-loh-SORE-us", meaning: "thick-headed lizard",
    start: 68, end: 66, group: "marginocephalia", diet: "herbivore", body: "biped",
    lengthM: 4.5, weightKg: 450, found: "Montana & South Dakota, USA", continents: ["North America"],
    fact: "The dome on top of its skull was up to 25 cm (10 inches) thick.",
    about: "A two-legged plant-eater with a domed skull ringed with bony knobs and spikes. Scientists still argue about whether rivals butted heads, or used the dome for showing off. Most of what we know comes from skulls, because the rest of its skeleton is rarely found."
  },
  {
    id: "triceratops", name: "Triceratops", say: "try-SAIR-uh-tops", meaning: "three-horned face",
    start: 68, end: 66, group: "marginocephalia", diet: "herbivore", body: "quad",
    lengthM: 9, weightKg: 9000, found: "Western USA & Canada", continents: ["North America"],
    fact: "Triceratops lived at the same time and place as T.\u00a0rex, which probably hunted it.",
    about: "One of the last dinosaurs, and one of the most common big animals of its time in North America. It had a sharp beak for cutting tough plants, two long horns above its eyes, a short one on its nose, and a wide bony frill. The frill may have been for showing off, or for protection."
  },
  {
    id: "dakotaraptor", name: "Dakotaraptor", say: "dah-KOH-tuh-RAP-tor", meaning: "Dakota thief",
    start: 67, end: 66, group: "theropoda", diet: "carnivore", body: "biped",
    lengthM: 5.5, weightKg: 300, found: "South Dakota, USA", continents: ["North America"],
    fact: "A raptor as long as a car, it hunted alongside T.\u00a0rex. Bumps on its arm bone show where big feathers grew.",
    about: "One of the biggest raptors ever found, from the forests and river plains of what is now South Dakota in the last million years before the asteroid. It was fast and long-legged, with a large sickle claw on each foot. It probably hunted smaller dinosaurs, and maybe the young of bigger ones."
  },
  {
    id: "tyrannosaurus", name: "Tyrannosaurus rex", say: "tie-RAN-oh-SORE-us rex", meaning: "tyrant lizard king",
    start: 68, end: 66, group: "theropoda", diet: "carnivore", body: "biped",
    lengthM: 12, weightKg: 8000, found: "Western USA & Canada", continents: ["North America"],
    fact: "T.\u00a0rex lived closer in time to us than to Stegosaurus!",
    about: "One of the biggest meat-eaters ever to walk on land, with the strongest bite of any land animal we know. Its arms were small, with two fingers each, but its huge head, sharp sense of smell and forward-facing eyes made it a powerful hunter. Sue, the most complete skeleton, is in Chicago."
  }
];

// ── The homepage timeline ────────────────────────────────────
// Things that happened between the dinosaurs. ma: millions of years ago (approximate).
const MOMENTS = [
  { ma: 228, name: "First pterosaurs", text: "Flying reptiles take to the air. They’re cousins of the dinosaurs, not dinosaurs." },
  { ma: 225, name: "First mammals", text: "Tiny, furry and about the size of a shrew. Most came out at night." },
  { ma: 201.4, name: "Mass extinction", text: "Huge volcanic eruptions changed the climate. Many rivals died out, and dinosaurs took over." },
  { ma: 180, name: "Pangaea splits", text: "The supercontinent breaks apart, and the Atlantic Ocean begins to open." },
  { ma: 150, name: "First birds", text: "Feathered dinosaurs take flight. Birds are the dinosaurs still alive today." },
  { ma: 130, name: "First flowers", text: "Flowering plants appear. Before this, there were no flowers anywhere." },
  { ma: 100, name: "First bees", text: "Bees appear with the new flowers. The oldest one we know of was trapped in amber." },
  { ma: 70, name: "First grasses", text: "Grass appears. Scientists found it in fossilized dinosaur dung." }
];

// Earth's average surface temperature, °C, roughly (after Scotese and others, 2021). Today it's about 15 °C.
const CLIMATE = [[252, 32], [248, 30], [240, 26], [232, 27], [225, 25], [215, 24], [205, 24], [201, 26], [195, 22], [183, 26], [175, 22], [165, 21], [155, 22], [145, 21], [137, 19], [125, 22], [115, 21], [105, 24], [94, 28], [85, 25], [75, 22], [66, 21]];

// The finer divisions of each period (International Chronostratigraphic Chart). [name, start, end] in millions of years ago.
const EPOCHS = [["Early Triassic", 251.9, 247.2], ["Middle Triassic", 247.2, 237], ["Late Triassic", 237, 201.4],
  ["Early Jurassic", 201.4, 174.7], ["Middle Jurassic", 174.7, 161.5], ["Late Jurassic", 161.5, 145],
  ["Early Cretaceous", 145, 100.5], ["Late Cretaceous", 100.5, 66]];
const STAGES = [["Induan", 251.9, 251.2], ["Olenekian", 251.2, 247.2], ["Anisian", 247.2, 242], ["Ladinian", 242, 237], ["Carnian", 237, 227], ["Norian", 227, 208.5], ["Rhaetian", 208.5, 201.4],
  ["Hettangian", 201.4, 199.5], ["Sinemurian", 199.5, 192.9], ["Pliensbachian", 192.9, 184.2], ["Toarcian", 184.2, 174.7], ["Aalenian", 174.7, 170.9], ["Bajocian", 170.9, 168.2], ["Bathonian", 168.2, 165.3], ["Callovian", 165.3, 161.5], ["Oxfordian", 161.5, 154.8], ["Kimmeridgian", 154.8, 149.2], ["Tithonian", 149.2, 145],
  ["Berriasian", 145, 139.8], ["Valanginian", 139.8, 132.6], ["Hauterivian", 132.6, 125.8], ["Barremian", 125.8, 121.4], ["Aptian", 121.4, 113.2], ["Albian", 113.2, 100.5], ["Cenomanian", 100.5, 93.9], ["Turonian", 93.9, 89.8], ["Coniacian", 89.8, 86.3], ["Santonian", 86.3, 83.6], ["Campanian", 83.6, 72.1], ["Maastrichtian", 72.1, 66]];
