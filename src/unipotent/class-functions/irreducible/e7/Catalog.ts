import type { LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import { productIndices } from '../../../products/ProductCombinatorics.js';
import { connectedRows, tensor } from '../e6/Jordan.js';
import { domains, type EvenE7Field, type EvenE7ClassFamily, type EvenE7Series } from './Domains.js';
import { evenE7Character, type EvenE7Options, type EvenE7Expression } from './Values.js';
import { frame } from './Factors.js';

/** Rational unipotent label on the first returns inside a semisimple centralizer. */
export interface EvenE7Class {
  readonly domain: EvenE7ClassFamily;
  readonly label: string;
  readonly columns: readonly number[];
  /** Exponent of s in the cubic component relative to the unique inverse-stable origin. */
  readonly cubic?: 0 | 1 | 2;
  readonly classSize: Fraction;
  readonly centralizerOrder: Poly;
}

/** Ordinary character in one marked rational series. */
export interface EvenE7Character {
  readonly domain: EvenE7Series;
  readonly label: string;
  readonly indices: readonly number[];
  readonly degree: Fraction;
  /** Pair with a marked rational class before fixing either set of torus coordinates. */
  expression(column: EvenE7Class, options?: EvenE7Options): EvenE7Expression;
}

/** Sum domain.multiplicity once per row or class, including each cubic mark. */
export interface EvenE7Catalog {
  readonly field: Required<EvenE7Field>;
  readonly group: RootDatumCoset;
  readonly dual: RootDatumCoset;
  readonly order: Poly;
  readonly semisimple: readonly EvenE7ClassFamily[];
  readonly series: readonly EvenE7Series[];
  readonly classes: readonly EvenE7Class[];
  readonly characters: readonly EvenE7Character[];
}

function jordan(domain: EvenE7ClassFamily) {
  const factors = frame(domain);
  const classes: EvenE7Class[] = [];
  for (const columns of productIndices(factors.map((f) => f.model.classLabels.length))) {
    const names = factors.map((f, i) => f.model.classLabels[columns[i]]);
    const label = names.join(',') || '1';
    const triple =
      (domain.type === 'A2+A2+A2' && names.every((x) => x === '3')) ||
      (domain.type === 'A2+A5' &&
        names.includes('3') &&
        (names.includes('6') || names.includes('33')));
    const size = rationalValue(tensor(factors, (f, i) => f.model.sizes[columns[i]]));
    const weight = size.denominator * BigInt(1 + 2 * Number(triple));
    const classSize = new Fraction(domain.classSize.mul(size.numerator), weight);
    const centralizerOrder = domain.centralizerOrder.mul(weight).divExact(size.numerator);
    const item = { domain, columns: Object.freeze(columns), classSize, centralizerOrder };
    if (triple) {
      for (const cubic of [0, 1, 2] as const) {
        classes.push(Object.freeze({ ...item, label: label + '@' + cubic, cubic }));
      }
    } else {
      classes.push(Object.freeze({ ...item, label }));
    }
  }
  return classes;
}
function rows(domain: EvenE7Series): EvenE7Character[] {
  return connectedRows(frame(domain), domain.semisimpleDegree).map(({ label, degree, indices }) => {
    const item: EvenE7Character = Object.freeze({
      domain,
      label,
      degree,
      indices: Object.freeze(indices),
      expression(column: EvenE7Class, options: EvenE7Options = {}): EvenE7Expression {
        return evenE7Character(item, column, options);
      },
    });
    return item;
  });
}
const catalogs = new Map<string, EvenE7Catalog>();
/**
 * Enumerate E₇ ordinary row and rational class families at q = 2^f.
 * Choose qMod3 = 2 for odd f or 1 for even f. No field size is needed.
 * @example evenE7Catalog({ qMod3: 2 }).classes.filter((c) => c.cubic === 1).length; // 5
 */
export function evenE7Catalog(field: EvenE7Field): EvenE7Catalog {
  const { qMod3, isogeny = 'adjoint' } = field;
  if ((qMod3 !== 1 && qMod3 !== 2) || (isogeny !== 'adjoint' && isogeny !== 'simply-connected')) {
    throw new RangeError('Expected an E7 isogeny and q congruent to 1 or 2 modulo three');
  }
  const key = isogeny + qMod3;
  let catalog = catalogs.get(key);
  if (catalog === undefined) {
    const data = domains(Object.freeze({ qMod3, isogeny }));
    catalog = Object.freeze({
      ...data,
      classes: Object.freeze(data.semisimple.flatMap(jordan)),
      characters: Object.freeze(data.series.flatMap(rows)),
    });
    catalogs.set(key, catalog);
  }
  return catalog;
}
