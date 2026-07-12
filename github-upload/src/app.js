const PERIODS = 7;
const GROUPS = 12;
const MISSING_ID = 43;

const groupFamilies = [
  "Mist Browsers", "Reed Nibblers", "Shade Walkers", "Mossback Foragers",
  "Copper Tuskers", "Canyon Drummers", "Lagoon Matriarchs", "Thunder Herds",
  "Saltflat Striders", "Moon Ear Listeners", "Baobab Keepers", "Starlight Migrants",
];
const habitatCycle = ["Fog Forest", "River Reedbed", "Dry Woodland", "Open Savannah", "Salt Pan", "Highland Basin", "Delta Marsh"];
const dietCycle = ["tender leaves", "reeds", "bark strips", "seed pods", "salt shrubs", "root bulbs", "water plants"];
const footCycle = ["round", "soft oval", "oval", "wide", "ridged", "broad flat", "springy"];
const socialCycle = ["mostly solitary", "pairs", "small groups", "family herds", "large herds", "chorus clans", "migrating super-herds"];
const waterCycle = ["very little", "little", "moderate", "daily", "high", "very high", "almost constant"];
const earCycle = ["tiny", "small", "medium", "large", "fan-like", "wide fan", "sail-like"];
const trunkCycle = ["short", "short-curled", "medium", "long", "long-flexible", "extra long", "looping"];
const tuskCycle = ["none", "stubby", "short", "medium", "long", "sweeping", "spiraled"];
const markerColors = ["jade", "amber", "cobalt", "rose", "violet", "teal", "gold"];

const phases = [
  { title: "Mass Only", subtitle: "Start with one measurable trait. What ordering makes sense?", reveal: ["mass"], icon: "⚖" },
  { title: "Add Trunks", subtitle: "A second trait appears. Rearrangement is allowed.", reveal: ["mass", "trunk"], icon: "⌕" },
  { title: "Add Tusks", subtitle: "Look for gradual changes and repeating resets.", reveal: ["mass", "trunk", "tusk"], icon: "◔" },
  { title: "Add Ears", subtitle: "Columns begin to feel less accidental.", reveal: ["mass", "trunk", "tusk", "ear"], icon: "◖" },
  { title: "Add Habitat", subtitle: "Ecology strengthens the pattern without naming it.", reveal: ["mass", "trunk", "tusk", "ear", "habitat", "diet"], icon: "≈" },
  { title: "Social + Water", subtitle: "Multiple properties now repeat in families.", reveal: ["mass", "trunk", "tusk", "ear", "habitat", "diet", "social", "water", "foot", "trumpet"], icon: "◌" },
  { title: "Genetic Marker", subtitle: "The hidden number explains why the pattern worked.", reveal: ["mass", "trunk", "tusk", "ear", "habitat", "diet", "social", "water", "foot", "trumpet", "marker"], icon: "⚗" },
];

const notes = [
  "Try a simple mass order. Do heavier species appear in small jumps or steady runs?",
  "When trunk length resets, that may be the start of a new row.",
  "Tusks add another repeating signal. Look for a column where the same kind of tusk returns.",
  "Ear size should make some columns feel like families, even when mass keeps changing.",
  "Habitat and diet are ecological clues. They do not replace the physical pattern; they reinforce it.",
  "Now compare water, social behavior, trumpet pitch, and foot shape. Repetition across rows is the prize.",
  "The genetic marker number is the explanation, not the starting shortcut. Check how it locks the model.",
];

const exampleMessages = [
  "Example: compare E1, E2, and E3. Their masses get a little bigger from left to right. That is the kind of smooth change scientists look for.",
  "Example: E1 has a short trunk. Later, after several cards, short trunks show up again. A repeated trait can mean a new row or a matching column.",
  "Example: if two elephants have the same kind of tusks but different masses, they may belong in the same column but different rows.",
  "Example: ears can help check your table. If one column has mostly medium ears, a tiny-ear elephant probably does not belong there.",
  "Example: habitat is a clue, not the whole answer. Two elephants can live in similar places, but still need the body-pattern clues to fit.",
  "Example: when water need, social behavior, foot shape, and trumpet sound all repeat together, you have probably found an elephant family.",
  "Example: the marker is like the final secret code. It explains the pattern you already discovered, but it was hidden while you were building the table.",
];

