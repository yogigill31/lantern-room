// Boot and the one loop: the world advances in fixed 1/60 s steps and the
// renderer paints what is there. The game moves between three screens:
// title, play and escaped (win).
//
// ?seed=N fixes the grain, rain and books. ?shot=start|play|end (with
// &seed=N) stages that scene instead of running the loop, paints it every
// frame and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { mulberry32 } from './random.js';
import { createWorld, step as worldStep } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(mulberry32(seed));
const renderer = createRenderer(canvas);

let lastSound = 0;
function blip(win) {
  try {
    const now = performance.now();
    if (now - lastSound < 90) return;
    lastSound = now;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = blip.ac ?? (blip.ac = new AC());
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.value = win ? 660 : 440;
    g.gain.setValueAtTime(0.08, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + 0.2);
  } catch {
    // Sound is garnish; a silent browser still plays.
  }
}

createInput(canvas, world, (event) => {
  if (event === 4) blip(true);
  else if (event !== 0) blip(false);
});

function announce() {
  const s = world.state;
  status.textContent = s.won
    ? 'Escaped. The Lantern Room lets you go.'
    : s.started
      ? s.dialogue.text
      : 'The Lantern Room. Click anywhere to begin.';
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    worldStep(world, STEP);
    renderer.draw(world.state);
    painted += 1;
    if (painted === 2) window.__shotReady = true;
    requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
  return scene;
}

function runGame() {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      worldStep(world, STEP);
      acc -= STEP;
    }
    renderer.draw(world.state);
    announce();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
