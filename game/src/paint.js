// paint.js — every pixel is drawn in code on a 1280x600 canvas: three painted
// scenes (storm harbour, workshop, lamp room), the two characters, hotspot
// markers and inventory icons. No image files, no external assets.

function seeded(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); if (fill) c.fillStyle = fill; c.fill();
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function sky(c, top, mid, low) {
  const g = c.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  c.fillStyle = g; c.fillRect(0, 0, 1280, 600);
}
function starsAndMoon(c, t) {
  for (let i = 0; i < 130; i++) {
    const x = seeded(i) * 1280, y = seeded(i + 500) * 300;
    c.fillStyle = `rgba(255,244,214,${0.25 + 0.55 * Math.abs(Math.sin(t / 900 + i))})`;
    c.fillRect(x, y, 2, 2);
  }
  glow(c, 1120, 84, 130, "rgba(255,238,190,0.35)");
  c.fillStyle = "#f6ead0"; c.beginPath(); c.arc(1120, 84, 38, 0, 7); c.fill();
  c.fillStyle = "rgba(190,175,145,0.5)";
  c.beginPath(); c.arc(1106, 72, 8, 0, 7); c.arc(1132, 96, 6, 0, 7); c.fill();
  c.fillStyle = "rgba(24,32,58,0.75)";
  for (let i = 0; i < 6; i++) {
    const x = ((seeded(i + 9) * 1400 + t / 90) % 1500) - 120, y = 36 + seeded(i + 30) * 110;
    c.beginPath(); c.ellipse(x, y, 130, 24, 0, 0, 7); c.ellipse(x + 70, y + 10, 90, 18, 0, 0, 7); c.fill();
  }
}
function rain(c, t, n = 90) {
  c.strokeStyle = "rgba(180,205,240,0.35)"; c.lineWidth = 1.4; c.beginPath();
  for (let i = 0; i < n; i++) {
    const x = (seeded(i + 77) * 1400 + t / 6) % 1340 - 30;
    const y = (seeded(i + 99) * 700 + t / 3.2) % 640 - 20;
    c.moveTo(x, y); c.lineTo(x - 7, y + 20);
  }
  c.stroke();
}
function sea(c, t, y0) {
  const g = c.createLinearGradient(0, y0, 0, 600);
  g.addColorStop(0, "#1d3a5f"); g.addColorStop(1, "#0c1c33");
  c.fillStyle = g; c.fillRect(0, y0, 1280, 600 - y0);
  c.strokeStyle = "rgba(190,220,250,0.5)"; c.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const y = y0 + 8 + seeded(i + 40) * (580 - y0);
    const x = (seeded(i + 60) * 1280 + Math.sin(t / 700 + i) * 14 + 1280) % 1280;
    const w = 22 + seeded(i) * 60;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.stroke();
  }
}
function ship(c, x, y, s, t, safe) {
  const bob = Math.sin(t / 800) * 4 * s;
  c.save(); c.translate(x, y + bob); c.scale(s, s);
  poly(c, [[-95, 30], [95, 30], [70, 58], [-62, 58]], "#141c2c");
  c.fillStyle = "#22314d"; c.fillRect(-70, 6, 120, 26);
  c.fillStyle = "#2c3f61"; c.fillRect(-24, -34, 16, 44); c.fillRect(28, -26, 13, 36);
  c.fillStyle = "rgba(200,210,230,0.35)";
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-16 - i * 16, -46 - i * 10, 13 + i * 4, 7 + i * 2, 0, 0, 7); c.fill(); }
  for (let i = 0; i < 7; i++) {
    glow(c, -58 + i * 19, 19, 13, "rgba(255,205,110,0.55)");
    c.fillStyle = "#ffd98a"; c.fillRect(-61 + i * 19, 15, 6, 7);
  }
  c.fillStyle = safe ? "#9fe8a8" : "#ff9a7a";
  c.beginPath(); c.arc(88, 8, 5, 0, 7); c.fill();
  c.restore();
}
function lighthouse(c, f, t) {
  // Tower on the right of the harbour scene, lamp dark until the ending.
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? "#b8452f" : "#e8ddc8";
    const y = 150 + i * 74, w = 118 - i * 4;
    c.fillRect(1150 - w / 2, y, w, 74);
    c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(1150 + w / 2 - 18, y, 18, 74);
  }
  c.fillStyle = "#2a2118"; c.fillRect(1082, 128, 136, 24);
  c.fillStyle = f.won ? "#ffe9a8" : "#33415e"; c.fillRect(1104, 78, 92, 52);
  c.strokeStyle = "#1c150e"; c.lineWidth = 5; c.strokeRect(1104, 78, 92, 52);
  c.beginPath(); c.moveTo(1150, 78); c.lineTo(1150, 130); c.stroke();
  poly(c, [[1092, 80], [1208, 80], [1150, 34]], "#7a3325");
  if (f.won) {
    const a = Math.sin(t / 1600) * 0.5;
    c.save(); c.translate(1150, 104); c.rotate(a);
    const g = c.createLinearGradient(0, 0, -760, 0);
    g.addColorStop(0, "rgba(255,233,168,0.75)"); g.addColorStop(1, "rgba(255,233,168,0)");
    c.fillStyle = g; poly(c, [[0, -12], [-760, -95], [-760, 95], [0, 12]]);
    c.restore();
    glow(c, 1150, 104, 120, "rgba(255,233,168,0.8)");
  }
  // Workshop door at the tower's foot.
  c.fillStyle = f.workshopOpen ? "#ffca7a" : "#4a3520";
  rr(c, 1104, 392, 92, 128, 8); c.fill();
  c.strokeStyle = "#241a0e"; c.lineWidth = 5; rr(c, 1104, 392, 92, 128, 8); c.stroke();
  if (!f.workshopOpen) {
    c.strokeStyle = "rgba(0,0,0,0.4)"; c.lineWidth = 3;
    for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(1104 + i * 23, 396); c.lineTo(1104 + i * 23, 516); c.stroke(); }
    c.fillStyle = "#c9a45c"; c.beginPath(); c.arc(1180, 458, 7, 0, 7); c.fill();
  } else glow(c, 1150, 456, 110, "rgba(255,190,100,0.45)");
}

