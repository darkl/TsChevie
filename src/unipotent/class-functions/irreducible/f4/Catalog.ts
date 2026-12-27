import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { multiply, transpose, type Matrix } from '../../../../algebra/Matrix.js';
import { integer, type Rational } from '../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import {
  freezePolynomialMatrix,
  torusPhaseNumerator,
  torusTurns,
} from '../../symbolic/TorusPhase.js';
import {
  markedChart,
  parameterDomains,
  type F4CoordinateChart,
  type F4ParameterDomain,
  type F4PolynomialMatrix,
  type SplitF4Field,
} from './Parameters.js';
import { multiplicity, splitF4Geometry } from './Strata.js';

/** A family of semisimple conjugacy classes in split F4(q). */
export interface F4ClassFamily extends F4ParameterDomain {
  readonly side: 'class';
  /** Size of each individual conjugacy class, before multiplication by the family count. */
  readonly classSize: LaurentPolynomial;
}

/** Choices for pairing a dual torus parameter with a semisimple point. */
export interface F4PhaseOptions {
  /** Component of the dual parameter. Defaults to its first admissible mark. */
  readonly characterMark?: number;
  /** Component of the point. Defaults to its first admissible mark. */
  readonly classMark?: number;
  /** A local dual maximal torus from twistings(series.centralizer, []). Defaults to the positive return. */
  readonly torus?: RootDatumSubcoset;
  /** Zero-based ambient Weyl word on the class side, acting on point columns. */
  readonly transporter?: readonly number[];
}

type Parameters = readonly (number | bigint)[];

/** A torus character in turns, (1,k)ᵗ N (1,j)/d, modulo one. */
export interface F4TorusPhase {
  readonly numerator: F4PolynomialMatrix;
  readonly denominator: LaurentPolynomial;
  /**
   * Return a reduced exponent in [0,1) after checking the field and both centralizers.
   * Supply the free coordinates only. The chart contributes the leading 1 on each side.
   */
  evaluate(size: number | bigint, character?: Parameters, point?: Parameters): Rational;
}

/** A rational Lusztig series indexed by one orbit in the dual parameter domain. */
export interface F4CharacterSeries extends F4ParameterDomain {
  readonly side: 'character';
  /** Degree of the semisimple character, the prime-to-p index of the dual centralizer. */
  readonly semisimpleDegree: LaurentPolynomial;
  /**
   * Pair the defining torus character with a transported semisimple class parameter.
   * The ordinary torus return is the transpose of the marked dual return.
   * @throws RangeError if the field branches, marks or torus returns are incompatible.
   */
  phase(column: F4ClassFamily, options?: F4PhaseOptions): F4TorusPhase;
}

/** Rational semisimple classes and dual series in paired integral bases, before choosing q. */
export interface SplitF4Catalog {
  readonly field: SplitF4Field;
  readonly group: RootDatum;
  readonly dual: RootDatum;
  readonly order: LaurentPolynomial;
  readonly classes: readonly F4ClassFamily[];
  readonly series: readonly F4CharacterSeries[];
  /** Look up an embedded class type by its id on this field branch. */
  classFamily(id: string): F4ClassFamily;
  /** Look up an embedded dual type by its id on this field branch. */
  characterSeries(id: string): F4CharacterSeries;
}

// DAy=AFy in the point torus exactly when their difference kills the
// connected directions and is integral on the specified Smith translate.
function transports(column: F4ClassFamily, D: Matrix, A: Matrix, mark: number) {
  const left = multiply(D, A);
  const right = multiply(A, column.centralizer.F);
  const difference = left.map((row, i) => row.map((x, j) => x - right[i][j]));
  const r = column.centralizer.W.semisimpleRank;
  return multiply(difference, column.basis).every(
    (row) =>
      row.slice(r).every((x) => x === 0) &&
      ((row[r - 1] ?? 0) * mark) % column.componentOrder === 0,
  );
}

