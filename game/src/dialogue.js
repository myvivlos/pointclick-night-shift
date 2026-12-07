// Dialogue state, Keeper Vesper's persistent memory, choice buttons, and box rendering.

import { CHOICE_BAR, DIALOGUE_BOX, FONT_SERIF, FONT_UI, PALETTE, TIDE_HOURS } from './config.js';
import { setLampHour, triggerDismissal } from './puzzle.js';

export function createDialogue() {
  return {
    speaker: 'Keeper Vesper',
    lines: [
      '2:00 a.m. and the shoal wind is rising. Check the logbook and tide chart first,',
      'then unlock the lamp housing—and speak straight with me when you return.',
    ],
    choices: [],
    memory: 'unasked',
    mode: 'idle',
  };
}

export function sayLine(dlg, speaker, line1, line2 = '', choices = []) {
  dlg.speaker = speaker;
  dlg.lines = line2 ? [line1, line2] : [line1];
  dlg.choices = choices;
}

export function rememberChoice(dlg, memoryState) {
  dlg.memory = memoryState;
}

export function getKeeperMemory(dlg) {
  return dlg.memory;
}

export function openKeeperDialogue(dlg, puzzle) {
  if (dlg.memory === 'unasked') {
    dlg.mode = 'vesper-ask';
    const honestLabel = puzzle.logbookRead && puzzle.tideChartRead
      ? '[1] Report honestly: Third Bell turns at 03:00'
      : '[1] Be honest: I am still checking the logbook';
    sayLine(
      dlg,
      'Keeper Vesper',
      'The packet steamer clears Red Shoal before dawn. Did you verify the tide hour?',
      'Tell me true, apprentice—this lamp answers to sailors, not guesswork.',
      [
        { id: 'honest', label: honestLabel },
        { id: 'lied', label: '[2] Bluff: Aye, 01:00—let me light it now' },
      ],
    );
    return;
  }
  if (dlg.memory === 'lied') {
    dlg.mode = 'vesper-confront';
    sayLine(
      dlg,
      'Keeper Vesper',
      'I checked the watch slate myself: you lied to me about 01:00 earlier.',
      'Own that blunder now, or pack your oilskin and take the stairs down.',
      [
        { id: 'confess', label: '[1] Confess the bluff and ask for another chance' },
        { id: 'defy', label: '[2] Defy Vesper: I run the lamp my way' },
      ],
    );
    return;
  }
  dlg.mode = 'idle';
  if (dlg.memory === 'honest') {
    const stepHint = puzzle.cabinetUnlocked
      ? 'The brass housing is open—dial 03:00 on the mechanism to wake the beacon.'
      : 'Use the brass key from the logbook on the lamp catch, then dial 03:00.';
    sayLine(dlg, 'Keeper Vesper', 'Good watchman—you spoke plain when it counted.', stepHint);
    return;
  }
  sayLine(
    dlg,
    'Keeper Vesper',
    'I still remember that 01:00 bluff, though owning up buys you one last turn.',
    'Unlock the cabinet with the brass key and set the mechanism cleanly to 03:00.',
  );
}

export function openLampDialDialogue(dlg, puzzle) {
  dlg.mode = 'lamp-dial';
  const hint = puzzle.portholeChecked
    ? 'Three amber buoy flashes beyond the porthole confirm 03:00 high water.'
    : 'Match the hour from the watch logbook and your folded tide chart.';
  sayLine(
    dlg,
    'Lamp Mechanism',
    'Brass cabinet unlocked. Choose the tide hour to ignite the Fresnel lens:',
    hint,
    TIDE_HOURS.map((hour, idx) => ({ id: hour, label: `[${idx + 1}] ${hour}` })),
  );
}

export function chooseOption(dlg, index, puzzle) {
  const choice = dlg.choices[index];
  if (!choice) return null;

  if (dlg.mode === 'vesper-ask') {
    dlg.mode = 'idle';
    if (choice.id === 'honest') {
      rememberChoice(dlg, 'honest');
      if (puzzle.logbookRead && puzzle.tideChartRead) {
        sayLine(
          dlg,
          'Keeper Vesper',
          'Third Bell at 03:00—aye, you read true. Take the brass key to the lamp latch,',
          'and set the mechanism to 03:00 so the steamer sees us through the squall.',
        );
      } else {
        sayLine(
          dlg,
          'Keeper Vesper',
          'Better an honest "not yet" than a dead reckoning. Check the logbook and chart,',
          'grab the brass key, and bring the lamp up at the true hour.',
        );
      }
      return { kind: 'memory', value: 'honest' };
    }
    rememberChoice(dlg, 'lied');
    sayLine(
      dlg,
      'Keeper Vesper',
      '01:00? You did not read the shoal table—never bluff the harbour keeper.',
      'Step back from that lens until you decide whether to own your lie.',
    );
    return { kind: 'memory', value: 'lied' };
  }

  if (dlg.mode === 'vesper-confront') {
    dlg.mode = 'idle';
    if (choice.id === 'confess') {
      rememberChoice(dlg, 'confessed');
      sayLine(
        dlg,
        'Keeper Vesper',
        'Fair enough—better late honesty than a wreck on Red Shoal. I will remember this.',
        'Unlock the lamp cabinet with the key and set the brass dial to 03:00.',
      );
      return { kind: 'memory', value: 'confessed' };
    }
    triggerDismissal(puzzle, 'insolence');
    sayLine(
      dlg,
      'Keeper Vesper',
      'Out of my lamp room! No liar touches the Fresnel lens on my watch.',
      'Take the wet stairs down—I will tend the harbour shift alone.',
    );
    return { kind: 'lose', reason: 'insolence' };
  }

  if (dlg.mode === 'lamp-dial') {
    const result = setLampHour(puzzle, choice.id);
    if (result === 'solved') {
      dlg.mode = 'idle';
      const payoff = dlg.memory === 'confessed'
        ? 'Vesper nods grimly: "You lied once, yet you mended the watch in time."'
        : 'Vesper tips his sou’wester: "Steady hands and true word—the steamer is safe."';
      sayLine(
        dlg,
        'Harbour Beacon',
        'Golden Fresnel light sweeps the indigo squall—the 03:00 tide channel blazes clear!',
        payoff,
      );
      return { kind: 'win' };
    }
    if (result === 'dismissed') {
      dlg.mode = 'idle';
      sayLine(
        dlg,
        'Keeper Vesper',
        'Two wrong settings in one watch! Shudder the brass gear and clear out.',
        'The keeper bars the lamp tower stairs before you ground the steamer.',
      );
      return { kind: 'lose', reason: 'wrong-tide' };
    }
    sayLine(
      dlg,
      'Lamp Mechanism',
      `Gear clanks at ${choice.id}—Vesper barks: "Wrong bell! Check the chart—one last try!"`,
      'Pick the verified shoal hour on the brass tide dial.',
      dlg.choices,
    );
    return { kind: 'wrong-hour', hour: choice.id };
  }

  return null;
}

