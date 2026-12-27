import { finiteField, type FiniteField } from '../../../../algebra/FiniteField.js';
import { LaurentPolynomial as Polynomial, ZERO, q } from '../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  freezeMatrix,
  identity,
  multiply,
  rowTimes,
  transpose,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { Rational, integer } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../algebra/RationalLaurentPolynomial.js';
import { enumerateWeylGroup } from '../../../../coxeter/WeylEnumeration.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { subspets, type RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import {
  moduloOne,
  pairing,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';

/** Characteristic 0 denotes p > 3. For powers of two the residue specifies the parity of the exponent. */
export type SplitG2Field =
  | { readonly characteristic: 0; readonly qMod3: 1 | 2; readonly qMod4?: 1 | 3 }
  | { readonly characteristic: 2; readonly qMod3: 1 | 2 }
  | { readonly characteristic: 3; readonly qMod4?: 1 | 3 };

/** Six rational maximal tori named by their Weyl classes. */
export type G2TorusSeries = 'T:A0' | 'T:~A1' | 'T:A1' | 'T:G2' | 'T:A2' | 'T:A1+~A1';

/** Root lengths refer to the selected side of Jordan decomposition. */
export type G2Series =
  | 'G2'
  | 'involution'
  | 'order3'
  | `${'long' | 'short'}-${'split' | 'nonsplit'}`
  | G2TorusSeries;

/** Matrix of integral polynomials in the field size. */
export type G2PolynomialMatrix = readonly (readonly Polynomial[])[];

/** Cyclic coordinates modulo rational Weyl conjugacy, in the fixed long-first G2 basis. */
export interface G2ParameterDomain {
  readonly series: G2Series;
  readonly field: SplitG2Field;
  readonly side: 'character' | 'class';
  /** Embedded in the primal Weyl group, even on the character side. */
  readonly centralizer: RootDatumSubcoset;
  /** One residue in [0,m) for each modulus m. No residues for a fixed point. */
  readonly moduli: readonly Polynomial[];
  /** Multiply by the residue column and divide by denominator to obtain turns. Use [1] for fixed points. */
  readonly numerator: G2PolynomialMatrix;
  readonly denominator: Polynomial;
  /** Each listed root or coroot must pair nonintegrally with the point. */
  readonly exclusions: Matrix;
  /** Allowed points agree up to precisely these actions on their columns modulo integers. */
  readonly actions: readonly Matrix[];
  /** Number of orbits on the indicated field branch. */
  readonly multiplicity: Fraction;
  /** Check field, ranges and centralizer, then return the two reduced torsion coordinates. */
  coordinates(
    fieldSize: number | bigint,
    residues?: readonly (number | bigint)[],
  ): readonly Rational[];
}

/** Check a concrete prime power against a symbolic split G₂ branch. */
export function splitG2Field(field: SplitG2Field, size: number | bigint): FiniteField {
  const actual = finiteField(size, field.characteristic);
  if (
    (field.characteristic === 0 && actual.characteristic <= 3) ||
    (field.characteristic !== 3 && actual.q % 3n !== BigInt(field.qMod3)) ||
    ('qMod4' in field && actual.q % 4n !== BigInt(field.qMod4))
  ) {
    throw new RangeError('Field size conflicts with the split G2 branch');
  }

  return actual;
}

export const group = rootdatum('G2');
export const weyl = enumerateWeylGroup(group).elements.map(({ word }) => wordMatrix(group, word));

const tori: Readonly<Record<G2TorusSeries, readonly number[]>> = {
  'T:A0': [],
  'T:~A1': [1, 0, 1, 0, 1],
  'T:A1': [0],
  'T:G2': [0, 1],
  'T:A2': [0, 1, 0, 1],
  'T:A1+~A1': [0, 1, 0, 1, 0, 1],
};

type Side = G2ParameterDomain['side'];
type Chart = Pick<
  G2ParameterDomain,
  'moduli' | 'numerator' | 'denominator' | 'actions' | 'multiplicity'
