// Tuning constants, 1280x720 logical geometry, and harbour palette.
// Everything renders offline on Canvas 2D with system serif/sans fallbacks.

export const GAME_TITLE = 'Night Shift at the Harbour Lamp';
export const GAME_HOOK = '2:00 a.m. in the storm tower — verify the shoal tide and light the beacon before dawn.';

export const FIELD = {
  width: 1280,
  height: 720,
  floorY: 472,
};

/** Fixed simulation step in seconds. */
export const STEP = 1 / 60;

/** Correct tide hour revealed by the logbook + tide chart + buoy flashes. */
export const TARGET_TIDE_HOUR = '03:00';
export const TIDE_HOURS = ['01:00', '02:00', '03:00', '04:00'];

export const WALK_FLOOR = {
  minX: 170,
  maxX: 1080,
  feetY: 482,
  speed: 620,
  reachDistance: 120,
};

export const DIALOGUE_BOX = {
  x: 40,
  y: 506,
  w: 1200,
  h: 100,
};

export const CHOICE_BAR = {
  x: 140,
  y: 454,
  w: 1000,
  h: 42,
  gap: 12,
};

export const INVENTORY_BAR = {
  x: 0,
  y: 616,
  w: 1280,
  h: 104,
  slots: [
    { id: 'brass-key', x: 175, y: 630, w: 245, h: 76 },
    { id: 'tide-chart', x: 445, y: 630, w: 245, h: 76 },
  ],
  ledger: { x: 718, y: 630, w: 400, h: 76 },
  restartButton: { x: 1135, y: 640, w: 115, h: 52 },
};

export const PALETTE = {
  skyTop: '#0b1022',
  skyHorizon: '#16233d',
  slateDark: '#151c2c',
  slateMid: '#1e283b',
  slateLight: '#2a364d',
  amber: '#f2ad43',
  amberBright: '#ffd37a',
  brass: '#b87624',
  accent: '#e86a3a',
  silhouette: '#090d1a',
  parchment: '#f5ead4',
  muted: '#c9b896',
  panelBg: 'rgba(10, 15, 30, 0.94)',
  seaFoam: '#7999b8',
};

export const FONT_SERIF = 'Georgia, "Palatino Linotype", "Book Antiqua", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
