// state.js — the whole game state in one plain object, plus item definitions
// and the checkpoint export code. No storage APIs: checkpoints live in memory
// and the export code is the player's to keep.

export const ITEMS = {
  spectacles: { name: "Bram's spectacles", look: "Round brass spectacles, one arm bent. Bram is lost without them." },
  rope:       { name: "Coil of rope",     look: "Good tarred rope. Every harbour problem is half rope." },
  rag:        { name: "Clean rag",        look: "A soft linen rag, kept for polishing glass." },
  brassKey:   { name: "Brass key",        look: "The workshop key. Heavy, warm from Bram's pocket." },
  oilCan:     { name: "Oil can",          look: "A tin oil can with a long spout." },
  crank:      { name: "Crank handle",     look: "The lamp's turning crank. Square socket, worn smooth." },
  matches:    { name: "Box of matches",   look: "Storm matches. They will light in a gale, the box promises." },
  prism:      { name: "Glass prism",      look: "A spare lens prism, clear as spring water. It splits lamplight into a beam." },
  oiledRag:   { name: "Oiled rag",        look: "The rag, soaked in lamp oil. It will lift soot off glass." },
};

export function freshState() {
  return {
    scene: "dock",            // dock | workshop | lamp
    verb: "use",              // use | look | talk
    selected: null,           // inventory item id held in the cursor, or null
    inventory: [],            // item ids, in pickup order
    flags: {
      metBram: false, specsGiven: false, workshopOpen: false,
      oilFilled: false, gearOiled: false, prismTaken: false,
      chartRead: false, lensClean: false, prismIn: false,
      lampLit: false, crankFitted: false, won: false,
      bramThanks: false, boatTied: false,
    },
    miraX: 430, miraTargetX: 430, miraFace: 1,
    hintsUsed: 0, clicks: 0, startedAt: Date.now(),
  };
}

export function has(state, item) { return state.inventory.includes(item); }

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function take(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}

// The next sensible step, for the objective line and the hint button. The
// puzzle chain is linear enough that one honest sentence always helps.
export function nextStep(state) {
  const f = state.flags;
  if (f.won) return "The ship is safe. Gullrock shines again.";
  if (!f.metBram) return "Talk to Bram, then find what he has lost.";
  if (!f.specsGiven && !has(state, "spectacles"))
    return "Find Bram's spectacles on the harbour bench.";
  if (!f.specsGiven) return "Give Bram his spectacles back.";
  if (!f.workshopOpen) return "Unlock the lighthouse workshop with the brass key.";
  if (!has(state, "oilCan") && !f.gearOiled) return "Search the workshop for tools and oil.";
  if (!f.oilFilled && !f.gearOiled) return "Fill the oil can at the barrel in the workshop.";
  if (!f.gearOiled) return "Something in the workshop is jammed dry. Oil it.";
  if (!f.prismTaken) return "The oiled gear opened something. Look inside.";
  if (!f.lensClean) return "The lamp lens is sooted black. Clean it with something oiled.";
  if (!f.prismIn) return "Fit the spare prism into the cleaned lens.";
  if (!f.lampLit) return "Light the lamp burner.";
  if (!f.crankFitted) return "Fit the crank so the beam can turn.";
  return "Turn the crank and swing the beam out to sea.";
}

// Checkpoint code: flags + inventory + scene as compact JSON in base64, with
// a prefix so a stray paste is recognised and refused politely.
export function exportCode(state) {
  const slim = {
    s: state.scene, i: state.inventory, f: state.flags,
    h: state.hintsUsed, c: state.clicks,
  };
  return "GULLROCK1." + btoa(JSON.stringify(slim));
}

export function importCode(state, code) {
  try {
    const text = code.trim();
    if (!text.startsWith("GULLROCK1.")) return false;
    const slim = JSON.parse(atob(text.slice("GULLROCK1.".length)));
    if (!["dock", "workshop", "lamp"].includes(slim.s)) return false;
    if (!Array.isArray(slim.i) || !slim.i.every((i) => ITEMS[i])) return false;
    state.scene = slim.s;
    state.inventory = slim.i;
    state.flags = { ...freshState().flags, ...slim.f };
    state.hintsUsed = slim.h | 0;
    state.clicks = slim.c | 0;
    state.selected = null;
    state.miraX = state.miraTargetX = 640;
    return true;
  } catch {
    return false;
  }
}
