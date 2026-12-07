import { ITEM_DEFS } from './inventory.js';

export const HUD_TOP = 612;
export const SLOT_SIZE = 74;
export const SLOT_GAP = 14;
export const SLOT_START_X = 340;
export const SLOT_Y = 626;

export function getInventorySlotRect(index) {
  return {
    x: SLOT_START_X + index * (SLOT_SIZE + SLOT_GAP),
    y: SLOT_Y,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  };
}

export function getChoiceRect(index, total) {
  const w = 520;
  const h = 34;
  const x = 640 - w / 2;
  const startY = 478 - total * 40;
  return { x, y: startY + index * 40, w, h };
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  render(state, scene, dialogue, inventory, input, time) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 1280, 720);

    if (scene.id === 'workshop') {
      this.drawWorkshop(ctx, state, time);
    } else {
      this.drawRoof(ctx, state, time);
    }

    // Subtle hotspot hover outline
    if (input.hoveredHotspot && !dialogue.active && !state.ended) {
      const h = input.hoveredHotspot;
      ctx.save();
      ctx.strokeStyle = 'rgba(247, 198, 102, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(h.x, h.y, h.w, h.h);
      ctx.restore();
    }

    // Draw protagonist Lyra
    this.drawLyra(ctx, state.player, time);

    // Scene title badge
    ctx.save();
    ctx.fillStyle = 'rgba(11, 14, 23, 0.72)';
    ctx.fillRect(24, 20, 270, 38);
    ctx.strokeStyle = 'rgba(218, 165, 82, 0.45)';
    ctx.strokeRect(24, 20, 270, 38);
    ctx.fillStyle = '#f3dfb6';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(scene.title, 40, 39);
    ctx.restore();

    // Inventory strip
    this.drawInventoryStrip(ctx, inventory, input);

    // Dialogue box
    if (dialogue.active) {
      this.drawDialogue(ctx, dialogue, input);
    }

    // Ending overlay
    if (state.ended) {
      this.drawEnding(ctx);
    }

    // Contextual cursor
    this.drawCursor(ctx, input, inventory, dialogue);
  }

  drawWorkshop(ctx, state, time) {
    // Back wall gradient
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 480);
    wallGrad.addColorStop(0, '#131a2e');
    wallGrad.addColorStop(1, '#23283d');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, 1280, 480);

    // Arched window showing twilight sea
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(770, 360);
    ctx.lineTo(770, 150);
    ctx.arc(865, 150, 95, Math.PI, 0, false);
    ctx.lineTo(960, 360);
    ctx.closePath();
    ctx.clip();

    const skyGrad = ctx.createLinearGradient(0, 55, 0, 360);
    skyGrad.addColorStop(0, '#0c1326');
    skyGrad.addColorStop(0.65, '#1d3557');
    skyGrad.addColorStop(1, '#2a4d69');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(770, 55, 190, 305);

    // Distant moon & waves
    ctx.fillStyle = 'rgba(245, 232, 199, 0.85)';
    ctx.beginPath();
    ctx.arc(905, 125, 18, 0, Math.PI * 2);
    ctx.fill();

    // Rain streaks
    ctx.strokeStyle = 'rgba(180, 210, 240, 0.28)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 14; i++) {
      const rx = 780 + ((i * 29 + time * 0.08) % 180);
      const ry = 60 + ((i * 47 + time * 0.25) % 280);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 18);
      ctx.stroke();
    }
    ctx.restore();

    // Window frame
    ctx.strokeStyle = '#3c3645';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(770, 360);
    ctx.lineTo(770, 150);
    ctx.arc(865, 150, 95, Math.PI, 0, false);
    ctx.lineTo(960, 360);
    ctx.stroke();

    // Wooden floor
    const floorGrad = ctx.createLinearGradient(0, 450, 0, 612);
    floorGrad.addColorStop(0, '#2b2019');
    floorGrad.addColorStop(1, '#1a120e');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 450, 1280, 162);

    // Floor planks
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.5;
    for (let y = 475; y < 612; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1280, y);
      ctx.stroke();
    }

    // Focal Point: The Great Brass Tide-Bell
    ctx.save();
    const bellGlow = ctx.createRadialGradient(640, 270, 20, 640, 270, 220);
    bellGlow.addColorStop(0, 'rgba(242, 193, 78, 0.24)');
    bellGlow.addColorStop(1, 'rgba(242, 193, 78, 0)');
    ctx.fillStyle = bellGlow;
    ctx.fillRect(420, 60, 440, 400);

    // Bell timber frame
    ctx.fillStyle = '#3b281d';
    ctx.fillRect(535, 110, 18, 345);
    ctx.fillRect(727, 110, 18, 345);
    ctx.fillRect(520, 105, 240, 22);

    // Bell dome
    const bellGrad = ctx.createLinearGradient(565, 150, 715, 340);
    bellGrad.addColorStop(0, '#8c6223');
    bellGrad.addColorStop(0.45, '#e0ac4a');
    bellGrad.addColorStop(1, '#6e4916');
    ctx.fillStyle = bellGrad;
    ctx.beginPath();
    ctx.moveTo(575, 325);
    ctx.quadraticCurveTo(585, 165, 640, 155);
    ctx.quadraticCurveTo(695, 165, 705, 325);
    ctx.lineTo(725, 348);
    ctx.lineTo(555, 348);
    ctx.closePath();
    ctx.fill();

    // Bell clapper
    ctx.fillStyle = state.flags.bellOiled ? '#d9a441' : '#5f6b6d';
    ctx.beginPath();
    ctx.arc(640, 355, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Workbench (left)
    ctx.fillStyle = '#473021';
    ctx.fillRect(115, 405, 200, 18);
    ctx.fillStyle = '#322015';
    ctx.fillRect(130, 423, 18, 55);
    ctx.fillRect(280, 423, 18, 55);

    // Whale Oil Can on workbench
    if (!state.flags.tookOilCan) {
      ctx.fillStyle = '#d9822b';
      ctx.beginPath();
      ctx.roundRect(185, 366, 38, 39, 5);
      ctx.fill();
      ctx.strokeStyle = '#f5c77e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(223, 376);
      ctx.lineTo(242, 364);
      ctx.stroke();
    }

    // Keeper Barnaby (silhouette + warm rim light)
    this.drawBarnaby(ctx, 392, 478, time);

    // Locked Sea-Chest
    ctx.fillStyle = '#4a301e';
    ctx.fillRect(855, 405, 130, 75);
    ctx.strokeStyle = '#8b939c';
    ctx.lineWidth = 3;
    ctx.strokeRect(855, 405, 130, 75);
    ctx.fillStyle = state.flags.chestOpened ? '#f2c14e' : '#b89446';
    ctx.fillRect(910, 430, 20, 16);

    // Spiral Staircase (right)
    ctx.fillStyle = '#252b3b';
    ctx.fillRect(1045, 165, 120, 290);
    ctx.fillStyle = '#3c4357';
    for (let i = 0; i < 9; i++) {
      ctx.fillRect(1055 + (i % 2) * 10, 185 + i * 30, 100, 12);
    }
  }

  drawRoof(ctx, state, time) {
    // Night sky
    const sky = ctx.createLinearGradient(0, 0, 0, 490);
    sky.addColorStop(0, '#070b17');
    sky.addColorStop(1, '#16243d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 490);

    // Stars
    ctx.fillStyle = 'rgba(255, 248, 220, 0.7)';
    for (let i = 0; i < 32; i++) {
      const sx = (i * 193 + 50) % 1240;
      const sy = (i * 89 + 30) % 280;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Stone roof deck
    ctx.fillStyle = '#242936';
    ctx.fillRect(0, 465, 1280, 147);
    ctx.fillStyle = '#343b4d';
    ctx.fillRect(0, 455, 1280, 16);

    // Storm Lantern (focal point)
    if (state.flags.prismPlaced) {
      const beam = ctx.createLinearGradient(640, 230, 1280, 140);
      beam.addColorStop(0, 'rgba(255, 195, 77, 0.55)');
      beam.addColorStop(1, 'rgba(255, 195, 77, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(640, 210);
      ctx.lineTo(1280, 70);
      ctx.lineTo(1280, 310);
      ctx.lineTo(640, 260);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#2d3340';
    ctx.fillRect(580, 355, 120, 100);
    ctx.strokeStyle = '#d4a14a';
    ctx.lineWidth = 4;
    ctx.strokeRect(590, 175, 100, 180);
    ctx.fillStyle = state.flags.prismPlaced ? '#ffbe42' : '#7a5c2e';
    ctx.beginPath();
    ctx.arc(640, 265, 26 + Math.sin(time * 0.005) * 2, 0, Math.PI * 2);
    ctx.fill();

    // Brass Telescope
    ctx.save();
    ctx.strokeStyle = '#6c5035';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(940, 330);
    ctx.lineTo(910, 455);
    ctx.moveTo(940, 330);
    ctx.lineTo(975, 455);
    ctx.stroke();

    ctx.translate(940, 325);
    ctx.rotate(-0.22);
    ctx.fillStyle = '#d4a14a';
    ctx.fillRect(-55, -10, 110, 20);
    ctx.restore();

    // Hatch down
    ctx.fillStyle = '#3d2a1d';
    ctx.fillRect(165, 425, 145, 40);
    ctx.strokeStyle = '#6c5035';
    ctx.lineWidth = 3;
    ctx.strokeRect(165, 425, 145, 40);
  }

  drawBarnaby(ctx, x, y, time) {
    ctx.save();
    const bob = Math.sin(time * 0.0025) * 1.5;
    ctx.fillStyle = '#151926';
    // Coat
    ctx.beginPath();
    ctx.moveTo(x - 28, y);
    ctx.lineTo(x - 20, y - 115 + bob);
    ctx.lineTo(x + 22, y - 115 + bob);
    ctx.lineTo(x + 30, y);
    ctx.closePath();
    ctx.fill();
    // Head & cap
    ctx.beginPath();
    ctx.arc(x + 2, y - 132 + bob, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 16, y - 150 + bob, 40, 8);
    // Spectacles glint
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x + 10, y - 132 + bob, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawLyra(ctx, player, time) {
    ctx.save();
    const bob = player.moving ? Math.abs(Math.sin(time * 0.015)) * 4 : Math.sin(time * 0.003) * 1;
    const x = player.x;
    const y = player.y;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cloak silhouette
    ctx.fillStyle = '#111622';
    ctx.beginPath();
    ctx.moveTo(x - 22, y - bob);
    ctx.lineTo(x - 14, y - 108 - bob);
    ctx.lineTo(x + 14, y - 108 - bob);
    ctx.lineTo(x + 22, y - bob);
    ctx.closePath();
    ctx.fill();

    // Hooded head
    ctx.beginPath();
    ctx.arc(x, y - 124 - bob, 16, 0, Math.PI * 2);
    ctx.fill();

    // Hand lantern glow
    const lx = x + player.facing * 20;
    const ly = y - 62 - bob;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 45);
    glow.addColorStop(0, 'rgba(255, 190, 75, 0.55)');
    glow.addColorStop(1, 'rgba(255, 190, 75, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffcb5c';
    ctx.fillRect(lx - 4, ly - 6, 8, 12);
    ctx.restore();
  }

  drawInventoryStrip(ctx, inventory, input) {
    ctx.save();
    ctx.fillStyle = '#0d111c';
    ctx.fillRect(0, HUD_TOP, 1280, 720 - HUD_TOP);
    ctx.strokeStyle = '#3e3325';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, HUD_TOP);
    ctx.lineTo(1280, HUD_TOP);
    ctx.stroke();

    ctx.fillStyle = '#c9b38c';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', 40, 646);
    ctx.fillStyle = '#8b7e6a';
    ctx.font = '12px Georgia, serif';
    ctx.fillText('Click item to use • Esc to clear', 40, 668);

    const slotCount = Math.max(6, inventory.items.length);
    for (let i = 0; i < slotCount; i++) {
      const rect = getInventorySlotRect(i);
      const itemId = inventory.items[i];
      const isSelected = itemId && inventory.selectedId === itemId;
      const isHovered = input.hoveredSlotIndex === i;

      ctx.fillStyle = isSelected ? 'rgba(242, 193, 78, 0.22)' : 'rgba(255, 255, 255, 0.04)';
      ctx.strokeStyle = isSelected ? '#f2c14e' : isHovered ? '#c9b38c' : '#2d3548';
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
      ctx.fill();
      ctx.stroke();

      if (itemId) {
        const item = ITEM_DEFS[itemId];
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.arc(rect.x + rect.w / 2, rect.y + 30, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f3dfb6';
        ctx.font = '11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.name.split(' ')[0], rect.x + rect.w / 2, rect.y + 62);
      }
    }
    ctx.restore();
  }

  drawDialogue(ctx, dialogue, input) {
    ctx.save();
    const boxX = 160;
    const boxY = 486;
    const boxW = 960;
    const boxH = 112;

    ctx.fillStyle = 'rgba(10, 14, 24, 0.92)';
    ctx.strokeStyle = '#d4a14a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(dialogue.speaker, boxX + 24, boxY + 28);

    ctx.fillStyle = '#f4ede0';
    ctx.font = '17px Georgia, serif';
    this.wrapText(ctx, dialogue.currentText(), boxX + 24, boxY + 56, boxW - 48, 24);

    if (!dialogue.choices) {
      ctx.fillStyle = '#9aa5b8';
      ctx.font = 'italic 12px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('Click or press Space to continue', boxX + boxW - 20, boxY + boxH - 14);
    } else {
      dialogue.choices.forEach((choice, idx) => {
        const r = getChoiceRect(idx, dialogue.choices.length);
        const hovered = input.hoveredChoiceIndex === idx;
        ctx.fillStyle = hovered ? 'rgba(212, 161, 74, 0.28)' : 'rgba(13, 17, 28, 0.92)';
        ctx.strokeStyle = hovered ? '#f2c14e' : '#6c5a3e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f3dfb6';
        ctx.font = '15px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${idx + 1}. ${choice.label}`, r.x + 16, r.y + 22);
      });
    }
    ctx.restore();
  }

  drawEnding(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(7, 10, 18, 0.78)';
    ctx.fillRect(0, 0, 1280, 612);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 38px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Vespera Safely Rounds the Reef', 640, 270);
    ctx.fillStyle = '#e5dccb';
    ctx.font = '19px Georgia, serif';
    ctx.fillText('Thank you for playing The Tidebell Spire.', 640, 320);
    ctx.restore();
  }

  drawCursor(ctx, input, inventory, dialogue) {
    const { x, y } = input.mouse;
    ctx.save();
    const label = dialogue.active ? '' : input.cursorLabel;
    if (label) {
      ctx.font = '13px Georgia, serif';
      const w = ctx.measureText(label).width + 18;
      const lx = Math.min(x + 16, 1270 - w);
      const ly = Math.max(y - 28, 12);
      ctx.fillStyle = 'rgba(11, 14, 23, 0.88)';
      ctx.strokeStyle = '#d4a14a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f3dfb6';
      ctx.textAlign = 'left';
      ctx.fillText(label, lx + 9, ly + 16);
    }

    const selected = inventory.getSelected();
    ctx.fillStyle = selected ? selected.color : '#f2c14e';
    ctx.strokeStyle = '#0b0e17';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth) {
        ctx.fillText(line, x, curY);
        line = word;
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, curY);
  }
}
