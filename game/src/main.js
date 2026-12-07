import { sound } from './audio.js';
import { DialogueManager } from './dialogue.js';
import { InputHandler } from './input.js';
import { Inventory } from './inventory.js';
import { HUD_TOP, Renderer } from './renderer.js';
import { SCENES } from './scenes.js';

const canvas = document.getElementById('game-canvas');
const renderer = new Renderer(canvas);
const input = new InputHandler(canvas);
const dialogue = new DialogueManager();
const inventory = new Inventory();

const state = {
  sceneId: 'workshop',
  ended: false,
  player: {
    x: 500,
    y: 510,
    targetX: 500,
    targetY: 510,
    facing: 1,
    moving: false,
    speed: 260,
    pendingAction: null,
  },
  flags: {
    talkedToBarnaby: false,
    examinedBell: false,
    askedAboutBell: false,
    tookOilCan: false,
    bellOiled: false,
    chestOpened: false,
    prismPlaced: false,
    bellRung: false,
  },
};

function currentScene() {
  return SCENES[state.sceneId];
}

function changeScene(sceneId, spawnX, spawnY) {
  state.sceneId = sceneId;
  state.player.x = spawnX;
  state.player.y = spawnY;
  state.player.targetX = spawnX;
  state.player.targetY = spawnY;
  state.player.moving = false;
  state.player.pendingAction = null;
}

function triggerEnding() {
  state.ended = true;
}

const actionCtx = {
  dialogue,
  inventory,
  sound,
  changeScene,
  triggerEnding,
};

function clampToBounds(x, y, bounds) {
  return {
    x: Math.max(bounds.minX, Math.min(bounds.maxX, x)),
    y: Math.max(bounds.minY, Math.min(bounds.maxY, y)),
  };
}

function handleCanvasClick() {
  if (state.ended) return;
  sound.ensureContext();

  if (dialogue.active) {
    if (dialogue.choices && input.hoveredChoiceIndex >= 0) {
      sound.playClick();
      dialogue.pickChoice(input.hoveredChoiceIndex);
    } else {
      sound.playClick();
      dialogue.advance();
    }
    return;
  }

  if (input.mouse.y >= HUD_TOP) {
    if (input.hoveredSlotIndex >= 0) {
      const itemId = inventory.items[input.hoveredSlotIndex];
      if (itemId) {
        sound.playClick();
        inventory.select(itemId);
      }
    }
    return;
  }

  const scene = currentScene();
  if (input.hoveredHotspot) {
    const hotspot = input.hoveredHotspot;
    const selected = inventory.getSelected();
    state.player.targetX = hotspot.walkX;
    state.player.targetY = hotspot.walkY;
    state.player.moving = true;
    state.player.pendingAction = () => {
      if (selected && hotspot.useItem) {
        hotspot.useItem(selected, state, actionCtx);
        inventory.select(null);
      } else {
        hotspot.interact(state, actionCtx);
      }
    };
    return;
  }

  const dest = clampToBounds(input.mouse.x, input.mouse.y, scene.walkBounds);
  state.player.targetX = dest.x;
  state.player.targetY = dest.y;
  state.player.moving = true;
  state.player.pendingAction = null;
}

canvas.addEventListener('mousemove', (e) => {
  input.mouse = input.toCanvasCoords(e.clientX, e.clientY);
});

canvas.addEventListener('click', (e) => {
  input.mouse = input.toCanvasCoords(e.clientX, e.clientY);
  input.updateHover(currentScene(), state, dialogue, inventory);
  handleCanvasClick();
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    inventory.select(null);
  } else if ((e.key === ' ' || e.key === 'Enter') && dialogue.active) {
    e.preventDefault();
    dialogue.advance();
  } else if (dialogue.active && dialogue.choices && /^[1-9]$/.test(e.key)) {
    const idx = Number(e.key) - 1;
    if (idx < dialogue.choices.length) {
      dialogue.pickChoice(idx);
    }
  }
});

// Opening line so the player immediately knows the stakes
const params = new URLSearchParams(window.location.search);
const initialScene = params.get('scene');
if (initialScene === 'roof') {
  state.sceneId = 'roof';
  state.flags.prismPlaced = true;
  state.player.x = 460;
  state.player.y = 510;
  dialogue.say('Lyra', [
    'The amber Signal Prism is locked in place, casting a steady golden beam across the black waves.',
  ]);
} else if (initialScene === 'ending') {
  state.flags.bellOiled = true;
  state.flags.prismPlaced = true;
  state.ended = true;
} else {
  dialogue.say('Lyra', [
    'The foghorn ship Vespera is ten minutes from the reef. I need to speak with Keeper Barnaby and get the Tide-Bell ringing.',
  ]);
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  const p = state.player;
  if (p.moving) {
    const dx = p.targetX - p.x;
    const dy = p.targetY - p.y;
    const dist = Math.hypot(dx, dy);
    if (Math.abs(dx) > 2) p.facing = dx >= 0 ? 1 : -1;
    if (dist <= p.speed * dt) {
      p.x = p.targetX;
      p.y = p.targetY;
      p.moving = false;
      const act = p.pendingAction;
      p.pendingAction = null;
      if (act) act();
    } else {
      p.x += (dx / dist) * p.speed * dt;
      p.y += (dy / dist) * p.speed * dt;
    }
  }

  input.updateHover(currentScene(), state, dialogue, inventory);
  renderer.render(state, currentScene(), dialogue, inventory, input, now);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
