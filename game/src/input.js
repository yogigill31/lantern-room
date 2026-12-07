// Mouse input: hover highlights the hotspot under the cursor and a click
// dispatches to the world. Coordinates are translated into the canvas's
// 1280x720 view space.
import { clickAt, hotspotAt, startRun } from './world.js';
import { HOTSPOTS } from './config.js';

export function createInput(canvas, world, onEvent) {
  let hover = null;

  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toView(event);
    const id = hotspotAt(world.state, p.x, p.y);
    hover = id;
    world.state.hover = id;
    canvas.style.cursor = world.state.started && id ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    hover = null;
    world.state.hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const p = toView(event);
    if (!world.state.started) {
      startRun(world);
      onEvent(0);
      return;
    }
    onEvent(clickAt(world, p.x, p.y));
  });

  // Keyboard: Enter/Space dismisses the title, 1-4 jump to the hotspots.
  window.addEventListener('keydown', (event) => {
    if (!world.state.started && (event.key === 'Enter' || event.key === ' ')) {
      startRun(world);
      onEvent(0);
      return;
    }
    const map = { 1: 'key', 2: 'drawer', 3: 'lamp', 4: 'door' };
    const id = map[event.key];
    if (!id || !world.state.started) return;
    const box = HOTSPOTS[id];
    onEvent(clickAt(world, box.x + box.w / 2, box.y + box.h / 2));
  });

  return {
    get hover() {
      return hover;
    },
  };
}