const stageHints = [
  "Pick four cards with close masses. Put the lightest on the left and the heaviest on the right.",
  "Look for the place where trunk length starts over. That reset may be the beginning of a new row.",
  "Choose one tusk type, like short tusks. Try stacking elephants with that tusk type in one column.",
  "Use ear size to test a column. If one card looks very different, move it and see whether the pattern improves.",
  "Now check whether neighboring cards also make sense for habitat and diet. Good rows usually change gradually, not randomly.",
  "Try reading one column from top to bottom. Do social behavior and water need feel like a repeating family?",
  "Now compare the marker numbers. They should move left to right, then continue on the next row.",
];

let phaseIndex = 0;
let draggedId = null;
let selectedId = 1;
let revealedMissing = false;
let placements = {};

function elephantFor(id) {
  const period = Math.ceil(id / GROUPS);
  const group = ((id - 1) % GROUPS) + 1;
  const cycle = (group + period - 2) % PERIODS;
  const mass = (1.4 + period * 0.48 + group * 0.16 + Math.sin(id) * 0.05).toFixed(1);
  const lifespan = 42 + period * 4 + Math.round(group * 0.9);
  const trumpet = 34 + cycle * 9 + period * 2;
  return {
    id,
    name: `${groupFamilies[group - 1]} ${period}`,
    period,
    group,
    mass: `${mass} t`,
    trunk: trunkCycle[cycle],
    tusk: tuskCycle[cycle],
    ear: earCycle[cycle],
    habitat: habitatCycle[(period + group - 2) % habitatCycle.length],
    diet: dietCycle[(group + period - 2) % dietCycle.length],
    social: socialCycle[cycle],
    water: waterCycle[cycle],
    foot: footCycle[cycle],
    trumpet: `${trumpet} Hz`,
    lifespan: `${lifespan} yr`,
    marker: `${markerColors[period - 1]}-${String(id).padStart(2, "0")}`,
  };
}

const elephants = Array.from({ length: PERIODS * GROUPS }, (_, index) => elephantFor(index + 1));
const visibleElephants = elephants.filter((elephant) => elephant.id !== MISSING_ID);
const missingElephant = elephantFor(MISSING_ID);
let bank = shuffleCards(visibleElephants.map((elephant) => elephant.id));

function shuffleCards(ids) {
  return [...ids].map((id) => ({ id, sort: Math.sin(id * 999) })).sort((a, b) => a.sort - b.sort).map(({ id }) => id);
}

