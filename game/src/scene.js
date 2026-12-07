// Hand-painted 2 a.m. harbour lamp room, storm porthole, Fresnel focal point, and character silhouettes.

import { FIELD, FONT_UI, PALETTE } from './config.js';

export function paintRainAndSea(ctx, cx, cy, r, rainDrops, time, buoyLit) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Deep indigo storm sky & sea horizon
  const skyGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  skyGrad.addColorStop(0, '#070b18');
  skyGrad.addColorStop(0.55, '#12203b');
  skyGrad.addColorStop(0.58, '#0b1628');
  skyGrad.addColorStop(1, '#060c18');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Distant shoal headland silhouette
  ctx.fillStyle = '#070b16';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 12);
  ctx.lineTo(cx - 48, cy - 6);
  ctx.lineTo(cx - 8, cy + 4);
  ctx.lineTo(cx + 38, cy - 2);
  ctx.lineTo(cx + r, cy + 10);
  ctx.lineTo(cx + r, cy + 25);
  ctx.lineTo(cx - r, cy + 25);
  ctx.closePath();
  ctx.fill();

  // Swell crests
  ctx.strokeStyle = 'rgba(121, 153, 184, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = cy + 24 + row * 17;
    ctx.beginPath();
    for (let dx = -r; dx <= r; dx += 18) {
      const wy = y + Math.sin(dx * 0.08 + time * 2.1 + row) * 3;
      if (dx === -r) ctx.moveTo(cx + dx, wy);
      else ctx.lineTo(cx + dx, wy);
    }
    ctx.stroke();
  }

  // Shoal buoy silhouette & 3-blink amber pulse
  const bx = cx + 34;
  const by = cy + 30 + Math.sin(time * 2.4) * 2.5;
  ctx.fillStyle = '#070a14';
  ctx.beginPath();
  ctx.moveTo(bx - 10, by + 12);
  ctx.lineTo(bx + 10, by + 12);
  ctx.lineTo(bx + 4, by - 12);
  ctx.lineTo(bx - 4, by - 12);
  ctx.closePath();
  ctx.fill();

  if (buoyLit) {
    const glow = ctx.createRadialGradient(bx, by - 13, 1, bx, by - 13, 26);
    glow.addColorStop(0, '#fff2c2');
    glow.addColorStop(0.35, 'rgba(242, 173, 67, 0.85)');
    glow.addColorStop(1, 'rgba(242, 173, 67, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by - 13, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff5cf';
    ctx.beginPath();
    ctx.arc(bx, by - 13, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Diagonal driving rain streaks inside the glass
  ctx.strokeStyle = 'rgba(195, 218, 244, 0.38)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < rainDrops.length; i += 1) {
    const d = rainDrops[i];
    const px = cx - r + (((d.x + time * d.speed * 0.25) % 1) * r * 2);
    const py = cy - r + (((d.y + time * d.speed * 0.9) % 1) * r * 2);
    ctx.globalAlpha = d.alpha;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - d.len * 0.35, py + d.len);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function paintPorthole(ctx, rainDrops, time) {
  const cx = 1047;
  const cy = 262;
  const r = 88;
  const cycle = time % 2.8;
  const buoyLit =
    (cycle >= 0.1 && cycle <= 0.55) ||
    (cycle >= 0.8 && cycle <= 1.25) ||
    (cycle >= 1.5 && cycle <= 1.95);

  paintRainAndSea(ctx, cx, cy, r, rainDrops, time, buoyLit);

  // Thick riveted brass porthole ring
  ctx.strokeStyle = '#3b2511';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 211, 122, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1, Math.PI * 0.8, Math.PI * 1.65);
  ctx.stroke();

  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rx = cx + Math.cos(a) * (r + 5);
    const ry = cy + Math.sin(a) * (r + 5);
    ctx.fillStyle = PALETTE.amberBright;
    ctx.beginPath();
    ctx.arc(rx, ry, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle wet condensation diagonal glint
  ctx.strokeStyle = 'rgba(215, 232, 250, 0.16)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 48, cy - 42);
  ctx.lineTo(cx - 12, cy - 72);
  ctx.stroke();
}

export function paintLogbookDesk(ctx, puzzle, time) {
  // Timber watch desk body
  ctx.fillStyle = '#1b171b';
  ctx.fillRect(114, 386, 206, 86);
  ctx.fillStyle = '#2d221c';
  ctx.fillRect(104, 374, 226, 16);
  ctx.strokeStyle = '#4f3a28';
  ctx.lineWidth = 2;
  ctx.strokeRect(104, 374, 226, 16);

  // Desk leg silhouettes
  ctx.fillStyle = '#120f14';
  ctx.fillRect(122, 390, 18, 82);
  ctx.fillRect(294, 390, 18, 82);

  // Small brass desk candle-lamp (left edge)
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(132, 356, 24, 18);
  ctx.fillStyle = '#ffe5a6';
  ctx.beginPath();
  ctx.arc(144, 344, 8 + Math.sin(time * 7) * 0.7, 0, Math.PI * 2);
  ctx.fill();
  const deskGlow = ctx.createRadialGradient(144, 344, 4, 144, 344, 88);
  deskGlow.addColorStop(0, 'rgba(242, 173, 67, 0.42)');
  deskGlow.addColorStop(1, 'rgba(242, 173, 67, 0)');
  ctx.fillStyle = deskGlow;
  ctx.beginPath();
  ctx.arc(144, 344, 88, 0, Math.PI * 2);
  ctx.fill();

  // Open watch logbook on desk
  ctx.fillStyle = '#4c2618';
  ctx.fillRect(176, 358, 102, 16);
  ctx.fillStyle = '#efe0be';
  ctx.beginPath();
  ctx.moveTo(180, 360);
  ctx.lineTo(227, 354);
  ctx.lineTo(274, 360);
  ctx.lineTo(274, 372);
  ctx.lineTo(227, 368);
  ctx.lineTo(180, 372);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8b6a3c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(227, 354);
  ctx.lineTo(227, 369);
  ctx.stroke();

  // Hanging brass key clasp on side of desk until picked up
  if (!puzzle.hasBrassKey) {
    ctx.strokeStyle = PALETTE.amberBright;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(306, 405, 7, 0, Math.PI * 2);
    ctx.moveTo(306, 412);
    ctx.lineTo(306, 434);
    ctx.moveTo(306, 427);
    ctx.lineTo(313, 427);
    ctx.stroke();
  }
}

export function drawLampBeam(ctx, puzzle, time) {
  if (puzzle.dismissed) return;
  const cx = 642;
  const cy = 200;
  const intensity = puzzle.lampLit ? 0.52 : 0.24;
  const pulse = 0.94 + Math.sin(time * 2.2) * 0.06;

  ctx.save();
  if (puzzle.lampLit) {
    // Sweeping golden lighthouse beams filling the upper room and sky
    const sweep = Math.sin(time * 0.7) * 0.14;
    ctx.translate(cx, cy);
    ctx.rotate(sweep);
    const rightGrad = ctx.createLinearGradient(0, 0, 720, -140);
    rightGrad.addColorStop(0, 'rgba(255, 224, 140, 0.56)');
    rightGrad.addColorStop(1, 'rgba(242, 173, 67, 0)');
    ctx.fillStyle = rightGrad;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(740, -210);
    ctx.lineTo(740, 80);
    ctx.lineTo(0, 24);
    ctx.closePath();
    ctx.fill();

    const leftGrad = ctx.createLinearGradient(0, 0, -720, -140);
    leftGrad.addColorStop(0, 'rgba(255, 224, 140, 0.56)');
    leftGrad.addColorStop(1, 'rgba(242, 173, 67, 0)');
    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(-740, -210);
    ctx.lineTo(-740, 80);
    ctx.lineTo(0, 24);
    ctx.closePath();
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  const radial = ctx.createRadialGradient(cx, cy, 12, cx, cy, (puzzle.lampLit ? 460 : 320) * pulse);
  radial.addColorStop(0, puzzle.lampLit ? 'rgba(255, 244, 198, 0.95)' : `rgba(255, 214, 130, ${intensity + 0.18})`);
  radial.addColorStop(0.32, `rgba(242, 173, 67, ${intensity})`);
  radial.addColorStop(1, 'rgba(242, 173, 67, 0)');
  ctx.fillStyle = radial;
  ctx.beginPath();
  ctx.arc(cx, cy, puzzle.lampLit ? 460 : 320, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintLampTower(ctx, puzzle, time) {
  const cx = 642;

  // Iron & stone pedestal column
  ctx.fillStyle = '#182032';
  ctx.fillRect(560, 318, 164, 154);
  ctx.strokeStyle = '#33425f';
  ctx.lineWidth = 2;
  ctx.strokeRect(560, 318, 164, 154);

  // Brass cabinet doors on pedestal
  ctx.fillStyle = puzzle.cabinetUnlocked ? '#271e16' : '#121827';
  ctx.fillRect(584, 338, 116, 114);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(584, 338, 116, 114);

  if (!puzzle.cabinetUnlocked) {
    // Locked brass keyhole plate
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(cx, 384, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0b1022';
    ctx.beginPath();
    ctx.arc(cx, 382, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 2, 383, 4, 9);
  } else {
    // Exposed brass tide dial inside unlocked cabinet
    ctx.fillStyle = '#f2e2be';
    ctx.beginPath();
    ctx.arc(cx, 395, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 4;
    ctx.stroke();

    const hours = ['01:00', '02:00', '03:00', '04:00'];
    const idx = Math.max(0, hours.indexOf(puzzle.selectedHour));
    const angle = -Math.PI * 0.75 + idx * (Math.PI * 0.5);
    ctx.strokeStyle = '#141926';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, 395);
    ctx.lineTo(cx + Math.cos(angle) * 24, 395 + Math.sin(angle) * 24);
    ctx.stroke();

    ctx.font = `bold 13px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.amberBright;
    ctx.fillText(puzzle.selectedHour, cx, 441);
  }

  // Fresnel glass drum housing
  ctx.fillStyle = puzzle.dismissed ? '#101524' : 'rgba(255, 210, 120, 0.28)';
  ctx.fillRect(552, 134, 180, 164);

  // Concentric brass prism rings
  const ringRadii = [28, 48, 68];
  for (let i = 0; i < ringRadii.length; i += 1) {
    ctx.strokeStyle = puzzle.dismissed ? '#384256' : 'rgba(255, 218, 140, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, 214, ringRadii[i], 0, Math.PI * 2);
    ctx.stroke();
  }

  // Lamp core flame / extinguished wick
  if (!puzzle.dismissed) {
    const coreR = puzzle.lampLit ? 22 + Math.sin(time * 9) * 1.5 : 13 + Math.sin(time * 5) * 0.9;
    ctx.fillStyle = puzzle.lampLit ? '#fff8df' : PALETTE.amberBright;
    ctx.beginPath();
    ctx.arc(cx, 214, coreR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brass stanchions & cupola dome cap
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.strokeRect(552, 134, 180, 164);
  ctx.beginPath();
  ctx.moveTo(596, 134);
  ctx.lineTo(596, 298);
  ctx.moveTo(688, 134);
  ctx.lineTo(688, 298);
  ctx.stroke();

  // Base gallery ring & roof finial
  ctx.fillStyle = '#2d1e12';
  ctx.fillRect(536, 298, 212, 22);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(536, 298, 212, 22);

  ctx.fillStyle = '#1c2436';
  ctx.beginPath();
  ctx.moveTo(532, 134);
  ctx.lineTo(642, 92);
  ctx.lineTo(752, 134);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
}

export function drawKeeper(ctx, puzzle, dialogue, time) {
  const x = 410;
  const y = 472;
  const sway = Math.sin(time * 1.8) * 1.5;

  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(4, 6, 14, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 44, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Oilskin coat silhouette + boots
  ctx.fillStyle = PALETTE.silhouette;
  ctx.beginPath();
  ctx.moveTo(x - 36, y);
  ctx.lineTo(x - 24, y - 160);
  ctx.lineTo(x + 22, y - 160);
  ctx.lineTo(x + 42, y);
  ctx.closePath();
  ctx.fill();

  // Head & bearded profile facing slightly right toward lamp
  ctx.beginPath();
  ctx.arc(x + 2, y - 186, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 182);
  ctx.lineTo(x + 27, y - 170);
  ctx.lineTo(x + 14, y - 160);
  ctx.closePath();
  ctx.fill();

  // Iconic sou'wester hat silhouette
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 196);
  ctx.quadraticCurveTo(x, y - 232, x + 32, y - 194);
  ctx.lineTo(x + 24, y - 188);
  ctx.lineTo(x - 28, y - 186);
  ctx.closePath();
  ctx.fill();

  // Raised arm holding storm lantern
  ctx.strokeStyle = PALETTE.silhouette;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 18, y - 134);
  ctx.lineTo(x + 48, y - 104 + sway);
  ctx.stroke();

  // Sodium-amber rim light along right silhouette facing the Fresnel lamp
  ctx.strokeStyle = puzzle.dismissed ? 'rgba(121, 153, 184, 0.55)' : 'rgba(255, 211, 122, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + 28, y - 196);
  ctx.lineTo(x + 22, y - 162);
  ctx.lineTo(x + 41, y - 4);
  ctx.stroke();

  // Hand storm lantern
  const lx = x + 48;
  const ly = y - 82 + sway;
  const lanternColor = dialogue.memory === 'lied' ? PALETTE.accent : PALETTE.amberBright;
  const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
  halo.addColorStop(0, lanternColor);
  halo.addColorStop(1, 'rgba(242, 173, 67, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(lx, ly, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#090d1a';
  ctx.fillRect(lx - 7, ly - 10, 14, 20);
  ctx.fillStyle = lanternColor;
  ctx.fillRect(lx - 4, ly - 5, 8, 11);
  ctx.restore();
}

export function drawApprentice(ctx, player, time) {
  const x = player.x;
  const stride = player.walking ? Math.sin(time * 14) * 5 : 0;
  const bob = player.walking ? Math.abs(Math.cos(time * 14)) * 3 : 0;
  const y = player.y - bob;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(player.facing, 1);

  // Ground shadow
  ctx.fillStyle = 'rgba(4, 6, 14, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 6 + bob, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots
  ctx.fillStyle = PALETTE.silhouette;
  ctx.fillRect(-14 + stride, -26, 10, 26);
  ctx.fillRect(4 - stride, -26, 10, 26);

  // Hooded rain cloak + satchel silhouette
  ctx.beginPath();
  ctx.moveTo(-26, -24);
  ctx.lineTo(-18, -124);
  ctx.lineTo(18, -124);
  ctx.lineTo(25, -24);
  ctx.closePath();
  ctx.fill();

  // Hooded head silhouette
  ctx.beginPath();
  ctx.arc(2, -142, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-18, -138);
  ctx.quadraticCurveTo(-4, -172, 16, -150);
  ctx.lineTo(6, -128);
  ctx.closePath();
  ctx.fill();

  // Warm rim contour
  ctx.strokeStyle = 'rgba(242, 173, 67, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(15, -150);
  ctx.lineTo(19, -124);
  ctx.lineTo(24, -24);
  ctx.stroke();

  ctx.restore();
}

export function paintHarbour(ctx, state) {
  const { puzzle, dialogue, player, dustMotes, rainDrops, time } = state;

  // Curved wet-slate interior masonry background
  const bg = ctx.createLinearGradient(0, 0, 0, FIELD.floorY);
  bg.addColorStop(0, PALETTE.skyTop);
  bg.addColorStop(0.55, PALETTE.slateMid);
  bg.addColorStop(1, PALETTE.slateDark);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, FIELD.width, FIELD.floorY);

  // Stone masonry lines
  ctx.strokeStyle = 'rgba(11, 16, 34, 0.45)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row += 1) {
    const sy = 56 + row * 60;
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(FIELD.width, sy);
    ctx.stroke();
    const offset = (row % 2) * 80;
    for (let sx = offset; sx < FIELD.width; sx += 160) {
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy + 60);
      ctx.stroke();
    }
  }

  // Timber ceiling rafters & gallery iron stair rail on right
  ctx.fillStyle = '#0d1323';
  ctx.fillRect(0, 0, FIELD.width, 32);
  for (let rx = 120; rx < FIELD.width; rx += 220) {
    ctx.fillRect(rx, 0, 26, 74);
  }
  ctx.strokeStyle = '#24304a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1170, 472);
  ctx.lineTo(1270, 360);
  ctx.moveTo(1190, 420);
  ctx.lineTo(1270, 326);
  ctx.stroke();

  // Wet timber plank floor with sodium-amber puddles
  const floorGrad = ctx.createLinearGradient(0, FIELD.floorY, 0, 616);
  floorGrad.addColorStop(0, '#141c2d');
  floorGrad.addColorStop(1, '#0b101d');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, FIELD.floorY, FIELD.width, 616 - FIELD.floorY);

  ctx.strokeStyle = 'rgba(242, 173, 67, 0.14)';
  ctx.lineWidth = 1.5;
  for (let py = FIELD.floorY + 12; py < 616; py += 20) {
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(FIELD.width, py);
    ctx.stroke();
  }

  if (!puzzle.dismissed) {
    const puddle = ctx.createRadialGradient(642, 488, 12, 642, 488, 220);
    puddle.addColorStop(0, puzzle.lampLit ? 'rgba(255, 222, 138, 0.36)' : 'rgba(242, 173, 67, 0.18)');
    puddle.addColorStop(1, 'rgba(242, 173, 67, 0)');
    ctx.fillStyle = puddle;
    ctx.fillRect(360, 472, 560, 42);
  }

  // Ambient lamp glow behind tower and room features
  drawLampBeam(ctx, puzzle, time);
  paintPorthole(ctx, rainDrops, time);
  paintLampTower(ctx, puzzle, time);
  paintLogbookDesk(ctx, puzzle, time);

  // Floating warm dust motes in lamp beam
  if (!puzzle.dismissed) {
    for (let i = 0; i < dustMotes.length; i += 1) {
      const m = dustMotes[i];
      const mx = m.x + Math.sin(time * m.speed + m.phase) * m.drift;
      const my = m.y + Math.cos(time * m.speed * 0.7 + m.phase) * (m.drift * 0.5);
      ctx.fillStyle = 'rgba(255, 225, 152, 0.28)';
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawKeeper(ctx, puzzle, dialogue, time);
  drawApprentice(ctx, player, time);
}
