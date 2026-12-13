import type { SymplecticSemisimpleCycleParameter } from '../symbolic/ConstrainedExpressionTypes.js';
import { SymbolicSymplecticJordanValues } from './odd-symplectic/JordanValues.js';
import { Rational } from '../../../algebra/Rational.js';
import { ZERO } from '../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { finiteField } from '../../FiniteField.js';
import { classicalFourier } from '../../classical/characters/ClassicalSymbols.js';
import { polynomialCombination } from '../../green/GreenKernel.js';
import { unipotentCharacters } from '../../UnipotentCharacters.js';
import type {
  SymbolCharacterParameter,
  UnipotentCharacter,
} from '../../UnipotentCharacterTypes.js';
import { signedCycleFrame } from '../symbolic/signed-cycles/SignedCycleFrame.js';
import {
  involutionBlock,
  involutionFourAlmost,
  involutionFourSymbols,
} from './SymplecticInvolution.js';
import type {
  NumericUnipotentCharacterValues,
  SymplecticInvolutionParameter,
  UnipotentCharacterValueData,
  UnipotentCharacterValueOptions,
} from './UnipotentCharacterValueTypes.js';

/**
 * Symbolic actual unipotent irreducible values on a supplied symplectic involution section.
 * The default four-symbol family works at every odd prime power. Rational Sp labels
 * are the existing split labels from unipotentClasses(rootdatum('sp',2*m),0).
 * All polynomial coefficients and the nonuniform Fourier column are exact.
 */
export class SymbolicUnipotentCharacterValues implements UnipotentCharacterValueData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly characters: UnipotentCharacterValueData['characters'];
  readonly characterIndices: UnipotentCharacterValueData['characterIndices'];
  readonly scalar: UnipotentCharacterValueData['scalar'];
  readonly uniform: UnipotentCharacterValueData['uniform'];
  readonly almost: UnipotentCharacterValueData['almost'];
  readonly classOrbit: UnipotentCharacterValueData['classOrbit'];
  readonly conditions: UnipotentCharacterValueData['conditions'];

  /** Validate the paired lattice and rational class labels before computing any polynomial. */
  constructor(
    input: RootDatum | RootDatumCoset,
    parameter: SymplecticInvolutionParameter,
    options: UnipotentCharacterValueOptions = {},
  ) {
    let group: RootDatum;
    if (input instanceof RootDatumCoset) {
      group = input.W;
      this.coset = input;
    } else {
      group = input;
    }
    const frame = signedCycleFrame(group, this.coset, 'C');
    if (frame.similitude || (options.scope !== undefined && options.scope !== 'four-symbols')) {
      throw new RangeError('Mixed irreducible values currently support the four-symbol Sp family');
    }
    if (parameter.kind !== 'symplectic-involution') {
      throw new RangeError('Select a symplectic involution class');
    }
    const plus = involutionBlock(parameter.plus);
    const minus = involutionBlock(parameter.minus);
    const rank = group.semisimpleRank;
    if (plus.block.rank + minus.block.rank !== rank) {
      throw new RangeError('The two eigenspace ranks must sum to the ambient rank');
    }
    const symbols = involutionFourSymbols(rank);
    const catalog = unipotentCharacters(input);
    const indices = symbols.map((symbol) =>
      catalog.characters.findIndex(
        (c) => c.parameter.kind === 'symbol' && c.parameter.symbol.equals(symbol),
      ),
    );
    if (indices.some((i) => i < 0)) {
      throw new Error('The symplectic catalog must contain the four-symbol family');
    }
    const characters = indices.map((i): UnipotentCharacter<SymbolCharacterParameter> => {
      const character = catalog.characters[i];
      if (character.parameter.kind !== 'symbol') {
        throw new Error('Symplectic irreducibles require symbol parameters');
      }
      return { ...character, parameter: character.parameter };
    });
    const almost = involutionFourAlmost(plus, minus);
    const fourier = classicalFourier(symbols);
    const combine = (columns: readonly ValuePolynomial[]) =>
      Object.freeze(
        fourier.map((row) =>
          polynomialCombination(row.map((coefficient, j) => [columns[j], coefficient] as const)),
        ),
      );
    this.group = group;
    this.characters = Object.freeze(characters.map((c) => Object.freeze(c)));
    this.characterIndices = Object.freeze(indices);
    this.almost = almost;
    this.scalar = combine(almost);
    this.uniform = combine([almost[0], almost[1], almost[2], ZERO]);
    this.classOrbit = Object.freeze({
      representatives: Object.freeze([Object.freeze([plus.block, minus.block] as const)]),
    });
    this.conditions = Object.freeze([Object.freeze({ kind: 'characteristic-not', prime: 2 })]);
    Object.freeze(this);
  }

  /** Evaluate at a compatible odd prime power; the actual irreducible values are integers. */
  specialize(fieldSize: number | bigint): NumericUnipotentCharacterValues {
    const field = finiteField(fieldSize, 0);
    if (field.characteristic === 2) {
      throw new RangeError('Involution sections require odd characteristic');
    }
    const scalar = this.scalar.map((p) => Rational.of(p.evaluate(field.q)).toBigInt());
    // Uniform projections can be half-integral, so their rational values are retained.
    const uniform = this.uniform.map((p) => Rational.of(p.evaluate(field.q)));
    return Object.freeze({
      fieldSize: field.q,
      scalar: Object.freeze(scalar),
      uniform: Object.freeze(uniform),
    });
  }
}

/**
 * Evaluate actual unipotent irreducibles on supplied split-Sp Jordan classes, with q formal.
 * General Jordan input returns every row and records any core field-size bound.
 * Legacy involution input retains the all-odd-q four-symbol family.
 * The uniform property keeps the torus projection separate from the actual values.
 * @throws RangeError for unsupported lattices, invalid rational labels or a rank mismatch.
 */
export function unipotentCharacterValues(
  input: RootDatum | RootDatumCoset,
  parameter: SymplecticSemisimpleCycleParameter,
  options?: UnipotentCharacterValueOptions,
): SymbolicSymplecticJordanValues;
/** Preserve the all-odd-q four-family involution entry point. */
export function unipotentCharacterValues(
  input: RootDatum | RootDatumCoset,
  parameter: SymplecticInvolutionParameter,
  options?: UnipotentCharacterValueOptions,
): SymbolicUnipotentCharacterValues;
/** Dispatch supplied Jordan classes through the full spectral reduction. */
export function unipotentCharacterValues(
  input: RootDatum | RootDatumCoset,
  parameter: SymplecticInvolutionParameter | SymplecticSemisimpleCycleParameter,
  options: UnipotentCharacterValueOptions = {},
): SymbolicUnipotentCharacterValues | SymbolicSymplecticJordanValues {
  if (parameter.kind === 'symplectic') {
    return new SymbolicSymplecticJordanValues(input, parameter, options);
  }
  return new SymbolicUnipotentCharacterValues(input, parameter, options);
}
