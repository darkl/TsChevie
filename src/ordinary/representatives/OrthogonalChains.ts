import type { OrdinaryOrthogonalClass } from '../index.js';
import {
  outerComponentBits,
  outerComponentBlocks,
  outerRationalFixed,
} from '../../unipotent/class-functions/irreducible/full-orthogonal/OuterClassMarks.js';
import type { OrthogonalOuterSummand as Summand } from '../../unipotent/class-functions/irreducible/full-orthogonal/OuterTypes.js';
import type { Field } from './Field.js';
import type { Block } from './Reciprocal.js';
import { matrices } from './Matrix.js';
import { chain, nonsplit } from './Two.js';

export interface QuadraticBlock extends Block {
  readonly diagonal: readonly number[];
  /** Forward space in the local basis, used only for a proper split orbit. */
  readonly forward: 'fixed' | 'linear' | { readonly unitary: number };
}

/** In the connected group the last generator completes the even parity.
 * The nonsplit origin twists the smallest active size. Outer labels use
 * the separate translation by all cyclic blocks in OuterClassMarks. */
function summands(d: OrdinaryOrthogonalClass): readonly Summand[] {
  if (d.fixed !== undefined && d.fixedForm !== undefined) {
    const p = d.fixed;
    return outerRationalFixed(p, outerComponentBlocks(p), p.componentCoordinates, d.fixedForm);
  }
  if (d.plusOne === undefined) {
    return [];
  }
  const x = d.plusOne,
    p = { partition: x.partition, epsilonZeroParts: x.epsilonZeroParts ?? [] };
  const groups = outerComponentBlocks(p);
  const bits = outerComponentBits(x.componentIndex ?? 0, Math.max(groups.length - 1, 0));
  const list = [...outerRationalFixed(p, groups, bits, 'split')];
  if (x.form === 'nonsplit') {
    const first = groups[0];
    if (first === undefined) {
      throw new Error('A degenerate fixed space must be split');
    }
    const prior = list.findIndex((t) => t.form === 'nonsplit' && first.includes(t.length));
    if (prior >= 0) {
      list[prior] = { ...list[prior], form: 'split' };
    } else {
      const i = list.findIndex((t) => t.length === first[0]);
      list[i] = { ...list[i], form: 'nonsplit' };
    }
  }
  return list;
}

export function fixedQuadratic(b: Field, d: OrdinaryOrthogonalClass): QuadraticBlock[] {
  return summands(d).map(({ length: size, kind, form }) => {
    let cut: 0 | 1 | 2 = 0;
    if (kind === 'paired') {
      cut = (2 - (size % 2)) as 1 | 2;
    }
    let t = 0;
    if (form === 'nonsplit') {
      t = nonsplit(b);
    }
    return { ...chain(b, { size, cut }, t), forward: 'fixed' };
  });
}

/** On a nonfixed isometry S, Q((S-I)v)=B(v,(S-I)v) determines the
 * entire quadratic form from the polar form, even at nonprime q. */
export function freeQuadratic(b: Field, x: Block, degree: number, sign: 1 | -1): QuadraticBlock {
  const a = matrices(b);
  const delta = x.s.map((row, i) => row.map((v, j) => b.add(v, Number(i === j))));
  const h = a.times(x.h, a.solve(delta).inverse);
  const diagonal = h.map((row, i) => row[i]);
  let forward: QuadraticBlock['forward'] = 'linear';
  if (sign === -1) {
    forward = { unitary: degree };
  }
  return { ...x, diagonal, forward };
}
