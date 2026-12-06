// story.js — scenes, hotspots, dialogue and the puzzle chain.
// Chain: fetch Bram's spectacles -> brass key -> unlock workshop -> fill the
// oil can -> oil the jammed gear -> drawer prism -> oiled rag cleans the lens
// -> fit prism -> light burner -> fit and turn the crank -> beam. No step can
// be failed or used up, so there are no dead ends.

import { has, give, take, nextStep } from "./state.js";

const M = "MIRA", B = "BRAM THE KEEPER", N = "THE NIGHT";

// Hotspot rectangles in scene coordinates (1280x600). Labels are what the
// cursor shows; walkX is where Mira stands to use the thing.
export function hotspotsFor(state) {
  const f = state.flags;
  if (state.scene === "dock") {
    const spots = [
      { id: "bram", label: "Bram the keeper", x: 150, y: 300, w: 120, h: 190, walkX: 330 },
      { id: "bench", label: has(state, "spectacles") || f.specsGiven ? "Harbour bench" : "Spectacles on the bench", x: 330, y: 420, w: 190, h: 80, walkX: 420 },
      { id: "crate", label: has(state, "rag") || has(state, "oiledRag") ? "Fish crates" : "Crate with a clean rag", x: 560, y: 400, w: 170, h: 110, walkX: 640 },
      { id: "boat", label: f.boatTied ? "Tied-up rowing boat" : "Rowing boat, straining at its line", x: 790, y: 430, w: 300, h: 90, walkX: 900 },
      { id: "ship", label: "Mail ship in the storm", x: 1010, y: 170, w: 240, h: 150, walkX: 1010 },
      { id: "door", label: f.workshopOpen ? "Workshop door (open)" : "Workshop door (locked)", x: 1090, y: 300, w: 120, h: 220, walkX: 1060 },
    ];
    if (!has(state, "rope")) {
      spots.push({ id: "rope", label: "Coil of rope", x: 700, y: 470, w: 110, h: 60, walkX: 740 });
    }
    return spots;
  }
  if (state.scene === "workshop") {
    return [
      { id: "backdoor", label: "Door to the harbour", x: 40, y: 260, w: 130, h: 260, walkX: 210 },
      { id: "barrel", label: "Oil barrel", x: 240, y: 350, w: 130, h: 170, walkX: 400 },
      { id: "bench2", label: "Workbench and chart", x: 470, y: 330, w: 300, h: 160, walkX: 620 },
      { id: "gear", label: f.gearOiled ? "Gear train, turning sweetly" : "Jammed gear train", x: 830, y: 250, w: 220, h: 230, walkX: 900 },
      { id: "drawer", label: f.gearOiled ? "Open drawer" : "Stuck drawer", x: 850, y: 480, w: 180, h: 60, walkX: 900 },
      { id: "stairs", label: "Stairs up to the lamp room", x: 1100, y: 220, w: 150, h: 300, walkX: 1080 },
    ];
  }
  return [
    { id: "stairsdown", label: "Stairs down to the workshop", x: 30, y: 300, w: 140, h: 230, walkX: 220 },
    { id: "lens", label: f.prismIn ? "Lens with its prism fitted" : f.lensClean ? "Clean lens, one prism short" : "Sooted lamp lens", x: 430, y: 120, w: 420, h: 340, walkX: 640 },
    { id: "burner", label: f.lampLit ? "Burner, lit and steady" : "Lamp burner", x: 560, y: 420, w: 160, h: 90, walkX: 640 },
    { id: "socket", label: f.crankFitted ? "Crank, fitted and ready" : "Crank socket", x: 920, y: 380, w: 150, h: 130, walkX: 920 },
    { id: "logbook", label: "Keeper's logbook", x: 240, y: 430, w: 150, h: 80, walkX: 360 },
    { id: "window", label: "The ship, closer now", x: 1020, y: 90, w: 230, h: 220, walkX: 1010 },
  ];
}

