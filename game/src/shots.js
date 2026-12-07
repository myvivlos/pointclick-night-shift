// Honest screenshot staging for ?shot=title|scene|win|lose&seed=<int>&t=<seconds>.
// Drives the real game controller functions rather than mocking pixels.

export function stageShot(name, controller, tSeconds) {
  const mode = (name || 'title').toLowerCase();

  if (mode === 'title' || mode === 'start') {
    controller.reset();
    controller.stepTime(Number.isFinite(tSeconds) ? tSeconds : 2.4);
    return;
  }

  if (mode === 'scene' || mode === 'play') {
    controller.startShift();
    controller.interactHotspot('logbook', true);
    controller.clickInventorySlot('tide-chart');
    controller.interactHotspot('porthole', true);
    controller.interactHotspot('vesper', true);
    controller.pickChoice(0); // Honest answer stored in Keeper Vesper memory
    controller.selectInventory('brass-key');
    controller.setHover('lamp');
    controller.stepTime(Number.isFinite(tSeconds) ? tSeconds : 3.2);
    return;
  }

  if (mode === 'win' || mode === 'end') {
    controller.startShift();
    controller.interactHotspot('logbook', true);
    controller.clickInventorySlot('tide-chart');
    controller.interactHotspot('porthole', true);
    controller.interactHotspot('vesper', true);
    controller.pickChoice(0);
    controller.selectInventory('brass-key');
    controller.interactHotspot('lamp', true);
    controller.interactHotspot('lamp', true);
    controller.pickChoice(2); // 03:00 solves the lamp
    controller.stepTime(Number.isFinite(tSeconds) ? tSeconds : 2.0);
    return;
  }

  if (mode === 'lose') {
    controller.startShift();
    controller.interactHotspot('logbook', true);
    controller.interactHotspot('vesper', true);
    controller.pickChoice(1); // Bluff 01:00 -> Vesper remembers lie
    controller.interactHotspot('vesper', true);
    controller.pickChoice(1); // Defy Vesper -> dismissed
    controller.stepTime(Number.isFinite(tSeconds) ? tSeconds : 2.0);
    return;
  }

  controller.reset();
  controller.stepTime(2.0);
}
