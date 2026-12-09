import {newRun,step} from '../src/engine.js';

// Recorded legal inputs from a one-skill start; no injected growth or rights.
// Re-recorded when enemies switched from fixed loops to seeded, readable action choices,
// and again when fights were lengthened (sturdier, softer-hitting enemies),
// and again when focus was retired and enemies announce each blow a beat ahead,
// and again when every action became one enemy move (2026-12-09),
// and again when story training stopped opening a pick screen.
export const TRIAL_SEED=10;
export const APPROACH=[
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"fireball"},
  {"type":"take","index":1},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"fireball"},
  {"type":"take","index":0},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"take","index":0},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"fireball"},
  {"type":"take","index":1},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"fireball"},
  {"type":"battle","id":"fireball"},
  {"type":"take","index":0},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"choose","index":0},
  {"type":"continue"},
  {"type":"choose","index":0},
  {"type":"continue"}
];
export function createTrial(){return APPROACH.reduce((s,a)=>step(s,a).state,newRun(TRIAL_SEED,'mage'));}