>;

function vectors(side: Side) {
  if (side === 'class') {
    return group.roots.slice(0, 6);
  }
  return group.coroots.slice(0, 6);
}

function onPoints(side: Side, w: Matrix) {
  if (side === 'class') {
    return w;
  }
  return transpose(w);
}

function perpendicular([a, b]: readonly number[]) {
  if (b > 0) {
    return [b, -a];
  }
  return [-b, a];
}

function specialPoint(side: Side) {
  if (side === 'class') {
    return [0, 1];
  }
  return [1, 0];
}

// Mirrors intersect at the origin, the three involutions and two long A2 points.
// Count the open part of a stable mirror before quotienting by inversion.
function openLine(field: SplitG2Field, side: Side, v: number[], sign: number) {
  let count = q.sub(sign).sub(1);
  if (field.characteristic !== 2) {
    count = count.sub(1);
  }
  if (field.characteristic !== 3 && (field.qMod3 - sign) % 3 === 0) {
    const [a, b] = specialPoint(side);
    if ((a * v[1] - b * v[0]) % 3 === 0) {
      count = count.sub(2);
    }
  }
  return count;
}

function determinant(f: Matrix) {
  return f[0][0] * f[1][1] - f[0][1] * f[1][0];
}

function regularPoints(field: SplitG2Field, side: Side, f: Matrix, order: Polynomial) {
  let count = order.sub(1);
  const right = transpose(onPoints(side, f));

  function fixed(v: number[], residue: number, m: number) {
    return rowTimes(v, right).every((a, i) => (residue * a - v[i]) % m === 0);
  }
  if (field.characteristic !== 2) {
    count = count.sub(
      [
        [1, 0],
        [0, 1],
        [1, 1],
      ].filter((v) => fixed(v, 1, 2)).length,
    );
  }
  if (field.characteristic !== 3 && fixed(specialPoint(side), field.qMod3, 3)) {
    count = count.sub(2);
  }

  // Away from the intersections a point lies on just one mirror, which must return under F.
  for (const vector of vectors(side)) {
    const v = perpendicular(vector);
    const image = rowTimes(v, right);
    for (const sign of [1, -1]) {
      if (image.every((x, i) => x === sign * v[i])) {
        count = count.sub(openLine(field, side, v, sign));
      }
    }
  }
  return count;
}

function fixedChart(v: number[], order: number): Chart {
  return {
    numerator: v.map((x) => [Polynomial.of(x)]),
    denominator: Polynomial.of(order),
    moduli: [],
    actions: [identity(2)],
    multiplicity: new Fraction(1),
  };
}

function lineChart(field: SplitG2Field, side: Side, index: number, sign: number): Chart {
  const v = perpendicular(vectors(side)[index]);
  const modulus = q.sub(sign);
  return {
    numerator: v.map((x) => [Polynomial.of(x)]),
    denominator: modulus,
    moduli: [modulus],
    actions: [
      identity(2),
      [
        [-1, 0],
        [0, -1],
      ],
    ],
    multiplicity: new Fraction(openLine(field, side, v, sign), 2),
  };
}

function regularChart(field: SplitG2Field, side: Side, centralizer: RootDatumSubcoset): Chart {
  const f = centralizer.F;
  const order = connectedOrderPolynomial(centralizer);
  const actions = weyl
    .filter((w) => equalMatrices(multiply(w, f), multiply(f, w)))
    .map((w) => onPoints(side, w));
  const multiplicity = new Fraction(regularPoints(field, side, f, order), actions.length);
  if (f[1][0] === 0) {
    const unit = Polynomial.of(f[0][0]),
      modulus = q.sub(unit);
    return {
      multiplicity,
      actions,
      moduli: [modulus, modulus],
      numerator: [
        [unit, ZERO],
        [ZERO, unit],
      ],
      denominator: modulus,
    };
  }

  // For the remaining four representatives |F_21|=1. The first column and
  // last row of (qF-I)^-1 generate the point and weight groups respectively.
  const det = determinant(f);
  const off = q.mul(-det * f[1][0]);
  let numerator = [[q.mul(f[1][1]).sub(1).mul(det)], [off]];
  if (side === 'character') {
    numerator = [[off], [q.mul(f[0][0]).sub(1).mul(det)]];
  }
  return { multiplicity, actions, moduli: [order], numerator, denominator: order };
}

