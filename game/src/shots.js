// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward through the real click handlers, so the frame is what
// a real game looks like and the same seed always gives the same frame.
import { actDoor, actDrawer, actKey, actLamp, startRun, step as worldStep } from './world.js';
import { STEP } from './config.js';
import { SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  const s = world.state;
  startRun(world);
  if (name === 'play') {
    actKey(world);
    actDrawer(world); // opens with the key, takes the letter
    actLamp(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    actKey(world);
    actDrawer(world);
    actLamp(world);
    actDoor(world);
    // A real escape takes a couple of minutes, not two frames: let the
    // clock run so the win banner's time reads like a played game.
    for (let i = 0; i < 94 * 60; i += 1) worldStep(world, STEP);
    return { screen: SCREEN_DONE };
  }
  // start: fresh room, intro dialogue, all three hotspots sparkling.
  return { screen: SCREEN_TITLE };
}

export { SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE };
