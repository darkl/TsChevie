import type { LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import { productIndices } from '../../../products/ProductCombinatorics.js';
import { connectedRows, tensor } from '../e6/Jordan.js';
import {
  domains,
  type EvenE8ClassFamily,
  type EvenE8Series,
  type EvenE8Branch,
} from './Domains.js';
import { evenE8Character, type EvenE8Expression, type EvenE8Options } from './Values.js';
import { frame } from './Frames.js';
import { evenE8Green, type EvenE8Green } from './Green.js';

/** Rational Jordan class. Additional marks follow the powers of the semisimple component. */
export interface EvenE8Class {
  readonly domain: EvenE8ClassFamily;
  readonly columns: readonly number[];
  readonly label: string;
  /** Exponent relative to the inverse-stable origin. */
  readonly cubic?: 0 | 1 | 2;
  /** Exponent relative to the inverse-stable origin in the regular A₄² fibre. */
  readonly quintic?: 0 | 1 | 2 | 3 | 4;
  readonly classSize: Fraction;
  readonly centralizerOrder: Poly;
}
/** Ordinary Jordan parameter in a series of the self-dual group. */
export interface EvenE8Character {
  readonly domain: EvenE8Series;
  readonly label: string;
  readonly indices: readonly number[];
  readonly degree: Fraction;
  /** Pair with a rational class before fixing the torus coordinates. */
  expression(column: EvenE8Class, options?: EvenE8Options): EvenE8Expression;
}
/** Sum domain.multiplicity once per listed character or rational class. */
export interface EvenE8Catalog {
  readonly field: EvenE8Branch;
  readonly group: RootDatumCoset;
  readonly dual: RootDatumCoset;
  readonly order: Poly;
  readonly semisimple: readonly EvenE8ClassFamily[];
  readonly series: readonly EvenE8Series[];
  readonly classes: readonly EvenE8Class[];
  readonly characters: readonly EvenE8Character[];
}

function splits(record: number, names: string[]) {
  switch (record) {
    case 3:
      return (
        names.includes('3') &&
        names.some((x) => ['u7', 'u10', 'u19', 'u21', 'u22', 'u25', 'u26', 'u27'].includes(x))
      );
    case 8:
      return ['9', '63', '333'].includes(names[0]);
    case 17:
    case 38:
      return names.includes('3') && names.every((x) => ['3', '2', '11'].includes(x));
    case 22:
      return names.includes('3') && (names.includes('6') || names.includes('33'));
    default:
      return false;
  }
}
function jordan(domain: EvenE8ClassFamily, g: EvenE8Green): EvenE8Class[] {
  if (domain.record === 1) {
    return g.marks.map(({ label }, j) => {
      const classSize = g.classSizes[j];
      return Object.freeze({
        domain,
        label,
        columns: Object.freeze([j]),
        classSize,
        centralizerOrder: domain.centralizerOrder
          .mul(classSize.denominator)
          .divExact(classSize.numerator),
      });
    });
  }
  const factors = frame(domain),
    out: EvenE8Class[] = [];
  for (const columns of productIndices(factors.map((f) => f.model.classLabels.length))) {
    const names = factors.map((f, i) => f.model.classLabels[columns[i]]);
    const label = names.join(',') || '1';
    const cubic = splits(domain.record, names),
      quintic = domain.record === 5 && names.every((x) => x === '5');
    const size = rationalValue(tensor(factors, (f, i) => f.model.sizes[columns[i]]));
    const divisor = size.denominator * BigInt(1 + 2 * Number(cubic) + 4 * Number(quintic));
    const item = {
      domain,
      columns: Object.freeze(columns),
      classSize: new Fraction(domain.classSize.mul(size.numerator), divisor),
      centralizerOrder: domain.centralizerOrder.mul(divisor).divExact(size.numerator),
    };
    if (cubic) {
      for (const j of [0, 1, 2] as const) {
        out.push(Object.freeze({ ...item, label: label + '@' + j, cubic: j }));
      }
    } else if (quintic) {
      for (const j of [0, 1, 2, 3, 4] as const) {
        out.push(Object.freeze({ ...item, label: label + '@' + j, quintic: j }));
      }
    } else {
      out.push(Object.freeze({ ...item, label }));
    }
  }
  return out;
}

function rows(domain: EvenE8Series, g: EvenE8Green): EvenE8Character[] {
  function parameters() {
    if (domain.record === 1) {
      return g.values.map((row, i) => ({
        label: 'χ' + (i + 1),
        indices: [i],
        degree: rationalValue(row[0].toRationalPolynomial()),
      }));
    }
    return connectedRows(frame(domain), domain.semisimpleDegree);
  }
  return parameters().map(({ indices, label, degree }) => {
    const item: EvenE8Character = Object.freeze({
      domain,
      label,
      indices: Object.freeze(indices),
      degree,
      expression(column: EvenE8Class, options: EvenE8Options = {}): EvenE8Expression {
        return evenE8Character(item, column, options);
      },
    });
    return item;
  });
}

const cache = new Map<number, EvenE8Catalog>();
/**
 * Enumerate symbolic ordinary rows and marked rational Jordan classes for q=2^f.
 * Select qMod15 = 2, 4, 8 or 1 according as f is 1, 2, 3 or 0 modulo four.
 * @example evenE8Catalog({qMod15:2}).characters.filter(r=>r.domain.record===3)
 */
export function evenE8Catalog({ qMod15 }: EvenE8Branch): EvenE8Catalog {
  let result = cache.get(qMod15);
  if (result === undefined) {
    const data = domains(Object.freeze({ qMod15 }));
    const green = evenE8Green({ qMod3: (qMod15 % 3) as 1 | 2 });
    result = Object.freeze({
      ...data,
      classes: Object.freeze(data.semisimple.flatMap((d) => jordan(d, green))),
      characters: Object.freeze(data.series.flatMap((d) => rows(d, green))),
    });
    cache.set(qMod15, result);
  }
  return result;
}

/**
 * Locate a mixed column from the component displacement to its returned
 * inverse. Measure the displacement in powers of the marked semisimple
 * element. The given column fixes the projection, including any involution
 * sign, but its current cyclic mark can be arbitrary.
 * @throws RangeError for a fibre without a cubic or quintic mark.
 * @example
 * const a=evenE8Catalog({qMod15:4});
 * evenE8FromInverse(a.classes.find(c=>c.quintic===0)!,1).quintic; // 2
 */
export function evenE8FromInverse(column: EvenE8Class, displacement: number | bigint): EvenE8Class {
  if (column.cubic === undefined && column.quintic === undefined) {
    throw new RangeError('Expected a cubic or quintic E₈ fibre');
  }
  let modulus = 3n;
  if (column.quintic !== undefined) {
    modulus = 5n;
  }
  if (typeof displacement === 'number' && !Number.isSafeInteger(displacement)) {
    throw new RangeError('Expected an integral displacement');
  }
  // Inversion subtracts twice the original exponent.
  const j = Number(
    (((BigInt(displacement) * ((modulus - 1n) / 2n)) % modulus) + modulus) % modulus,
  );
  const result = evenE8Catalog(column.domain.field).classes.find(
    (c) =>
      c.domain === column.domain &&
      (c.cubic ?? c.quintic) === j &&
      c.columns.every((u, k) => column.columns[k] === u),
  );
  if (result === undefined) {
    throw new RangeError('Expected a catalogued E₈ column');
  }
  return result;
}
