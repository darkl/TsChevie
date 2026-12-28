import type { Coxeter, Word } from '../../../coxeter/Coxeter.js';

/** Native source frame: the forward outer-node cycle is (0,1,3), node 2 fixed. */
export interface TrialityFrame {
  /** Original local generator indexed by the native source generator. */
  readonly toLocal: Word;
  /** Native source generator indexed by the original local generator. */
  readonly toNative: Word;
}
/** Identify a based triality action without choosing an ambient F4 embedding. */
export function trialityFrame(group: Coxeter, diagram: Word): TrialityFrame {
  const component = group.cartantype[0];
  if (
    group.cartantype.length !== 1 ||
    component?.[0] !== 'D' ||
    component[1].length !== 4 ||
    diagram.length !== 4 ||
    diagram.some((s) => !Number.isInteger(s) || s < 0 || s >= 4)
  ) {
    throw new RangeError('A triality frame requires one based D4 diagram action');
  }
  const frame = component[1],
    start = frame[0];
  const toLocal = [start, diagram[start], frame[2], diagram[diagram[start]]];
  if (
    new Set(toLocal).size !== 4 ||
    diagram[toLocal[3]] !== start ||
    diagram[frame[2]] !== frame[2]
  ) {
    throw new RangeError('A triality frame requires an outer-node cycle of order three');
  }
  const toNative = group.rank.map((s) => toLocal.indexOf(s));
  return Object.freeze({ toLocal: Object.freeze(toLocal), toNative: Object.freeze(toNative) });
}
