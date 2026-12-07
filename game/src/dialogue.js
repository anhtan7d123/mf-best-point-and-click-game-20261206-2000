/**
 * Dialogue system with NPC memory and branching choices.
 */
export class DialogueManager {
  constructor() {
    this.active = false;
    this.speaker = '';
    this.lines = [];
    this.lineIndex = 0;
    this.choices = null;
    this.onComplete = null;
  }

  say(speaker, lines, choices = null, onComplete = null) {
    this.active = true;
    this.speaker = speaker;
    this.lines = Array.isArray(lines) ? lines : [lines];
    this.lineIndex = 0;
    this.choices = choices;
    this.onComplete = onComplete;
  }

  advance() {
    if (!this.active) return false;
    if (this.lineIndex < this.lines.length - 1) {
      this.lineIndex += 1;
      return true;
    }
    if (this.choices && this.choices.length > 0) {
      return false; // Wait for player to pick a choice
    }
    this.close();
    return true;
  }

  pickChoice(index) {
    if (!this.active || !this.choices || !this.choices[index]) return;
    const choice = this.choices[index];
    this.close();
    if (choice.action) {
      choice.action();
    }
  }

  close() {
    this.active = false;
    this.speaker = '';
    this.lines = [];
    this.lineIndex = 0;
    this.choices = null;
    const cb = this.onComplete;
    this.onComplete = null;
    if (cb) cb();
  }

  currentText() {
    return this.lines[this.lineIndex] || '';
  }
}

export function startBarnabyDialogue(state, dialogue) {
  state.flags.talkedToBarnaby = true;

  if (state.flags.prismPlaced && state.flags.bellOiled) {
    dialogue.say('Keeper Barnaby', [
      'The prism is set and the gears are slick! Pull the Tide-Bell cord, Lyra—the Vespera is nearly at the reef!',
    ]);
    return;
  }

  if (state.flags.bellOiled && !state.flags.chestOpened) {
    dialogue.say('Keeper Barnaby', [
      'You freed the clapper! That glint in the mechanism—was that my old Harbor Key?',
      'Use it on the sea-chest by the window. The Signal Prism is locked inside.',
    ]);
    return;
  }

  const intro = state.flags.examinedBell
    ? 'I saw you eyeing the Tide-Bell. Salt-crust has seized the main gear since the squall.'
    : 'Evening, Lyra. The foghorn ship Vespera rounds the headland in ten minutes, and our Tide-Bell is jammed.';

  const choices = [
    {
      label: 'How do we free the Tide-Bell?',
      action: () => {
        state.flags.askedAboutBell = true;
        dialogue.say('Keeper Barnaby', [
          'The gear teeth are caked in sea-salt. Grab the Whale Oil Can from my workbench.',
          'Pour it on the bell’s gears, and give the clapper a turn with your wrench if needed.',
        ]);
      },
    },
    {
      label: 'What is in the locked sea-chest?',
      action: () => {
        dialogue.say('Keeper Barnaby', [
          'The amber Signal Prism for the roof lantern. Without it, the beam won’t pierce the fog.',
          'I misplaced the Harbor Key somewhere near the bell’s housing.',
        ]);
      },
    },
    {
      label: 'I’ll get right on it.',
      action: () => {},
    },
  ];

  dialogue.say('Keeper Barnaby', [intro], choices);
}
