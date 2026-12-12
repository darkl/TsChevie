import { smithNormalForm } from '../../../algebra/IntegerLattice.js';
import { q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import {
  bigMultiply,
  freezeMatrix,
  integerInverse,
  multiply,
  toBig,
  type Matrix,
} from '../../../algebra/Matrix.js';
import { integer } from '../../../algebra/Rational.js';
import type { RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';
import { finiteField } from '../../FiniteField.js';
import {
  characterParameterNames,
  torusCharacterChart,
  type TorusCharacterPresentationInput,
} from './TorusCharacterCharts.js';

/** One formal exponent on a primitive defining weight, before imposing the torus relations. */
export interface TorusCharacterGenerator {
  /** Distinct caller-supplied identifier, defaulting to k1, k2, ... . */
  readonly name: string;
  /**
   * Zero-based position in the generator-exponent tuple passed to
   * ambientCharacter or argumentExponents.
   */
  readonly index: number;
  /** Integral character row in the caller's original ambient X basis. */
  readonly weight: readonly number[];
}

/** Exact finite character group of a specialized symbolic torus presentation. */
export interface FiniteTorusCharacterPresentation {
  /** Chosen prime-power field size q, retained exactly. */
  readonly fieldSize: bigint;
  /** Relation rows in the unchanged presentation-generator order. */
  readonly relations: readonly (readonly bigint[])[];
  /** Positive Smith factors greater than one; a factor one is omitted. */
  readonly invariantFactors: readonly bigint[];
  /** Order of the character group, equal to the rational torus order. */
  readonly order: bigint;
  /**
   * Lift an integral generator tuple to a character in the caller's ambient X lattice.
   * Equivalent tuples differ by relation rows and evaluate equally on every rational torus point.
   * @throws RangeError for a wrong length or nonintegral/unsafe numeric exponent.
   */
  ambientCharacter(exponents: readonly (number | bigint)[]): readonly bigint[];
  /**
   * Express the same finite character in the formula's ordered theta coordinates.
   * Pass the result to formula.specialize({ character }); representatives need not be canonical.
   * @throws RangeError for a wrong length or nonintegral/unsafe numeric exponent.
   */
  argumentExponents(exponents: readonly (number | bigint)[]): readonly bigint[];
}

/** Scalar-trivial pullback of a projective torus character to its covering GL/U torus. */
export interface ScalarTorusCharacterPullback {
  /** Order q−1 of split scalars or q+1 of norm-one unitary scalars. */
  readonly scalarModulus: LaurentPolynomial;
  /** Rows e_i−e_n in natural covering-weight order, one per presentation generator. */
  readonly weights: Matrix;
  /** Unscaled covering torus Frobenius in the n natural GL/U weights. */
  readonly frobenius: Matrix;
  /**
   * Pull a generator-exponent tuple back to an integral natural GL/U weight, without choosing q.
   * Its entries sum to zero, so it is trivial on all scalar matrices.
   * @throws RangeError for a wrong length or nonintegral/unsafe numeric exponent.
   */
  character(exponents: readonly (number | bigint)[]): readonly bigint[];
}

/** A q-free presentation of X(T)/(qF−I)X(T), before choosing a field or character. */
export interface TorusCharacterPresentation {
  /** Original embedded rational torus, including its full ambient lattice action. */
  readonly torus: RootDatumSubcoset;
  /** One generator per primitive weight-basis row; SL/SU and PGL/PGU omit their last dependent natural weight or ratio. */
  readonly generators: readonly TorusCharacterGenerator[];
  /** Exact relation rows qA−I, where A is torus.F in the generator basis. */
  readonly relations: readonly (readonly LaurentPolynomial[])[];
  /** Rows follow theta-argument coordinates; columns follow presentation-generator indices. */
  readonly argumentWeights: Matrix;
  /**
   * Index of the shared GSp multiplier in generators; present only for GSp.
   * Theta-argument coordinates are given separately by argumentWeights rows.
   */
  readonly similitudeCoordinate?: number;
  /**
   * For SL/SU, one polynomial exponent per ordered theta coordinate.
   * Adding a multiple of this row gives the same restricted character.
   * A length-d extending cycle has exponent 1+q+…+q^(d−1) in SL and
   * 1−q+…+(−q)^(d−1) in SU. The determinant group has order q−1 or q+1.
   * Other families omit this field; the primitive-basis relations remain qA−I.
   */
  readonly determinantRelation?: readonly LaurentPolynomial[];
  /**
   * For PGL/PGU, pullback to scalar-trivial GL/U weights; other families omit this field.
   * The projective relations remain qA−I in the original lattice, with no extra scalar quotient.
   */
  readonly scalarPullback?: ScalarTorusCharacterPullback;
  /**
   * Specialize the relations at a prime-power field size using exact integer Smith operations.
   * Returns the finite quotient and its transport to the formula's existing theta chart.
   * @throws RangeError for an invalid field size or a chart that does not generate the finite character group.
   */
  specialize(fieldSize: number | bigint): FiniteTorusCharacterPresentation;
}

function generatorExponents(exponents: readonly (number | bigint)[], size: number): bigint[] {
  if (exponents.length !== size) {
    throw new RangeError('A torus character needs one exponent per presentation generator');
  }
  return exponents.map(integer);
}

function specializePresentation(
  generators: readonly TorusCharacterGenerator[],
  relations: TorusCharacterPresentation['relations'],
  argumentWeights: Matrix,
  fieldSize: number | bigint,
): FiniteTorusCharacterPresentation {
  const field = finiteField(fieldSize, 0);
  const matrix = Object.freeze(
    relations.map((row) => Object.freeze(row.map((p) => p.evaluate(field.q).toBigInt()))),
  );
  const size = generators.length;
  const smith = smithNormalForm(matrix, size);
  if (smith.rank !== size) {
    throw new RangeError('A finite torus character presentation must have full-rank relations');
  }
  const diagonal = Array.from({ length: size }, (_, i) => smith.diagonal[i][i]);
  const ambientWeights = toBig(generators.map((generator) => generator.weight));

  // Solve t = a*C + b*M integrally, with C the theta-coordinate weights and M=qA−I.
  // In U*[C;M]*V=D, t*V=z*D and [a,b]=z*U. A unit Smith diagonal certifies
  // that the existing chart represents every finite character, without enumerating characters.
  const chart = smithNormalForm([...toBig(argumentWeights), ...matrix], size);
  if (chart.rank !== size || diagonal.some((_, i) => chart.diagonal[i][i] !== 1n)) {
    throw new RangeError('The expression chart does not generate every finite torus character');
  }
  return Object.freeze({
    fieldSize: field.q,
    relations: matrix,
    invariantFactors: Object.freeze(diagonal.filter((d) => d > 1n)),
    order: diagonal.reduce((product, d) => product * d, 1n),
    ambientCharacter(exponents: readonly (number | bigint)[]): readonly bigint[] {
      const row = generatorExponents(exponents, size);
      return Object.freeze(bigMultiply([row], ambientWeights)[0]);
    },
    argumentExponents(exponents: readonly (number | bigint)[]): readonly bigint[] {
      const row = generatorExponents(exponents, size);
      const transformed = bigMultiply([row], chart.right)[0];
      const padded = [...transformed, ...Array<bigint>(argumentWeights.length).fill(0n)];
      return Object.freeze(bigMultiply([padded], chart.left)[0].slice(0, argumentWeights.length));
    },
  });
}

/**
 * Present characters of a GL/U, SL/SU, PGL/PGU, PGSp, split Sp/GSp or supported SO torus without choosing q.
 * Relations are rows of qA−I in a certified primitive defining-weight basis;
 * generator indices differ from theta-coordinate indices when Frobenius cycles have length >1.
 * SL/SU use n−1 independent natural weights and expose the extending determinantRelation.
 * PGL/PGU use primitive natural ratios and expose their scalar-trivial GL/U pullback.
 * PGU retains the full adjoint lattice, independently of the image of SU.
 * Both PGSp catalog scopes use the original adjoint X basis. Their formula.coveringWeights
 * gives scalar-trivial GSp pullback; the coupled relations describe its q-dependent domain.
 * Both even SO Witt forms retain the full outer action in torus.F.
 * The original theta argument trees and class-existence conditions remain on expression.
 *
 * GSp retains its final multiplier weight m. A negative length-d cycle gives
 * (q^d+1)x=q^d*m, equivalently (q^d+1)x=m modulo (q−1)m=0.
 * Thus the Sp cycle residues and multiplier are generally coupled. Use specialize(q)
 * and argumentExponents to transport a chosen generator tuple to the expression's chart.
 * @throws RangeError for an unsupported chart or invalid/duplicate generator names.
 * @example
 * const f = deligneLusztigExpression(rootdatum('csp', 2), [0], {
 *   kind: 'symplectic', stratum: 'regular-cycles',
 *   multiplier: symbolicElement('mu', { fieldDegree: 1 }),
 *   cycles: [{ length: 1, sign: -1, element: symbolicElement('a', {
 *     fieldDegree: 2, norm: symbolicElement('mu', { fieldDegree: 1 }),
 *   }) }],
 * });
 * torusCharacterPresentation(f, ['r', 'm']).specialize(3).invariantFactors; // [8n]
 * @example
 * const f = specialUnitaryClassTypes(rootdatum('su', 5)).expression([1], {
 *   primary: [{ degree: 2, partition: [1] }, { degree: 3, partition: [1] }],
 * });
 * torusCharacterPresentation(f).determinantRelation?.[0].coefficient(1); // -1n
 */
export function torusCharacterPresentation(
  expression: TorusCharacterPresentationInput,
  names?: readonly string[],
): TorusCharacterPresentation {
  const chart = torusCharacterChart(expression);
  const labels = characterParameterNames(chart.frame.length, names);
  const inverse = integerInverse(chart.frame);
  const action = multiply(multiply(chart.frame, expression.torus.F), inverse);
  const argumentWeights = freezeMatrix(multiply(chart.coordinates, inverse));
  const relations = Object.freeze(
    action.map((row, i) => Object.freeze(row.map((value, j) => q.mul(value).sub(Number(i === j))))),
  );
  const generators = Object.freeze(
    chart.frame.map((weight, index) =>
      Object.freeze({
        name: labels[index],
        index,
        weight: Object.freeze([...weight]),
      }),
    ),
  );
  let coupling: Pick<
    TorusCharacterPresentation,
    'similitudeCoordinate' | 'determinantRelation' | 'scalarPullback'
  > = {};
  if (chart.similitudeCoordinate !== undefined) {
    coupling = { similitudeCoordinate: chart.similitudeCoordinate };
  }
  if (chart.determinantRelation !== undefined) {
    coupling = { ...coupling, determinantRelation: chart.determinantRelation };
  }
  if (chart.scalarPullback !== undefined) {
    const lattice = chart.scalarPullback;
    const weights = toBig(lattice.weights);
    coupling = {
      ...coupling,
      scalarPullback: Object.freeze({
        ...lattice,
        character(exponents: readonly (number | bigint)[]): readonly bigint[] {
          const row = generatorExponents(exponents, generators.length);
          // A rank-zero projective torus still covers the one-dimensional scalar torus.
          if (row.length === 0) {
            return Object.freeze(Array<bigint>(lattice.frobenius.length).fill(0n));
          }
          return Object.freeze(bigMultiply([row], weights)[0]);
        },
      }),
    };
  }
  return Object.freeze({
    torus: expression.torus,
    generators,
    relations,
    argumentWeights,
    ...coupling,
    specialize(fieldSize: number | bigint): FiniteTorusCharacterPresentation {
      return specializePresentation(generators, relations, argumentWeights, fieldSize);
    },
  });
}