function phase(
  series: F4ParameterDomain,
  column: F4ClassFamily,
  options: F4PhaseOptions,
): F4TorusPhase {
  if (column.field.qMod12 !== series.field.qMod12) {
    throw new RangeError('The F4 point and weight require the same field branch');
  }
  const x = markedChart(series.charts, options.characterMark);
  const y = markedChart(column.charts, options.classMark);
  const torus = options.torus;
  if (
    torus !== undefined &&
    (torus.parent !== series.centralizer || torus.W.semisimpleRank !== 0)
  ) {
    throw new RangeError('Choose a maximal torus in this series’ dual centralizer');
  }

  const D = transpose(torus?.F ?? series.centralizer.F);
  const word = options.transporter ?? [];
  const group = column.centralizer.parent.W;
  if (word.some((i) => !Number.isInteger(i) || i < 0 || i >= group.rank)) {
    throw new RangeError('Use zero-based F4 simple reflections for the transporter');
  }
  const A = wordMatrix(group, word);
  if (!transports(column, D, A, y.mark)) {
    throw new RangeError('The transporter does not match the marked F4 torus returns');
  }

  const { numerator, denominator } = markedExponent(series, x, y, D, A);
  return Object.freeze({
    numerator,
    denominator,
    evaluate(size: number | bigint, character: Parameters = [], point: Parameters = []): Rational {
      series.point(size, character, x.mark);
      column.point(size, point, y.mark);
      const k = [1n, ...character.map(integer)],
        j = [1n, ...point.map(integer)];
      return torusTurns({ numerator, denominator }, size, k, j);
    },
  });
}

/** Pair two marked charts after transporting the point to the weight torus. */
export function markedExponent(
  series: F4ParameterDomain,
  x: F4CoordinateChart,
  y: F4CoordinateChart,
  D: Matrix,
  A: Matrix,
): Pick<F4TorusPhase, 'numerator' | 'denominator'> {
  // The geometric-sum denominator cancels in the integral weight.
  // The remaining component denominator is interpreted on this residue.
  const cancel = x.denominator.divExact(series.componentOrder);
  const numerator = freezePolynomialMatrix(
    torusPhaseNumerator(x.numerator, y.numerator, D, A).map((row) =>
      row.map((p) => p.divExact(cancel)),
    ),
  );
  const denominator = y.denominator.mul(series.componentOrder);
  return Object.freeze({ numerator, denominator });
}

function select<T extends F4ParameterDomain>(families: readonly T[], id: string): T {
  const family = families.find((f) => f.id === id);
  if (family === undefined) {
    throw new RangeError('Unknown F4 semisimple family on this field branch');
  }
  return family;
}

/**
 * Build the split F4(q) semisimple catalog for one residue modulo 12.
 * Family counts include Weyl identification and can vanish at small q.
 * @example
 * const f = splitF4Catalog({qMod12:1});
 * const phase = f.characterSeries('T:1').phase(f.classFamily('T:1'));
 * phase.evaluate(13,[1,1,1,1],[1,1,1,1]); // 7/12
 * @throws RangeError for a residue never attained by a prime power.
 */
export function splitF4Catalog(input: SplitF4Field): SplitF4Catalog {
  if (![1, 2, 3, 4, 5, 7, 8, 9, 11].includes(input.qMod12)) {
    throw new RangeError('Choose an F4 prime-power residue modulo 12');
  }
  const field = Object.freeze({ qMod12: input.qMod12 });
  const { group, dual, order, strata } = splitF4Geometry();
  const classes: F4ClassFamily[] = [],
    series: F4CharacterSeries[] = [];
  for (const stratum of strata) {
    const count = multiplicity(stratum, field.qMod12);
    if (count.isZero) {
      continue;
    }
    const { column, row } = parameterDomains(field, stratum, count);
    const classSize = order.divExact(column.centralizerOrder);
    classes.push(Object.freeze({ ...column, side: 'class', classSize }));
    series.push(
      Object.freeze({
        ...row,
        side: 'character',
        semisimpleDegree: classSize.shift(row.centralizer.W.N - dual.N),
        phase(c: F4ClassFamily, options: F4PhaseOptions = {}): F4TorusPhase {
          return phase(row, c, options);
        },
      }),
    );
  }
  return Object.freeze({
    field,
    group,
    dual,
    order,
    classes: Object.freeze(classes),
    series: Object.freeze(series),
    classFamily(id: string): F4ClassFamily {
      return select(classes, id);
    },
    characterSeries(id: string): F4CharacterSeries {
      return select(series, id);
    },
  });
}
