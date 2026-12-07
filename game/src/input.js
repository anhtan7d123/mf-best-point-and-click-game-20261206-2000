import { HUD_TOP, getChoiceRect, getInventorySlotRect } from './renderer.js';

export class InputHandler {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 640, y: 360 };
    this.hoveredHotspot = null;
    this.hoveredSlotIndex = -1;
    this.hoveredChoiceIndex = -1;
    this.cursorLabel = '';
  }

  toCanvasCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 1280,
      y: ((clientY - rect.top) / rect.height) * 720,
    };
  }

  updateHover(scene, state, dialogue, inventory) {
    const { x, y } = this.mouse;
    this.hoveredHotspot = null;
    this.hoveredSlotIndex = -1;
    this.hoveredChoiceIndex = -1;
    this.cursorLabel = '';

    if (dialogue.active) {
      if (dialogue.choices) {
        for (let i = 0; i < dialogue.choices.length; i++) {
          const r = getChoiceRect(i, dialogue.choices.length);
          if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
            this.hoveredChoiceIndex = i;
            break;
          }
        }
      }
      return;
    }

    if (y >= HUD_TOP) {
      const slotCount = Math.max(6, inventory.items.length);
      for (let i = 0; i < slotCount; i++) {
        const r = getInventorySlotRect(i);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          this.hoveredSlotIndex = i;
          const itemId = inventory.items[i];
          if (itemId) {
            this.cursorLabel = inventory.selectedId === itemId ? 'Deselect' : 'Select item';
          }
          return;
        }
      }
      return;
    }

    for (const h of scene.hotspots) {
      if (h.visible && !h.visible(state)) continue;
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        this.hoveredHotspot = h;
        const selected = inventory.getSelected();
        this.cursorLabel = selected
          ? `Use ${selected.name} on ${h.name}`
          : `${h.verb} ${h.name}`;
        return;
      }
    }

    if (y >= scene.walkBounds.minY - 30) {
      this.cursorLabel = 'Walk';
    }
  }
}
