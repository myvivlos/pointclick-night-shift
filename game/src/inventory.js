// Bottom 2-object inventory strip (Brass Key + Folded Tide Chart), clue ledger, and Restart button.

import { FONT_SERIF, FONT_UI, INVENTORY_BAR, PALETTE } from './config.js';
import { readTideChart } from './puzzle.js';

export const INVENTORY_ITEMS = {
  'brass-key': {
    id: 'brass-key',
    name: 'Brass Key',
    unreadSub: 'Lamp Cabinet Latch',
    usedSub: 'Cabinet Unlocked',
  },
  'tide-chart': {
    id: 'tide-chart',
    name: 'Tide Chart',
    unreadSub: 'Folded Parchment',
    readSub: 'Shoal Tide 03:00',
  },
};

export function createInventory() {
  return {
    items: ['tide-chart'],
    selectedId: null,
  };
}

export function addInventoryItem(inv, id) {
  if (!inv.items.includes(id)) inv.items.push(id);
}

export function selectInventoryItem(inv, id) {
  if (!inv.items.includes(id)) return false;
  inv.selectedId = inv.selectedId === id ? null : id;
  return true;
}

export function inspectInventoryItem(inv, id, puzzle) {
  if (!inv.items.includes(id)) return null;
  if (id === 'tide-chart') {
    const wasUnread = !puzzle.tideChartRead;
    const result = readTideChart(puzzle);
    if (!wasUnread) selectInventoryItem(inv, id);
    return { kind: 'tide-chart', wasUnread, ...result };
  }
  selectInventoryItem(inv, id);
  return {
    kind: 'brass-key',
    selected: inv.selectedId === 'brass-key',
    clue: puzzle.cabinetUnlocked
      ? 'The heavy brass key already unlatched the Fresnel lamp housing.'
      : 'Brass Key selected—click the Lamp Mechanism to unlock its cabinet.',
  };
}

export function hitTestInventory(inv, x, y) {
  for (let i = 0; i < INVENTORY_BAR.slots.length; i += 1) {
    const slot = INVENTORY_BAR.slots[i];
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      return inv.items.includes(slot.id) ? slot.id : null;
    }
  }
  return null;
}