function bramTalk(state, api) {
  const f = state.flags;
  if (!f.metBram) {
    f.metBram = true;
    api.say([
      [B, "Mira! Thank the tide you're here. I turned my ankle on the wet steps, and the lamp's gone out above us."],
      [M, "I can see the mail ship's lights, Bram. She's feeling for the channel."],
      [B, "Then we've no time to waste. The workshop holds everything the lamp needs, but I've lost my spectacles and can't read a label or find the keyhole."],
      [B, "I left them on the harbour bench, I think. Fetch them, and the workshop key is yours."],
    ]);
  } else if (!f.specsGiven) {
    api.say([[B, "My spectacles, Mira — on the bench, where I mended the net. Quick now, the ship won't wait."]]);
  } else if (!f.bramThanks) {
    f.bramThanks = true;
    api.say([
      [B, "You have my spectacles and my key, and you still stop to talk to an old man. Go on up, keeper."],
      [M, "Apprentice, Bram."],
      [B, "Not after tonight, if that beam lights."],
    ]);
  } else if (f.won) {
    api.say([[B, "There she goes, safe past the rocks. You lit Gullrock, Mira. I just watched."]]);
  } else {
    api.say([[B, "Oil, glass and fire, Mira. That's all a lighthouse ever asks for."]]);
  }
}

// Plain click / Use on a hotspot, with nothing selected from the inventory.
export function actOn(state, id, api) {
  const f = state.flags;
  const verb = state.verb;
  const look = (text) => api.say([[M, text]]);

  if (id === "bram") {
    if (verb === "look") return look("Bram, forty years keeper of Gullrock, sitting with his ankle up and his pride in pieces.");
    return bramTalk(state, api);
  }
  if (id === "bench") {
    if (!has(state, "spectacles") && !f.specsGiven) {
      if (verb === "look") return look("Bram's spectacles, folded on the bench beside a mended net. He'd never find them in this dark.");
      give(state, "spectacles"); api.sound("pickup");
      return api.say([[M, "Got them. Round brass spectacles, still dry under the bench's lip."]]);
    }
    return look("The harbour bench. Nets, gull feathers, and forty years of Bram's initials carved in the arm.");
  }
  if (id === "crate") {
    if (!has(state, "rag") && !has(state, "oiledRag")) {
      if (verb === "look") return look("Fish crates, and on top a clean linen rag, kept out of the rain. For polishing glass, Bram always says.");
      give(state, "rag"); api.sound("pickup");
      return api.say([[M, "A clean rag. Bram keeps these for the lens. It may earn its keep tonight."]]);
    }
    return look("Fish crates. They smell of mackerel and weather.");
  }
  if (id === "rope") {
    if (verb === "look") return look("A coil of tarred rope, ready for whatever the harbour invents.");
    give(state, "rope"); api.sound("pickup");
    return api.say([[M, "Rope. Half of every harbour problem is rope."]]);
  }
  if (id === "boat") {
    if (f.boatTied) return look("The boat rides easy now, tied fore and aft. One less worry in the storm.");
    return look("The rowing boat strains at a single frayed line. A second rope would hold her safe.");
  }
  if (id === "ship") {
    return api.say([
      [N, "Out in the rain, the mail ship's lights swing slowly toward Gullrock."],
      [M, "She's reading a dark coast where a light should be. Not for long."],
    ]);
  }
  if (id === "door") {
    if (verb === "look") return look(f.workshopOpen
      ? "The workshop door stands open, lamplight and oil smells spilling out."
      : "The workshop door, locked fast. Tools, oil and spare glass live behind it.");
    if (f.workshopOpen) return api.goto("workshop", 250);
    if (has(state, "brassKey")) return useItemOn(state, "brassKey", "door", api);
    return api.say([[M, "Locked. Bram keeps the only key, and Bram keeps his promises: spectacles first."]]);
  }

  if (id === "backdoor") {
    if (verb === "look") return look("Back out to the harbour, the rain and Bram.");
    return api.goto("dock", 1000);
  }
  if (id === "barrel") {
    if (verb === "look") return look("A barrel of lamp oil, tapped and ready. It smells of patience and soot.");
    if (has(state, "oilCan") && !f.oilFilled) return useItemOn(state, "oilCan", "barrel", api);
    return look("Lamp oil. I need something to carry it in before it does anyone good.");
  }
  if (id === "bench2") {
    if (verb === "look" || f.chartRead && has(state, "matches") && has(state, "oilCan") && has(state, "crank")) {
      return api.say([[M, "The chart is marked in Bram's hand: 'Gullrock channel, deep water to the east. Keep the beam turning.'"]]);
    }
    const found = [];
    if (!has(state, "oilCan")) { give(state, "oilCan"); found.push("an oil can"); }
    if (!has(state, "matches")) { give(state, "matches"); found.push("storm matches"); }
    if (!has(state, "crank")) { give(state, "crank"); found.push("the lamp's crank handle"); }
    f.chartRead = true;
    api.sound("pickup");
    return api.say([
      [M, `On the workbench: ${found.join(", ")}. And Bram's chart of the channel.`],
      [M, "'Deep water to the east. Keep the beam turning.' Right. Oil, glass and fire."],
    ]);
  }
  if (id === "gear") {
    if (f.gearOiled) return look("The gear train turns sweetly now, and the drawer below it stands open.");
    if (verb === "look") return look("The lamp's spare gear train, rusted stiff. Its drawer is jammed shut by the same rust.");
    if (has(state, "oilCan") && f.oilFilled) return useItemOn(state, "oilCan", "gear", api);
    return api.say([[M, "It won't budge. Dry as a bone — it wants oil before it gives up its drawer."]]);
  }
  if (id === "drawer") {
    if (!f.gearOiled) return api.say([[M, "The drawer is rusted into its frame. Free the gear train above it first."]]);
    if (!f.prismTaken) {
      if (verb === "look") return look("Inside the drawer, nested in cloth: a spare lens prism, clear as spring water.");
      f.prismTaken = true; give(state, "prism"); api.sound("pickup");
      return api.say([[M, "A spare prism for the lens. Bram keeps his spares like a squirrel keeps winter."]]);
    }
    return look("Empty now, but for cloth and the smell of oil.");
  }
  if (id === "stairs") {
    if (verb === "look") return look("Iron stairs winding up to the lamp room, where the great lens waits in the dark.");
    return api.goto("lamp", 260);
  }

  if (id === "stairsdown") {
    if (verb === "look") return look("Down to the workshop, and the harbour beyond.");
    return api.goto("workshop", 1040);
  }
  if (id === "lens") {
    if (f.prismIn) return look("The lens is whole again, prism seated, waiting only for fire and turning.");
    if (f.lensClean) return look("Clean glass, and one empty socket where a prism should sit. The beam would scatter without it.");
    return look("The great lens, sooted black from the lamp's last cough. No light would pass that. It wants cleaning with something oiled.");
  }
  if (id === "burner") {
    if (f.lampLit) return look("The burner flames steady and blue at the edges. Now it needs turning.");
    if (verb === "look") return look("The lamp burner, cold. Storm matches would wake it.");
    if (has(state, "matches")) return useItemOn(state, "matches", "burner", api);
    return api.say([[M, "Cold. I need matches — there should be some in the workshop."]]);
  }
  if (id === "socket") {
    if (f.crankFitted) {
      if (verb === "look") return look("The crank sits in its socket, ready to turn the beam out to sea.");
      return turnCrank(state, api);
    }
    if (verb === "look") return look("The square socket that turns the lamp. It wants its crank handle.");
    if (has(state, "crank")) return useItemOn(state, "crank", "socket", api);
    return api.say([[M, "No crank, no turning beam. The handle must be in the workshop."]]);
  }
  if (id === "logbook") {
    return api.say([
      [M, "'Wind north-east, sea rising. Lamp trimmed. M. did the stairs twice and never complained.'"],
      [M, "He writes about me kindly. Let's give him a better entry for tonight."],
    ]);
  }
  if (id === "window") {
    return api.say([
      [N, "Through the lamp-room glass: the ship, closer, her lights swinging as she feels for the channel."],
      [M, "Soon, now. Hold on out there."],
    ]);
  }
}

