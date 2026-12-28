import { q, ONE } from '../../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { rationalValue } from '../../../../green/factorization/GreenPolynomials.js';
import { rowTimes } from '../../../../../algebra/Matrix.js';
import { tensor, triality } from '../../e6/Jordan.js';
import { frame } from '../Factors.js';
import type { OddE7Form } from './Catalog.js';
import { columnsOf, type OddE7Column } from './Columns.js';
import { order, type OddE7Domain } from './Domains.js';

/** A rational orbit family. Sum multiplicity once on each family, including both diagonal labels. */
export interface OddE7ClassFamily {
  readonly domain: OddE7Domain;
  readonly form: OddE7Form;
  readonly classSize: Fraction;
  readonly centralizerOrder: Fraction;
  readonly multiplicity: Fraction;
  /** Diagonal lift to use with the selected column in row.expression. */
  readonly lift: 0 | 1;
  /** For the cover and regular embedding take m modulo this multiple of q−1. Scalar translates disappear on the quotients. */
  readonly scalarPeriod: 1 | 2;
  /** Reference for the central translation test, only on a fixed split fibre of the simple image. */
  readonly origin: OddE7Column | undefined;
  /** At origin, 0 preserves the two diagonal lifts and 1 exchanges them. */
  readonly translation?: 0 | 1;
  /** Resolve the column. An explicit translation is checked against the action at origin. */
  column(translation?: 0 | 1): OddE7Column;
}

// The component commutes with Frobenius. Permute entire returning factors.
// A nontrivial diagram action on an individual label occurs only on split D₄.
/** Connected-label action of the scalar translating component. */
export function transport(
  d: OddE7Domain,
  dual: boolean = true,
): (indices: readonly number[]) => readonly number[] {
  const parts = frame(d);
  if (d.component === undefined) {
    return (v: readonly number[]) => v;
  }
  const roots = d.centralizer.W.simpleroots;
  const image = roots.map((r) => {
    const a = rowTimes(r, d.component!);
    return roots.findIndex((s) => s.every((x, j) => x === a[j]));
  });
  const moves = parts.map((f) => {
    const simple = f.cycle[0];
    const j = parts.findIndex((t) => t.cycle.some((c) => c.includes(image[simple[0]])));
    if (
      d.armOrder === 1 &&
      d.type.includes('D4') &&
      simple.length === 4 &&
      simple.some((i) => image[i] !== i)
    ) {
      const map = triality(
        f,
        simple.map((i) => simple.indexOf(image[i])),
        dual,
      );
      return (v: readonly number[]) => map[v[j]];
    }
    return (v: readonly number[]) => v[j];
  });
  return (v: readonly number[]) => moves.map((move) => move(v));
}

function key(c: OddE7Column, coordinates: readonly number[] = c.columns) {
  return [coordinates, c.cubic, c.quadratic, c.coxeter].join(':');
}

// The connected table factors have already divided by their local
// component orders. Divide the orbit once more only when several
// connected columns have identical local coordinates.
function connected(d: OddE7Domain) {
  const cols = columnsOf(d);
  const move = transport(d, false);
  const width = new Map<string, number>();
  const lookup = new Map<string, OddE7Column>();
  for (const c of cols) {
    const label = c.columns.join();
    width.set(label, (width.get(label) ?? 0) + 1);
    lookup.set(key(c), c);
  }
  const seen = new Set<OddE7Column>();
  const result = [];
  const index = order.divExact(d.connectedOrder);
  for (const c of cols) {
    if (seen.has(c)) {
      continue;
    }
    const other = lookup.get(key(c, move(c.columns)));
    if (other === undefined || other.split !== c.split) {
      throw new Error('The translating component lost its connected E₇ mark');
    }
    seen.add(other);
    let stabilizer: 1 | 2 = 1;
    if (other === c) {
      stabilizer = d.componentOrder;
    }
    const size = rationalValue(tensor(frame(d), (f, i) => f.model.sizes[c.columns[i]]));
    const denominator = size.denominator * BigInt(width.get(c.columns.join())!);
    const centralizer = d.connectedOrder.mul(denominator).divExact(size.numerator);
    result.push({
      c,
      stabilizer,
      centralizer,
      size: new Fraction(index.mul(size.numerator), denominator),
    });
  }
  return { result, lookup };
}