// Mira: teal coat, red scarf, lantern in hand. Reads by silhouette at a glance.
export function drawMira(c, x, feetY, face, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(walkPhase / 3) * 1.5;
  const y = feetY - bob;
  c.fillStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.ellipse(x, feetY + 4, 34, 8, 0, 0, 7); c.fill();
  const legSwing = moving ? Math.sin(walkPhase) * 16 : 6;
  c.strokeStyle = "#26324a"; c.lineWidth = 13; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - 4, y - 62); c.lineTo(x - 4 + legSwing * face, feetY - 2); c.stroke();
  c.beginPath(); c.moveTo(x + 6, y - 62); c.lineTo(x + 6 - legSwing * face, feetY - 2); c.stroke();
  poly(c, [[x - 24, y - 128], [x + 24, y - 128], [x + 31, y - 52], [x - 31, y - 52]], "#1f6f6b");
  c.fillStyle = "#185550"; c.fillRect(x - 31, y - 66, 62, 12);
  c.fillStyle = "#ffd98a"; c.fillRect(x - 3, y - 124, 6, 58);
  // Arm holding the lantern forward.
  const hx = x + 34 * face, hy = y - 84;
  c.strokeStyle = "#1f6f6b"; c.lineWidth = 11;
  c.beginPath(); c.moveTo(x + 16 * face, y - 118); c.lineTo(hx, hy); c.stroke();
  c.strokeStyle = "#8a6a35"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx, hy + 10); c.stroke();
  glow(c, hx, hy + 26, 62, "rgba(255,205,110,0.5)");
  c.fillStyle = "#3d2d15"; rr(c, hx - 10, hy + 10, 20, 30, 4); c.fill();
  c.fillStyle = "#ffdf9e"; rr(c, hx - 6, hy + 15, 12, 19, 3); c.fill();
  // Head, hair bun, red scarf flying in the wind.
  c.fillStyle = "#e8b48c"; c.beginPath(); c.arc(x + 3 * face, y - 148, 19, 0, 7); c.fill();
  c.fillStyle = "#3a2418";
  c.beginPath(); c.arc(x - 2 * face, y - 156, 19, Math.PI * 0.9, Math.PI * 2.05); c.fill();
  c.beginPath(); c.arc(x - 16 * face, y - 164, 9, 0, 7); c.fill();
  c.fillStyle = "#223"; c.beginPath(); c.arc(x + 11 * face, y - 148, 2.6, 0, 7); c.fill();
  poly(c, [[x - 14, y - 132], [x + 16, y - 134], [x + 14, y - 120], [x - 12, y - 118]], "#c23b2e");
  poly(c, [[x - 12, y - 124], [x - 52 * face, y - 112 + Math.sin(walkPhase) * 4], [x - 48 * face, y - 98], [x - 10, y - 112]], "#a82f24");
}

