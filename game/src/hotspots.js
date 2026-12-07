// Three compact room hotspots + NPC Keeper Vesper, hit testing, usable halos, and contextual cursor.

import { FONT_UI, PALETTE } from './config.js';

export const HOTSPOTS = [
  {
    id: 'logbook',
    label: 'Watch Logbook',
    verb: 'Read',
    rect: { x: 105, y: 315, w: 225, h: 155 },
    walkX: 230,
  },
  {
    id: 'lamp',
    label: 'Lamp Mechanism',
    verb: 'Operate',
    rect: { x: 515, y: 95, w: 255, h: 355 },
    walkX: 640,
  },
  {
    id: 'porthole',
    label: 'Storm Porthole',
    verb: 'Look',
    rect: { x: 940, y: 155, w: 215, h: 215 },
    walkX: 990,
  },
];

export const NPC_VESPER = {
  id: 'vesper',
  label: 'Keeper Vesper',
  verb: 'Talk',
  rect: { x: 350, y: 205, w: 120, h: 265 },
  walkX: 492,
};

const ALL_TARGETS = [...HOTSPOTS, NPC_VESPER];

export function hitTest(x, y) {
  for (let i = 0; i < ALL_TARGETS.length; i += 1) {
    const t = ALL_TARGETS[i];
    const r = t.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return t;
    }
  }
  return null;
}

export function getTargetById(id) {
  return ALL_TARGETS.find((t) => t.id === id) ?? null;
}

export function getCursorLabel(target, selectedItemId, puzzle) {
  if (!target) {
    if (selectedItemId === 'brass-key') return 'Brass Key (click Lamp)';
    if (selectedItemId === 'tide-chart') return 'Tide Chart (03:00)';
    return '';
  }
  if (target.id === 'lamp') {
    if (!puzzle.cabinetUnlocked) {
      return selectedItemId === 'brass-key'
        ? 'Unlock Lamp with Brass Key'
        : 'Inspect Lamp Latch';
    }
    return 'Turn Tide Dial';
  }
  if (target.id === 'logbook') return puzzle.logbookRead ? 'Re-read Watch Logbook' : 'Read Watch Logbook';
  if (target.id === 'porthole') return 'Watch Storm Porthole';
  if (target.id === 'vesper') return 'Talk to Keeper Vesper';
  return `${target.verb} ${target.label}`;
}

export function drawHotspotHints(ctx, hoverId, selectedItemId, puzzle, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 3.1);

  for (let i = 0; i < ALL_TARGETS.length; i += 1) {
    const t = ALL_TARGETS[i];
    const r = t.rect;
    const isHover = hoverId === t.id;
    const isHotspot = t.id !== 'vesper';

    // Keep the 3 main hotspots subtly ringed & tagged so usability reads immediately on contact sheets.
    if (isHotspot || isHover) {
      ctx.save();
      ctx.strokeStyle = isHover
        ? PALETTE.amberBright
        : `rgba(242, 173, 67, ${0.38 + pulse * 0.22})`;
      ctx.lineWidth = isHover ? 3 : 1.6;
      if (t.id === 'porthole') {
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2, r.y + r.h / 2, r.w / 2 + 4, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const corner = 16;
        // Crisp brass corner brackets
        ctx.beginPath();
        ctx.moveTo(r.x, r.y + corner);
        ctx.lineTo(r.x, r.y);
        ctx.lineTo(r.x + corner, r.y);
        ctx.moveTo(r.x + r.w - corner, r.y);
        ctx.lineTo(r.x + r.w, r.y);
        ctx.lineTo(r.x + r.w, r.y + corner);
        ctx.moveTo(r.x, r.y + r.h - corner);
        ctx.lineTo(r.x, r.y + r.h);
        ctx.lineTo(r.x + corner, r.y + r.h);
        ctx.moveTo(r.x + r.w - corner, r.y + r.h);
        ctx.lineTo(r.x + r.w, r.y + r.h);
        ctx.lineTo(r.x + r.w, r.y + r.h - corner);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Small nameplate pill above each of the 3 hotspots (kept distinct from cursor verb badge).
    if (isHotspot || isHover) {
      const text = t.label;
      ctx.font = `${isHover ? 'bold 15px' : '600 13px'} ${FONT_UI}`;
      const padX = isHover ? 14 : 10;
      const pillW = ctx.measureText(text).width + padX * 2;
      const pillH = isHover ? 26 : 22;
      const cx = Math.min(1250 - pillW / 2, Math.max(30 + pillW / 2, r.x + r.w / 2));
      const pillX = cx - pillW / 2;
      const pillY = t.id === 'lamp' ? r.y - 12 : r.y - pillH - 8;

      ctx.fillStyle = isHover ? 'rgba(56, 36, 14, 0.95)' : 'rgba(11, 17, 32, 0.88)';
      ctx.fillRect(pillX, pillY, pillW, pillH);
      ctx.strokeStyle = isHover ? PALETTE.amberBright : 'rgba(242, 173, 67, 0.72)';
      ctx.lineWidth = isHover ? 2.2 : 1.3;
      ctx.strokeRect(pillX, pillY, pillW, pillH);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isHover ? PALETTE.amberBright : PALETTE.parchment;
      ctx.fillText(text, cx, pillY + pillH / 2);
    }
  }
}

export function drawCursor(ctx, x, y, label, active) {
  if (x < 0 || y < 0) return;
  ctx.save();
  ctx.translate(x, y);

  // Hand-drawn brass pointer needle
  ctx.fillStyle = active ? PALETTE.amberBright : PALETTE.parchment;
  ctx.strokeStyle = '#090d1a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 22);
  ctx.lineTo(6, 17);
  ctx.lineTo(11, 26);
  ctx.lineTo(15, 24);
  ctx.lineTo(10, 15);
  ctx.lineTo(17, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (label) {
    ctx.font = `bold 14px ${FONT_UI}`;
    const w = ctx.measureText(label).width + 18;
    const h = 24;
    const ox = x > 980 ? -w - 14 : 20;
    const oy = y > 670 ? -28 : 14;
    ctx.fillStyle = 'rgba(9, 13, 26, 0.94)';
    ctx.fillRect(ox, oy, w, h);
    ctx.strokeStyle = active ? PALETTE.amberBright : PALETTE.brass;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(ox, oy, w, h);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? PALETTE.amberBright : PALETTE.parchment;
    ctx.fillText(label, ox + 9, oy + h / 2);
  }

  ctx.restore();
}