function propertyRows(elephant, reveal, compact) {
  const props = [
    ["mass", "Mass", elephant.mass],
    ["trunk", "Trunk", elephant.trunk],
    ["tusk", "Tusks", elephant.tusk],
    ["ear", "Ears", elephant.ear],
    ["habitat", "Habitat", elephant.habitat],
    ["diet", "Diet", elephant.diet],
    ["social", "Social", elephant.social],
    ["water", "Water", elephant.water],
    ["foot", "Foot", elephant.foot],
    ["trumpet", "Trumpet", elephant.trumpet],
    ["marker", "Marker", elephant.marker],
  ];
  return props
    .filter(([key]) => reveal.includes(key))
    .slice(0, compact ? 3 : 12)
    .map(([, label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
    .join("");
}

function cardMarkup(id, mode = "") {
  const elephant = elephantFor(id);
  const reveal = phases[phaseIndex].reveal;
  const x = ((elephant.id - 1) % 4) * 33.333;
  const y = Math.floor(((elephant.id - 1) % 12) / 4) * 50;
  const accent = `hsl(${(elephant.group * 29 + elephant.period * 14) % 360} 64% 44%)`;
  const compact = mode.includes("compact");
  return `
    <article class="elephant-card ${mode} ${selectedId === id ? "selected" : ""}" style="--sprite-x:${x}%;--sprite-y:${y}%;--accent:${accent}" draggable="true" data-card="${id}">
      <div class="portrait"></div>
      <div class="card-body">
        <div class="card-title"><strong>${elephant.name}</strong><span>E${elephant.id}</span></div>
        <dl class="props">${propertyRows(elephant, reveal, compact)}</dl>
      </div>
    </article>
  `;
}

function render() {
  const phase = phases[phaseIndex];
  document.querySelector(".phase-icon").textContent = phase.icon;
  document.getElementById("round-label").textContent = `Round ${phaseIndex + 1} of ${phases.length}`;
  document.getElementById("phase-title").textContent = phase.title;
  document.getElementById("phase-subtitle").textContent = phase.subtitle;
  document.getElementById("research-note").textContent = notes[phaseIndex];
  document.getElementById("marker-meter").hidden = phaseIndex !== phases.length - 1;

  renderPhases();
  renderBank();
  renderTable();
  renderInspector();
  updateMeters();
  wireCards();
  wireHelper();
}

function renderPhases() {
  const strip = document.getElementById("phase-strip");
  strip.innerHTML = phases.map((phase, index) => `
    <button class="phase ${index === phaseIndex ? "active" : ""}" data-phase="${index}" title="${phase.title}">
      <span>${phase.icon}</span><span>${index + 1}</span>
    </button>
  `).join("");
  strip.querySelectorAll("[data-phase]").forEach((button) => {
    button.addEventListener("click", () => {
      phaseIndex = Number(button.dataset.phase);
      render();
    });
  });
}

function renderBank() {
  document.getElementById("deck-count").textContent = `${bank.length} cards`;
  document.getElementById("card-bank").innerHTML = bank.map((id) => cardMarkup(id)).join("");
}

function renderTable() {
  document.getElementById("table-labels").innerHTML = Array.from({ length: GROUPS }, (_, index) => `<span>Family ${index + 1}</span>`).join("");
  document.getElementById("periodic-table").innerHTML = Array.from({ length: PERIODS * GROUPS }, (_, slot) => {
    const id = placements[slot];
    const isMissing = slot + 1 === MISSING_ID;
    let content = '<span class="drop-hint">drop</span>';
    if (id) content = cardMarkup(id, "compact");
    if (!id && isMissing) {
      content = revealedMissing
        ? cardMarkup(MISSING_ID, "compact")
        : '<div class="missing-card"><span>⌕</span><strong>Missing Elephant</strong><span>Predict before reveal</span></div>';
    }
    return `<div class="slot ${isMissing ? "missing-slot" : ""}" data-slot="${slot}"><span class="slot-index">${Math.floor(slot / GROUPS) + 1}.${(slot % GROUPS) + 1}</span>${content}</div>`;
  }).join("");
  document.querySelectorAll("[data-slot]").forEach((slot) => {
    slot.addEventListener("dragover", (event) => event.preventDefault());
    slot.addEventListener("drop", () => {
      if (draggedId) placeCard(Number(slot.dataset.slot), draggedId);
    });
  });
}

function renderInspector() {
  document.getElementById("selected-card").innerHTML = cardMarkup(selectedId, "large");
  if (revealedMissing) {
    document.getElementById("missing-answer").hidden = false;
    document.getElementById("missing-answer").innerHTML = `<strong>${missingElephant.name}</strong><span>${missingElephant.mass}, ${missingElephant.tusk} tusks, ${missingElephant.habitat}, ${missingElephant.diet}, ${missingElephant.lifespan}</span>`;
  }
}

function updateMeters() {
  const placedCount = Object.keys(placements).length;
  const correctCount = Object.entries(placements).filter(([slot, id]) => Number(slot) + 1 === Number(id)).length;
  let groups = 0;
  let rows = 0;
  for (let groupIndex = 0; groupIndex < GROUPS; groupIndex += 1) {
    const placed = Array.from({ length: PERIODS }, (_, periodIndex) => placements[periodIndex * GROUPS + groupIndex]).filter(Boolean);
    if (placed.length > 1 && new Set(placed.map((id) => elephantFor(id).group)).size === 1) groups += 1;
  }
  for (let periodIndex = 0; periodIndex < PERIODS; periodIndex += 1) {
    const placed = Array.from({ length: GROUPS }, (_, groupIndex) => placements[periodIndex * GROUPS + groupIndex]).filter(Boolean);
    if (placed.length >= 4 && placed.every((id, idx, arr) => idx === 0 || id > arr[idx - 1])) rows += 1;
  }
  document.getElementById("placed-meter").textContent = `${placedCount}/83 placed`;
  document.getElementById("column-meter").textContent = `${groups} repeating columns`;
  document.getElementById("row-meter").textContent = `${rows} smooth rows`;
  document.getElementById("marker-meter").textContent = `${correctCount}/83 exact marker order`;
}

function currentProgressHint() {
  const placedCount = Object.keys(placements).length;
  const selected = elephantFor(selectedId);
  if (placedCount === 0) {
    return `Try dragging ${selected.name} into any empty square. You can move it later. Scientists revise their models.`;
  }
  if (placedCount < 6) {
    return "Nice start. Add a few more elephants that share one visible clue, then compare what changes and what repeats.";
  }
  const misplaced = Object.entries(placements).find(([slot, id]) => Number(slot) + 1 !== Number(id));
  if (misplaced) {
    const [slot, id] = misplaced;
    const elephant = elephantFor(Number(id));
    const row = Math.floor(Number(slot) / GROUPS) + 1;
    const column = (Number(slot) % GROUPS) + 1;
    return `${elephant.name} is in row ${row}, family ${column}. Check its neighbors. Do their clues change smoothly, or does this card feel like it starts a different pattern?`;
  }
  if (placedCount < visibleElephants.length) {
    return "Your placed cards are making a strong pattern. Keep extending the row left to right before starting the next row.";
  }
  return "Your table is complete except the missing elephant. Use the cards around the empty square to predict its mass, tusks, habitat, diet, and lifespan.";
}

function showHelperMessage(message) {
  document.getElementById("helper-message").textContent = message;
}

function wireHelper() {
  const hintButton = document.getElementById("hint-button");
  const exampleButton = document.getElementById("example-button");
  hintButton.onclick = () => showHelperMessage(currentProgressHint());
  exampleButton.onclick = () => showHelperMessage(exampleMessages[phaseIndex]);
}

function wireCards() {
  document.querySelectorAll("[data-card]").forEach((card) => {
    const id = Number(card.dataset.card);
    card.addEventListener("dragstart", () => { draggedId = id; });
    card.addEventListener("click", () => { selectedId = id; render(); });
    card.addEventListener("dblclick", () => returnToBank(id));
  });
}

function placeCard(slot, id) {
  if (id === MISSING_ID) return;
  const previousSlot = Object.entries(placements).find(([, cardId]) => Number(cardId) === id)?.[0];
  const displaced = placements[slot];
  if (previousSlot !== undefined) delete placements[previousSlot];
  placements[slot] = id;
  if (displaced && previousSlot !== undefined) placements[previousSlot] = displaced;
  bank = bank.filter((cardId) => cardId !== id);
  selectedId = id;
  render();
}

function returnToBank(id) {
  const previousSlot = Object.entries(placements).find(([, cardId]) => Number(cardId) === id)?.[0];
  if (previousSlot !== undefined) delete placements[previousSlot];
  if (!bank.includes(id) && id !== MISSING_ID) bank.push(id);
  render();
}

document.getElementById("shuffle-button").addEventListener("click", () => {
  bank = shuffleCards(bank);
  render();
});

document.getElementById("reset-button").addEventListener("click", () => {
  placements = {};
  bank = shuffleCards(visibleElephants.map((elephant) => elephant.id));
  selectedId = 1;
  revealedMissing = false;
  document.getElementById("missing-answer").hidden = true;
  render();
});

document.getElementById("model-button").addEventListener("click", () => {
  placements = {};
  visibleElephants.forEach((elephant) => { placements[elephant.id - 1] = elephant.id; });
  bank = [];
  selectedId = MISSING_ID - 1;
  render();
});

document.getElementById("reveal-missing").addEventListener("click", () => {
  revealMissingElephant();
});

function revealMissingElephant() {
  revealedMissing = true;
  selectedId = MISSING_ID;
  render();
}

window.revealMissingElephant = revealMissingElephant;

render();