// Bram: seated keeper in a yellow raincoat, beard, ankle up on a crate.
export function drawBram(c, x, feetY, t) {
  c.fillStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.ellipse(x, feetY + 4, 52, 9, 0, 0, 7); c.fill();
  c.fillStyle = "#6e4f2a"; c.fillRect(x + 26, feetY - 42, 58, 42);
  c.strokeStyle = "#4a3520"; c.lineWidth = 3; c.strokeRect(x + 26, feetY - 42, 58, 42);
  c.strokeStyle = "#33415e"; c.lineWidth = 14; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, feetY - 66); c.lineTo(x + 52, feetY - 48); c.stroke(); // hurt leg up
  c.beginPath(); c.moveTo(x - 8, feetY - 66); c.lineTo(x - 14, feetY - 2); c.stroke();
  poly(c, [[x - 30, feetY - 150], [x + 30, feetY - 150], [x + 38, feetY - 58], [x - 38, feetY - 58]], "#d9a441");
  c.fillStyle = "#b9832f"; c.fillRect(x - 38, feetY - 76, 76, 12);
  const wave = Math.sin(t / 600) * 4;
  c.strokeStyle = "#d9a441"; c.lineWidth = 12;
  c.beginPath(); c.moveTo(x + 24, feetY - 138); c.lineTo(x + 52, feetY - 104 + wave); c.stroke();
  c.fillStyle = "#e0aa80"; c.beginPath(); c.arc(x, feetY - 172, 21, 0, 7); c.fill();
  c.fillStyle = "#d8d2c4"; // beard
  poly(c, [[x - 17, feetY - 168], [x + 17, feetY - 168], [x + 9, feetY - 128], [x - 9, feetY - 128]]);
  c.fillStyle = "#223"; c.beginPath(); c.arc(x - 7, feetY - 176, 2.6, 0, 7); c.arc(x + 8, feetY - 176, 2.6, 0, 7); c.fill();
  poly(c, [[x - 26, feetY - 188], [x + 26, feetY - 188], [x + 16, feetY - 206], [x - 16, feetY - 206]], "#8a3325");
  c.fillStyle = "#6e281c"; c.fillRect(x - 30, feetY - 192, 60, 7);
}

