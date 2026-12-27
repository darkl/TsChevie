import type { LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../algebra/RationalLaurentPolynomial.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { arms } from '../e6/Catalog.js';
import { coordinates, type E6ParameterDomain } from '../e6/Parameters.js';
import { group, residues, width } from './Bases.js';
import { strata } from './Centres.js';
import { frobenius, type Embedded } from './Frames.js';
import { action, transporters } from './Weyl.js';

/** The four residues of powers of two. They fix both the cubic and quintic return. */
export interface EvenE8Branch {
  readonly qMod15: 1 | 2 | 4 | 8;
}
/** An open fixed centre modulo its rational chamber stabilizer. */
export interface EvenE8Domain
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
  readonly field: EvenE8Branch;
  readonly normalizerOrder: number;
  /** Iterate the actions on point columns modulo the integral cocharacter lattice. */
  actions(): Iterable<Matrix, void, void>;
}
/** Semisimple class and centralizer prior to choosing a rational unipotent column. */
export interface EvenE8ClassFamily extends EvenE8Domain {
  readonly side: 'class';
  readonly classSize: Poly;
}
/** Dual semisimple series prior to choosing a unipotent character. */
export interface EvenE8Series extends EvenE8Domain {
  readonly side: 'character';
  readonly semisimpleDegree: Poly;
}
const order = connectedOrderPolynomial(group);
/** The dual chart uses the same simple-root evaluations in the unimodular E₈ lattice. */
export function domains(field: EvenE8Branch) {
  const semisimple: EvenE8ClassFamily[] = [],
    series: EvenE8Series[] = [];
  const j = residues.indexOf(field.qMod15);
  if (j === -1) {
    throw new RangeError('Expected a power of two modulo 15');
  }
  const qMod3 = (field.qMod15 % 3) as 1 | 2;
  for (const s of strata()) {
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
      ...coordinates({ form: 'split', qMod3 }, H, smith, [], field.qMod15, 15),
      *actions(): Iterable<Matrix, void, void> {
        for (const g of transporters(p, p, H.simpleRootIndices)) {
          yield action(g);
        }
      },
    };
    semisimple.push(Object.freeze({ ...domain, side: 'class' as const, classSize }));
    series.push(
      Object.freeze({
        ...domain,
        side: 'character' as const,
        semisimpleDegree: classSize.shift(H.W.N - 120),
      }),
    );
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
