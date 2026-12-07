// Story-driven harbour lamp puzzle logic: logbook, tide chart, porthole, key, and dial.

import { TARGET_TIDE_HOUR } from './config.js';

export function createPuzzleState() {
  return {
    logbookRead: false,
    hasBrassKey: false,
    tideChartRead: false,
    portholeChecked: false,
    cabinetUnlocked: false,
    selectedHour: '02:00',
    lampLit: false,
    dismissed: false,
    dismissReason: '',
    mistakes: 0,
  };
}

export function readLogbookClue(state) {
  const firstVisit = !state.hasBrassKey;
  state.logbookRead = true;
  state.hasBrassKey = true;
  return {
    firstVisit,
    clue: 'Dec 7 — Spring Shoal Tide turns at Third Bell. Verify on Tide Chart.',
  };
}

export function inspectPortholeClue(state) {
  state.portholeChecked = true;
  return {
    flashes: 3,
    clue: 'Through the rain, the shoal buoy blinks three amber beats—Third Bell (03:00).',
  };
}

export function readTideChart(state) {
  state.tideChartRead = true;
  return {
    targetHour: TARGET_TIDE_HOUR,
    clue: 'Shoal Table: Third Bell = 03:00 sharp. Wrong hour blinds the packet steamer.',
  };
}

export function unlockLampCabinet(state) {
  if (state.cabinetUnlocked) return false;
  state.cabinetUnlocked = true;
  return true;
}

export function solveLamp(state) {
  state.selectedHour = TARGET_TIDE_HOUR;
  state.lampLit = true;
}

export function triggerDismissal(state, reason) {
  state.dismissed = true;
  state.dismissReason = reason;
}

export function setLampHour(state, hour) {
  state.selectedHour = hour;
  if (hour === TARGET_TIDE_HOUR) {
    solveLamp(state);
    return 'solved';
  }
  state.mistakes += 1;
  if (state.mistakes >= 2) {
    triggerDismissal(state, 'wrong-tide');
    return 'dismissed';
  }
  return 'wrong';
}