function paintDock(c, state, t) {
  const f = state.flags;
  sky(c, "#0d1730", "#1c2f55", "#2c4470");
  starsAndMoon(c, t);
  sea(c, t, 318);
  ship(c, 930, 252, 1.05, t, f.won);
  // Rocky shore and harbour dock.
  poly(c, [[0, 470], [1280, 440], [1280, 600], [0, 600]], "#3a2c1c");
  for (let i = 0; i < 16; i++) {
    c.fillStyle = i % 2 ? "#4a3823" : "#42311e";
    c.fillRect(i * 82, 452 + (i % 3) * 4, 78, 148);
  }
  c.fillStyle = "rgba(255,220,160,0.13)"; c.fillRect(0, 452, 1280, 8);
  // Keeper's cottage, left.
  c.fillStyle = "#5d4630"; c.fillRect(28, 300, 250, 180);
  c.fillStyle = "rgba(0,0,0,0.22)"; for (let i = 0; i < 6; i++) c.fillRect(28, 322 + i * 28, 250, 4);
  poly(c, [[8, 306], [298, 306], [153, 216]], "#7a3325");
  glow(c, 96, 372, 80, "rgba(255,190,100,0.5)");
  c.fillStyle = "#ffca7a"; c.fillRect(66, 340, 60, 64);
  c.strokeStyle = "#3d2d15"; c.lineWidth = 5; c.strokeRect(66, 340, 60, 64);
  c.beginPath(); c.moveTo(96, 340); c.lineTo(96, 404); c.moveTo(66, 372); c.lineTo(126, 372); c.stroke();
  c.fillStyle = "#4a3520"; c.fillRect(196, 352, 56, 128);
  c.fillStyle = "#ffd98a"; c.font = "bold 15px Georgia"; c.textAlign = "center";
  c.fillText("KEEPER", 96, 428);
  lighthouse(c, f, t);
  // Bench with spectacles.
  c.fillStyle = "#6e4f2a"; c.fillRect(336, 452, 180, 16); c.fillRect(336, 414, 180, 12);
  c.fillRect(348, 468, 14, 44); c.fillRect(492, 468, 14, 44);
  if (!state.inventory.includes("spectacles") && !f.specsGiven) {
    glow(c, 430, 442, 34, "rgba(255,220,150,0.55)");
    c.strokeStyle = "#ffd98a"; c.lineWidth = 3;
    c.beginPath(); c.arc(416, 442, 11, 0, 7); c.arc(446, 442, 11, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(427, 442); c.lineTo(435, 442); c.stroke();
  }
  // Fish crates and the clean rag.
  c.fillStyle = "#77572f"; c.fillRect(566, 428, 150, 84); c.fillRect(592, 372, 118, 60);
  c.strokeStyle = "#4a3520"; c.lineWidth = 4;
  c.strokeRect(566, 428, 150, 84); c.strokeRect(592, 372, 118, 60);
  c.beginPath(); c.moveTo(566, 470); c.lineTo(716, 470); c.moveTo(592, 402); c.lineTo(710, 402); c.stroke();
  if (!state.inventory.includes("rag") && !state.inventory.includes("oiledRag")) {
    c.fillStyle = "#f3e9d2"; poly(c, [[618, 372], [676, 362], [688, 386], [626, 392]]);
    c.fillStyle = "#c23b2e"; c.fillRect(626, 376, 54, 5);
  }
  // Rope coil.
  if (!state.inventory.includes("rope")) {
    c.strokeStyle = "#c9a45c"; c.lineWidth = 8;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(752, 512 - i * 9, 44 - i * 8, 15 - i * 2, 0, 0, 7); c.stroke(); }
  }
  // Rowing boat on the water's edge.
  const bob = Math.sin(t / 650) * 5;
  c.save(); c.translate(920, 492 + bob); c.rotate(Math.sin(t / 900) * 0.02);
  poly(c, [[-140, 0], [140, 0], [104, 44], [-96, 44]], "#7a4a2a");
  c.fillStyle = "#96603a"; c.fillRect(-140, -12, 280, 14);
  c.fillStyle = "#5d4630"; c.fillRect(-70, -30, 16, 22); c.fillRect(44, -30, 16, 22);
  c.strokeStyle = "#c9a45c"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-130, -6); c.quadraticCurveTo(-190, -44, -236, -30); c.stroke();
  if (f.boatTied) { c.beginPath(); c.moveTo(130, -6); c.quadraticCurveTo(186, -40, 224, -22); c.stroke(); }
  c.restore();
  // Harbour posts and a hanging lantern.
  c.fillStyle = "#3d2d15"; c.fillRect(780, 420, 14, 110); c.fillRect(1052, 428, 14, 96);
  glow(c, 787, 408, 66, "rgba(255,205,110,0.55)");
  c.fillStyle = "#ffdf9e"; rr(c, 776, 392, 22, 30, 5); c.fill();
  c.strokeStyle = "#241a0e"; c.lineWidth = 3; rr(c, 776, 392, 22, 30, 5); c.stroke();
  drawBram(c, 205, 528, t);
  rain(c, t);
}

