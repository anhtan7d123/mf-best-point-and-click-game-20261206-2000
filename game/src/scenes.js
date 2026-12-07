import { startBarnabyDialogue } from './dialogue.js';

export const SCENES = {
  workshop: {
    id: 'workshop',
    title: 'The Tidebell Workshop',
    walkBounds: { minX: 110, maxX: 1170, minY: 455, maxY: 575 },
    hotspots: [
      {
        id: 'tide_bell',
        name: 'Brass Tide-Bell',
        verb: 'Examine',
        x: 525,
        y: 120,
        w: 230,
        h: 310,
        walkX: 640,
        walkY: 480,
        interact(state, { dialogue, sound, triggerEnding }) {
          state.flags.examinedBell = true;
          if (!state.flags.bellOiled) {
            dialogue.say('Lyra', [
              'The great Brass Tide-Bell. Thick sea-salt has crusted over the main gear—it won’t budge.',
            ]);
          } else if (!state.flags.prismPlaced) {
            dialogue.say('Lyra', [
              'The gears are oiled and gleaming. Before I ring it, I should set the Signal Prism in the roof lantern.',
            ]);
          } else {
            sound.playBell();
            state.flags.bellRung = true;
            dialogue.say(
              'Keeper Barnaby',
              [
                'Listen to that bronze ring! The amber beam and the Tide-Bell together—the Vespera is turning safely into harbor!',
              ],
              null,
              () => triggerEnding()
            );
          }
        },
        useItem(item, state, { dialogue, inventory, sound }) {
          if (item.id === 'oil_can') {
            if (state.flags.bellOiled) {
              dialogue.say('Lyra', 'The gears are already well oiled.');
              return;
            }
            state.flags.bellOiled = true;
            inventory.remove('oil_can');
            inventory.add('harbor_key');
            sound.playUnlock();
            dialogue.say('Lyra', [
              'I pour the warm whale oil over the salt-crusted gears. With a soft click, the clapper swings free—and a tarnished Harbor Key drops into my hand!',
            ]);
          } else if (item.id === 'brass_wrench') {
            dialogue.say('Lyra', [
              state.flags.bellOiled
                ? 'No need to force it—the gears are already smooth.'
                : 'The salt-crust is too thick for a dry wrench. It needs oil first.',
            ]);
          } else {
            dialogue.say('Lyra', `Using the ${item.name} on the Tide-Bell won't help.`);
          }
        },
      },
      {
        id: 'oil_can_spot',
        name: 'Whale Oil Can',
        verb: 'Take',
        x: 155,
        y: 350,
        w: 115,
        h: 95,
        walkX: 225,
        walkY: 485,
        visible(state) {
          return !state.flags.tookOilCan;
        },
        interact(state, { dialogue, inventory, sound }) {
          state.flags.tookOilCan = true;
          inventory.add('oil_can');
          sound.playPickup();
          dialogue.say('Lyra', 'I picked up the copper Whale Oil Can from Barnaby’s workbench.');
        },
      },
      {
        id: 'barnaby',
        name: 'Keeper Barnaby',
        verb: 'Talk to',
        x: 335,
        y: 265,
        w: 115,
        h: 220,
        walkX: 430,
        walkY: 490,
        interact(state, { dialogue }) {
          startBarnabyDialogue(state, dialogue);
        },
        useItem(item, state, { dialogue }) {
          if (item.id === 'harbor_key') {
            dialogue.say('Keeper Barnaby', 'That’s my Harbor Key! Try it on the sea-chest by the arched window.');
          } else if (item.id === 'signal_prism') {
            dialogue.say('Keeper Barnaby', 'Take that Signal Prism up the spiral stairs to the Storm Lantern!');
          } else {
            dialogue.say('Keeper Barnaby', `You hold onto the ${item.name}, Lyra. You’ll need it.`);
          }
        },
      },
      {
        id: 'sea_chest',
        name: 'Locked Sea-Chest',
        verb: 'Open',
        x: 845,
        y: 385,
        w: 150,
        h: 110,
        walkX: 900,
        walkY: 505,
        interact(state, { dialogue }) {
          if (state.flags.chestOpened) {
            dialogue.say('Lyra', 'The sea-chest is empty now, its brass clasp resting open.');
          } else {
            dialogue.say('Lyra', 'A heavy oak sea-chest bound in iron. Its crescent keyhole is locked tight.');
          }
        },
        useItem(item, state, { dialogue, inventory, sound }) {
          if (item.id === 'harbor_key') {
            state.flags.chestOpened = true;
            inventory.remove('harbor_key');
            inventory.add('signal_prism');
            sound.playUnlock();
            dialogue.say('Lyra', [
              'The Harbor Key turns with a satisfying clunk! Inside, nestled in velvet, is the amber Signal Prism.',
            ]);
          } else {
            dialogue.say('Lyra', `The ${item.name} doesn’t fit the crescent keyhole.`);
          }
        },
      },
      {
        id: 'stairs_up',
        name: 'Spiral Stairs',
        verb: 'Climb',
        x: 1035,
        y: 165,
        w: 145,
        h: 320,
        walkX: 1085,
        walkY: 485,
        interact(state, { changeScene, sound }) {
          sound.playStep();
          changeScene('roof', 240, 505);
        },
      },
    ],
  },

  roof: {
    id: 'roof',
    title: 'The Lantern Roof',
    walkBounds: { minX: 140, maxX: 1140, minY: 465, maxY: 575 },
    hotspots: [
      {
        id: 'storm_lantern',
        name: 'Storm Lantern',
        verb: 'Inspect',
        x: 520,
        y: 115,
        w: 240,
        h: 295,
        walkX: 640,
        walkY: 495,
        interact(state, { dialogue }) {
          if (state.flags.prismPlaced) {
            dialogue.say('Lyra', [
              'The amber Signal Prism is locked in place, casting a steady golden beam across the black waves.',
              'Now I just need to ring the Tide-Bell downstairs!',
            ]);
          } else {
            dialogue.say('Lyra', [
              'The Storm Lantern’s wick is burning, but the focusing housing is empty. Without a prism, the light scatters into the fog.',
            ]);
          }
        },
        useItem(item, state, { dialogue, inventory, sound }) {
          if (item.id === 'signal_prism') {
            state.flags.prismPlaced = true;
            inventory.remove('signal_prism');
            sound.playPickup();
            dialogue.say('Lyra', [
              'I slot the Signal Prism into the brass cradle. Instantly, a razor-sharp amber beam cuts through the twilight fog!',
            ]);
          } else {
            dialogue.say('Lyra', `The ${item.name} doesn’t belong in the lantern housing.`);
          }
        },
      },
      {
        id: 'telescope',
        name: 'Brass Telescope',
        verb: 'Look through',
        x: 865,
        y: 265,
        w: 165,
        h: 195,
        walkX: 900,
        walkY: 505,
        interact(state, { dialogue }) {
          if (state.flags.prismPlaced) {
            dialogue.say('Lyra', 'Through the lens, I see the Vespera’s deck lanterns—she’s spotted our amber beam!');
          } else {
            dialogue.say('Lyra', 'The fog is thick, but I can make out the Vespera’s silhouette drifting toward the outer reef.');
          }
        },
      },
      {
        id: 'hatch_down',
        name: 'Workshop Hatch',
        verb: 'Descend',
        x: 155,
        y: 410,
        w: 170,
        h: 110,
        walkX: 240,
        walkY: 505,
        interact(state, { changeScene, sound }) {
          sound.playStep();
          changeScene('workshop', 1085, 485);
        },
      },
    ],
  },
};