// Inventory item used on a hotspot. Wrong pairings get a story-flavoured
// refusal and consume nothing.
export function useItemOn(state, item, id, api) {
  const f = state.flags;
  const refuse = (text) => api.say([[M, text]]);

  if (item === "spectacles" && id === "bram") {
    take(state, "spectacles");
    f.specsGiven = true;
    give(state, "brassKey");
    api.sound("success");
    return api.say([
      [M, "Your spectacles, Bram. Dry as a bone under the bench."],
      [B, "Ha! There she is — the world, back in focus. And here's my side of it: the workshop key."],
      [B, "Oil, glass and fire, Mira. Everything you need is in there. I'll keep watch on the ship."],
    ]);
  }
  if (item === "brassKey" && id === "door") {
    f.workshopOpen = true;
    api.sound("unlock");
    return api.say([
      [M, "The key turns like it was oiled yesterday. Bram does keep his tools loved."],
      [N, "The workshop door swings open on lamplight, oil and spare glass."],
    ]);
  }
  if (item === "oilCan" && id === "barrel") {
    if (f.oilFilled) return refuse("The can is already full. No sense carrying the whole barrel.");
    f.oilFilled = true; api.sound("pour");
    return api.say([[M, "Filled to the brim with lamp oil. Now, what is jammed and dry?"]]);
  }
  if (item === "oilCan" && id === "gear") {
    if (!f.oilFilled) return refuse("An empty can oils nothing. Fill it at the barrel first.");
    if (f.gearOiled) return refuse("The gears turn sweetly already. Save the oil for the lamp.");
    f.gearOiled = true; api.sound("gear");
    return api.say([
      [M, "Oil along every tooth... there. It turns!"],
      [N, "With a sigh of rust letting go, the drawer below the gear train slides open."],
    ]);
  }
  if (item === "oiledRag" && id === "lens") {
    if (f.lensClean) return refuse("The lens is clean. Any more polishing is vanity.");
    f.lensClean = true; take(state, "oiledRag"); api.sound("success");
    return api.say([
      [M, "Round and round, soot lifting into the rag... there. Clear glass."],
      [M, "One socket stands empty, though. It wants its prism."],
    ]);
  }
  if (item === "rag" && id === "lens") {
    return refuse("A dry rag just smears the soot. It wants oil in it first — oil lifts soot, Bram always says.");
  }
  if (item === "prism" && id === "lens") {
    if (!f.lensClean) return refuse("Fit a clean prism into a sooted lens and the beam still dies. Clean the glass first.");
    f.prismIn = true; take(state, "prism"); api.sound("success");
    return api.say([[M, "The prism seats with a soft click. The lens is whole. Now: fire."]]);
  }
  if (item === "matches" && id === "burner") {
    if (!f.prismIn) return refuse("Light it now and the flame just glares through a broken lens. Prism first, then fire.");
    f.lampLit = true; api.sound("flame");
    return api.say([
      [N, "A storm match flares, catches, and the burner blooms into steady flame."],
      [M, "Light! Now it only needs turning, so the beam sweeps the channel."],
    ]);
  }
  if (item === "crank" && id === "socket") {
    f.crankFitted = true; take(state, "crank"); api.sound("gear");
    return api.say([[M, "The crank fits its socket like a handshake. One turn, Mira. Make it count."]]);
  }
  if (item === "rope" && id === "boat") {
    f.boatTied = true; take(state, "rope"); api.sound("success");
    return api.say([
      [M, "A second line, fore and aft. There — she'll ride out the storm now."],
      [B, "Good seamanship. The boat thanks you, and so do I."],
    ]);
  }
  if (item === "rope" && id === "bram") return refuse("Bram needs spectacles and a lit lamp, not rope. Though he'd tie a fine knot with it.");
  if (item === "matches") return refuse("No. We light lamps tonight, not harbour furniture.");
  if (item === "oilCan" && !f.oilFilled) return refuse("The can is empty. The barrel in the workshop will fix that.");
  return refuse("That doesn't belong there. Oil, glass and fire — think like a keeper.");
}