function paintWorkshop(c, state, t) {
  const f = state.flags;
  sky(c, "#3a2a18", "#4a3520", "#2c1f12");
  for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? "rgba(0,0,0,0.13)" : "rgba(255,220,170,0.05)"; c.fillRect(i * 74, 0, 70, 470); }
  c.fillStyle = "#2c1f12"; c.fillRect(0, 470, 1280, 130);
  for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? "#382817" : "#31230f"; c.fillRect(i * 94, 470, 90, 130); }
  poly(c, [[330, 560], [950, 560], [1010, 600], [270, 600]], "#7a3325");
  poly(c, [[380, 568], [900, 568], [940, 596], [340, 596]], "#96603a");
  // Window on the storm.
  c.fillStyle = "#16263f"; rr(c, 560, 54, 240, 190, 90); c.fill();
  c.save(); rr(c, 560, 54, 240, 190, 90); c.clip();
  ship(c, 700, 150, 0.62, t, f.won); rain(c, t, 40); c.restore();
  c.strokeStyle = "#241a0e"; c.lineWidth = 9; rr(c, 560, 54, 240, 190, 90); c.stroke();
  c.beginPath(); c.moveTo(680, 56); c.lineTo(680, 242); c.stroke();
  // Shelves of bottles and spare glass.
  for (const sy of [120, 196]) {
    c.fillStyle = "#5d4630"; c.fillRect(226, sy + 44, 270, 12);
    for (let i = 0; i < 6; i++) {
      const bx = 244 + i * 42;
      c.fillStyle = ["#3f7a6b", "#7a5a2a", "#5a6b9a", "#8a4a3a"][i % 4];
      rr(c, bx, sy + 6 + (i % 3) * 5, 24, 40 - (i % 3) * 5, 5); c.fill();
      c.fillRect(bx + 8, sy - 4 + (i % 3) * 5, 8, 12);
    }
  }
  // Door back to the harbour.
  c.fillStyle = "#4a3520"; rr(c, 52, 252, 112, 268, 10); c.fill();
  c.strokeStyle = "#241a0e"; c.lineWidth = 6; rr(c, 52, 252, 112, 268, 10); c.stroke();
  c.fillStyle = "#16263f"; c.fillRect(78, 282, 60, 74);
  c.fillStyle = "#c9a45c"; c.beginPath(); c.arc(146, 400, 8, 0, 7); c.fill();
  c.fillStyle = "#ffd98a"; c.font = "bold 16px Georgia"; c.textAlign = "center";
  c.fillText("HARBOUR", 108, 240);
  // Oil barrel.
  c.fillStyle = "#5d4630"; rr(c, 252, 362, 104, 152, 16); c.fill();
  c.strokeStyle = "#332612"; c.lineWidth = 6;
  for (const yy of [392, 438, 484]) { c.beginPath(); c.moveTo(252, yy); c.lineTo(356, yy); c.stroke(); }
  c.fillStyle = "#ffd98a"; c.font = "bold 21px Georgia"; c.fillText("OIL", 304, 430);
  c.fillStyle = "#8a6a35"; c.fillRect(338, 404, 26, 12);
  glow(c, 304, 352, 40, "rgba(255,210,130,0.35)");
  // Workbench with chart and tools (items vanish as Mira takes them).
  c.fillStyle = "#6e4f2a"; c.fillRect(462, 428, 316, 22);
  c.fillRect(480, 450, 18, 72); c.fillRect(742, 450, 18, 72);
  c.fillStyle = "#e8ddc8"; poly(c, [[520, 428], [660, 414], [690, 428], [548, 438]]);
  c.strokeStyle = "#7a9ab8"; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(536, 430); c.quadraticCurveTo(600, 416, 676, 428); c.stroke();
  c.fillStyle = "#c23b2e"; c.beginPath(); c.arc(646, 424, 5, 0, 7); c.fill();
  if (!state.inventory.includes("oilCan")) drawItemIconAt(c, "oilCan", 492, 402, 1.15);
  if (!state.inventory.includes("matches")) drawItemIconAt(c, "matches", 700, 410, 1.1);
  if (!state.inventory.includes("crank") && !f.crankFitted) drawItemIconAt(c, "crank", 748, 396, 1.15);
  // Gear train and its drawer.
  c.fillStyle = "#332612"; rr(c, 822, 240, 238, 292, 14); c.fill();
  c.strokeStyle = "#8a6a35"; c.lineWidth = 4; rr(c, 822, 240, 238, 292, 14); c.stroke();
  const spin = f.gearOiled ? t / 900 : 0;
  drawGear(c, 898, 330, 56, spin, "#c9a45c");
  drawGear(c, 990, 398, 42, -spin * 1.3 + 0.4, "#a8823f");
  drawGear(c, 896, 438, 34, spin * 1.6, "#8a6a35");
  if (!f.gearOiled) {
    c.fillStyle = "rgba(150,80,40,0.75)";
    for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(852 + seeded(i) * 180, 268 + seeded(i + 8) * 210, 5 + seeded(i + 3) * 7, 0, 7); c.fill(); }
  }
  c.fillStyle = f.gearOiled ? "#77572f" : "#5d4630";
  rr(c, 848, f.gearOiled ? 496 : 484, 186, 44, 6); c.fill();
  c.strokeStyle = "#241a0e"; c.lineWidth = 4; rr(c, 848, f.gearOiled ? 496 : 484, 186, 44, 6); c.stroke();
  c.fillStyle = "#ffd98a"; c.beginPath(); c.arc(941, (f.gearOiled ? 496 : 484) + 22, 7, 0, 7); c.fill();
  if (f.gearOiled && !f.prismTaken) drawItemIconAt(c, "prism", 941, 482, 1.2);
  // Stairs up, right.
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? "#5d4630" : "#6e4f2a";
    c.fillRect(1096 + i * 4, 486 - i * 40, 170 - i * 4, 20);
  }
  c.strokeStyle = "#c9a45c"; c.lineWidth = 6;
  c.beginPath(); c.moveTo(1104, 470); c.lineTo(1246, 216); c.stroke();
  c.fillStyle = "#ffd98a"; c.font = "bold 16px Georgia"; c.fillText("LAMP ROOM", 1170, 196);
  // Hanging lamp, warm heart of the room.
  c.strokeStyle = "#241a0e"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(640, 0); c.lineTo(640, 66); c.stroke();
  glow(c, 640, 104, 210, "rgba(255,196,100,0.4)");
  poly(c, [[596, 96], [684, 96], [660, 62], [620, 62]], "#8a3325");
  c.fillStyle = "#ffdf9e"; c.beginPath(); c.arc(640, 104, 17, 0, 7); c.fill();
}

