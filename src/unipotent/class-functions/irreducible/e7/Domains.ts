import type { LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { type Matrix, freezeMatrix, transpose } from '../../../../algebra/Matrix.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { spets, type RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import type { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { arms } from '../e6/Catalog.js';
import { smithCentre } from '../e6/Centres.js';
import { coordinates, type E6Chart } from '../e6/Parameters.js';
import { fixedCentres } from './Centres.js';
import { ambient } from './Reflection.js';
import { invert, transporters, type Action } from './Weyl.js';

/** Characteristic two. The lattices differ, with the same fixed group under the central isogeny. */
export interface EvenE7Field {
  readonly qMod3: 1 | 2;
  /** Defaults to the adjoint lattice on the class side. */
  readonly isogeny?: 'adjoint' | 'simply-connected';
}
/** A translate of a rational fixed centre in turns. The first column multiplies 1. */
export type EvenE7Chart = E6Chart;
/** Open centre with its rational Weyl equivalence in one integral lattice. */
export interface EvenE7Domain {
  readonly side: 'class' | 'character';
  readonly field: Required<EvenE7Field>;
  /** Common key for the two paired frames. */
  readonly id: string;
  /** Geometric type. Use the embedded base to distinguish repeated types. */
  readonly type: string;
  readonly armOrder: 1 | 2 | 3;
  readonly centralizer: RootDatumSubcoset;
  readonly centralizerOrder: Poly;
  /** Number of Weyl orbits in the open centre. May vanish at a small field. */
  readonly multiplicity: Fraction;
  readonly dimension: number;
  /** Relations on integer parameters k, acting by columns. */
  readonly relations: readonly (readonly Poly[])[];
  readonly charts: readonly EvenE7Chart[];
  /** Each root must be nonintegral on the chosen translate. */
  readonly exclusions: Matrix;
  readonly normalizerOrder: number;
  /** Verify the field branch, integer coordinates and open conditions. */
  point(size: number | bigint, k?: readonly (number | bigint)[], chart?: number): SemisimpleElement;
  /** Iterate the rational chamber action on point columns, modulo the lattice. */
  actions(): Iterable<Matrix, void, void>;
}
/** Semisimple class family before choosing a unipotent mark. */
export interface EvenE7ClassFamily extends EvenE7Domain {
  readonly side: 'class';
  readonly classSize: Poly;
}
/** Rational Lusztig series in the dual lattice. */
export interface EvenE7Series extends EvenE7Domain {
  readonly side: 'character';
  readonly semisimpleDegree: Poly;
}

const adjoint = spets(ambient);
const cover = spets(rootdatum('E7sc'));
const order = connectedOrderPolynomial(adjoint);

/** Matrix on columns in the indicated pinning, taking inverse transpose in the weight lattice. */
export function action(p: Action, sc: boolean): Matrix {
  const roots = adjoint.W.roots;
  if (sc) {
    return freezeMatrix(transpose(Array.from(invert(p).subarray(0, 7), (i) => roots[i])));
  }
  return Object.freeze(Array.from(p.subarray(0, 7), (i) => roots[i]));
}
const returns = new WeakMap<RootDatumSubcoset, Action>();
/** Retain the full action on the torus, including its central directions. */
export function recordReturn(c: RootDatumSubcoset, p: Action): void {
  returns.set(c, p);
}
/** Normalized Weyl permutation attached to an open family. */
export function frobenius(d: Pick<EvenE7Domain, 'centralizer'>): Action {
  const p = returns.get(d.centralizer);
  if (p === undefined) {
    throw new RangeError('Expected a catalogued E7 family');
  }
  return p;
}
const embeddings = new WeakMap<RootDatumCoset, Map<string, RootDatumSubcoset>>();
/** Share the embedded datum across field branches. */
export function embed(
  parent: RootDatumCoset,
  id: string,
  base: readonly number[],
  word: readonly number[],
): RootDatumSubcoset {
  let cache = embeddings.get(parent);
  if (cache === undefined) {
    cache = new Map<string, RootDatumSubcoset>();
    embeddings.set(parent, cache);
  }
  let c = cache.get(id);
  if (c === undefined) {
    c = subspets(parent, base, word);
    cache.set(id, c);
  }
  return c;
}

/** Pair actual ambient root data. Odd-order points are unchanged under the central isogeny. */
export function domains(field: Required<EvenE7Field>) {
  const sc = field.isogeny === 'simply-connected';
  const group = [adjoint, cover][Number(sc)],
    dual = [cover, adjoint][Number(sc)];
  const semisimple: EvenE7ClassFamily[] = [],
    series: EvenE7Series[] = [];
  for (const { base, p, word, denominator, counts } of fixedCentres()) {
    const count = counts[field.qMod3 - 1];
    if (count.isZero) {
      continue;
    }
    const id = (base.join('.') || 'T') + ':' + word.join('');
    const multiplicity = new Fraction(count, denominator);
    function parameters(parent: RootDatumCoset) {
      const centralizer = embed(parent, id, base, word);
      const type =
        centralizer.W.components
          .map((c) => c.type + c.indices.length)
          .sort()
          .join('+') || 'T';
      const centre = smithCentre(
        base.map((i) => parent.W.roots[i]),
        7,
      );
      return {
        field,
        id,
        type,
        centralizer,
        centralizerOrder: connectedOrderPolynomial(centralizer),
        armOrder: arms(centralizer),
        multiplicity,
        normalizerOrder: denominator,
        ...coordinates({ form: 'split', qMod3: field.qMod3 }, centralizer, centre, []),
        *actions(): Iterable<Matrix, void, void> {
          for (const g of transporters(p, p, base)) {
            yield action(g, parent === cover);
          }
        },
      };
    }
    const column = parameters(group);
    const index = order.divExact(column.centralizerOrder);
    const c = Object.freeze({ ...column, side: 'class' as const, classSize: index });
    const r = Object.freeze({
      ...parameters(dual),
      side: 'character' as const,
      semisimpleDegree: index.shift(column.centralizer.W.N - 63),
    });
    recordReturn(c.centralizer, p);
    recordReturn(r.centralizer, p);
    semisimple.push(c);
    series.push(r);
  }
  return {
    field,
    group,
    dual,
    order,
    semisimple: Object.freeze(semisimple),
    series: Object.freeze(series),
  };
}
