import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField } from '../../../../algebra/FiniteField.js';
import { identity, type Matrix } from '../../../../algebra/Matrix.js';
import { integer, safeNumber } from '../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  centralProduct,
  centralTorusExpression,
  type CentralCharacterExpression,
  type CentralCharacterSpecialization,
} from '../../symbolic/CentralExpression.js';
import { markedVectorValue } from '../graph/GraphSpinOrdinary.js';
import type { GSOCharacterExpression } from '../gso/GSOCharacterExpression.js';
import { orthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import {
  faithfulVolume,
  volumeExponent,
  type SpinVolumeCongruence,
} from '../spin-central/SpinConditions.js';
import {
  faithfulChart,
  faithfulCoordinates,
  faithfulGSpinCharacterExpression,
  type FaithfulGSpinCharacter,
  type FaithfulGSpinCharacterExpression,
  type FaithfulGSpinPoint,
} from '../spin-expressions/FaithfulGSpinCharacter.js';
import { faithfulGSpinSpectrum } from '../spin-expressions/FaithfulGSpinSpectrum.js';
import type { SpinFieldResidue } from '../spin-packets/PacketShape.js';
import type { SpinCentralPairing } from './RegularSpin.js';
import {
  regularUniformExpression,
  type RegularSpinUniformExpression,
  type RegularSpinUniformInput,
} from './RegularUniform.js';

/** Positive covering sign. Supply the connected similitude value on the common cover. */
export interface RegularSpinVectorInput {
  readonly kind: 'vector';
  readonly expression: GSOCharacterExpression;
  /** Omit for no inverse twist. Use {} for a split two-dimensional central twist. */
  readonly twist?: Pick<SpinCentralPairing, 'frobenius'>;
}

/** Negative covering sign on unequal D rows. Only CJ needs a marked point of J. */
export type RegularSpinInductionInput = {
  readonly kind: 'induced';
  /** SO datum of the vector projection of J, including the graph action. */
  readonly group: RootDatum | RootDatumCoset;
  /** The two ordinary constituents are taken together. */
  readonly character: Omit<FaithfulGSpinCharacter, 'constituent'>;
  readonly maximumTerms?: number;
} & (
  | { readonly coset: 'inside'; readonly point: FaithfulGSpinPoint }
  | { readonly coset: 'outside' }
);

/** The common centre of C and J. Write s for the indicated scalar exponent.
 * Require w₀−s=l(q−1) and 2(w₁−L l)=n s+v modulo four, where
 * n is vector rank, L the upper right entry of F and v the marked volume exponent. */
export interface RegularSpinRestriction {
  readonly rank: number;
  /** Scalar exponent s=m+2a in the order of the faithful GSpin spectrum. */
  readonly scalarWeights: readonly number[];
  /** The half-determinant frame on the two components of C ∩ J. */
  readonly branches: readonly {
    readonly residue: SpinFieldResidue;
    readonly volume: SpinVolumeCongruence;
  }[];
}

/** One inverse central phase times the unchanged GSO expression. */
export interface RegularSpinVectorExpression extends CentralCharacterExpression {
  readonly kind: 'vector';
  readonly sources: readonly [GSOCharacterExpression];
  /** Multiply each source term by the common central phase. */
  readonly terms: GSOCharacterExpression['terms'];
}

/** Ordinary induction from CJ with its full dual chart, including on the zero coset. */
export interface RegularSpinInductionExpression extends CentralCharacterExpression {
  readonly kind: 'induced';
  readonly coset: 'inside' | 'outside';
  readonly restriction: RegularSpinRestriction;
  readonly characterCoordinates: FaithfulGSpinCharacterExpression['characterCoordinates'];
  readonly characterConditions: FaithfulGSpinCharacterExpression['characterConditions'];
  /** S+ and S− in largest-single order on CJ, empty off CJ. */
  readonly sources: readonly FaithfulGSpinCharacterExpression[];
  /** Sum these spectral powers and multiply once by the central phase on CJ. */
  readonly terms: FaithfulGSpinCharacterExpression['terms'];
}

function vector({ expression, twist }: RegularSpinVectorInput): RegularSpinVectorExpression {
  let matrix: Matrix = [];
  if (twist !== undefined) {
    matrix = twist.frobenius?.map((row) => row.map((x) => safeNumber(integer(x)))) ?? identity(2);
    if (matrix.length !== 2) {
      throw new RangeError('Use the two coordinates of the common central cover');
    }
  }
  const central = centralTorusExpression(matrix);
  return Object.freeze({
    kind: 'vector',
    sources: Object.freeze([expression] as const),
    terms: expression.terms,
    ...centralProduct(central, (options) => markedVectorValue(expression, options)),
  });
}

function restriction(
  rank: number,
  r: number,
  character: FaithfulGSpinCharacter,
): RegularSpinRestriction {
  const { factors, orientation, normCharacter } = character;
  const phase = faithfulVolume(r, orientation ?? 1, factors, normCharacter !== undefined);
  const scalarWeights = factors.map(() => 0);
  scalarWeights.push(1);
  if (normCharacter !== undefined) {
    scalarWeights.push(2);
  }
  const branches = ([1, 3, 5, 7] as const).map((residue) => {
    const { offset, weights } = phase(residue);
    const volume = Object.freeze({ modulus: 4 as const, offset, weights: Object.freeze(weights) });
    return Object.freeze({ residue, volume });
  });
  return Object.freeze({
    rank,
    scalarWeights: Object.freeze(scalarWeights),
    branches: Object.freeze(branches),
  });
}

function checkCentre(
  test: RegularSpinRestriction,
  q: bigint,
  action: Matrix,
  w: readonly (number | bigint)[],
  s: bigint,
  k: readonly bigint[],
) {
  if (w.length !== 2) {
    throw new RangeError('Supply both central weights in the regular embedding');
  }
  const difference = integer(w[0]) - s;
  if (difference % (q - 1n) !== 0n) {
    throw new RangeError('The central weight disagrees with the scalar character');
  }
  // At t=−1 take R=−L/(2(q−1)). In J this is the product of
  // V₀ and the scalar R+n/4, even when neither is separately rational.
  const branch = test.branches.find((b) => BigInt(b.residue) === q % 8n);
  if (branch === undefined) {
    throw new RangeError('Expected odd characteristic');
  }
  const lhs = 2n * (integer(w[1]) - BigInt(action[0][1]) * (difference / (q - 1n)));
  const rhs = BigInt(test.rank) * s + BigInt(volumeExponent(branch.volume, k));
  if ((lhs - rhs) % 4n !== 0n) {
    throw new RangeError('The second central weight disagrees with the marked volume');
  }
}

function induced(input: RegularSpinInductionInput): RegularSpinInductionExpression {
  const { group, coset } = input;
  const limit = enumerationBudget(input.maximumTerms ?? 100000, 'maximumTerms');
  const domain = orthogonalCharacterDomain(group, { kind: 'even-orthogonal' });
  const positive = { ...input.character, constituent: '+' as const };
  const sources: FaithfulGSpinCharacterExpression[] = [];
  let character: FaithfulGSpinCharacter;
  let rank: number;
  if (input.coset === 'inside') {
    if (input.point.vector.kind !== 'even-orthogonal') {
      throw new RangeError('Use an even-dimensional projection for CJ');
    }
    const first = faithfulGSpinCharacterExpression(group, positive, input.point, limit);
    sources.push(
      first,
      faithfulGSpinCharacterExpression(
        group,
        { ...positive, constituent: '-' },
        input.point,
        limit,
      ),
    );
    character = first.character;
    rank = first.symbol.rank;
  } else if (input.coset === 'outside') {
    const { row, symbol } = faithfulGSpinSpectrum(domain, positive, limit);
    character = { ...positive, factors: row.factors, symbol: symbol.rows };
    rank = symbol.rank;
  } else {
    throw new RangeError('Choose CJ or its complement');
  }
  const chart = faithfulChart(character);
  const test = restriction(domain.rank, rank, character);
  let action: Matrix = identity(2);
  if (domain.form === 'nonsplit') {
    action = [
      [1, -1],
      [0, -1],
    ];
  }
  const central = centralTorusExpression(action);
  function source(options: CentralCharacterSpecialization) {
    const { q, characteristic } = finiteField(options.fieldSize, 0);
    if (characteristic === 2) {
      throw new RangeError('The regular Spin induction requires odd characteristic');
    }
    const { residues, scalarExponent } = faithfulCoordinates(
      q,
      character,
      chart.coordinates,
      options,
    );
    if (options.central !== undefined) {
      checkCentre(test, q, action, options.central.weight, scalarExponent, residues);
    }
    return sources.reduce((sum, row) => sum.add(row.polynomialValue(options)), new Polynomial([]));
  }
  const product = centralProduct(central, source, coset === 'outside');
  return Object.freeze({
    kind: 'induced',
    coset,
    restriction: test,
    characterCoordinates: chart.coordinates,
    characterConditions: chart.conditions,
    sources: Object.freeze(sources),
    terms: Object.freeze(sources.flatMap((row) => row.terms)),
    ...product,
  });
}

/** Preserve the central twist and GSO spectral powers of a vector row in Proposition 34.3. */
export function regularSpinExpression(input: RegularSpinVectorInput): RegularSpinVectorExpression;
/** Induce the prescribed pair from CJ and record the scalar and volume congruences. */
export function regularSpinExpression(
  input: RegularSpinInductionInput,
): RegularSpinInductionExpression;
/** Pair a faithful uniform row with an embedded connected class on the full lattice. */
export function regularSpinExpression(input: RegularSpinUniformInput): RegularSpinUniformExpression;
export function regularSpinExpression(
  input: RegularSpinVectorInput | RegularSpinInductionInput | RegularSpinUniformInput,
): RegularSpinVectorExpression | RegularSpinInductionExpression | RegularSpinUniformExpression {
  if (input.kind === 'uniform') {
    return regularUniformExpression(input);
  }
  if (input.kind === 'vector') {
    return vector(input);
  }
  return induced(input);
}
