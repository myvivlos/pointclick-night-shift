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
    const glow = ctx.createRadialGradient(bx, by - 13, 1, bx, by - 13, 17);
    glow.addColorStop(0, 'rgba(255, 230, 168, 0.56)');
    glow.addColorStop(0.4, 'rgba(242, 173, 67, 0.45)');
    glow.addColorStop(1, 'rgba(242, 173, 67, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by - 13, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffeab0';
    ctx.beginPath();
    ctx.arc(bx, by - 13, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(242, 173, 67, 0.75)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(bx, by - 13, 3.8, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft vignette inside the glass
  const vignette = ctx.createRadialGradient(cx, cy, r * 0.42, cx, cy, r);
  vignette.addColorStop(0, 'rgba(4, 7, 16, 0)');
  vignette.addColorStop(1, 'rgba(3, 5, 14, 0.68)');
  ctx.fillStyle = vignette;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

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

  // Wet streak highlights across the glass
  ctx.strokeStyle = 'rgba(220, 236, 252, 0.16)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 56, cy - 26);
  ctx.lineTo(cx - 10, cy - 72);
  ctx.moveTo(cx - 34, cy + 44);
  ctx.lineTo(cx + 28, cy - 18);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(220, 236, 252, 0.1)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx + 8, cy + 62);
  ctx.lineTo(cx + 60, cy + 10);
  ctx.stroke();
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

  // Cold storm-blue spill (~60 px) onto surrounding wall opposite the lamp's amber
  ctx.save();
  const coldSpill = ctx.createRadialGradient(cx, cy, r + 2, cx, cy, r + 68);
  coldSpill.addColorStop(0, 'rgba(108, 168, 238, 0.22)');
  coldSpill.addColorStop(0.55, 'rgba(84, 142, 214, 0.10)');
  coldSpill.addColorStop(1, 'rgba(64, 118, 192, 0)');
  ctx.fillStyle = coldSpill;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 68, 0, Math.PI * 2);
  ctx.fill();

  // Thick cast shadow ring outside the brass rim to seat porthole into wall
  ctx.strokeStyle = 'rgba(3, 5, 12, 0.68)';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(3, 5, 12, 0.32)';
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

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
  ctx.fillRect(170, 353, 114, 21);
  ctx.fillStyle = '#efe0be';
  ctx.beginPath();
  ctx.moveTo(174, 356);
  ctx.lineTo(227, 347);
  ctx.lineTo(280, 356);
  ctx.lineTo(280, 372);
  ctx.lineTo(227, 366);
  ctx.lineTo(174, 372);
  ctx.closePath();
  ctx.fill();

  // Center spine & faded red vertical margin lines
  ctx.strokeStyle = '#8b6a3c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(227, 347);
  ctx.lineTo(227, 367);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(166, 56, 48, 0.62)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(186, 355);
  ctx.lineTo(186, 371);
  ctx.moveTo(237, 350);
  ctx.lineTo(237, 367);
  ctx.stroke();

  // Varied handwritten scribble: short word-clusters with differing lengths & baseline jitter
  const leftWords = [
    [[189, 355.6, 8], [200, 354.7, 11], [213, 355.2, 7]],
    [[189, 358.8, 12], [204, 358.1, 6], [213, 358.6, 9]],
    [[189, 362.0, 6], [198, 361.4, 13], [214, 361.9, 6]],
    [[189, 365.1, 10], [202, 364.5, 8], [213, 365.0, 8]],
    [[189, 368.3, 7], [199, 367.8, 11]],
  ];
  const rightWords = [
    [[240, 353.4, 10], [253, 354.1, 8], [264, 353.8, 11]],
    [[240, 356.6, 7], [250, 357.2, 12], [265, 356.8, 8]],
    [[240, 359.7, 13], [256, 360.3, 9]],
    [[240, 362.8, 8], [251, 362.2, 7], [261, 363.1, 11]],
  ];
  ctx.strokeStyle = '#3f2715';
  ctx.lineWidth = 1.15;
  ctx.lineCap = 'round';
  const drawScribbleRows = (rows) => {
    for (let r = 0; r < rows.length; r += 1) {
      const words = rows[r];
      for (let w = 0; w < words.length; w += 1) {
        const [wx, wy, len] = words[w];
        ctx.beginPath();
        ctx.moveTo(wx, wy + ((r + w) % 2 === 0 ? 0.3 : -0.4));
        ctx.quadraticCurveTo(wx + len * 0.35, wy - 1.4, wx + len * 0.65, wy + 0.8);
        ctx.quadraticCurveTo(wx + len * 0.85, wy - 0.9, wx + len, wy + 0.2);
        ctx.stroke();
      }
    }
  };
  drawScribbleRows(leftWords);
  drawScribbleRows(rightWords);

  // Longer closing stroke & small ink blot on lower right page
  ctx.beginPath();
  ctx.moveTo(240, 366.2);
  ctx.quadraticCurveTo(252, 364.9, 263, 366.5);
  ctx.quadraticCurveTo(270, 367.3, 276, 365.4);
  ctx.stroke();

  ctx.fillStyle = '#362010';
  ctx.beginPath();
  ctx.ellipse(271, 368.8, 2.2, 1.5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(274, 367.6, 0.9, 0, Math.PI * 2);
  ctx.fill();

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
  radial.addColorStop(0, puzzle.lampLit ? 'rgba(255, 244, 198, 0.55)' : `rgba(255, 214, 130, ${intensity + 0.18})`);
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

  // Brass cabinet on pedestal: closed latched door when locked, swung-open hinged door when unlocked
  ctx.fillStyle = puzzle.cabinetUnlocked ? '#1b1410' : '#121827';
  ctx.fillRect(584, 338, 116, 114);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(584, 338, 116, 114);

  if (!puzzle.cabinetUnlocked) {
    // Closed cabinet panel seam & brass pull handle
    ctx.strokeStyle = 'rgba(184, 118, 36, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(592, 346, 100, 98);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(674, 386, 6, 20);
    ctx.fillStyle = PALETTE.amberBright;
    ctx.fillRect(675, 388, 3, 16);
  } else {
    // Swung-open cabinet door on left hinges (seam + handle) exposing tide dial
    ctx.fillStyle = '#0c101b';
    ctx.fillRect(588, 342, 108, 106);

    ctx.fillStyle = '#241c17';
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(584, 338);
    ctx.lineTo(542, 346);
    ctx.lineTo(542, 446);
    ctx.lineTo(584, 452);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brass hinge seam knuckles & open-door handle
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(581, 352, 6, 14);
    ctx.fillRect(581, 424, 6, 14);
    ctx.fillStyle = PALETTE.amberBright;
    ctx.fillRect(548, 388, 5, 18);

    // Exposed brass tide dial inside unlocked cabinet
    ctx.fillStyle = '#f2e2be';
    ctx.beginPath();
    ctx.arc(cx, 395, 34, 0, Math.PI * 2);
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
    ctx.lineTo(cx + Math.cos(angle) * 23, 395 + Math.sin(angle) * 23);
    ctx.stroke();

    ctx.font = `bold 13px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.amberBright;
    ctx.fillText(puzzle.selectedHour, cx, 439);
  }

  // Fresnel glass drum housing
  ctx.fillStyle = puzzle.dismissed ? '#101524' : 'rgba(255, 206, 114, 0.16)';
  ctx.fillRect(552, 134, 180, 164);

  // Inner Fresnel lens drum: 6 vertical prism bands with brass separators & molten core
  const drumX = cx - 54;
  const drumY = 148;
  const drumW = 108;
  const drumH = 132;
  const bandW = drumW / 6;
  for (let b = 0; b < 6; b += 1) {
    const bx = drumX + b * bandW;
    const isCenter = b === 2 || b === 3;
    const isLight = b % 2 === 0;
    if (puzzle.dismissed) {
      ctx.fillStyle = isLight ? '#182134' : '#121828';
    } else if (puzzle.lampLit) {
      ctx.fillStyle = isCenter
        ? 'rgba(255, 246, 206, 0.56)'
        : isLight
          ? 'rgba(255, 228, 154, 0.44)'
          : 'rgba(242, 173, 67, 0.30)';
    } else {
      ctx.fillStyle = isCenter
        ? 'rgba(255, 232, 166, 0.42)'
        : isLight
          ? 'rgba(255, 216, 134, 0.30)'
          : 'rgba(218, 144, 46, 0.22)';
    }
    ctx.fillRect(bx, drumY, bandW, drumH);

    // Subtle curved prism highlight facet inside each vertical glass rib
    if (!puzzle.dismissed) {
      ctx.fillStyle = b < 3 ? 'rgba(255, 248, 224, 0.18)' : 'rgba(255, 220, 140, 0.14)';
      ctx.fillRect(bx + (b < 3 ? 2 : bandW - 5), drumY + 6, 3, drumH - 12);
    }
  }

  // Three-step molten core inside centre gap with capped glow so brass separators stay visible
  if (!puzzle.dismissed) {
    const baseR = (puzzle.lampLit ? 8.5 : 6.5) + (puzzle.lampLit ? Math.sin(time * 9) * 0.6 : Math.sin(time * 5) * 0.4);
    const coreGlow = ctx.createRadialGradient(cx, 214, 2, cx, 214, puzzle.lampLit ? 32 : 24);
    coreGlow.addColorStop(0, 'rgba(255, 244, 204, 0.55)');
    coreGlow.addColorStop(0.55, 'rgba(255, 214, 122, 0.38)');
    coreGlow.addColorStop(1, 'rgba(242, 173, 67, 0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(cx, 214, puzzle.lampLit ? 32 : 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd37a';
    ctx.beginPath();
    ctx.arc(cx, 214, baseR + 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff1c8';
    ctx.beginPath();
    ctx.arc(cx, 214, baseR + 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fffdf6';
    ctx.beginPath();
    ctx.arc(cx, 214, baseR, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2.5px vertical brass separators between the 6 prism bands + top/bottom drum rims
  ctx.strokeStyle = puzzle.dismissed ? '#3b465c' : PALETTE.brass;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(drumX, drumY, drumW, drumH);
  for (let s = 1; s < 6; s += 1) {
    const sx = drumX + s * bandW;
    ctx.beginPath();
    ctx.moveTo(sx, drumY);
    ctx.lineTo(sx, drumY + drumH);
    ctx.stroke();
  }

  // Horizontal brass equator band across the Fresnel drum
  ctx.fillStyle = puzzle.dismissed ? '#2c3549' : PALETTE.brass;
  ctx.fillRect(552, 211, 180, 6);
  ctx.fillStyle = puzzle.dismissed ? '#49546b' : 'rgba(255, 224, 150, 0.72)';
  ctx.fillRect(554, 212, 176, 1.5);

  // Heavy outer brass bezel, 12 hour ticks, and broken prism arc segments
  ctx.strokeStyle = puzzle.dismissed ? '#384256' : PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, 214, 70, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = puzzle.dismissed ? '#4b556a' : 'rgba(255, 224, 150, 0.72)';
  for (let tick = 0; tick < 12; tick += 1) {
    const a = (tick / 12) * Math.PI * 2 - Math.PI / 2;
    const major = tick % 3 === 0;
    const r0 = major ? 58 : 62;
    ctx.lineWidth = major ? 2.6 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, 214 + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * 67, 214 + Math.sin(a) * 67);
    ctx.stroke();
  }

  const segRadii = [30, 48];
  const segSpan = Math.PI * 0.34;
  for (let i = 0; i < segRadii.length; i += 1) {
    ctx.strokeStyle = puzzle.dismissed ? '#384256' : 'rgba(255, 218, 140, 0.78)';
    ctx.lineWidth = 2.6;
    for (let s = 0; s < 4; s += 1) {
      const start = s * (Math.PI * 0.5) + 0.24 + i * 0.14;
      ctx.beginPath();
      ctx.arc(cx, 214, segRadii[i], start, start + segSpan);
      ctx.stroke();
    }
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

  // Small brass latch plate with keyhole on the lamp housing's front frame (around x=642, y=286)
  ctx.fillStyle = puzzle.cabinetUnlocked ? '#7f5119' : PALETTE.amber;
  ctx.fillRect(cx - 15, 276, 30, 20);
  ctx.strokeStyle = '#3b2511';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 15, 276, 30, 20);
  ctx.fillStyle = '#090d1a';
  ctx.beginPath();
  ctx.arc(cx, 283, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 1.6, 284, 3.2, 8);
  if (puzzle.cabinetUnlocked) {
    // Turned brass bolt indicator
    ctx.fillStyle = PALETTE.amberBright;
    ctx.fillRect(cx + 15, 283, 8, 5);
  }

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
  // Dark grounding shadow ellipses under keeper's boots (darker than floor sheen)
  ctx.fillStyle = 'rgba(2, 4, 10, 0.66)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 54, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(1, 3, 8, 0.90)';
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 40, 7, 0, 0, Math.PI * 2);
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

  // 2 px warm amber rim on lamp-facing side + 1.5 px cool rim on away side
  ctx.strokeStyle = puzzle.dismissed ? 'rgba(121, 153, 184, 0.6)' : 'rgba(255, 214, 130, 0.90)';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 2, y - 213);
  ctx.quadraticCurveTo(x + 22, y - 208, x + 31, y - 194);
  ctx.lineTo(x + 22, y - 186);
  ctx.lineTo(x + 26, y - 170);
  ctx.lineTo(x + 21, y - 158);
  ctx.lineTo(x + 41, y - 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(126, 170, 224, 0.72)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 2, y - 213);
  ctx.quadraticCurveTo(x - 22, y - 208, x - 33, y - 196);
  ctx.lineTo(x - 18, y - 184);
  ctx.lineTo(x - 24, y - 160);
  ctx.lineTo(x - 36, y - 2);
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

  // Tighter, darker grounding ellipse under apprentice's feet
  ctx.fillStyle = 'rgba(2, 4, 10, 0.76)';
  ctx.beginPath();
  ctx.ellipse(0, 3 + bob, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots
  ctx.fillStyle = PALETTE.silhouette;
  ctx.fillRect(-14 + stride, -26, 10, 26);
  ctx.fillRect(4 - stride, -26, 10, 26);
  ctx.fillStyle = 'rgba(90, 120, 170, 0.10)';
  ctx.fillRect(-14 + stride, -26, 10, 26);
  ctx.fillRect(4 - stride, -26, 10, 26);

  // Hooded rain cloak + satchel silhouette with subtle cool interior tint
  ctx.beginPath();
  ctx.moveTo(-26, -24);
  ctx.lineTo(-18, -124);
  ctx.lineTo(18, -124);
  ctx.lineTo(25, -24);
  ctx.closePath();
  ctx.fillStyle = PALETTE.silhouette;
  ctx.fill();
  ctx.fillStyle = 'rgba(90, 120, 170, 0.10)';
  ctx.fill();

  // Hooded head silhouette
  ctx.fillStyle = PALETTE.silhouette;
  ctx.beginPath();
  ctx.arc(2, -142, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-18, -138);
  ctx.quadraticCurveTo(-4, -172, 16, -150);
  ctx.lineTo(6, -128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(90, 120, 170, 0.10)';
  ctx.fill();

  // 2 px warm amber rim on lamp-facing side + 1.5 px cool rim on away side (continuing past cloak to boots)
  const lampSide = (642 >= x ? 1 : -1) * player.facing;
  const awaySide = -lampSide;
  ctx.strokeStyle = 'rgba(255, 214, 130, 0.90)';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(lampSide * 4, -158);
  ctx.quadraticCurveTo(lampSide * 18, -150, lampSide * 17, -132);
  ctx.lineTo(lampSide * 19, -124);
  ctx.lineTo(lampSide * 25, -24);
  ctx.moveTo(lampSide * 14, -24);
  ctx.lineTo(lampSide * 14, -2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(126, 170, 224, 0.78)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(awaySide * 4, -158);
  ctx.quadraticCurveTo(awaySide * 16, -152, awaySide * 18, -136);
  ctx.lineTo(awaySide * 18, -124);
  ctx.lineTo(awaySide * 26, -24);
  ctx.moveTo(awaySide * 14, -24);
  ctx.lineTo(awaySide * 14, -2);
  ctx.stroke();

  ctx.restore();
}

export function paintHarbour(ctx, state) {
  const { puzzle, dialogue, player, dustMotes, rainDrops, time } = state;

  // Deep indigo top to near-black floor vertical wall gradient
  const bg = ctx.createLinearGradient(0, 0, 0, FIELD.floorY);
  bg.addColorStop(0, '#101b36');
  bg.addColorStop(0.55, '#0d152a');
  bg.addColorStop(1, '#060912');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, FIELD.width, FIELD.floorY);

  // Broad soft radial amber glow centred on the lamp (~520 px, 10% alpha)
  if (!puzzle.dismissed) {
    const wallGlow = ctx.createRadialGradient(642, 214, 40, 642, 214, 520);
    wallGlow.addColorStop(0, puzzle.lampLit ? 'rgba(242, 173, 67, 0.14)' : 'rgba(242, 173, 67, 0.11)');
    wallGlow.addColorStop(0.55, 'rgba(242, 173, 67, 0.05)');
    wallGlow.addColorStop(1, 'rgba(242, 173, 67, 0)');
    ctx.fillStyle = wallGlow;
    ctx.fillRect(0, 0, FIELD.width, FIELD.floorY);
  }

  // Stone masonry courses fading smoothly with distance from the lamp
  const brickGrad = ctx.createRadialGradient(642, 214, 80, 642, 214, 660);
  brickGrad.addColorStop(0, 'rgba(38, 52, 82, 0.56)');
  brickGrad.addColorStop(0.55, 'rgba(20, 29, 52, 0.34)');
  brickGrad.addColorStop(1, 'rgba(9, 13, 24, 0.10)');
  ctx.strokeStyle = brickGrad;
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

  // Timber ceiling rafters
  ctx.fillStyle = '#0d1323';
  ctx.fillRect(0, 0, FIELD.width, 32);
  for (let rx = 120; rx < FIELD.width; rx += 220) {
    ctx.fillRect(rx, 0, 26, 74);
  }

  // Wet timber plank floor with faint sheen ellipse & two short vertical lamp reflections
  const floorGrad = ctx.createLinearGradient(0, FIELD.floorY, 0, 616);
  floorGrad.addColorStop(0, '#121a2a');
  floorGrad.addColorStop(1, '#080c16');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, FIELD.floorY, FIELD.width, 616 - FIELD.floorY);

  ctx.strokeStyle = 'rgba(242, 173, 67, 0.12)';
  ctx.lineWidth = 1.5;
  for (let py = FIELD.floorY + 12; py < 616; py += 20) {
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(FIELD.width, py);
    ctx.stroke();
  }

  if (!puzzle.dismissed) {
    const sheen = ctx.createRadialGradient(642, 488, 10, 642, 488, 210);
    sheen.addColorStop(0, puzzle.lampLit ? 'rgba(255, 222, 138, 0.20)' : 'rgba(242, 173, 67, 0.11)');
    sheen.addColorStop(0.65, 'rgba(242, 173, 67, 0.04)');
    sheen.addColorStop(1, 'rgba(242, 173, 67, 0)');
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.ellipse(642, 488, 200, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Two short vertical reflections under the lamp core
    const reflXs = [631, 653];
    for (let i = 0; i < reflXs.length; i += 1) {
      const rx = reflXs[i];
      const reflGrad = ctx.createLinearGradient(rx, 475, rx, 498);
      reflGrad.addColorStop(0, puzzle.lampLit ? 'rgba(255, 232, 166, 0.24)' : 'rgba(255, 216, 134, 0.14)');
      reflGrad.addColorStop(1, 'rgba(242, 173, 67, 0)');
      ctx.strokeStyle = reflGrad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rx, 475);
      ctx.lineTo(rx, 498);
      ctx.stroke();
    }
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

  // Page-wide edge vignette (max 22% black) drawing the eye toward the lamp
  const pageVig = ctx.createRadialGradient(642, 240, 260, 642, 290, 760);
  pageVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  pageVig.addColorStop(0.62, 'rgba(0, 0, 0, 0.08)');
  pageVig.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
  ctx.fillStyle = pageVig;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}
