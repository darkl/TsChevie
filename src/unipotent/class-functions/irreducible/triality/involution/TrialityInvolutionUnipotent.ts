import { LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { twistings } from '../../../../../rootdata/Twistings.js';
import { unipotentCharacters } from '../../../../UnipotentCharacters.js';
import type { UnipotentCharacter } from '../../../../UnipotentCharacterTypes.js';
import {
  trialityCharacterData,
  trialityFourier,
} from '../../../../type-d/triality/TrialityCharacters.js';
import { trialityCosetClass } from '../../../../levi/shared/TrialityLevi.js';
import { validatedEigenvalues } from '../../../symbolic/ConstrainedSpecialization.js';
import type { SymbolicClassCondition } from '../../../symbolic/SymbolicElementTypes.js';
import { trialityJordanContributions } from '../TrialityJordanContributions.js';
import { TrialityInvolutionClass } from './TrialityInvolutionClass.js';

const principalCache = new WeakMap<TrialityInvolutionClass, readonly RationalLaurentPolynomial[]>();

/** Invert the seven uniform torus columns using the existing preferred Weyl extensions. */
function principalValues(parameter: TrialityInvolutionClass): readonly RationalLaurentPolynomial[] {
  const cached = principalCache.get(parameter);
  if (cached !== undefined) {
    return cached;
  }
  const W = trialityCharacterData();
  const sums = Array.from({ length: 7 }, () => LaurentPolynomial.of(0));
  for (const T of twistings(parameter.coset, [])) {
    const c = trialityCosetClass(parameter.coset.W, T.F);
    const dl = trialityJordanContributions(T, parameter).reduce(
      (sum, e) => sum.add(e.coefficient),
      LaurentPolynomial.of(0),
    );
    for (let i = 0; i < 7; i++) {
      sums[i] = sums[i].add(dl.mul(W.classSizes[c] * W.characters[i][c]));
    }
  }
  const result = Object.freeze(sums.map((p) => new RationalLaurentPolynomial(p, W.order)));
  principalCache.set(parameter, result);
  return result;
}

function scale(value: RationalLaurentPolynomial, scalar: Rational): RationalLaurentPolynomial {
  return new RationalLaurentPolynomial(
    value.numerator.mul(scalar.numerator),
    value.denominator * scalar.denominator,
  );
}

function add(
  left: RationalLaurentPolynomial,
  right: RationalLaurentPolynomial,
): RationalLaurentPolynomial {
  return new RationalLaurentPolynomial(
    left.numerator.mul(right.denominator).add(right.numerator.mul(left.denominator)),
    left.denominator * right.denominator,
  );
}

/**
 * Actual unipotent irreducible on a published triality involution class at odd q.
 * The seven uniform almost characters reuse torus Green values and preferred Weyl traces.
 * The eighth value is the independently published normalization +q^2 on [2,3], -q^2 on
 * [2,4], and zero on [2,0..2], in the existing ordered Fourier convention.
 * Source marks are not inferred from identical torus values or unmarked matrices.
 */
export class TrialityInvolutionUnipotentValue {
  readonly coset: RootDatumCoset;
  readonly character: UnipotentCharacter;
  readonly characterIndex: number;
  readonly parameter: TrialityInvolutionClass;
  readonly uniformValue: RationalLaurentPolynomial;
  readonly nonuniformValue: RationalLaurentPolynomial;
  readonly nonuniformAlmostCharacter: LaurentPolynomial;
  readonly value: RationalLaurentPolynomial;

  /** Select a native unipotent name or global zero-based character index.
   * @throws RangeError for an unknown row or a class from another owner. */
  constructor(
    input: RootDatumCoset,
    character: number | string,
    parameter: TrialityInvolutionClass,
  ) {
    if (!(parameter instanceof TrialityInvolutionClass) || parameter.coset !== input) {
      throw new RangeError('Select an owned published triality involution class');
    }
    const chars = unipotentCharacters(input).characters;
    let index: number;
    if (typeof character === 'number') {
      index = character;
    } else {
      index = chars.findIndex((c) => c.name === character);
    }
    if (!Number.isSafeInteger(index) || index < 0 || index >= chars.length) {
      throw new RangeError('Select a native triality unipotent character');
    }
    const principal = principalValues(parameter);
    const row = trialityFourier()[index];
    const uniform = principal.reduce(
      (sum, v, i) => add(sum, scale(v, row[i])),
      new RationalLaurentPolynomial(0),
    );
    let cuspidal = LaurentPolynomial.of(0);
    if (parameter.normalizedSquareProduct !== undefined) {
      cuspidal = q.pow(2).mul(parameter.normalizedSquareProduct);
    }
    const nonuniform = scale(new RationalLaurentPolynomial(cuspidal), row[7]);
    this.coset = input;
    this.character = chars[index];
    this.characterIndex = index;
    this.parameter = parameter;
    this.uniformValue = uniform;
    this.nonuniformAlmostCharacter = cuspidal;
    this.nonuniformValue = nonuniform;
    this.value = add(uniform, nonuniform);
    Object.freeze(this);
  }

  /** Class availability is kept separate from a genuine zero irreducible value. */
  get conditions(): readonly SymbolicClassCondition[] {
    return this.parameter.conditions;
  }

  /** Exact ordinary value; no semisimple involution stratum exists at even q.
   * @throws RangeError for a non-prime-power field or characteristic two. */
  specialize(fieldSize: number | bigint): bigint {
    const { q: field } = validatedEigenvalues(this.parameter.coordinates, this.conditions, {
      fieldSize,
      eigenvalues: {},
    });
    return this.value.evaluate(field).toBigInt();
  }
}

/** Evaluate an actual unipotent row on a source-marked triality involution/mixed class, with q formal.
 * @throws RangeError for an unknown character or incompatible class. */
export function trialityInvolutionUnipotentValue(
  input: RootDatumCoset,
  character: number | string,
  parameter: TrialityInvolutionClass,
): TrialityInvolutionUnipotentValue {
  return new TrialityInvolutionUnipotentValue(input, character, parameter);
}
