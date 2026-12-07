// DPR-aware 1280x720 compositor delegating to scene, hotspots, dialogue, inventory, and screens.

import { FIELD, PALETTE } from './config.js';
import { paintHarbour } from './scene.js';
import { drawCursor, drawHotspotHints, getCursorLabel, getTargetById } from './hotspots.js';
import { drawDialogueBox } from './dialogue.js';
import { drawInventoryStrip } from './inventory.js';
import { drawLoseScreen, drawTitleScreen, drawWinScreen, SCREEN_LOSE, SCREEN_SCENE, SCREEN_TITLE, SCREEN_WIN } from './screens.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(window.innerWidth * ratio));
    const height = Math.max(1, Math.round(window.innerHeight * ratio));
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function draw(state) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.skyTop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    paintHarbour(ctx, state);

    if (state.screen === SCREEN_SCENE) {
      drawHotspotHints(ctx, state.hoverTargetId, state.inventory.selectedId, state.puzzle, state.time);
      drawDialogueBox(ctx, state.dialogue, state.hoverChoiceIndex);
      drawInventoryStrip(ctx, state.inventory, state.puzzle, state.hoverSlotId, state.hoverRestart);
    } else if (state.screen === SCREEN_TITLE) {
      drawTitleScreen(ctx);
    } else if (state.screen === SCREEN_WIN) {
      drawWinScreen(ctx, state.dialogue);
    } else if (state.screen === SCREEN_LOSE) {
      drawLoseScreen(ctx, state.puzzle);
    }

    if (state.showCursor) {
      const target = state.screen === SCREEN_SCENE ? getTargetById(state.hoverTargetId) : null;
      let cursorLabel = '';
      let active = false;
      if (state.screen === SCREEN_SCENE) {
        if (state.hoverRestart) {
          cursorLabel = 'Restart Shift';
          active = true;
        } else if (state.hoverSlotId) {
          cursorLabel = state.hoverSlotId === 'brass-key' ? 'Use Brass Key' : 'Read Tide Chart';
          active = true;
        } else if (state.hoverChoiceIndex >= 0) {
          cursorLabel = 'Choose Reply';
          active = true;
        } else {
          cursorLabel = getCursorLabel(target, state.inventory.selectedId, state.puzzle);
          active = Boolean(target);
        }
      }
      drawCursor(ctx, state.cursor.x, state.cursor.y, cursorLabel, active);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, resize };
}
