/**
 * Inventory items, selection state, and procedural item icons.
 */
export const ITEM_DEFS = {
  oil_can: {
    id: 'oil_can',
    name: 'Whale Oil Can',
    description: 'A copper canister of refined whale oil, still warm.',
    color: '#d9822b',
  },
  harbor_key: {
    id: 'harbor_key',
    name: 'Harbor Key',
    description: 'A heavy brass key stamped with a crescent tide.',
    color: '#f2c14e',
  },
  signal_prism: {
    id: 'signal_prism',
    name: 'Signal Prism',
    description: 'A faceted amber glass prism that splits lantern light.',
    color: '#ff9f1c',
  },
  brass_wrench: {
    id: 'brass_wrench',
    name: 'Brass Wrench',
    description: 'Barnaby’s spare spanner, worn smooth at the grip.',
    color: '#c49a6c',
  },
  pocket_compass: {
    id: 'pocket_compass',
    name: 'Pocket Compass',
    description: 'A brass compass whose needle trembles toward the reef.',
    color: '#5fa8d3',
  },
};

export class Inventory {
  constructor() {
    this.items = ['brass_wrench', 'pocket_compass'];
    this.selectedId = null;
  }

  has(id) {
    return this.items.includes(id);
  }

  add(id) {
    if (!this.has(id) && ITEM_DEFS[id]) {
      this.items.push(id);
    }
  }

  remove(id) {
    this.items = this.items.filter((item) => item !== id);
    if (this.selectedId === id) {
      this.selectedId = null;
    }
  }

  select(id) {
    if (!id || this.selectedId === id) {
      this.selectedId = null;
    } else if (this.has(id)) {
      this.selectedId = id;
    }
  }

  getSelected() {
    return this.selectedId ? ITEM_DEFS[this.selectedId] : null;
  }
}
