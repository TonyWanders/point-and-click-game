// main.js — boot, input, walking, dialogue queue and the DOM around the
// canvas (objective line, verbs, inventory strip, checkpoints, ending).
// Scene art lives in paint.js, puzzles in story.js, state in state.js.

import { freshState, ITEMS, nextStep, exportCode, importCode } from "./state.js";
import { hotspotsFor, actOn, useItemOn, combineItems, hint } from "./story.js";
import { paintScene, drawItemIconAt } from "./paint.js";
import { playSound, setMuted, isMuted } from "./audio.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const hoverLabel = document.getElementById("hoverlabel");
const speakerEl = document.getElementById("speaker");
const lineEl = document.getElementById("line");
const moreEl = document.getElementById("more");
const objectiveEl = document.getElementById("objective");
const inventoryEl = document.getElementById("inventory");

let state = freshState();
let dialogue = [];        // queued [speaker, text] lines
let dialogueDone = null;  // callback after the last line
let pending = null;       // action to run when Mira arrives at walkX
let hoverId = null;
let showLabels = false;   // screenshot mode labels every hotspot
const checkpoints = [null, null, null];

// The api story.js calls back through.
const api = {
  say(lines, done) {
    dialogue = lines.slice();
    dialogueDone = done || null;
    showLine();
  },
  sound: playSound,
  goto(scene, x) {
    state.scene = scene;
    state.miraX = state.miraTargetX = x;
    hoverId = null;
    refresh();
  },
  win() {
    const mins = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
    document.getElementById("endingtext").textContent =
      "The beam sweeps the channel, the mail ship answers with her lamp and " +
      "turns for deep water. Below, Bram laughs through the rain. " +
      "\"Keeper,\" he calls up. This time, Mira does not correct him.";
    document.getElementById("endingstats").textContent =
      `The night took ${state.clicks} clicks, ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"} ` +
      `and about ${mins} minute${mins === 1 ? "" : "s"}. Gullrock shines again.`;
    document.getElementById("ending").classList.remove("hidden");
    refresh();
  },
};

function showLine() {
  if (!dialogue.length) { moreEl.textContent = ""; return; }
  const [who, text] = dialogue[0];
  speakerEl.textContent = who;
  lineEl.textContent = text;
  moreEl.textContent = dialogue.length > 1 ? "click to continue ▸" : "";
}

function advanceDialogue() {
  if (!dialogue.length) return false;
  dialogue.shift();
  playSound("click");
  if (dialogue.length) { showLine(); return true; }
  moreEl.textContent = "";
  const done = dialogueDone;
  dialogueDone = null;
  if (done) done();
  refresh();
  return true;
}

function refresh() {
  objectiveEl.textContent = "Goal: " + nextStep(state);
  renderInventory();
  document.querySelectorAll(".verb").forEach((b) =>
    b.classList.toggle("on", b.dataset.verb === state.verb));
}

function renderInventory() {
  inventoryEl.innerHTML = "";
  if (!state.inventory.length) {
    const empty = document.createElement("div");
    empty.id = "emptyinv";
    empty.textContent = "Inventory is empty. Click things in the scene to pick them up.";
    inventoryEl.appendChild(empty);
    return;
  }
  for (const id of state.inventory) {
    const slot = document.createElement("button");
    slot.className = "slot" + (state.selected === id ? " sel" : "");
    slot.title = ITEMS[id].name;
    const icon = document.createElement("canvas");
    icon.width = 72; icon.height = 48;
    drawItemIconAt(icon.getContext("2d"), id, 36, 25, 1.05);
    const label = document.createElement("span");
    label.textContent = id === "oilCan" && state.flags.oilFilled ? "Oil can (full)" : ITEMS[id].name;
    slot.append(icon, label);
    slot.addEventListener("click", () => clickItem(id));
    inventoryEl.appendChild(slot);
  }
}

function clickItem(id) {
  if (dialogue.length > 1) return;
  state.clicks += 1;
  playSound("click");
  if (state.selected && state.selected !== id) {
    const other = state.selected;
    state.selected = null;
    combineItems(state, other, id, api);
  } else if (state.selected === id) {
    state.selected = null;
    api.say([["MIRA", ITEMS[id].look]]);
  } else {
    state.selected = id;
    speakerEl.textContent = "MIRA";
    lineEl.textContent = `${ITEMS[id].name} in hand. Click a hotspot to use it, another object to combine, or itself to look.`;
    moreEl.textContent = "";
  }
  refresh();
}

function scenePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (600 / rect.height),
    px: event.clientX - rect.left,
    py: event.clientY - rect.top,
  };
}

function spotAt(x, y) {
  // Smallest matching hotspot wins, so the drawer beats the gear machine.
  return hotspotsFor(state)
    .filter((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h)
    .sort((a, b) => a.w * a.h - b.w * b.h)[0] || null;
}

canvas.addEventListener("mousemove", (event) => {
  const p = scenePoint(event);
  const spot = spotAt(p.x, p.y);
  hoverId = spot ? spot.id : null;
  canvas.style.cursor = spot ? "pointer" : "crosshair";
  if (spot) {
    hoverLabel.style.display = "block";
    hoverLabel.style.left = p.px + "px";
    hoverLabel.style.top = p.py + "px";
    hoverLabel.textContent = state.selected
      ? `Use ${ITEMS[state.selected].name} on ${spot.label}`
      : `${state.verb === "look" ? "Look at" : state.verb === "talk" ? "Talk to" : "Use"}: ${spot.label}`;
  } else {
    hoverLabel.style.display = "none";
  }
});
canvas.addEventListener("mouseleave", () => { hoverId = null; hoverLabel.style.display = "none"; });

canvas.addEventListener("click", (event) => {
  if (dialogue.length > 1 || (dialogue.length === 1 && dialogueDone)) {
    advanceDialogue();
    return;
  }
  dialogue = [];
  state.clicks += 1;
  const p = scenePoint(event);
  const spot = spotAt(p.x, p.y);
  if (!spot) {
    state.miraTargetX = Math.max(90, Math.min(1190, p.x));
    state.miraFace = state.miraTargetX >= state.miraX ? 1 : -1;
    pending = null;
    playSound("click");
    return;
  }
  state.miraTargetX = spot.walkX;
  state.miraFace = spot.walkX >= state.miraX ? 1 : -1;
  pending = () => {
    if (state.selected) {
      const item = state.selected;
      state.selected = null;
      useItemOn(state, item, spot.id, api);
    } else if (state.verb === "talk" && spot.id !== "bram") {
      api.say([["MIRA", "Talking to the furniture won't light the lamp. Bram, though, always answers."]]);
    } else {
      actOn(state, spot.id, api);
    }
    refresh();
  };
  playSound("click");
});

document.getElementById("dialogue").addEventListener("click", advanceDialogue);
document.querySelectorAll(".verb").forEach((b) =>
  b.addEventListener("click", () => { state.verb = b.dataset.verb; playSound("click"); refresh(); }));
document.getElementById("hintbtn").addEventListener("click", () => { hint(state, api); refresh(); });
document.getElementById("mutebtn").addEventListener("click", (e) => {
  setMuted(!isMuted());
  e.target.textContent = isMuted() ? "Sound: off" : "Sound: on";
});
document.getElementById("helpbtn").addEventListener("click", () =>
  document.getElementById("title").classList.remove("hidden"));
document.getElementById("startbtn").addEventListener("click", () => {
  document.getElementById("title").classList.add("hidden");
  playSound("click");
  if (!state.flags.metBram && state.scene === "dock") {
    api.say([
      ["THE NIGHT", "Rain, a dark lighthouse, and a mail ship feeling for the channel."],
      ["MIRA", "Bram's hurt his ankle and the lamp is out. Talk to him first — he knows this rock."],
    ]);
  }
});
document.getElementById("againbtn").addEventListener("click", () => {
  state = freshState();
  dialogue = []; pending = null;
  document.getElementById("ending").classList.add("hidden");
  speakerEl.textContent = "MIRA";
  lineEl.textContent = "The lamp is out. The ship is coming. One thing at a time, Mira.";
  refresh();
});

// Checkpoints: three in-memory slots plus a portable export code.
const savePanel = document.getElementById("savepanel");
function renderSlots() {
  const row = document.getElementById("slotrow");
  row.innerHTML = "";
  checkpoints.forEach((code, i) => {
    const save = document.createElement("button");
    save.className = "tbtn";
    save.textContent = `Save checkpoint ${i + 1}`;
    save.addEventListener("click", () => { checkpoints[i] = exportCode(state); renderSlots(); });
    const load = document.createElement("button");
    load.className = "tbtn";
    load.textContent = code ? `Restore ${i + 1}` : `Slot ${i + 1} empty`;
    load.disabled = !code;
    load.addEventListener("click", () => {
      if (importCode(state, checkpoints[i])) { savePanel.classList.add("hidden"); refresh(); }
    });
    row.append(save, load);
  });
}
document.getElementById("savebtn").addEventListener("click", () => {
  renderSlots();
  savePanel.classList.remove("hidden");
});
document.getElementById("closesave").addEventListener("click", () => savePanel.classList.add("hidden"));
document.getElementById("exportbtn").addEventListener("click", () => {
  document.getElementById("savecode").value = exportCode(state);
});
document.getElementById("importbtn").addEventListener("click", () => {
  const code = document.getElementById("savecode").value;
  if (importCode(state, code)) {
    savePanel.classList.add("hidden");
    api.say([["MIRA", "Back where I left off. Oil, glass and fire."]]);
    refresh();
  } else {
    api.say([["MIRA", "That code doesn't read like a Gullrock checkpoint. Check it and try again."]]);
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "h" || event.key === "H") { hint(state, api); refresh(); }
  else if (event.key === "m" || event.key === "M") document.getElementById("mutebtn").click();
  else if (event.key === "Escape") { state.selected = null; savePanel.classList.add("hidden"); refresh(); }
  else if (event.key === " ") { event.preventDefault(); advanceDialogue(); }
  else if (event.key === "1") { state.verb = "use"; refresh(); }
  else if (event.key === "2") { state.verb = "look"; refresh(); }
  else if (event.key === "3") { state.verb = "talk"; refresh(); }
});

// Screenshot presets (?shot=1..4): real game states, rendered by the game's
// own code, with hotspot labels shown so each frame reads at a glance.
function applyShot(shot) {
  showLabels = true;
  document.getElementById("title").classList.add("hidden");
  const f = state.flags;
  if (shot === "1") {
    state.inventory = ["rope", "rag"];
    state.miraX = state.miraTargetX = 540;
    f.metBram = true;
    api.say([["BRAM THE KEEPER", "My spectacles, Mira — on the bench where I mended the net. Fetch them and the workshop key is yours."]]);
  } else if (shot === "2") {
    state.scene = "workshop";
    state.inventory = ["brassKey", "oilCan", "matches", "crank"];
    state.miraX = state.miraTargetX = 620;
    Object.assign(f, { metBram: true, specsGiven: true, workshopOpen: true, oilFilled: true, chartRead: true });
    api.say([["MIRA", "Oil along every tooth of that jammed gear... and whatever it guards is mine."]]);
  } else if (shot === "3") {
    state.scene = "lamp";
    state.inventory = ["brassKey", "matches"];
    state.miraX = state.miraTargetX = 470;
    Object.assign(f, { metBram: true, specsGiven: true, workshopOpen: true, oilFilled: true, gearOiled: true, prismTaken: true, lensClean: true, prismIn: true });
    api.say([["MIRA", "Lens clean, prism seated. Now fire, then turning — hold on out there."]]);
  } else if (shot === "4") {
    state.scene = "lamp";
    state.inventory = ["brassKey", "matches"];
    state.miraX = state.miraTargetX = 880;
    Object.assign(f, { metBram: true, specsGiven: true, workshopOpen: true, oilFilled: true, gearOiled: true, prismTaken: true, lensClean: true, prismIn: true, lampLit: true, crankFitted: true, won: true });
    api.say([["BRAM THE KEEPER", "The ship's answering with her lamp. You lit Gullrock, keeper."]]);
  }
  refresh();
}
const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShot(shot);

// Main loop: Mira walks toward her target, then the pending action fires.
let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  const dx = state.miraTargetX - state.miraX;
  if (Math.abs(dx) > 3) {
    const step = Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.46);
    state.miraX += step;
    state.miraFace = dx > 0 ? 1 : -1;
  } else if (pending) {
    const action = pending;
    pending = null;
    action();
  }
  paintScene(ctx, state, now, hotspotsFor(state), hoverId, showLabels);
  requestAnimationFrame(frame);
}
refresh();
requestAnimationFrame(frame);
