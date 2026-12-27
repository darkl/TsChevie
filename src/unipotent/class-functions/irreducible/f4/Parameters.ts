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
  freezeMatrix,
  identity,
  multiply,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { integer, Rational } from '../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { fixedTorusLattice } from '../../../../rootdata/semisimple/tori/RationalTorusPoints.js';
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
export interface F4ParameterDomain {
  /** Embedded base and rational twist word. Unique within this side of the catalog. */
  readonly id: string;
  readonly field: SplitF4Field;
  readonly side: 'class' | 'character';
  /** Geometric root type. A tilde indicates a short-root component of type A. */
  readonly type: string;
  /** Simple-root lengths in centralizer.simpleRootIndices order on this side. */
  readonly lengths: readonly ('long' | 'short')[];
  /** Embedded connected centralizer with its full unscaled return F and diagram action phi. */
  readonly centralizer: RootDatumSubcoset;
  readonly centralizerOrder: Polynomial;
  /** Normalizer modulo the local Weyl group, acting on ambient columns. Frobenius acts by conjugation by F. */
  readonly relativeWeyl: readonly Matrix[];
  /** Permutation of relativeWeyl induced by F w F⁻¹ on point columns. */
  readonly relativeFrobenius: readonly number[];
  /** Elements of relativeWeyl commuting with F. Identify their images modulo integral translations. */
  readonly actions: readonly Matrix[];
  /** Each of these positive ambient roots must pair nonintegrally with the chart point. */
  readonly exclusions: Matrix;
  /** Smith basis of the vanishing equations. Its final free columns span the connected centre. */
  readonly basis: Matrix;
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

function frozen(matrix: F4PolynomialMatrix) {
  return Object.freeze(matrix.map((r) => Object.freeze(r)));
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
  field: SplitF4Field,
  embedding: F4Embedding,
  action: F4Stratum['action'],
  exclusions: Matrix,
) {
  const { basis, centralizer } = embedding;
  const r = centralizer.W.semisimpleRank;
  const { torsion, free, shift } = action;
  const forced = multiply(exclusions, basis).filter((row) => row.slice(r).every((x) => x === 0));
  const marks = fixedMarks(action, field.qMod12).filter((j) =>
    forced.every((row) => ((row[r - 1] ?? 0) * j) % torsion !== 0),
  );
  const pencil = inversePencil(free);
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
        numerator: frozen(template.map((t) => [t.offset.mul(mark), ...t.coefficients])),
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
  exclusions: Matrix,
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
    const d = chart.denominator.evaluate(value).toBigInt();
    const coordinates = chart.numerator.map(
      (row) =>
        new Rational(
          row.reduce((s, p, i) => s + p.evaluate(value).toBigInt() * args[i], 0n),
          d,
        ),
    );
    const x = new SemisimpleElement(embedding.centralizer.parent.W, coordinates);
    if (exclusions.some((root) => x.evaluate(root).numerator === 0n)) {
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

function describe(centralizer: RootDatumSubcoset, side: F4ParameterDomain['side']) {
  const ambient = centralizer.parent.W;
  const long = new Set<number>();
  if (side === 'class') {
    long.add(0);
  } else {
    long.add(3);
  }
  for (const i of long) {
    for (const s of ambient.generators) {
      long.add(s[i]);
    }
  }
  const lengths = Object.freeze(
    centralizer.simpleRootIndices.map((i) => (long.has(i) ? 'long' : 'short')),
  );
  const components = centralizer.W.components.map((c) => {
    let prefix = '';
    if (c.type === 'A' && lengths[c.indices[0]] === 'short') {
      prefix = '~';
    }
    return prefix + c.type + c.indices.length;
  });
  const type = components.join('+') || 'T';
  const base = centralizer.simpleRootIndices.join('.') || 'T';
  const word = centralizer.twistWord.map((i) => 's' + i).join('');
  const id = base + ':' + (word || '1');
  return { id, type, lengths };
}

/** Construct the affine torus charts with the pinning and the relative action of one side. */
export function parameterDomain(
  field: SplitF4Field,
  side: F4ParameterDomain['side'],
  stratum: F4Stratum,
  multiplicity: RationalLaurentPolynomial,
): F4ParameterDomain {
  let embedding = stratum.column;
  if (side === 'character') {
    embedding = stratum.row;
  }

  const { centralizer } = embedding;
  const roots = centralizer.parent.W.roots.slice(0, centralizer.parent.W.N);
  const exclusions = freezeMatrix(roots.filter((_, i) => !centralizer.rootInclusion.includes(i)));
  const { free, torsion, order } = stratum.action;
  const charts = chartsFor(field, embedding, stratum.action, exclusions);
  const relations = frozen(free.map((row, i) => row.map((x, j) => q.mul(x).sub(Number(i === j)))));
  return {
    ...embedding,
    ...describe(centralizer, side),
    field,
    side,
    exclusions,
    centralizerOrder: stratum.centralizerOrder,
    dimension: free.length,
    componentOrder: torsion,
    returnMatrix: free,
    torusOrder: order,
    relations,
    charts,
    multiplicity,
    ...specializations(field, embedding, charts, exclusions, free),
  };
}
