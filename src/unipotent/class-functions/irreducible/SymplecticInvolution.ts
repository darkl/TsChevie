import { LaurentPolynomial, ZERO, q } from '../../../algebra/LaurentPolynomial.js';
import { ClassicalSymbol } from '../../classical/characters/ClassicalSymbols.js';
import { symplecticBlockClass } from '../symbolic/symplectic/SymplecticBlockClasses.js';
import type { SymplecticBlockClass } from '../symbolic/symplectic/SymplecticBlockClasses.js';
import type { SymplecticInvolutionBlock } from './UnipotentCharacterValueTypes.js';

/** A validated rational label and its closed-form local oscillator data. */
export interface InvolutionBlockData {
  readonly block: SymplecticInvolutionBlock;
  readonly choice: SymplecticBlockClass;
  readonly geometric: number;
  readonly component: number;
  readonly length: number;
  readonly E: LaurentPolynomial;
  readonly O: LaurentPolynomial;
}

/**
 * Interpret the split rational component basis without parsing its printed suffix.
 * Its generators are the even Jordan multiplicity forms. The first component
 * character is their product. At the split point the nonzero normalized E or O
 * is q^floor(length/2); its rational twist multiplies that product character.
 */
export function involutionBlock(input: SymplecticInvolutionBlock): InvolutionBlockData {
  if (!Number.isSafeInteger(input.rank) || input.rank < 1) {
    throw new RangeError('An involution eigenspace requires positive integral rank');
  }
  const block = Object.freeze({ rank: input.rank, unipotentLabel: input.unipotentLabel });
  const choice = symplecticBlockClass(input.rank, 1, 0, {
    characteristic: 0,
    label: input.unipotentLabel,
  });
  const [geometric, component] = choice.provider.rationalClasses[choice.column];
  const support = choice.provider.geometricClasses[geometric];
  const length = support.partition.length;
  const rank = 2 * input.rank - length;
  const value = new LaurentPolynomial(
    [support.componentCharacters[0][component]],
    Math.floor(length / 2),
  );
  let E = ZERO,
    O = ZERO;
  if (rank % 2 === 0) {
    E = value;
  } else {
    O = value;
  }
  return Object.freeze({ block, choice, geometric, component, length, E, O });
}

function lineCount(length: number): LaurentPolynomial {
  return new LaurentPolynomial(Array<bigint>(length).fill(1n));
}

function reflectionValue(length: number): LaurentPolynomial {
  return new LaurentPolynomial(Array.from({ length }, (_, i) => (i % 2 === 1 ? 1n : 0n)));
}

/** Four normalized symbols in special, unsigned-standard, coordinate-sign, nonuniform order. */
export function involutionFourSymbols(rank: number): readonly ClassicalSymbol[] {
  return Object.freeze([
    new ClassicalSymbol([[0, rank], [1]]),
    new ClassicalSymbol([[1, rank], [0]]),
    new ClassicalSymbol([[0, 1], [rank]]),
    new ClassicalSymbol([[0, 1, rank], []]),
  ]);
}

/** Exact closed almost-character values for every odd field and every rational unipotent pair. */
export function involutionFourAlmost(
  plus: InvolutionBlockData,
  minus: InvolutionBlockData,
): readonly LaurentPolynomial[] {
  const A = reflectionValue(plus.length).add(reflectionValue(minus.length));
  const B = lineCount(plus.length).add(lineCount(minus.length)).sub(1).sub(A);
  return Object.freeze([A, B, plus.E.mul(minus.E), q.mul(plus.O).mul(minus.O)]);
}