export function hitTestRestartButton(x, y) {
  const b = INVENTORY_BAR.restartButton;
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

function drawBrassKeyIcon(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.28);
  ctx.strokeStyle = PALETTE.amberBright;
  ctx.fillStyle = PALETTE.amber;
  ctx.lineWidth = 3;
  // Key bow
  ctx.beginPath();
  ctx.arc(-13, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#151c2c';
  ctx.beginPath();
  ctx.arc(-13, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  // Shaft and ward teeth
  ctx.strokeStyle = PALETTE.amberBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(18, 0);
  ctx.moveTo(11, 0);
  ctx.lineTo(11, 8);
  ctx.moveTo(17, 0);
  ctx.lineTo(17, 6);
  ctx.stroke();
  ctx.restore();
}

function drawTideChartIcon(ctx, cx, cy, opened) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = opened ? '#f3e3bd' : '#d7c39a';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -13);
  ctx.lineTo(-4, -16);
  ctx.lineTo(6, -12);
  ctx.lineTo(19, -15);
  ctx.lineTo(19, 14);
  ctx.lineTo(6, 16);
  ctx.lineTo(-4, 12);
  ctx.lineTo(-18, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fold creases & tide curve
  ctx.strokeStyle = '#7d5a2b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-4, -15);
  ctx.lineTo(-4, 12);
  ctx.moveTo(6, -12);
  ctx.lineTo(6, 16);
  ctx.stroke();

  ctx.strokeStyle = '#1d496e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, 3);
  ctx.quadraticCurveTo(-5, -6, 3, 2);
  ctx.quadraticCurveTo(10, 8, 15, -3);
  ctx.stroke();
  ctx.restore();
}

export function drawInventoryStrip(ctx, inv, puzzle, hoverSlotId, hoverRestart) {
  const bar = INVENTORY_BAR;
  ctx.fillStyle = '#0c1222';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);

  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, bar.y);
  ctx.lineTo(bar.w, bar.y);
  ctx.stroke();

  // Left title column
  ctx.font = `bold 14px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('SATCHEL', 24, bar.y + 22);
  ctx.font = `600 16px ${FONT_SERIF}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`${inv.items.length} / 2 Objects`, 24, bar.y + 46);
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillStyle = 'rgba(201, 184, 150, 0.72)';
  ctx.fillText('Click item to use', 24, bar.y + 72);

  // Two fixed object slots
  for (let i = 0; i < bar.slots.length; i += 1) {
    const slot = bar.slots[i];
    const hasItem = inv.items.includes(slot.id);
    const selected = inv.selectedId === slot.id;
    const hovered = hoverSlotId === slot.id && hasItem;

    ctx.fillStyle = selected
      ? 'rgba(72, 48, 18, 0.95)'
      : hovered
        ? 'rgba(36, 48, 72, 0.95)'
        : 'rgba(18, 26, 44, 0.95)';
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h);

    ctx.strokeStyle = selected
      ? PALETTE.amberBright
      : hovered
        ? PALETTE.amber
        : hasItem
          ? PALETTE.brass
          : 'rgba(184, 118, 36, 0.32)';
    ctx.lineWidth = selected ? 3 : 1.8;
    ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);

    if (!hasItem) {
      ctx.font = `15px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(201, 184, 150, 0.45)';
      ctx.fillText('Brass Key (check logbook)', slot.x + slot.w / 2, slot.y + slot.h / 2);
      continue;
    }

    const iconX = slot.x + 36;
    const iconY = slot.y + slot.h / 2;
    ctx.fillStyle = 'rgba(10, 15, 28, 0.78)';
    ctx.beginPath();
    ctx.arc(iconX, iconY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 173, 67, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const meta = INVENTORY_ITEMS[slot.id];
    let sub = meta.unreadSub;
    if (slot.id === 'brass-key') {
      drawBrassKeyIcon(ctx, iconX, iconY);
      sub = puzzle.cabinetUnlocked ? meta.usedSub : selected ? 'Selected • Use on Lamp' : meta.unreadSub;
    } else {
      drawTideChartIcon(ctx, iconX, iconY, puzzle.tideChartRead);
      sub = puzzle.tideChartRead ? meta.readSub : 'Click to Unfold';
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `bold 18px ${FONT_SERIF}`;
    ctx.fillStyle = selected ? PALETTE.amberBright : PALETTE.parchment;
    ctx.fillText(meta.name, slot.x + 70, slot.y + 15);

    ctx.font = `600 14px ${FONT_UI}`;
    ctx.fillStyle = selected || (slot.id === 'tide-chart' && puzzle.tideChartRead)
      ? PALETTE.amber
      : PALETTE.muted;
    ctx.fillText(sub, slot.x + 70, slot.y + 42);
  }

  // Clue ledger panel
  const ledger = bar.ledger;
  ctx.fillStyle = 'rgba(16, 23, 40, 0.92)';
  ctx.fillRect(ledger.x, ledger.y, ledger.w, ledger.h);
  ctx.strokeStyle = 'rgba(184, 118, 36, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(ledger.x, ledger.y, ledger.w, ledger.h);

  ctx.font = `bold 13px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('WATCH LEDGER', ledger.x + 16, ledger.y + 12);

  const checks = [
    { done: puzzle.logbookRead, text: 'Logbook' },
    { done: puzzle.tideChartRead, text: 'Chart (03:00)' },
    { done: puzzle.portholeChecked, text: 'Buoy (3x)' },
    { done: puzzle.cabinetUnlocked, text: 'Cabinet' },
  ];
  ctx.font = `600 14px ${FONT_UI}`;
  checks.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = ledger.x + 16 + col * 190;
    const cy = ledger.y + 33 + row * 20;
    ctx.fillStyle = c.done ? PALETTE.amberBright : 'rgba(201, 184, 150, 0.55)';
    ctx.fillText(`${c.done ? '✓' : '○'} ${c.text}`, cx, cy);
  });

  // Restart button
  const btn = bar.restartButton;
  ctx.fillStyle = hoverRestart ? 'rgba(68, 44, 18, 0.96)' : 'rgba(24, 34, 56, 0.96)';
  ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
  ctx.strokeStyle = hoverRestart ? PALETTE.amberBright : PALETTE.brass;
  ctx.lineWidth = hoverRestart ? 2.4 : 1.8;
  ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);

  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = hoverRestart ? PALETTE.amberBright : PALETTE.parchment;
  ctx.fillText('Restart [R]', btn.x + btn.w / 2, btn.y + btn.h / 2);
}
