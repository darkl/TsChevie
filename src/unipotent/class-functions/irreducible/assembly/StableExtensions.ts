import { identity } from '../../../../algebra/Matrix.js';
import { integer, Rational } from '../../../../algebra/Rational.js';
import {
  centralTorusExpression,
  type CentralCharacterSpecialization,
  type CentralTorusCoordinates,
  type CentralTorusExpression,
} from '../../symbolic/CentralExpression.js';
import { torusTurns } from '../../symbolic/TorusPhase.js';
import { orthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import type { Pair } from '../orthogonal-return/OrthogonalReturnTypes.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { dualVolumeIndex } from '../spin-central/SpinCentre.js';
import type { RegularSpinVectorExpression } from './RegularExpression.js';
import { orderedExtensions } from './RegularSpin.js';
import type {
  RegularSpinUniformExpression,
  RegularSpinUniformSpecialization,
} from './RegularUniform.js';

type Source = RegularSpinVectorExpression | RegularSpinUniformExpression;

/** Intrinsic ordering for a volume-trivial row fixed by both diagonal actions. */
export interface StableHalfSpinChoice {
  /** Lattice index η of the quotient, in the convention of halfSpinCharacter. */
  readonly quotient: 0 | 1;
  /** e with F(g)=v^e g. */
  readonly volume: 0 | 1;
  /** First square root, relative to halving the representative in [0,1) turns. */
  readonly rootSign: Sign;
}

/** Both extensions of (34.1). Use the same t and central weight on every column. */
export interface StableHalfSpinExpression<S extends Source = Source> extends StableHalfSpinChoice {
  /** The marked regular embedding value at t^e g. */
  readonly source: S;
  /** Cocharacter index ρ of the killed volume. */
  readonly volumeIndex: 0 | 1;
  /** Central torus chart for the pairing ω_E(t²). */
  readonly square: CentralTorusExpression;
  /** Resolve the ordered polynomials at the source parameters and the marked central square. */
  polynomialValues(
    options: Parameters<S['polynomialValue']>[0],
    square: CentralTorusCoordinates,
  ): Pair;
}

function shape(source: Source) {
  if (source.kind === 'uniform') {
    return source;
  }
  const [gso] = source.sources;
  return orthogonalCharacterDomain(gso.coset ?? gso.group, { kind: 'even-orthogonal' });
}

function regularValue(
  source: Source,
  options: RegularSpinUniformSpecialization | CentralCharacterSpecialization,
  w: readonly bigint[],
) {
  if (source.kind === 'vector') {
    if ('digits' in options) {
      throw new RangeError('Supply the marked vector specialization');
    }
    return source.polynomialValue(options);
  }
  if (!('digits' in options)) {
    throw new RangeError('Supply the two-centre torus digits');
  }
  const value = source.polynomialValue(options);
  const k = options.character.map(integer);
  // Pull back along the chosen scalar and second central cocharacters.
  const central = source.centralBasis.map((r) => r.reduce((s, x, i) => s + BigInt(x) * k[i], 0n));
  const period = integer(options.fieldSize) - 1n;
  if (central.some((v, i) => (v - w[i]) % period !== 0n)) {
    throw new RangeError('Central weight disagrees with the uniform row');
  }
  return value;
}

/** Order a stable pair using the square of the central transporter, without
 * fixing the field or selecting a numerical root of unity. The supplied row
 * must restrict irreducibly and the vector route needs the actual weight of E
 * after the common-cover twist.
 * @throws RangeError for incompatible kernel, cocycle or square-root marks. */
export function stableHalfSpinExpression<S extends Source>(
  source: S,
  choice: StableHalfSpinChoice,
): StableHalfSpinExpression<S> {
  const { rank, form } = shape(source);
  const { quotient, volume, rootSign } = choice;
  if (rank % 2 !== 0 || form !== 'split') {
    throw new RangeError('The two half-spin kernels require split even rank');
  }
  if (
    (volume !== 0 && volume !== 1) ||
    (quotient !== 0 && quotient !== 1) ||
    (rootSign !== 1 && rootSign !== -1)
  ) {
    throw new RangeError('Choose a volume kernel, a rational coset and a square-root sign');
  }
  const volumeIndex = dualVolumeIndex(2 * rank, quotient);
  const square = centralTorusExpression(identity(2));
  return Object.freeze({
    source,
    quotient,
    volume,
    rootSign,
    volumeIndex,
    square,
    polynomialValues(
      options: Parameters<S['polynomialValue']>[0],
      mark: CentralTorusCoordinates,
    ): Pair {
      const w = mark.weight.map(integer);
      const j = mark.digits.map(integer);
      if (w.length !== 2 || j.length !== 2) {
        throw new RangeError('Supply both central coordinates of the marked square');
      }
      // In C the killed volume is (η/2,1/2), so (q−1)t² has these two parities.
      if ((j[0] - BigInt(quotient)) % 2n !== 0n || j[1] % 2n === 0n) {
        throw new RangeError('The square digits disagree with the chosen volume cocycle');
      }
      if ((w[1] + BigInt(quotient) * w[0]) % 2n !== 0n) {
        throw new RangeError('The central weight must kill the selected volume');
      }
      if ((w[0] % 2n === 0n) !== (source.kind === 'vector')) {
        throw new RangeError('The central weight has the wrong covering sign');
      }
      const value = regularValue(source, options, w);
      let gamma = torusTurns(square.theta, options.fieldSize, w, j).div(2);
      if (rootSign === -1) {
        gamma = gamma.add(new Rational(1, 2));
      }
      return orderedExtensions(value, volume, gamma);
    },
  });
}
