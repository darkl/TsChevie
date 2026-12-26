import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { unipotentCharacters } from '../../../../UnipotentCharacters.js';
import { polynomialCombination } from '../../../../green/GreenKernel.js';
import { integralLeviPolynomialPower } from '../../../../levi/shared/LeviCharacters.js';
import {
  bipartitions,
  type Bipartition,
  type SymbolRows,
} from '../../../../classical/characters/ClassicalSymbols.js';
import {
  integerPartitions,
  partitionCentralizer,
} from '../../../../classical/characters/SymmetricCharacters.js';
import { signedCharacter } from '../../../../classical/characters/SignedCharacters.js';
import { linearMatchingBlock } from '../../../symbolic/signed-cycles/LinearBlocks.js';
import type { RelativeSignedCycle } from '../../../symbolic/signed-cycles/SignedBlockMatching.js';
import { symbolFourier } from '../../ClassicalSymbolExpansion.js';
import type { OrthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
import { markedSymbol } from '../../orthogonal/OrthogonalPairedExpansion.js';
import { traceBlock } from '../../orthogonal/OrthogonalTraceMatches.js';
import type { NonsquareOuterClassData } from '../GSOClass.js';
import type { GOUnipotentCharacter } from '../GSOTypes.js';

interface LocalTerm {
  readonly cycles: Bipartition;
  readonly coefficient: LaurentPolynomial;
  readonly denominator: bigint;
}

/** Native unipotent degree and marked Fourier input of a graph-invariant GO row. */
export interface GOOuterUnipotentData {
  readonly rows: SymbolRows;
  readonly degree: ValuePolynomial;
}

/** Select a native single-symbol row and reject graph-noninvariant degenerate symbols. */
export function goOuterUnipotentData(
  domain: OrthogonalCharacterDomain,
  character: GOUnipotentCharacter,
): GOOuterUnipotentData {
  const index = character.characterIndex;
  if (!Number.isSafeInteger(index) || index < 0) {
    throw new RangeError('Select a native unipotent character index in the vector Witt form');
  }
  const input = domain.coset ?? domain.group;
  const record = unipotentCharacters(input).characters[index];
  if (record === undefined) {
    throw new RangeError('Invalid native orthogonal unipotent character index');
  }
  const symbol = markedSymbol({
    rank: domain.rank,
    form: domain.form,
    characterIndex: index,
  });
  if (symbol.degenerate) {
    throw new RangeError('A degenerate unipotent symbol requires GO Clifford induction');
  }
  return { rows: symbol.rows, degree: record.degree };
}

function signedCycles(pair: Bipartition): readonly RelativeSignedCycle[] {
  return [
    ...pair[0].map((length) => ({ length, sign: 1 as const })),
    ...pair[1].map((length) => ({ length, sign: -1 as const })),
  ];
}

function concatenate(left: Bipartition, right: Bipartition): Bipartition {
  return [
    [...left[0], ...right[0]],
    [...left[1], ...right[1]],
  ];
}

// Fold the point allocation before averaging. Each return cycle has two
// starts and doubled ambient length, leaving z_B(x) in the denominator.
// A GL/U cycle has 2d starts, leaving the ordinary z(y). The native odd
// Green row supplies every rational mark without an orientation filter.
function localTerms(
  data: NonsquareOuterClassData,
  height: number,
  maximumTerms: number,
): readonly LocalTerm[] {
  const local = traceBlock(data.exchanged, 1, height);
  const terms: LocalTerm[] = [];
  for (const pair of bipartitions(local.capacity)) {
    const green = local.greenValue(signedCycles(pair));
    if ('direct' in green) {
      throw new Error('An odd orthogonal return must have one Green value');
    }
    const denominator =
      partitionCentralizer(pair[0]) *
      partitionCentralizer(pair[1]) *
      2n ** BigInt(pair[0].length + pair[1].length);
    terms.push({
      cycles: [pair[0].map((p) => 2 * p), pair[1].map((p) => 2 * p)],
      coefficient: integralLeviPolynomialPower(green, 2),
      denominator,
    });
    if (terms.length > maximumTerms) {
      throw new RangeError('Outer GO local expansion exceeds maximumTerms');
    }
  }

  let result = terms;
  for (const block of data.blocks) {
    const matching = linearMatchingBlock(block, data.parameter.multiplier);
    const factors: LocalTerm[] = [];
    for (const partition of integerPartitions(block.multiplicity)) {
      const relative = partition.map((length) => ({
        length,
        sign: (block.sign ** length) as 1 | -1,
      }));
      const green = matching.greenValue(relative);
      if ('direct' in green) {
        throw new Error('A linear primary must have one Green value');
      }
      factors.push({
        cycles: [
          relative.filter((c) => c.sign === 1).map((c) => block.length * c.length),
          relative.filter((c) => c.sign === -1).map((c) => block.length * c.length),
        ],
        coefficient: green,
        denominator: partitionCentralizer(partition),
      });
    }
    if (result.length * factors.length > maximumTerms) {
      throw new RangeError('Outer GO local expansion exceeds maximumTerms');
    }
    const next: LocalTerm[] = [];
    for (const first of result) {
      for (const factor of factors) {
        next.push({
          cycles: concatenate(first.cycles, factor.cycles),
          coefficient: first.coefficient.mul(factor.coefficient),
          denominator: first.denominator * factor.denominator,
        });
      }
    }
    result = next;
  }
  return result;
}

/** Equation (2) of docs/orthogonal-outer-exchange.md, retaining exact Fourier coefficients.
 * The positive extension is fixed by its ordered O restriction at every odd field. */
export function goOuterUnipotentTrace(
  rows: SymbolRows,
  form: 'split' | 'nonsplit',
  data: NonsquareOuterClassData,
  budget: number,
): ValuePolynomial {
  const capacity = 2 * data.exchanged.orbit.rank + 1;
  const local = new Map<number, readonly LocalTerm[]>();
  const values: (readonly [ValuePolynomial, Rational])[] = [];
  const epsilon =
    (1 - 2 * Number(form === 'nonsplit')) *
    data.blocks.reduce((sign, block) => sign * block.sign ** block.multiplicity, 1);
  let count = 0;
  for (const column of symbolFourier(rows, true, budget)) {
    const h = column.h;
    if (h < 1 || h % 2 === 0 || h * h > capacity || (h > 1 && data.exchanged.identity)) {
      continue;
    }
    let terms = local.get(h);
    if (terms === undefined) {
      terms = localTerms(data, h, budget);
      local.set(h, terms);
    }
    const weight = column.weight.mul(2 * epsilon ** ((h - 1) / 2));
    for (const term of terms) {
      if (++count > budget) {
        throw new RangeError('Outer GO Fourier evaluation exceeds maximumTerms');
      }
      const trace = signedCharacter(column.pair, term.cycles);
      if (trace !== 0n && !term.coefficient.isZero) {
        values.push([term.coefficient, weight.mul(new Rational(trace, term.denominator))]);
      }
    }
  }
  return polynomialCombination(values);
}
