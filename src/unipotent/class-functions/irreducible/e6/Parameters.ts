import { finiteField } from '../../../../algebra/FiniteField.js';
import { q, ZERO, type LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import {
  fractions,
  inverse,
  freezeMatrix,
  multiply,
  transpose,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { integer, type Rational } from '../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import {
  freezePolynomialMatrix,
  inversePencil,
  torusCoordinates,
  torusPhaseNumerator,
  torusTurns,
} from '../../symbolic/TorusPhase.js';
import { centreAction, centreMarks, type E6Centre } from './Centres.js';

/** Field branch of E₆ or ²E₆. Characteristic two is the default.
 * Use characteristic: 'odd' and qMod3: 0 for all powers of three. */
export interface AdjointE6Field {
  readonly form: 'split' | 'twisted';
  readonly qMod3: 0 | 1 | 2;
  readonly characteristic?: 'odd' | 'even';
}

/** Sign of the return on the quotient torus of the regular embedding. */
export function e6Sign(form: AdjointE6Field['form']): 1 | -1 {
  if (form === 'twisted') {
    return -1;
  }
  return 1;
}

/** Canonical residue selecting the fixed components of the torus. */
export function residueSix(field: AdjointE6Field): number {
  if (field.qMod3 % 2 === Number(field.characteristic === 'odd')) {
    return field.qMod3;
  }
  return field.qMod3 + 3;
}

type Parameters = readonly (number | bigint)[];
type Pencil = readonly (readonly Poly[])[];
/** One fixed component. Evaluate the numerator on (1,k), then divide in turns. */
export interface E6Chart {
  /** Constrained Smith coordinates in thirds. Fractional entries also encode halves and quarters. */
  readonly thirds: readonly number[];
  readonly numerator: Pencil;
  readonly denominator: Poly;
}

/** Open part of a rational fixed centre, modulo the indicated action on ambient columns. */
export interface E6ParameterDomain {
  readonly field: AdjointE6Field;
  /** Embedded base, Weyl return and, on a disconnected stratum, the cyclic stabilizer. */
  readonly id: string;
  /** Geometric connected type, with T denoting a maximal torus. */
  readonly type: string;
  /** Order of the graph action for a D factor. */
  readonly armOrder: 1 | 2 | 3;
  /** Connected centralizer in the given integral ambient basis, including its centre. */
  readonly centralizer: RootDatumSubcoset;
  /** Full rational centralizer order, including the fixed component group. */
  readonly centralizerOrder: Poly;
  /** Number of rational orbits after removing the excluded loci. */
  readonly multiplicity: RationalLaurentPolynomial;
  /** Cyclic stabilizer of the connected class, of order one or three. */
  readonly componentOrder: 1 | 3;
  /** Ambient column action generating the fixed component group when nontrivial. */
  readonly component?: Matrix;
  /** Identify images of the marked point under these matrices modulo integers. */
  readonly actions: readonly Matrix[];
  /** Each of these roots must take a nonintegral value. */
  readonly exclusions: Matrix;
  /** Exclude points fixed modulo the lattice by any of these additional actions. */
  readonly excludedStabilizers: readonly Matrix[];
  readonly dimension: number;
  /** Integer coordinates k modulo the column lattice of this matrix. */
  readonly relations: Pencil;
  /** Fixed translates, in Smith order. The actions can permute them. */
  readonly charts: readonly E6Chart[];
  /** Verify an admissible prime power, chart index and all exclusions, returning a point in the ambient lattice. */
  point(size: number | bigint, k?: Parameters, chart?: number): SemisimpleElement;
}

/** Contract a root or weight with every affine column of a centre chart. */
export function chartRow(chart: E6Chart, row: readonly number[]): Poly[] {
  return chart.numerator[0].map((_, j) =>
    row.reduce((s, n, i) => s.add(chart.numerator[i][j].mul(n)), ZERO),
  );
}

/**
 * Lift adjoint coordinates by K⁻¹, clearing the lattice index just once.
 * The scalar coordinate of the regular embedding is paired separately.
 * Keep a cache per root datum so unrelated charts cannot share a lift.
 */
export function weightCharts(index: 2 | 3, cartan: () => Matrix): (chart: E6Chart) => E6Chart {
  let rows: Matrix | undefined;
  const lifts = new WeakMap<E6Chart, E6Chart>();
  return (chart) => {
    let result = lifts.get(chart);
    if (result === undefined) {
      rows ??= inverse(fractions(cartan())).map((r) =>
        r.map((x) => Number(x.mul(index).toBigInt())),
      );
      result = {
        thirds: chart.thirds,
        numerator: rows.map((r) => chartRow(chart, r)),
        denominator: chart.denominator.mul(index),
      };
      lifts.set(chart, result);
    }
    return result;
  };
}

/** Resolve a fixed translate in the declared order, using its first chart by default. */
export function chartAt(charts: readonly E6Chart[], index: number = 0): E6Chart {
  const chart = charts[index];
  if (chart === undefined) {
    throw new RangeError('Choose an available centre chart');
  }
  return chart;
}

/** Form the translated fixed torus and its symbolic period lattice. */
export function coordinates(
  field: AdjointE6Field,
  centralizer: RootDatumSubcoset,
  c: E6Centre,
  excludedStabilizers: readonly Matrix[],
  qMod12?: number,
): Pick<E6ParameterDomain, 'point' | 'exclusions' | 'charts' | 'relations' | 'dimension'> {
  const group = centralizer.parent.W;
  const name = 'E' + group.rank;
  const exclusions = freezeMatrix(
    group.roots.slice(0, group.N).filter((_, i) => !centralizer.rootInclusion.includes(i)),
  );
  const { basis, rank } = c;
  const action = centreAction(c, centralizer.F);
  const free = action.slice(rank).map((row) => row.slice(rank));
  const relations = freezePolynomialMatrix(
    free.map((row, i) => row.map((x, j) => q.mul(x).sub(Number(i === j)))),
  );
  const forced = multiply(exclusions, basis).filter((row) => row.slice(rank).every((a) => a === 0));
  const marks = centreMarks(c, action, qMod12 ?? residueSix(field), 12).filter((m) =>
    forced.every((r) => m.reduce((s, x, i) => s + x * r[i], 0) % 12 !== 0),
  );
  const pencil = inversePencil(free);
  const linear = basis.map((row) =>
    free.map((_, j) =>
      row.slice(rank).reduce((s, a, i) => s.add(pencil.numerator[i][j].mul(a)), ZERO),
    ),
  );
  const charts = Object.freeze(
    marks.map((twelfths) => {
      const thirds = twelfths.map((x) => x / 4);
      let scale = 1;
      if (twelfths.some((x) => x % 4 !== 0)) {
        scale = 2;
      }
      if (twelfths.some((x) => x % 2 !== 0)) {
        scale = 4;
      }
      if (twelfths.some((x) => x % 3 !== 0)) {
        scale *= 3;
      }
      const offset = (row: readonly number[]) =>
        (twelfths.reduce((s, x, i) => s + x * row[i], 0) * scale) / 12;
      const shift = action.slice(rank).map(offset);
      // (qD-I)z = k - q B c for the free block D and torsion lift c.
      const numerator = freezePolynomialMatrix(
        linear.map((row, i) => {
          const affine = row.reduce(
            (s, a, j) => s.sub(q.mul(a).mul(shift[j])),
            pencil.denominator.mul(offset(basis[i])),
          );
          return [affine, ...row.map((x) => x.mul(scale))];
        }),
      );
      return Object.freeze({
        thirds: Object.freeze(thirds),
        numerator,
        denominator: pencil.denominator.mul(scale),
      });
    }),
  );
  return {
    charts,
    relations,
    dimension: free.length,
    exclusions,
    point(size: number | bigint, k: Parameters = [], index: number = 0): SemisimpleElement {
      const value = integer(size);
      if (field.characteristic === 'odd') {
        if (value % 2n === 0n) {
          throw new RangeError('Expected an odd prime power');
        }
        finiteField(value, 0);
      } else if (value < 2n || (value & (value - 1n)) !== 0n) {
        throw new RangeError('Expected a power of two');
      }
      if (
        value % 3n !== BigInt(field.qMod3) ||
        (qMod12 !== undefined && value % 12n !== BigInt(qMod12))
      ) {
        throw new RangeError('Incompatible ' + name + ' residue');
      }
      if (k.length !== free.length) {
        throw new RangeError('Expected one coordinate per free ' + name + ' direction');
      }
      const chart = chartAt(charts, index);
      const x = new SemisimpleElement(
        group,
        torusCoordinates(chart, value, [1n, ...k.map(integer)]),
      );
      if (exclusions.some((root) => x.evaluate(root).numerator === 0n)) {
        throw new RangeError('Point has a larger connected ' + name + ' centralizer');
      }
      if (
        excludedStabilizers.some((b) =>
          b.every((row, i) => x.evaluate(row).equals(x.coordinates[i])),
        )
      ) {
        if (name === 'E6') {
          throw new RangeError('Point belongs to an E6 stratum with a cubic stabilizer');
        }
        throw new RangeError('Point belongs to an E7 stratum with a quadratic stabilizer');
      }
      return x;
    },
  };
}

/** Chart choices and torus position in the actual adjoint pinning. */
export interface E6PhaseOptions {
  readonly characterChart?: number;
  readonly classChart?: number;
  /** A local maximal torus of the marked dual centralizer. Defaults to its positive return. */
  readonly torus?: RootDatumSubcoset;
  /** Zero-based ordinary Weyl word acting on the point column. */
  readonly transporter?: readonly number[];
}

/** Formal exponent (1,k)ᵗN(1,j)/d in turns. */
export interface E6Phase {
  readonly numerator: Pencil;
  readonly denominator: Poly;
  /** Check both marks and return the exponent modulo one. */
  evaluate(size: number | bigint, k?: Parameters, j?: Parameters): Rational;
}

/** Evaluate the dual weight xᵗ(qD−I) on the transported point Ay. */
export function exponent(
  series: E6ParameterDomain,
  column: E6ParameterDomain,
  options: E6PhaseOptions,
): E6Phase {
  if (
    column.field.form !== series.field.form ||
    residueSix(column.field) !== residueSix(series.field)
  ) {
    throw new RangeError('E6 point and character require the same field branch');
  }
  const { characterChart, classChart } = options;
  const x = chartAt(series.charts, characterChart);
  const y = chartAt(column.charts, classChart);
  const torus = options.torus;
  if (
    torus !== undefined &&
    (torus.parent !== series.centralizer || torus.W.semisimpleRank !== 0)
  ) {
    throw new RangeError('Expected a maximal torus in this dual E6 centralizer');
  }
  const D = transpose(torus?.F ?? series.centralizer.F);
  const word = options.transporter ?? [];
  if (word.some((i) => !Number.isInteger(i) || i < 0 || i >= 6)) {
    throw new RangeError('Invalid E6 Weyl word');
  }
  const A = wordMatrix(column.centralizer.parent.W, word);
  // For triality one must compare with the inverse point action. Test
  // integrality on the selected translate as well as the free directions.
  const right = multiply(A, column.centralizer.F);
  const difference = multiply(D, A).map((r, i) => r.map((a, j) => a - right[i][j]));
  for (const r of difference) {
    for (let j = 0; j <= column.dimension; j++) {
      const num = r.reduce((s, a, i) => s.add(y.numerator[i][j].mul(a)), ZERO);
      if (num.isZero) {
        continue;
      }
      const n = num.coefficient(0),
        d = y.denominator.coefficient(0);
      if (j !== 0 || n % d !== 0n || !num.equals(y.denominator.mul(n / d))) {
        throw new RangeError('Transport does not identify the marked E6 returns');
      }
    }
  }
  const numerator = freezePolynomialMatrix(torusPhaseNumerator(x.numerator, y.numerator, D, A));
  const denominator = x.denominator.mul(y.denominator);
  return Object.freeze({
    numerator,
    denominator,
    evaluate(size: number | bigint, k: Parameters = [], j: Parameters = []): Rational {
      series.point(size, k, characterChart);
      column.point(size, j, classChart);
      return torusTurns(
        { numerator, denominator },
        size,
        [1n, ...k.map(integer)],
        [1n, ...j.map(integer)],
      );
    },
  });
}