function drawGear(c, x, y, r, angle, color) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.fillStyle = color;
  for (let i = 0; i < 9; i++) {
    c.save(); c.rotate((i / 9) * Math.PI * 2);
    c.fillRect(-r * 0.14, -r * 1.22, r * 0.28, r * 0.34); c.restore();
  }
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.fillStyle = "#332612"; c.beginPath(); c.arc(0, 0, r * 0.52, 0, 7); c.fill();
  c.fillStyle = color; c.beginPath(); c.arc(0, 0, r * 0.2, 0, 7); c.fill();
  for (let i = 0; i < 4; i++) {
    c.save(); c.rotate((i / 4) * Math.PI * 2 + 0.4);
    c.fillRect(-r * 0.09, -r * 0.52, r * 0.18, r * 0.4); c.restore();
  }
  c.restore();
}

function paintLamp(c, state, t) {
  const f = state.flags;
  sky(c, "#101c36", "#1c2f55", "#243a63");
  starsAndMoon(c, t);
  sea(c, t, 330);
  ship(c, 1090, 268, 0.95, t, f.won);
  // Lamp-room frame: mullioned glass all around the lens.
  c.fillStyle = "rgba(10,16,30,0.25)"; c.fillRect(0, 0, 1280, 600);
  c.fillStyle = "#241a0e";
  c.fillRect(0, 0, 1280, 34); c.fillRect(0, 486, 1280, 114);
  for (const x of [0, 300, 980, 1246]) c.fillRect(x, 0, 34, 520);
  c.fillStyle = "#382817"; c.fillRect(0, 486, 1280, 12);
  for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? "#2c1f12" : "#332612"; c.fillRect(i * 94, 498, 90, 102); }
  // Stairs down, left.
  for (let i = 0; i < 5; i++) { c.fillStyle = "#5d4630"; c.fillRect(44 + i * 8, 470 - i * 34, 130, 18); }
  c.fillStyle = "#ffd98a"; c.font = "bold 16px Georgia"; c.textAlign = "center";
  c.fillText("WORKSHOP", 108, 292);
  // Logbook table.
  c.fillStyle = "#6e4f2a"; c.fillRect(238, 462, 168, 18); c.fillRect(254, 480, 14, 44); c.fillRect(376, 480, 14, 44);
  c.fillStyle = "#e8ddc8"; poly(c, [[268, 462], [322, 448], [376, 462], [322, 472]]);
  c.strokeStyle = "#8a6a35"; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(322, 448); c.lineTo(322, 472); c.stroke();
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(278, 456 + i * 5); c.lineTo(314, 452 + i * 5);
    c.moveTo(330, 452 + i * 5); c.lineTo(366, 456 + i * 5); c.stroke();
  }
  // The great lens: concentric prism rings around the burner.
  const lx = 640, ly = 282;
  if (f.lampLit || f.won) glow(c, lx, ly, 330, "rgba(255,214,130,0.55)");
  c.fillStyle = "#332612"; c.fillRect(lx - 150, 452, 300, 40);
  c.fillStyle = "#4a3520"; c.fillRect(lx - 110, 420, 220, 36);
  for (let ring = 5; ring >= 1; ring--) {
    const r = ring * 34;
    const soot = !f.lensClean;
    c.fillStyle = soot ? `rgba(${52 + ring * 6},${44 + ring * 5},${38 + ring * 4},0.96)`
      : `rgba(${150 + ring * 14},${196 + ring * 8},${226},${0.34 + ring * 0.07})`;
    c.beginPath(); c.ellipse(lx, ly, r * 1.18, r, 0, 0, 7); c.fill();
    c.strokeStyle = soot ? "#241c14" : "rgba(255,240,200,0.85)"; c.lineWidth = 3;
    c.beginPath(); c.ellipse(lx, ly, r * 1.18, r, 0, 0, 7); c.stroke();
  }
  if (f.prismIn) {
    poly(c, [[lx + 96, ly - 108], [lx + 150, ly - 62], [lx + 104, ly - 30]], "rgba(190,235,255,0.9)");
    c.strokeStyle = "#fff2cf"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(lx + 96, ly - 108); c.lineTo(lx + 150, ly - 62); c.lineTo(lx + 104, ly - 30); c.closePath(); c.stroke();
  } else if (f.lensClean) {
    c.strokeStyle = "rgba(255,150,110,0.95)"; c.lineWidth = 4; c.setLineDash([8, 7]);
    c.beginPath(); c.moveTo(lx + 96, ly - 108); c.lineTo(lx + 150, ly - 62); c.lineTo(lx + 104, ly - 30); c.closePath(); c.stroke();
    c.setLineDash([]);
  }
  // Burner and flame.
  c.fillStyle = "#8a6a35"; rr(c, lx - 34, ly + 96, 68, 44, 8); c.fill();
  c.fillStyle = "#5d4630"; c.fillRect(lx - 8, ly + 62, 16, 38);
  if (f.lampLit || f.won) {
    const fl = Math.sin(t / 90) * 5;
    poly(c, [[lx - 17, ly + 66], [lx, ly - 6 + fl], [lx + 17, ly + 66]], "#ffb84d");
    poly(c, [[lx - 9, ly + 66], [lx, ly + 22 + fl], [lx + 9, ly + 66]], "#fff0b8");
    glow(c, lx, ly + 34, 120, "rgba(255,200,100,0.65)");
  }
  if (f.won) {
    const a = Math.sin(t / 1600) * 0.42;
    for (const dir of [1, -1]) {
      c.save(); c.translate(lx, ly); c.rotate(a * dir);
      const g = c.createLinearGradient(0, 0, dir * 680, 0);
      g.addColorStop(0, "rgba(255,233,168,0.8)"); g.addColorStop(1, "rgba(255,233,168,0)");
      c.fillStyle = g; poly(c, [[0, -16], [dir * 680, -120], [dir * 680, 120], [0, 16]]);
      c.restore();
    }
  }
  // Crank socket / fitted crank, right of the lens.
  c.fillStyle = "#332612"; rr(c, 916, 392, 132, 104, 12); c.fill();
  c.strokeStyle = "#8a6a35"; c.lineWidth = 4; rr(c, 916, 392, 132, 104, 12); c.stroke();
  c.fillStyle = "#1c150e"; c.fillRect(964, 426, 36, 36);
  c.strokeStyle = "#c9a45c"; c.lineWidth = 4; c.strokeRect(964, 426, 36, 36);
  if (f.crankFitted) drawItemIconAt(c, "crank", 982, 444, 1.7);
  c.fillStyle = "#ffd98a"; c.font = "bold 15px Georgia";
  c.fillText(f.crankFitted ? "TURN!" : "CRANK", 982, 524);
  rain(c, t, 46);
}

