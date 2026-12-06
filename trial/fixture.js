import {newRun,step} from '../src/engine.js';

// Recorded legal inputs from a one-skill start; no injected growth or rights.
export const TRIAL_SEED=10;
export const APPROACH=[
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"focus"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"guard"},
  {"type":"battle","id":"fireball"},
  {"type":"reroll"},
  {"type":"take","index":1},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"battle","id":"ashBrand"},
  {"type":"battle","id":"guard"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"ashBrand"},
  {"type":"take","index":0},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"battle","id":"ashBrand"},
  {"type":"battle","id":"potion"},
  {"type":"battle","id":"fireball"},
  {"type":"reroll"},
  {"type":"take","index":0},
  {"type":"choose","index":1},
  {"type":"continue"},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"choose","index":0},
  {"type":"continue"}
];
export function createTrial(){return APPROACH.reduce((s,a)=>step(s,a).state,newRun(TRIAL_SEED,'mage'));}
