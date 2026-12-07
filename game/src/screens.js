// Atmospheric Title, Win, and Lose screens painted over the live harbour room.

import { FIELD, FONT_SERIF, FONT_UI, GAME_HOOK, GAME_TITLE, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_SCENE = 'scene';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

export function drawRestartHint(ctx, text, y) {
  ctx.font = `600 18px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(text, FIELD.width / 2, y);
}

function drawFramedBanner(ctx, y, h, borderColor) {
  const w = 880;
  const x = (FIELD.width - w) / 2;

  ctx.fillStyle = 'rgba(7, 11, 24, 0.88)';
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);

  ctx.strokeStyle = 'rgba(242, 173, 67, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);

  return { x, y, w, h };
}

export function drawTitleScreen(ctx) {
  // Vignette behind center card while leaving lamp + Vesper + porthole visible above
  ctx.fillStyle = 'rgba(6, 10, 22, 0.34)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const card = drawFramedBanner(ctx, 276, 304, PALETTE.amber);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Subtitle emblem
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('POINT & CLICK HARBOUR MYSTERY  •  2:00 A.M.', FIELD.width / 2, card.y + 42);

  // Hand-lettered style layered serif title
  ctx.font = `bold 50px ${FONT_SERIF}`;
  ctx.fillStyle = '#060914';
  ctx.fillText(GAME_TITLE, FIELD.width / 2 + 3, card.y + 104);
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText(GAME_TITLE, FIELD.width / 2, card.y + 101);

  // Brass divider rule
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(card.x + 150, card.y + 144);
  ctx.lineTo(card.x + card.w - 150, card.y + 144);
  ctx.stroke();

  // One-line story hook
  ctx.font = `21px ${FONT_SERIF}`;
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(GAME_HOOK, FIELD.width / 2, card.y + 178);

  // Primary CTA pill
  const ctaW = 390;
  const ctaH = 48;
  const ctaX = (FIELD.width - ctaW) / 2;
  const ctaY = card.y + 212;
  ctx.fillStyle = 'rgba(74, 48, 16, 0.96)';
  ctx.fillRect(ctaX, ctaY, ctaW, ctaH);
  ctx.strokeStyle = PALETTE.amberBright;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(ctaX, ctaY, ctaW, ctaH);

  ctx.font = `bold 21px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText('Click to begin  /  Press Enter', FIELD.width / 2, ctaY + ctaH / 2);

  drawRestartHint(ctx, 'Press R to restart anytime', card.y + 284);
}

export function drawWinScreen(ctx, dialogue) {
  ctx.fillStyle = 'rgba(8, 12, 24, 0.28)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const card = drawFramedBanner(ctx, 276, 300, PALETTE.amberBright);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText('WATCH COMPLETE  •  03:00 SPRING SHOAL BEACON LIT', FIELD.width / 2, card.y + 42);

  ctx.font = `bold 44px ${FONT_SERIF}`;
  ctx.fillStyle = '#060914';
  ctx.fillText('The Steamer Clears Red Shoal', FIELD.width / 2 + 2, card.y + 98);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText('The Steamer Clears Red Shoal', FIELD.width / 2, card.y + 96);

  const payoff = dialogue.memory === 'confessed'
    ? 'Vesper remembers your earlier bluff—yet respects that you owned it and saved the ship.'
    : 'Keeper Vesper salutes your honest watch: every line in the logbook rang true.';
  ctx.font = `20px ${FONT_SERIF}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(payoff, FIELD.width / 2, card.y + 154);

  const ctaW = 430;
  const ctaH = 48;
  const ctaX = (FIELD.width - ctaW) / 2;
  const ctaY = card.y + 196;
  ctx.fillStyle = 'rgba(72, 48, 18, 0.96)';
  ctx.fillRect(ctaX, ctaY, ctaW, ctaH);
  ctx.strokeStyle = PALETTE.amberBright;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(ctaX, ctaY, ctaW, ctaH);

  ctx.font = `bold 20px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText('Click or press Enter / R to play again', FIELD.width / 2, ctaY + ctaH / 2);

  drawRestartHint(ctx, 'Restart resets puzzle, clues, and Vesper memory', card.y + 272);
}

export function drawLoseScreen(ctx, puzzle) {
  ctx.fillStyle = 'rgba(5, 8, 18, 0.5)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const card = drawFramedBanner(ctx, 276, 300, PALETTE.accent);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText('SHIFT ENDED  •  VESPER RELIEVES YOU OF THE LAMP', FIELD.width / 2, card.y + 42);

  ctx.font = `bold 44px ${FONT_SERIF}`;
  ctx.fillStyle = '#060914';
  ctx.fillText('Turned Down the Wet Stairs', FIELD.width / 2 + 2, card.y + 98);
  ctx.fillStyle = '#ffd5c4';
  ctx.fillText('Turned Down the Wet Stairs', FIELD.width / 2, card.y + 96);

  const reasonLine = puzzle.dismissReason === 'wrong-tide'
    ? 'Two false hours on the brass dial nearly grounded the packet steamer—Vesper shuts the housing.'
    : 'You lied to Keeper Vesper and refused to own it—he takes back the watch lantern himself.';
  ctx.font = `20px ${FONT_SERIF}`;
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(reasonLine, FIELD.width / 2, card.y + 154);

  const ctaW = 420;
  const ctaH = 48;
  const ctaX = (FIELD.width - ctaW) / 2;
  const ctaY = card.y + 196;
  ctx.fillStyle = 'rgba(110, 36, 26, 0.94)';
  ctx.fillRect(ctaX, ctaY, ctaW, ctaH);
  ctx.strokeStyle = '#ff9c75';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(ctaX, ctaY, ctaW, ctaH);

  ctx.font = `bold 20px ${FONT_UI}`;
  ctx.fillStyle = '#ffe5d9';
  ctx.fillText('Click or press Enter / R to try again', FIELD.width / 2, ctaY + ctaH / 2);

  drawRestartHint(ctx, 'Press R anytime to restart the 2:00 a.m. shift', card.y + 272);
}