// Inventory icons, drawn at a centre point. Also reused inside the scenes.
export function drawItemIconAt(c, id, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round";
  if (id === "spectacles") {
    c.strokeStyle = "#e8c476"; c.lineWidth = 3.4;
    c.beginPath(); c.arc(-13, 0, 11, 0, 7); c.arc(13, 0, 11, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-2, 0); c.lineTo(2, 0); c.moveTo(-24, -2); c.lineTo(-32, -10); c.moveTo(24, -2); c.lineTo(32, -10); c.stroke();
  } else if (id === "rope") {
    c.strokeStyle = "#c9a45c"; c.lineWidth = 6;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 8 - i * 8, 26 - i * 5, 10 - i * 2, 0, 0, 7); c.stroke(); }
  } else if (id === "rag" || id === "oiledRag") {
    poly(c, [[-24, -12], [18, -18], [26, 10], [-14, 18]], id === "rag" ? "#f3e9d2" : "#d8b878");
    c.fillStyle = "#c23b2e"; c.fillRect(-20, -4, 42, 5);
    if (id === "oiledRag") { c.fillStyle = "rgba(150,100,30,0.55)"; c.beginPath(); c.ellipse(2, 6, 15, 8, 0.4, 0, 7); c.fill(); }
  } else if (id === "brassKey") {
    c.strokeStyle = "#e8c476"; c.lineWidth = 6;
    c.beginPath(); c.arc(-16, 0, 11, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(28, 0); c.stroke();
    c.lineWidth = 5; c.beginPath(); c.moveTo(18, 0); c.lineTo(18, 12); c.moveTo(28, 0); c.lineTo(28, 15); c.stroke();
  } else if (id === "oilCan") {
    poly(c, [[-16, 18], [-12, -8], [8, -8], [14, 18]], "#9ab8c8");
    poly(c, [[6, -8], [30, -24], [34, -19], [12, -2]], "#c9a45c");
    c.strokeStyle = "#5d7a8a"; c.lineWidth = 5;
    c.beginPath(); c.arc(-16, 2, 10, Math.PI * 0.6, Math.PI * 1.7); c.stroke();
    c.fillStyle = "#3d2d15"; c.font = "bold 11px Georgia"; c.textAlign = "center"; c.fillText("OIL", -2, 10);
  } else if (id === "crank") {
    c.strokeStyle = "#c9a45c"; c.lineWidth = 7;
    c.beginPath(); c.moveTo(-24, 14); c.lineTo(2, 14); c.lineTo(2, -12); c.lineTo(24, -12); c.stroke();
    c.fillStyle = "#7a4a2a"; rr(c, 16, -20, 20, 15, 6); c.fill();
    c.fillStyle = "#332612"; c.fillRect(-30, 7, 13, 13);
  } else if (id === "matches") {
    c.fillStyle = "#c23b2e"; rr(c, -26, -8, 52, 30, 4); c.fill();
    c.fillStyle = "#f3e9d2"; c.fillRect(-26, 2, 52, 9);
    c.strokeStyle = "#e8c476"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-8, -8); c.lineTo(-14, -26); c.moveTo(8, -8); c.lineTo(14, -26); c.stroke();
    c.fillStyle = "#ffb84d";
    c.beginPath(); c.arc(-15, -29, 5, 0, 7); c.arc(15, -29, 5, 0, 7); c.fill();
  } else if (id === "prism") {
    poly(c, [[0, -26], [24, 16], [-24, 16]], "rgba(170,225,250,0.92)");
    poly(c, [[0, -26], [24, 16], [0, 16]], "rgba(120,190,235,0.92)");
    c.strokeStyle = "#fff2cf"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -26); c.lineTo(24, 16); c.lineTo(-24, 16); c.closePath(); c.stroke();
    c.strokeStyle = "rgba(255,180,120,0.9)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(14, 2); c.lineTo(34, -6); c.moveTo(16, 8); c.lineTo(36, 10); c.stroke();
  }
  c.restore();
}

