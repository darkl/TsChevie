import { finiteField } from '../../../../algebra/FiniteField.js';
import {
  LaurentPolynomial as Polynomial,
  ONE,
  ZERO,
  q,
} from '../../../../algebra/LaurentPolynomial.js';
import {
  bigInverse,
  equalMatrices,
  identity,
  multiply,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { integer } from '../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { fixedTorusLattice } from '../../../../rootdata/semisimple/tori/RationalTorusPoints.js';
import { freezePolynomialMatrix, torusCoordinates } from '../../symbolic/TorusPhase.js';
import { fixedMarks, type F4Embedding, type F4Stratum } from './Strata.js';

/** Residues attained by prime powers. This determines the characteristic whenever it is 2 or 3. */
export interface SplitF4Field {
  readonly qMod12: 1 | 2 | 3 | 4 | 5 | 7 | 8 | 9 | 11;
}

/** Integral pencil or phase coefficients in the field-size variable. */
export type F4PolynomialMatrix = readonly (readonly Polynomial[])[];
type Parameters = readonly (number | bigint)[];

/** One rational translate of the free torus. Multiply the numerator by the column (1,k) and divide in turns. */
export interface F4CoordinateChart {
  /** Smith component j modulo componentOrder. The actions can permute different marks. */
  readonly mark: number;
  readonly numerator: F4PolynomialMatrix;
  readonly denominator: Polynomial;
}

/** An open central torus modulo its rational relative Weyl action, in the original ambient lattices. */
export interface F4ParameterDomain extends F4Embedding {
  readonly field: SplitF4Field;
  readonly side: 'class' | 'character';
  /** Order of the full rational centralizer of a semisimple point in this family. */
  readonly centralizerOrder: Polynomial;
  /** Number of free coordinates. */
  readonly dimension: number;
  /** Order of the cyclic group of components of the algebraic centre. */
  readonly componentOrder: number;
  /** Unscaled return D on the connected centre. */
  readonly returnMatrix: Matrix;
  /** Order of the connected centre's rational torus. */
  readonly torusOrder: Polynomial;
  /** The integer column k is taken modulo the columns of this matrix qD-I. */
  readonly relations: F4PolynomialMatrix;
  /** Select one chart, then impose exclusions and identify by actions across charts. */
  readonly charts: readonly F4CoordinateChart[];
  /** Number of admissible orbits. At a particular q the family exists exactly when this is positive. */
  readonly multiplicity: RationalLaurentPolynomial;
  /**
   * Specialize a lattice representative to a semisimple point. The mark defaults to the first chart.
   * @throws RangeError for an incompatible field, coordinate, mark or larger centralizer.
   */
  point(size: number | bigint, k?: Parameters, mark?: number): SemisimpleElement;
  /** Return the Smith moduli of the free-coordinate relations at an admissible field size. */
  moduli(size: number | bigint): readonly bigint[];
  /** Specialize Smith digits, one in [0,d) for each modulus d, applying the same exclusions as point. */
  fromDigits(size: number | bigint, digits: Parameters, mark?: number): SemisimpleElement;
}

// D has finite order e. The geometric sum gives a polynomial numerator
// for (qD-I)^-1 with denominator q^e-1, even for noncyclic finite tori.
function inversePencil(D: Matrix) {
  if (D.length === 0) {
    return { denominator: ONE, numerator: [] };
  }
  const I = identity(D.length);
  let power = I;
  const numerator = I.map((r) => r.map(() => ZERO));
  let e = 0;
  do {
    for (const [i, row] of power.entries()) {
      for (const [j, a] of row.entries()) {
        numerator[i][j] = numerator[i][j].add(Polynomial.of(a).shift(e));
      }
    }
    power = multiply(power, D);
    e++;
  } while (!equalMatrices(power, I));
  return { denominator: q.pow(e).sub(1), numerator };
}

function chartsFor(
  embedding: F4Embedding,
  action: F4Stratum['action'],
  pencil: ReturnType<typeof inversePencil>,
  fixed: readonly number[],
): readonly F4CoordinateChart[] {
  const { basis, centralizer, exclusions } = embedding;
  const r = centralizer.W.semisimpleRank;
  const { torsion, free, shift } = action;
  const forced = multiply(exclusions, basis).filter((row) => row.slice(r).every((x) => x === 0));
  const marks = fixed.filter((j) => forced.every((row) => ((row[r - 1] ?? 0) * j) % torsion !== 0));
  const denominator = pencil.denominator.mul(torsion);
  const template = basis.map((row) => {
    const linear = free.map((_, j) =>
      row.slice(r).reduce((s, a, i) => s.add(pencil.numerator[i][j].mul(a)), ZERO),
    );
    // c=j/t at the last constrained coordinate. The transverse equation
    // is (qD-I)z = k-qBc. Retaining B is essential for a nontrivial translate.
    const offset = linear.reduce(
      (s, a, i) => s.sub(a.mul(shift[i]).mul(q)),
      pencil.denominator.mul(row[r - 1] ?? 0),
    );
    return { offset, coefficients: linear.map((p) => p.mul(torsion)) };
  });
  return Object.freeze(
    marks.map((mark) =>
      Object.freeze({
        mark,
        denominator,
        numerator: freezePolynomialMatrix(
          template.map((t) => [t.offset.mul(mark), ...t.coefficients]),
        ),
      }),
    ),
  );
}

/** Resolve one rational component for both point specialization and symbolic pairing. */
export function markedChart(
  charts: readonly F4CoordinateChart[],
  mark?: number,
): F4CoordinateChart {
  const selected = charts.find((c) => c.mark === (mark ?? charts[0].mark));
  if (selected === undefined) {
    throw new RangeError('No such F4 component mark on this branch');
  }
  return selected;
}

function specializations(
  field: SplitF4Field,
  embedding: F4Embedding,
  charts: readonly F4CoordinateChart[],
  D: Matrix,
) {
  function check(size: number | bigint) {
    const actual = finiteField(size, 0);
    if (actual.q % 12n !== BigInt(field.qMod12)) {
      throw new RangeError('Field size conflicts with the split F4 branch');
    }
    return actual.q;
  }
  function point(size: number | bigint, k: Parameters = [], mark?: number): SemisimpleElement {
    const value = check(size);
    const chart = markedChart(charts, mark);
    if (k.length !== D.length) {
      throw new RangeError('Expected one integer coordinate per free F4 direction');
    }
    const args = [1n, ...k.map(integer)];
    const coordinates = torusCoordinates(chart, value, args);
    const x = new SemisimpleElement(embedding.centralizer.parent.W, coordinates);
    if (embedding.exclusions.some((root) => x.evaluate(root).numerator === 0n)) {
      throw new RangeError('The point has a larger centralizer than the selected F4 family');
    }
    return x;
  }
  return {
    point,
    moduli(size: number | bigint): readonly bigint[] {
      return Object.freeze(fixedTorusLattice(D, check(size)).diagonal);
    },
    fromDigits(size: number | bigint, digits: Parameters, mark?: number): SemisimpleElement {
      const { diagonal, left } = fixedTorusLattice(D, check(size));
      const values = digits.map(integer);
      if (values.length !== D.length || values.some((x, i) => x < 0n || x >= diagonal[i])) {
        throw new RangeError('Expected one reduced Smith digit per free F4 direction');
      }
      const k = bigInverse(left).map((row) => row.reduce((s, a, i) => s + a * values[i], 0n));
      return point(size, k, mark);
    },
  };
}

/** Use the same free-centre relations and inverse pencil for a face and its dual. */
export function parameterDomains(
  field: SplitF4Field,
  stratum: F4Stratum,
  multiplicity: RationalLaurentPolynomial,
): { readonly column: F4ParameterDomain; readonly row: F4ParameterDomain } {
  const { free, torsion, order } = stratum.action;
  const pencil = inversePencil(free);
  const relations = freezePolynomialMatrix(
    free.map((row, i) => row.map((x, j) => q.mul(x).sub(Number(i === j)))),
  );
  const marks = fixedMarks(stratum.action, field.qMod12);

  function domain(side: F4ParameterDomain['side'], embedding: F4Embedding): F4ParameterDomain {
    const charts = chartsFor(embedding, stratum.action, pencil, marks);
    return {
      ...embedding,
      field,
      side,
      centralizerOrder: stratum.centralizerOrder,
      dimension: free.length,
      componentOrder: torsion,
      returnMatrix: free,
      torusOrder: order,
      relations,
      charts,
      multiplicity,
      ...specializations(field, embedding, charts, free),
    };
  }

  return {
    column: domain('class', stratum.column),
    row: domain('character', stratum.row),
  };
}
