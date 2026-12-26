import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational, integer } from '../../../../algebra/Rational.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { markedVectorValue } from '../graph/GraphSpinOrdinary.js';
import type { GSOCharacterExpression } from '../gso/GSOCharacterExpression.js';
import { spinColumnValue } from '../half-spin/HalfSpinSeries.js';
import type { HalfSpinColumn } from '../half-spin/HalfSpinTypes.js';
import type { Pair } from '../orthogonal-return/OrthogonalReturnTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import {
  centralPhase,
  type GeneralSpinCharacter,
  type GeneralSpinPoint,
} from './GeneralSpinCharacter.js';

type Coordinates<T> = readonly [T, T];

/** Point and weight in the same two-dimensional torus of the regular embedding or common cover. */
export interface SpinCentralPairing {
  /** Point coordinates (R,t) in turns, before multiplying by the finite Frobenius matrix. */
  readonly phases: Coordinates<Rational>;
  /** Integral character coordinates on the marked torus. */
  readonly weights: Coordinates<bigint | number>;
  /** Finite part on columns. Defaults to the identity. */
  readonly frobenius?: Coordinates<Coordinates<bigint | number>>;
}

interface VectorArgument {
  readonly kind: 'vector';
  /** Connected similitude expression after descent, on its actual rational column. */
  readonly expression: GSOCharacterExpression;
  readonly specialization: DeligneLusztigExpressionSpecialization;
  /** Inverse torus twist on the common cover. Omit for the trivial twist. */
  readonly twist?: SpinCentralPairing;
}

interface UniformArgument {
  readonly kind: 'uniform';
  /** Individual uniform row on the full two-centre datum, including its actual torus weights. */
  readonly row: FaithfulSpinCharacter;
  /** An owned rational column, or an index in row.unipotent. */
  readonly column: HalfSpinColumn | number;
}

type InducedArgument = { readonly kind: 'induced'; readonly row: GeneralSpinCharacter } & (
  | { readonly coset: 'outside' }
  | {
      readonly coset: 'inside';
      readonly central: SpinCentralPairing;
      readonly point: GeneralSpinPoint;
    }
);

/** The three cases of Proposition 34.3. Use the actual central coordinates of the supplied point. */
export type RegularSpinArgument = VectorArgument | UniformArgument | InducedArgument;

function pair(q: bigint, central: SpinCentralPairing, scalar?: bigint): CyclotomicNumber {
  const { phases, weights } = central;
  const matrix = central.frobenius ?? [
    [1, 0],
    [0, 1],
  ];
  if (scalar !== undefined && (integer(weights[0]) - scalar) % (q - 1n) !== 0n) {
    throw new RangeError('The central weight disagrees with the general spin scalar character');
  }
  let angle = new Rational(0);
  for (const [j, row] of matrix.entries()) {
    const fixed = phases[0]
      .mul(integer(row[0]))
      .add(phases[1].mul(integer(row[1])))
      .mul(q)
      .sub(phases[j]);
    if (fixed.denominator !== 1n) {
      throw new RangeError('Use a rational point for this central Frobenius');
    }
    angle = angle.add(phases[j].mul(integer(weights[j])));
  }
  return centralPhase(angle);
}

/**
 * Evaluate a marked row in the regular embedding with two central coordinates.
 * On CJ use the sum of both general spin rows multiplied by the prescribed
 * central character. An individual torus row needs the full quotient lattice.
 * @example
 * const row=generalSpinCharacter(3,{kind:'faithful',symbol:[[2],[0]],multiplier:new Rational(1,2),factors:[]});
 * regularSpinValue({kind:'induced',row,coset:'outside'}).isZero; // true
 */
export function regularSpinValue(argument: RegularSpinArgument): Polynomial {
  if (argument.kind === 'vector') {
    const { expression, specialization, twist } = argument;
    const value = markedVectorValue(expression, specialization);
    if (twist === undefined) {
      return value;
    }
    return value.scale(pair(integer(specialization.fieldSize), twist));
  }
  if (argument.kind === 'uniform') {
    const { row, column } = argument;
    if (row.group.rank - row.group.semisimpleRank !== 2 || row.kind !== 'individual') {
      throw new RangeError('Use an individual torus row in the regular two-centre datum');
    }
    if (typeof column !== 'number') {
      return spinColumnValue(row, column);
    }
    const value = row.unipotent.values[column];
    if (value === undefined) {
      throw new RangeError('Unknown unipotent column of the embedding');
    }
    return value;
  }
  const { row } = argument;
  if (row.rowCount !== 2 || row.coveringSign !== -1 || row.dimension % 2 !== 0) {
    throw new RangeError('The induced case needs both nonsquare orthogonal rows');
  }
  if (argument.coset === 'outside') {
    return new Polynomial([]);
  }
  const phase = pair(row.fieldSize, argument.central, row.scalarExponent);
  const [first, second] = row.values(argument.point);
  return first.add(second).scale(phase);
}

/** Extension marks for a volume-trivial Spin member fixed by both diagonal actions. */
export interface StableHalfSpinMark {
  /** e with F(g)=v^e g. */
  readonly volume: 0 | 1;
  /** Phase of the chosen square root γ, in turns. */
  readonly gamma: Rational;
  /** The actual regular-embedding central character ω_E(t²). */
  readonly square: CyclotomicNumber;
}

/**
 * Resolve both extensions of a member fixed by both diagonal generators by (34.1).
 * Supply the regular-embedding argument at t^e g, with F(t)=vt, and the central
 * pairing at t². The two extensions coincide on the lifting coset.
 */
export function stableHalfSpinValues(
  argument: UniformArgument | VectorArgument,
  mark: StableHalfSpinMark,
): Pair {
  const { gamma, square, volume } = mark;
  if (!centralPhase(gamma.mul(2)).equals(square)) {
    throw new RangeError('The chosen square root must square to the marked central value');
  }
  if (volume !== 0 && volume !== 1) {
    throw new RangeError('Choose the lifting or nonlifting coset');
  }
  const value = regularSpinValue(argument);
  if (volume === 0) {
    return Object.freeze([value, value]);
  }
  const first = value.scale(centralPhase(gamma.neg()));
  return Object.freeze([first, first.scale(-1)]);
}
