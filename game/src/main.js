// Boot and controller loop: fixed-step walking/weather, immediate point-and-click actions, and ?shot= hook.

import { FIELD, GAME_TITLE, STEP, WALK_FLOOR } from './config.js';
import { buildDustMotes, buildRainDrops, createRandom } from './random.js';
import { createPuzzleState, inspectPortholeClue, readLogbookClue, triggerDismissal, unlockLampCabinet } from './puzzle.js';
import { chooseOption, createDialogue, hitTestChoices, openKeeperDialogue, openLampDialDialogue, sayLine } from './dialogue.js';
import { addInventoryItem, createInventory, hitTestInventory, hitTestRestartButton, inspectInventoryItem, selectInventoryItem } from './inventory.js';
import { getTargetById, hitTest } from './hotspots.js';
import { SCREEN_LOSE, SCREEN_SCENE, SCREEN_TITLE, SCREEN_WIN } from './screens.js';
import { createAudio, playBellChime, playBrassClick, playFootstep, playLoseThud, playPaperRustle, playWinChord } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

export function createGameController(seed, options = {}) {
  const statusEl = options.statusEl ?? null;
  const audio = createAudio(options.audioEnabled ?? true);
  const random = createRandom(seed);

  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    puzzle: createPuzzleState(),
    dialogue: createDialogue(),
    inventory: createInventory(),
    player: { x: 250, y: WALK_FLOOR.feetY, targetX: 250, facing: 1, walking: false },
    pendingTargetId: null,
    hoverTargetId: null,
    hoverSlotId: null,
    hoverChoiceIndex: -1,
    hoverRestart: false,
    cursor: { x: 640, y: 360 },
    showCursor: false,
    rainDrops: buildRainDrops(random, 72),
    dustMotes: buildDustMotes(random, 28),
  };

  let footstepCooldown = 0;

  function announce(message) {
    if (statusEl) statusEl.textContent = message;
  }

  function reset() {
    state.screen = SCREEN_TITLE;
    state.time = 0;
    state.puzzle = createPuzzleState();
    state.dialogue = createDialogue();
    state.inventory = createInventory();
    state.player.x = 250;
    state.player.targetX = 250;
    state.player.facing = 1;
    state.player.walking = false;
    state.pendingTargetId = null;
    state.hoverTargetId = null;
    state.hoverSlotId = null;
    state.hoverChoiceIndex = -1;
    state.hoverRestart = false;
    announce(`${GAME_TITLE}. Click or press Enter to begin.`);
  }

  function startShift() {
    reset();
    state.screen = SCREEN_SCENE;
    announce('Night shift started in the harbour lamp room.');
  }

  function executeTarget(targetId) {
    const puzzle = state.puzzle;
    const dlg = state.dialogue;
    const inv = state.inventory;

    if (targetId === 'logbook') {
      const res = readLogbookClue(puzzle);
      addInventoryItem(inv, 'brass-key');
      playPaperRustle(audio);
      if (res.firstVisit) {
        sayLine(
          dlg,
          'Watch Logbook',
          res.clue,
          'You slip the Brass Key off the desk clasp and pocket it in your satchel.',
        );
        announce('Read watch logbook. Brass Key added to satchel.');
      } else {
        sayLine(dlg, 'Watch Logbook', res.clue, 'Your Tide Chart in the satchel translates Third Bell.');
        announce('Re-read watch logbook.');
      }
      return;
    }

    if (targetId === 'porthole') {
      const res = inspectPortholeClue(puzzle);
      playBellChime(audio);
      sayLine(
        dlg,
        'Storm Porthole',
        res.clue,
        'Rain sheets down the glass; the packet steamer needs the lamp lit at 03:00.',
      );
      announce('Watched storm porthole: buoy blinks three times.');
      return;
    }

    if (targetId === 'vesper') {
      playBellChime(audio);
      openKeeperDialogue(dlg, puzzle);
      announce('Speaking with Keeper Vesper.');
      return;
    }

    if (targetId === 'lamp') {
      if (!puzzle.cabinetUnlocked) {
        if (inv.selectedId === 'brass-key') {
          unlockLampCabinet(puzzle);
          inv.selectedId = null;
          playBrassClick(audio);
          sayLine(
            dlg,
            'Lamp Mechanism',
            'The Brass Key turns smoothly—the cabinet swings open, exposing the tide dial.',
            'Click the Lamp Mechanism again to set the hour.',
          );
          announce('Unlocked lamp cabinet with Brass Key.');
        } else {
          playBrassClick(audio);
          const hint = inv.items.includes('brass-key')
            ? 'Select the Brass Key in your satchel first, then click the Lamp Mechanism.'
            : 'The cabinet latch is locked. Check the Watch Logbook desk for the brass key.';
          sayLine(dlg, 'Lamp Mechanism', 'The Fresnel lamp cabinet is locked behind a heavy brass catch.', hint);
          announce('Lamp cabinet is locked.');
        }
        return;
      }

      if (dlg.memory === 'lied') {
        puzzle.mistakes += 1;
        if (puzzle.mistakes >= 2) {
          triggerDismissal(puzzle, 'insolence');
          state.screen = SCREEN_LOSE;
          playLoseThud(audio);
          announce('Dismissed by Keeper Vesper.');
          return;
        }
        playLoseThud(audio);
        sayLine(
          dlg,
          'Keeper Vesper',
          'Keep your hands off that dial! I remember your 01:00 bluff—talk to me first.',
          'Speak to Keeper Vesper and confess before touching the mechanism again.',
        );
        announce('Vesper blocks the lamp until you confess.');
        return;
      }

      playBrassClick(audio);
      openLampDialDialogue(dlg, puzzle);
      announce('Choose the tide hour on the lamp dial.');
    }
  }

  function interactHotspot(targetId, immediate = false) {
    if (state.screen !== SCREEN_SCENE) return;
    const target = getTargetById(targetId);
    if (!target) return;
    state.player.facing = target.walkX >= state.player.x ? 1 : -1;
    if (immediate || Math.abs(target.walkX - state.player.x) <= WALK_FLOOR.reachDistance) {
      state.player.x = target.walkX;
      state.player.targetX = target.walkX;
      state.player.walking = false;
      state.pendingTargetId = null;
      executeTarget(targetId);
      return;
    }
    state.player.targetX = target.walkX;
    state.player.walking = true;
    state.pendingTargetId = targetId;
  }

  function clickInventorySlot(slotId) {
    if (state.screen !== SCREEN_SCENE) return;
    const res = inspectInventoryItem(state.inventory, slotId, state.puzzle);
    if (!res) return;
    if (res.kind === 'tide-chart') {
      playPaperRustle(audio);
      sayLine(
        state.dialogue,
        'Folded Tide Chart',
        res.clue,
        'Return to the lamp cabinet with the Brass Key and set the dial to 03:00.',
      );
      announce('Inspected Tide Chart: Third Bell equals 03:00.');
    } else {
      playBrassClick(audio);
      sayLine(state.dialogue, 'Brass Key', res.clue, 'Click the Lamp Mechanism to unlock its brass housing.');
      announce(res.selected ? 'Selected Brass Key.' : 'Deselected Brass Key.');
    }
  }

  function selectInventory(slotId) {
    if (state.screen !== SCREEN_SCENE) return;
    state.inventory.selectedId = null;
    selectInventoryItem(state.inventory, slotId);
  }

  function pickChoice(index) {
    if (state.screen !== SCREEN_SCENE) return;
    const outcome = chooseOption(state.dialogue, index, state.puzzle);
    if (!outcome) return;
    if (outcome.kind === 'win') {
      state.screen = SCREEN_WIN;
      playWinChord(audio);
      announce('Beacon lit at 03:00! Steamer clears Red Shoal.');
    } else if (outcome.kind === 'lose') {
      state.screen = SCREEN_LOSE;
      playLoseThud(audio);
      announce('Shift ended: Keeper Vesper dismissed you.');
    } else if (outcome.kind === 'wrong-hour') {
      playLoseThud(audio);
      announce(`Wrong tide hour ${outcome.hour}.`);
    } else {
      playBellChime(audio);
      announce(`Vesper noted choice: ${outcome.value}.`);
    }
  }

  function setHover(targetId) {
    const target = getTargetById(targetId);
    state.hoverTargetId = target ? target.id : null;
    state.hoverSlotId = null;
    state.hoverChoiceIndex = -1;
    state.hoverRestart = false;
    if (target) {
      state.cursor = {
        x: target.rect.x + target.rect.w * 0.56,
        y: target.rect.y + target.rect.h * 0.44,
      };
      state.showCursor = true;
    }
  }

  function updateHover(pt) {
    state.cursor.x = pt.x;
    state.cursor.y = pt.y;
    state.showCursor = pt.x >= 0 && pt.x <= FIELD.width && pt.y >= 0 && pt.y <= FIELD.height;
    if (state.screen !== SCREEN_SCENE) {
      state.hoverTargetId = null;
      state.hoverSlotId = null;
      state.hoverChoiceIndex = -1;
      state.hoverRestart = false;
      return;
    }
    state.hoverChoiceIndex = hitTestChoices(state.dialogue, pt.x, pt.y);
    state.hoverSlotId = hitTestInventory(state.inventory, pt.x, pt.y);
    state.hoverRestart = hitTestRestartButton(pt.x, pt.y);
    const target = state.hoverChoiceIndex >= 0 || state.hoverSlotId || state.hoverRestart
      ? null
      : hitTest(pt.x, pt.y);
    state.hoverTargetId = target ? target.id : null;
  }

  function handleClick(click) {
    audio.unlock();
    updateHover(click);

    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
      startShift();
      return;
    }

    if (click.button === 2) {
      state.inventory.selectedId = null;
      return;
    }

    if (hitTestRestartButton(click.x, click.y)) {
      playBrassClick(audio);
      startShift();
      return;
    }

    const choiceIdx = hitTestChoices(state.dialogue, click.x, click.y);
    if (choiceIdx >= 0) {
      pickChoice(choiceIdx);
      return;
    }

    const slotId = hitTestInventory(state.inventory, click.x, click.y);
    if (slotId) {
      clickInventorySlot(slotId);
      return;
    }

    const target = hitTest(click.x, click.y);
    if (target) {
      interactHotspot(target.id, false);
      return;
    }

    // Walk freely along the lamp-room floorboards if floor clicked
    if (click.y >= 380 && click.y <= 504) {
      const dest = Math.min(WALK_FLOOR.maxX, Math.max(WALK_FLOOR.minX, click.x));
      state.player.targetX = dest;
      state.player.facing = dest >= state.player.x ? 1 : -1;
      state.player.walking = Math.abs(dest - state.player.x) > 4;
      state.pendingTargetId = null;
    }
  }

  function handleKey(code) {
    audio.unlock();
    if (code === 'KeyR') {
      playBrassClick(audio);
      startShift();
      return;
    }
    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
      if (code === 'Enter' || code === 'Space') startShift();
      return;
    }
    if (code === 'Escape') {
      state.inventory.selectedId = null;
      return;
    }
    if (code === 'Tab') {
      const next = state.inventory.items.find((id) => id !== state.inventory.selectedId) ?? state.inventory.items[0] ?? null;
      state.inventory.selectedId = next;
      playBrassClick(audio);
      return;
    }
    const digitMap = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 };
    if (code in digitMap && state.dialogue.choices.length > 0) {
      pickChoice(digitMap[code]);
    }
  }

  function step(dt) {
    state.time += dt;
    if (state.screen !== SCREEN_SCENE || !state.player.walking) return;

    const dx = state.player.targetX - state.player.x;
    const stepDist = WALK_FLOOR.speed * dt;
    footstepCooldown -= dt;
    if (footstepCooldown <= 0) {
      playFootstep(audio);
      footstepCooldown = 0.22;
    }

    if (Math.abs(dx) <= stepDist) {
      state.player.x = state.player.targetX;
      state.player.walking = false;
      const pending = state.pendingTargetId;
      state.pendingTargetId = null;
      if (pending) executeTarget(pending);
    } else {
      state.player.x += Math.sign(dx) * stepDist;
    }
  }

  function stepTime(seconds) {
    const steps = Math.max(0, Math.round(seconds / STEP));
    for (let i = 0; i < steps; i += 1) step(STEP);
  }

  return {
    state,
    reset,
    startShift,
    interactHotspot,
    clickInventorySlot,
    selectInventory,
    pickChoice,
    setHover,
    updateHover,
    handleClick,
    handleKey,
    step,
    stepTime,
  };
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
  const seed = Number.isInteger(seedParam) ? seedParam : 1;
  const tParam = Number.parseFloat(params.get('t') ?? '');

  const canvas = document.getElementById('game');
  const statusEl = document.getElementById('status');
  const renderer = createRenderer(canvas);
  const controller = createGameController(seed, { statusEl, audioEnabled: !shot });

  if (shot) {
    stageShot(shot, controller, Number.isFinite(tParam) ? tParam : undefined);
    renderer.draw(controller.state);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      renderer.draw(controller.state);
      window.__shotReady = true;
    };
    requestAnimationFrame(() => requestAnimationFrame(finish));
    setTimeout(finish, 60);
    return;
  }

  const input = createInput(canvas);
  controller.reset();
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    if (input.pointer.inside) controller.updateHover(input.pointer);
    const clicks = input.takeClicks();
    for (let i = 0; i < clicks.length; i += 1) controller.handleClick(clicks[i]);
    const keys = input.takeKeys();
    for (let i = 0; i < keys.length; i += 1) controller.handleKey(keys[i]);

    while (accumulator >= STEP) {
      controller.step(STEP);
      accumulator -= STEP;
    }
    renderer.draw(controller.state);
  }

  requestAnimationFrame(frame);
}

boot();
