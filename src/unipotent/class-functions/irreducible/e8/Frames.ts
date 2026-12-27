import { reflectionWord } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { productIndices } from '../../../products/ProductCombinatorics.js';
import { classicalFrames, type E6Factor } from '../e6/Factors.js';
import { arms } from '../e6/Catalog.js';
import type { OddE8Field } from './odd/Green.js';
import type { OddE7Field } from '../e7/odd/Green.js';
import { exceptional } from '../e7/Factors.js';
import { compose, invert, type Action } from '../e7/Weyl.js';
import { ambient, ambientIndex, permutation } from './Reflection.js';

/** Positive return and embedding of a proper connected centralizer. */
export interface Embedded {
  readonly centralizer: RootDatumSubcoset;
  readonly record: number;
  readonly id: string;
  readonly field?: OddE8Field | { readonly qMod15: number };
}
const models = new WeakMap<Embedded, readonly E6Factor[]>();
/** First-return factors of a proper centralizer, in diagram order. */
export function frame(d: Embedded): readonly E6Factor[] {
  const { centralizer } = d;
  let result = models.get(d);
  if (result === undefined) {
    let odd: OddE7Field | undefined;
    let characteristic: 'odd' | 'even' = 'even';
    if (d.field !== undefined && 'qMod60' in d.field) {
      characteristic = 'odd';
      odd = { qMod12: (d.field.qMod60 % 12) as OddE7Field['qMod12'] };
    }
    result = classicalFrames(
      {
        centralizer,
        armOrder: arms(centralizer),
        field: { form: 'split', qMod3: 1, characteristic },
      },
      (type, twist) => exceptional(type, twist, odd),
    );
    models.set(d, result);
  }
  return result;
}
/** Product torus in the connected centralizer. */
export interface Position {
  readonly p: Action;
  readonly ambient: number;
  readonly denominator: number;
  readonly rows: readonly number[];
}
const returns = new WeakMap<RootDatumSubcoset, Action>();
/** Retain the action on the whole lattice, even for a rank-zero root system. */
export function recordReturn(H: RootDatumSubcoset, p: Action): void {
  returns.set(H, p);
}
/** Positive Frobenius lift on the 240 roots. */
export function frobenius(d: Embedded): Action {
  return returns.get(d.centralizer)!;
}
const duals = new WeakMap<RootDatumSubcoset, readonly Position[]>();
const cache = new WeakMap<RootDatumSubcoset, readonly Position[]>();
/** Rational tori of a proper centralizer. Invert on passage to the dual lattice. */
export function tori(d: Embedded, dual: boolean = false): readonly Position[] {
  const H = d.centralizer;
  let list = cache.get(H);
  if (list === undefined) {
    const parts = frame(d);
    const choices = parts.map((f) => f.model.tori());
    const words = H.simpleRootIndices.map((i) => reflectionWord(ambient, i));
    list = productIndices(choices.map((c) => c.length)).map((indices) => {
      const selected = indices.map((i, j) => choices[j][i]);
      const word = selected.flatMap((t, i) => t.word.flatMap((j) => words[parts[i].cycle[0][j]]));
      const p = compose(permutation(word), frobenius(d));
      return {
        p,
        ambient: ambientIndex(p),
        rows: selected.map((t) => t.row),
        denominator: selected.reduce((s, t) => s * t.denominator, 1),
      };
    });
    cache.set(H, list);
  }
  if (dual) {
    let result = duals.get(H);
    if (result === undefined) {
      result = list.map((t) => ({ ...t, p: invert(t.p) }));
      duals.set(H, result);
    }
    return result;
  }
  return list;
}
