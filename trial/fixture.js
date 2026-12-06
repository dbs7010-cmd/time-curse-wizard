import { newRun, step } from '../src/engine.js';

// Actual legal play from the original Fireball-only start to the spring guardian.
// No fixture-only abilities, state mutation, account rights, or permanent growth.
export const TRIAL_SEED = 12;
export const APPROACH = [
  {type:'choose',index:0},{type:'continue'},
  {type:'choose',index:1},{type:'continue'},
  ...['fireball','focus','fireball','guard','fireball','fireball'].map(id=>({type:'battle',id})),
  {type:'take',index:0},{type:'choose',index:0},{type:'continue'},
  ...['ashBrand','guard','fireball','ashBrand'].map(id=>({type:'battle',id})),
  {type:'take',index:0},{type:'choose',index:0},{type:'continue'},
  {type:'choose',index:0},{type:'continue'},
];

export function createTrial() {
  return APPROACH.reduce((state,action)=>step(state,action).state,newRun(TRIAL_SEED,'mage'));
}