// If Ω fixes the connected column, conjugation returning zs to s
// either fixes or interchanges the two G-lifts. Multiplying the Lang
// cocycle by s reverses this test, because the transporter sends s to
// zs. On an exchanged pair the two triple signs measure that action.
// On a primitive support the central character measures it independently.
function companion(c: OddE7Column, lookup: Map<string, OddE7Column>) {
  if (c.quadratic === undefined) {
    throw new Error('A fixed split orbit needs its quadratic mark');
  }
  let origin = c;
  let partner = lookup.get(key({ ...c, quadratic: -c.quadratic as 1 | -1 }));
  let odd = c.quadratic < 0;
  if (c.coxeter !== undefined) {
    odd = c.coxeter % 2 === 1;
    const sign = (c.quadratic * (-1) ** c.coxeter) as 1 | -1;
    origin = lookup.get(key({ ...c, quadratic: sign, coxeter: 0 }))!;
    partner = lookup.get(
      key({ ...c, quadratic: -c.quadratic as 1 | -1, coxeter: (c.coxeter ^ 1) as 0 | 1 | 2 | 3 }),
    );
  } else if (odd && partner !== undefined) {
    origin = partner;
  }
  if (partner === undefined || !partner.split || origin === undefined) {
    throw new Error('Missing central translate of an E₇ diagonal lift');
  }
  const sign = origin.tripleComparison ?? origin.primitiveSector;
  if (
    sign === undefined ||
    (origin.primitiveSector !== undefined && origin.primitiveSector !== sign)
  ) {
    throw new Error('Inconsistent central translation on a fixed E₇ support');
  }
  const bit = ([0, 1] as const)[Number(sign < 0)];
  return { origin, partner, odd, bit };
}

const connectedOrbits = new WeakMap<OddE7Domain, ReturnType<typeof connected>>();
function families(d: OddE7Domain, form: OddE7Form) {
  const regular = form === 'regular',
    cover = form === 'simply-connected',
    simple = form === 'simple';
  let weight = d.multiplicity;
  if (simple || cover) {
    weight = d.liftingMultiplicity;
  }
  let data = connectedOrbits.get(d);
  if (data === undefined) {
    data = connected(d);
    connectedOrbits.set(d, data);
  }
  const { result, lookup } = data;
  const families: OddE7ClassFamily[] = [];
  for (const { c, stabilizer, centralizer, size } of result) {
    let copies = 1;
    let comparison: ReturnType<typeof companion> | undefined;
    if (c.split && (simple || cover)) {
      copies = 2;
      if (simple && stabilizer === 2) {
        comparison = companion(c, lookup);
        if (comparison.odd) {
          copies = 1;
        }
      }
    }
    let scalarPeriod: 1 | 2 = 1;
    let multiplicity = weight;
    let numerator = centralizer;
    let denominator = 1;
    let divisor = copies;
    if (regular || cover) {
      if (stabilizer === 1) {
        scalarPeriod = 2;
      }
      let factor = ONE.mul(2);
      if (regular) {
        factor = q.sub(1);
        numerator = numerator.mul(factor);
      }
      multiplicity = new Fraction(
        weight.numerator.mul(factor),
        weight.denominator * BigInt(stabilizer),
      );
    } else {
      numerator = numerator.mul(stabilizer);
      divisor *= stabilizer;
      if (simple) {
        denominator = 2;
      }
    }
    const centralizerOrder = new Fraction(numerator.mul(copies), denominator);
    const classSize = new Fraction(size.numerator, size.denominator * BigInt(divisor));
    for (const lift of [0, 1] as const) {
      if (lift >= copies) {
        break;
      }
      families.push(
        Object.freeze({
          domain: d,
          form,
          centralizerOrder,
          classSize,
          multiplicity,
          lift,
          scalarPeriod,
          origin: comparison?.origin,
          ...(comparison !== undefined && { translation: comparison.bit }),
          column(translation?: 0 | 1): OddE7Column {
            if (comparison === undefined) {
              return c;
            }
            if (translation !== undefined && translation !== comparison.bit) {
              throw new RangeError('The central translation disagrees with the E₇ origin');
            }
            if (comparison.bit === 1) {
              return comparison.partner;
            }
            return c;
          },
        }),
      );
    }
  }
  return families;
}

/** Rational families after scalar quotients, diagonal splitting and the component action of §2. */
export function classFamilies(
  domains: readonly OddE7Domain[],
  form: OddE7Form,
): readonly OddE7ClassFamily[] {
  return Object.freeze(domains.flatMap((d) => families(d, form)));
}