// Full frame: scene, Mira, hotspot markers/labels, vignette.
export function paintScene(c, state, t, hotspots, hoverId, showLabels) {
  if (state.scene === "dock") paintDock(c, state, t);
  else if (state.scene === "workshop") paintWorkshop(c, state, t);
  else paintLamp(c, state, t);
  const moving = Math.abs(state.miraTargetX - state.miraX) > 4;
  drawMira(c, state.miraX, 552, state.miraFace, t / 110, moving);
  for (const spot of hotspots) {
    const cx = spot.x + spot.w / 2, cy = spot.y + 14;
    const pulse = 5 + Math.sin(t / 320 + cx) * 1.8;
    c.save(); c.translate(cx, cy); c.rotate(Math.PI / 4);
    c.fillStyle = hoverId === spot.id ? "#ffe9a8" : "rgba(255,217,138,0.9)";
    c.fillRect(-pulse, -pulse, pulse * 2, pulse * 2);
    c.strokeStyle = "#6e4f16"; c.lineWidth = 2; c.strokeRect(-pulse, -pulse, pulse * 2, pulse * 2);
    c.restore();
    if (showLabels || hoverId === spot.id) {
      c.font = "bold 15px Georgia";
      const w = c.measureText(spot.label).width + 20;
      const lx = Math.max(6, Math.min(1280 - w - 6, cx - w / 2));
      const ly = Math.max(6, spot.y - 34);
      c.fillStyle = "rgba(16,12,6,0.92)"; rr(c, lx, ly, w, 27, 8); c.fill();
      c.strokeStyle = "#c9a45c"; c.lineWidth = 1.6; rr(c, lx, ly, w, 27, 8); c.stroke();
      c.fillStyle = "#ffd98a"; c.textAlign = "center";
      c.fillText(spot.label, lx + w / 2, ly + 19);
    }
  }
  const v = c.createRadialGradient(640, 300, 420, 640, 300, 860);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.38)");
  c.fillStyle = v; c.fillRect(0, 0, 1280, 600);
}
