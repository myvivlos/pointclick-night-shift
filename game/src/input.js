// Pointer coordinates mapped into logical 1280x720 space, click queue, and keyboard shortcuts.

import { FIELD } from './config.js';

export function createInput(canvas) {
  const pointer = { x: FIELD.width / 2, y: FIELD.height / 2, inside: false };
  const clicks = [];
  const keys = [];

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const scale = Math.min(w / FIELD.width, h / FIELD.height);
    const ox = (w - FIELD.width * scale) / 2;
    const oy = (h - FIELD.height * scale) / 2;
    return {
      x: (clientX - rect.left - ox) / scale,
      y: (clientY - rect.top - oy) / scale,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const pt = toLogical(event.clientX, event.clientY);
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.inside = true;
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pt = toLogical(event.clientX, event.clientY);
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.inside = true;
    clicks.push({ x: pt.x, y: pt.y, button: event.button });
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (['Enter', 'Space', 'KeyR', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Escape', 'Tab'].includes(event.code)) {
      event.preventDefault();
      keys.push(event.code);
    }
  });

  return {
    pointer,
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    takeKeys() {
      return keys.splice(0, keys.length);
    },
  };
}