export function advanceDialogue(dlg) {
  if (dlg.choices.length > 0) return false;
  dlg.mode = 'idle';
  return true;
}

function getChoiceRects(choices) {
  const count = choices.length;
  if (count === 0) return [];
  const gap = CHOICE_BAR.gap;
  const buttonW = (CHOICE_BAR.w - gap * (count - 1)) / count;
  return choices.map((choice, index) => ({
    index,
    choice,
    x: CHOICE_BAR.x + index * (buttonW + gap),
    y: CHOICE_BAR.y,
    w: buttonW,
    h: CHOICE_BAR.h,
  }));
}

export function hitTestChoices(dlg, x, y) {
  const rects = getChoiceRects(dlg.choices);
  for (let i = 0; i < rects.length; i += 1) {
    const r = rects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return r.index;
    }
  }
  return -1;
}

export function drawDialogueBox(ctx, dlg, hoverChoiceIndex) {
  const rects = getChoiceRects(dlg.choices);
  for (let i = 0; i < rects.length; i += 1) {
    const r = rects[i];
    const hovered = i === hoverChoiceIndex;
    ctx.fillStyle = hovered ? 'rgba(56, 38, 16, 0.96)' : 'rgba(14, 21, 38, 0.94)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = hovered ? PALETTE.amberBright : PALETTE.brass;
    ctx.lineWidth = hovered ? 2.5 : 1.8;
    ctx.strokeRect(r.x, r.y, r.w, r.h);

    ctx.font = `600 17px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = hovered ? PALETTE.amberBright : PALETTE.parchment;
    ctx.fillText(r.choice.label, r.x + r.w / 2, r.y + r.h / 2);
  }

  const box = DIALOGUE_BOX;
  ctx.fillStyle = PALETTE.panelBg;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(box.x, box.y, box.w, box.h);

  // Inner brass hairline for hand-framed watchbook aesthetic.
  ctx.strokeStyle = 'rgba(242, 173, 67, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x + 5, box.y + 5, box.w - 10, box.h - 10);

  // Speaker badge perched on top-left corner.
  ctx.font = `bold 17px ${FONT_UI}`;
  const badgeText = dlg.speaker.toUpperCase();
  const badgeW = Math.max(170, ctx.measureText(badgeText).width + 32);
  ctx.fillStyle = '#1b263e';
  ctx.fillRect(box.x + 18, box.y - 16, badgeW, 28);
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x + 18, box.y - 16, badgeW, 28);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText(badgeText, box.x + 32, box.y - 2);

  if (dlg.memory !== 'unasked') {
    const tag = dlg.memory === 'honest'
      ? 'VESPER MEMORY: TRUSTED'
      : dlg.memory === 'lied'
        ? 'VESPER MEMORY: CAUGHT BLUFF'
        : 'VESPER MEMORY: CONFESSED';
    ctx.font = `600 13px ${FONT_UI}`;
    const tagW = ctx.measureText(tag).width + 22;
    const tagX = box.x + box.w - tagW - 18;
    ctx.fillStyle = dlg.memory === 'lied' ? 'rgba(130, 42, 30, 0.92)' : 'rgba(25, 39, 64, 0.94)';
    ctx.fillRect(tagX, box.y - 14, tagW, 24);
    ctx.strokeStyle = dlg.memory === 'lied' ? PALETTE.accent : PALETTE.brass;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tagX, box.y - 14, tagW, 24);
    ctx.fillStyle = dlg.memory === 'lied' ? '#ffd5c4' : PALETTE.amberBright;
    ctx.textAlign = 'center';
    ctx.fillText(tag, tagX + tagW / 2, box.y - 2);
  }

  ctx.font = `23px ${FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.parchment;
  if (dlg.lines[0]) ctx.fillText(dlg.lines[0], box.x + 26, box.y + 22);
  if (dlg.lines[1]) {
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(dlg.lines[1], box.x + 26, box.y + 56);
  }
}
