// The Lantern Room — rules. Pure state plus the four clicks; no DOM, no
// canvas in here, so the screenshot stager can drive the exact same rules
// a player drives.
import { DIALOGUE, HOTSPOTS } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_TAKE = 1;
export const EVENT_OPEN = 2;
export const EVENT_LIGHT = 3;
export const EVENT_WIN = 4;

/** Fresh state for a new run. */
export function createWorld() {
  return {
    state: {
      started: false,
      won: false,
      keyTaken: false,
      drawerOpen: false,
      letterTaken: false,
      lampLit: false,
      doorOpen: false,
      clicks: 0,
      seconds: 0,
      dialogue: { name: 'Wren', text: DIALOGUE.intro },
      log: ['The door slammed shut. Find a way out.'],
      hover: null,
      time: 0,
    },
  };
}

function say(state, text) {
  state.dialogue = { name: 'Wren', text };
  state.log.push(text);
  if (state.log.length > 6) state.log.shift();
}

function pointIn(box, x, y) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

/** Which hotspot (if any) sits under view coordinates (x, y). */
export function hotspotAt(state, x, y) {
  if (!state.started || state.won) return null;
  for (const id of ['key', 'drawer', 'lamp', 'door']) {
    if (pointIn(HOTSPOTS[id], x, y)) return id;
  }
  return null;
}

/** Advance the clock (seconds). Animation time only; the rules are event-driven. */
export function step(world, dt) {
  world.state.time += dt;
  world.state.seconds = world.state.time;
}

/** The four clicks. Each returns an event code and leaves a dialogue line. */
export function actKey(world) {
  const s = world.state;
  if (!s.started || s.won || s.keyTaken) return EVENT_NONE;
  s.keyTaken = true;
  s.clicks += 1;
  say(s, DIALOGUE.key);
  return EVENT_TAKE;
}

export function actDrawer(world) {
  const s = world.state;
  if (!s.started || s.won) return EVENT_NONE;
  s.clicks += 1;
  if (s.drawerOpen) {
    if (!s.letterTaken) {
      s.letterTaken = true;
      say(s, DIALOGUE.letterTaken);
      return EVENT_TAKE;
    }
    say(s, 'The drawer is empty now — just dust and one bent nail.');
    return EVENT_NONE;
  }
  if (!s.keyTaken) {
    say(s, DIALOGUE.drawerLocked);
    return EVENT_NONE;
  }
  s.drawerOpen = true;
  s.letterTaken = true;
  say(s, DIALOGUE.drawerOpen);
  return EVENT_OPEN;
}

export function actLamp(world) {
  const s = world.state;
  if (!s.started || s.won) return EVENT_NONE;
  s.clicks += 1;
  if (s.lampLit) {
    say(s, DIALOGUE.lampAlready);
    return EVENT_NONE;
  }
  s.lampLit = true;
  say(s, DIALOGUE.lamp);
  return EVENT_LIGHT;
}

export function actDoor(world) {
  const s = world.state;
  if (!s.started || s.won) return EVENT_NONE;
  s.clicks += 1;
  if (!s.lampLit) {
    say(s, DIALOGUE.doorNeedsLamp);
    return EVENT_NONE;
  }
  if (!s.letterTaken) {
    say(s, DIALOGUE.doorNeedsLetter);
    return EVENT_NONE;
  }
  s.doorOpen = true;
  s.won = true;
  say(s, DIALOGUE.win);
  return EVENT_WIN;
}

/** Dispatch a click at view coordinates to the hotspot under it. */
export function clickAt(world, x, y) {
  const s = world.state;
  if (!s.started) {
    s.started = true;
    return EVENT_NONE;
  }
  const id = hotspotAt(s, x, y);
  if (id === 'key') return actKey(world);
  if (id === 'drawer') return actDrawer(world);
  if (id === 'lamp') return actLamp(world);
  if (id === 'door') return actDoor(world);
  return EVENT_NONE;
}

/** Start the run (title screen dismissed). */
export function startRun(world) {
  world.state.started = true;
}
