import type { LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../algebra/RationalLaurentPolynomial.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { arms } from '../e6/Catalog.js';
import { coordinates, type E6ParameterDomain } from '../e6/Parameters.js';
import { centreBranches, group, width } from './Bases.js';
import type { OddE8Field } from './odd/Green.js';
import { chamberStream } from './Centres.js';
import { frobenius, type Embedded } from './Frames.js';
import { action, transporters } from './Weyl.js';

/** The four residues of powers of two. They fix both the cubic and quintic return. */
export interface EvenE8Branch {
  readonly qMod15: 1 | 2 | 4 | 8;
}
/** An open fixed centre modulo its rational chamber stabilizer. */
export interface EvenE8Domain<F extends EvenE8Branch | OddE8Field = EvenE8Branch>
  extends Embedded,
    Pick<
      E6ParameterDomain,
      | 'type'
      | 'armOrder'
      | 'centralizerOrder'
      | 'multiplicity'
      | 'exclusions'
      | 'charts'
      | 'dimension'
      | 'relations'
      | 'point'
    > {
  readonly side: 'class' | 'character';
  readonly field: F;
  readonly normalizerOrder: number;
  /** Iterate the actions on point columns modulo the integral cocharacter lattice. */
  actions(): Iterable<Matrix, void, void>;
}
/** Semisimple class and centralizer prior to choosing a rational unipotent column. */
export interface EvenE8ClassFamily<F extends EvenE8Branch | OddE8Field = EvenE8Branch>
  extends EvenE8Domain<F> {
  readonly side: 'class';
  readonly classSize: Poly;
}
/** Dual semisimple series prior to choosing a unipotent character. */
export interface EvenE8Series<F extends EvenE8Branch | OddE8Field = EvenE8Branch>
  extends EvenE8Domain<F> {
  readonly side: 'character';
  readonly semisimpleDegree: Poly;
}
const order = connectedOrderPolynomial(group);
/** The dual chart uses the same simple-root evaluations in the unimodular E₈ lattice. */
export function* domainPairs<F extends EvenE8Branch | OddE8Field>(
  field: F,
): Generator<
  {
    readonly column: EvenE8ClassFamily<F>;
    readonly row: EvenE8Series<F>;
  },
  void,
  undefined
> {
  const odd = 'qMod60' in field;
  let residue: number;
  if (odd) {
    residue = field.qMod60;
  } else {
    residue = field.qMod15;
  }
  const { fields, modulus, characteristic } = centreBranches(odd);
  const j = fields.findIndex((x) => x === residue);
  if (j === -1) {
    throw new RangeError('Unsupported E₈ field residue');
  }
  const qMod3 = (residue % 3) as 0 | 1 | 2;
  for (const s of chamberStream(odd)) {
    const n = s.counts[j];
    if (n.isZero) {
      continue;
    }
    const { id, record, centralizer: H, smith, denominator } = s;
    const type =
      H.W.components
        .map((c) => c.type + c.indices.length)
        .sort()
        .join('+') || 'T';
    const centralizerOrder = connectedOrderPolynomial(H),
      classSize = order.divExact(centralizerOrder);
    const p = frobenius(s);
    const domain = {
      id,
      record,
      field,
      type,
      centralizer: H,
      armOrder: arms(H),
      centralizerOrder,
      normalizerOrder: denominator,
      multiplicity: new Fraction(n, width),
      ...coordinates({ form: 'split', qMod3, characteristic }, H, smith, [], residue, modulus),
      *actions(): Iterable<Matrix, void, void> {
        for (const g of transporters(p, p, H.simpleRootIndices)) {
          yield action(g);
        }
      },
    };
    yield {
      column: Object.freeze({ ...domain, side: 'class' as const, classSize }),
      row: Object.freeze({
        ...domain,
        side: 'character' as const,
        semisimpleDegree: classSize.shift(H.W.N - 120),
      }),
    };
  }
}

/** Materialize both sides for the array-based native catalog. */
export function domains<F extends EvenE8Branch | OddE8Field>(field: F) {
  const semisimple: EvenE8ClassFamily<F>[] = [],
    series: EvenE8Series<F>[] = [];
  for (const pair of domainPairs(field)) {
    semisimple.push(pair.column);
    series.push(pair.row);
  }
  return {
    group,
    dual: group,
    field,
    order,
    semisimple: Object.freeze(semisimple),
    series: Object.freeze(series),
  };
}