// Two inventory items combined. The one true combination is rag + filled oil
// can; everything else is refused kindly and kept.
export function combineItems(state, a, b, api) {
  const pair = [a, b].sort().join("+");
  if (pair === "oilCan+rag") {
    if (!state.flags.oilFilled) {
      return api.say([[M, "A dry rag and an empty can. Fill the can at the oil barrel first."]]);
    }
    take(state, "rag");
    give(state, "oiledRag");
    api.sound("pour");
    return api.say([[M, "Oil worked into the linen. An oiled rag — just the thing for sooted glass."]]);
  }
  if (pair === "matches+rag" || pair === "matches+oiledRag") {
    return api.say([[M, "Absolutely not. We are saving the harbour tonight, not signalling with it."]]);
  }
  return api.say([[M, "Those two don't make anything together. Keep thinking like a keeper."]]);
}

function turnCrank(state, api) {
  const f = state.flags;
  if (!f.lampLit) {
    return api.say([[M, "Turning a dark lamp helps no one. Fire first, then turning."]]);
  }
  f.won = true;
  api.sound("beam");
  api.say([
    [N, "The crank turns, the great lens wakes, and Gullrock throws its beam out across the storm."],
    [M, "There! Sweep the channel... that's it. She sees us. She's turning for deep water."],
    [B, "Mira! The ship's answering with her lamp. You did it, keeper. You lit Gullrock."],
  ], () => api.win());
}

// Hint button: the honest next step, in Mira's voice.
export function hint(state, api) {
  state.hintsUsed += 1;
  api.say([[M, "Think, Mira. " + nextStep(state)]]);
}
