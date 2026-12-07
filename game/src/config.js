// The Lantern Room — tuning constants. One place for every number the
// simulation and the renderer share, so a balance change is a one-line edit.
export const STEP = 1 / 60; // fixed simulation step, seconds

export const VIEW = {
  width: 1280,
  height: 720,
};

export const ROOM = {
  floorY: 520, // where the wall meets the wooden floor
  wallTop: 0,
};

// Hotspot hit boxes in view coordinates. The three the brief asks for are
// key, drawer and lamp; the door is the win trigger once the other three
// have been used.
export const HOTSPOTS = {
  key: { x: 468, y: 448, w: 64, h: 40, label: 'Brass Key' },
  drawer: { x: 396, y: 492, w: 150, h: 62, label: 'Locked Drawer' },
  lamp: { x: 588, y: 386, w: 72, h: 92, label: 'Oil Lamp' },
  door: { x: 1062, y: 218, w: 150, h: 302, label: 'The Door' },
};

export const CHARACTER = {
  x: 300,
  y: 516, // feet on the floor
};

export const DIALOGUE = {
  intro: 'The door slammed shut behind me. The storm is coming — I need to find a way out of the Keeper\u2019s study.',
  key: 'A brass key, still warm from the lamp\u2019s glow. This must open something in this room.',
  drawerLocked: 'Locked tight. The keyhole is brass — the same brass as that key on the desk\u2026',
  drawerOpen: 'The drawer gives way. Inside: a torn letter. \u201cThe lamp wakes what the dark hides.\u201d',
  letterTaken: 'A torn letter, in the Keeper\u2019s hand: \u201cThe lamp wakes what the dark hides.\u201d',
  lamp: 'Light spills across the room — and there, on the door, the keyhole glints like a star.',
  lampAlready: 'The lamp burns steady. Its light found the keyhole already.',
  doorLocked: 'Locked. Whatever is behind this door, I\u2019m not ready yet — something in this room is still hidden.',
  doorNeedsLetter: 'The keyhole glints, but the Keeper\u2019s letter warned me: light first, then the door.',
  doorNeedsLamp: 'The keyhole is dark. I can barely see it — the room needs light first.',
  win: 'The door swings open onto the cliff path. Rain, fresh air, and the lighthouse beam. I\u2019m out.',
};

export const WIN = {
  title: 'ESCAPED',
  sub: 'The Lantern Room lets you go.',
};