function domain(
  field: SplitG2Field,
  side: Side,
  series: G2Series,
  centralizer: RootDatumSubcoset,
  chart: Chart,
): G2ParameterDomain {
  const exclusions = freezeMatrix(
    vectors(side).filter((_, i) => !centralizer.rootInclusion.includes(i)),
  );
  return Object.freeze({
    field,
    side,
    series,
    centralizer,
    exclusions,
    moduli: Object.freeze(chart.moduli),
    actions: Object.freeze(chart.actions.map(freezeMatrix)),
    numerator: Object.freeze(chart.numerator.map((row) => Object.freeze(row))),
    denominator: chart.denominator,
    multiplicity: chart.multiplicity,
    coordinates(
      size: number | bigint,
      residues: readonly (number | bigint)[] = [],
    ): readonly Rational[] {
      const actual = splitG2Field(field, size);
      if (residues.length !== chart.moduli.length) {
        throw new RangeError('Expected one G2 residue per cyclic modulus');
      }

      const values = residues.map((x, i) => {
        const k = integer(x);
        if (k < 0n || k >= chart.moduli[i].evaluate(size).toBigInt()) {
          throw new RangeError('G2 coordinate outside its cyclic modulus');
        }
        return k;
      });
      if (values.length === 0) {
        values.push(1n);
      }

      const point = chart.numerator.map((row) =>
        moduloOne(
          new Rational(
            row.reduce((sum, p, i) => sum + p.evaluate(size).toBigInt() * values[i], 0n),
            chart.denominator.evaluate(size).toBigInt(),
          ),
        ),
      );
      if (exclusions.some((v) => pairing(v, point).denominator === 1n)) {
        throw new RangeError('The point has a larger centralizer than the selected G2 family');
      }
      return Object.freeze(point);
    },
  });
}

/** Assemble the mirror strata and six regular charts in one pinned lattice. */
export function parameterDomains(field: SplitG2Field, side: Side): readonly G2ParameterDomain[] {
  const result = [domain(field, side, 'G2', subspets(group, [0, 1]), fixedChart([0, 0], 1))];
  if (field.characteristic !== 2) {
    result.push(
      domain(field, side, 'involution', subspets(group, [0, 3]), fixedChart(specialPoint(side), 2)),
    );
  }
  if (field.characteristic !== 3) {
    let roots = [0, 4],
      twist = 1;
    if (side === 'character') {
      roots = [1, 2];
      twist = 0;
    }
    const word: number[] = [];
    if (field.qMod3 === 2) {
      word.push(twist);
    }
    result.push(
      domain(
        field,
        side,
        'order3',
        subspets(group, roots, word),
        fixedChart(specialPoint(side), 3),
      ),
    );
  }

  // Duality interchanges lengths. The nonsplit twist -s_i fixes the
  // simple root of the centralizer and negates the transverse direction.
  const lengths = ['long', 'short'] as const;
  for (const [index, length] of lengths.entries()) {
    let i = index;
    if (side === 'character') {
      i = 1 - index;
    }
    const nonsplit = [1 - i, i, 1 - i, i, 1 - i];
    result.push(
      domain(field, side, `${length}-split`, subspets(group, [i]), lineChart(field, side, i, 1)),
      domain(
        field,
        side,
        `${length}-nonsplit`,
        subspets(group, [i], nonsplit),
        lineChart(field, side, i, -1),
      ),
    );
  }

  for (const series of Object.keys(tori) as G2TorusSeries[]) {
    const centralizer = subspets(group, [], tori[series]);
    result.push(domain(field, side, series, centralizer, regularChart(field, side, centralizer)));
  }
  return result;
}
