import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { unipotentCharacters } from '../../../../UnipotentCharacters.js';
import { polynomialCombination } from '../../../../green/GreenKernel.js';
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
import type {
  RelativeSignedCycle,
  SignedMatchingBlock,
  SignedBlockAllocation,
} from '../../../symbolic/signed-cycles/SignedBlockMatching.js';
import { symbolFourier } from '../../ClassicalSymbolExpansion.js';
import type { OrthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
import { markedSymbol } from '../../orthogonal/OrthogonalPairedExpansion.js';
import { exchangedBlock, type NonsquareOuterClassData } from '../GSOClass.js';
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
  blocks: readonly SignedMatchingBlock[],
  maximumTerms: number,
  marked?: SignedBlockAllocation,
): readonly LocalTerm[] {
  const local = blocks[0];
  const terms: LocalTerm[] = [];
  for (const pair of bipartitions(marked?.remaining[0] ?? local.capacity)) {
    const green = local.greenValue([...(marked?.cycles[0] ?? []), ...signedCycles(pair)]);
    if ('direct' in green) {
      throw new Error('An odd orthogonal return must have one Green value');
    }
    const denominator =
      partitionCentralizer(pair[0]) *
      partitionCentralizer(pair[1]) *
      2n ** BigInt(pair[0].length + pair[1].length);
    terms.push({
      cycles: [pair[0].map((p) => 2 * p), pair[1].map((p) => 2 * p)],
      coefficient: green,
      denominator,
    });
    if (terms.length > maximumTerms) {
      throw new RangeError('Outer GO local expansion exceeds maximumTerms');
    }
  }

  let result = terms;
  for (let i = 1; i < blocks.length; i++) {
    const matching = blocks[i];
    const block = matching.primary;
    if (block === undefined) {
      throw new Error('Expected a linear primary after the return');
    }
    const factors: LocalTerm[] = [];
    for (const partition of integerPartitions(marked?.remaining[i] ?? matching.capacity)) {
      const relative = partition.map((length) => ({
        length,
        sign: (block.sign ** length) as 1 | -1,
      }));
      const green = matching.greenValue([...(marked?.cycles[i] ?? []), ...relative]);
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

interface WeightedPair {
  readonly pair: Bipartition;
  readonly weight: Rational;
}

/** One odd-height average. Marked slots occupy block capacity and enter Green
 * functions, while only the remaining cycles enter the signed character. */
interface GOOuterAverage {
  readonly blocks: readonly SignedMatchingBlock[];
  trace(marked?: SignedBlockAllocation): ValuePolynomial;
}

/** Group the ordered Fourier columns by their common exchanged return block.
 * With no marked slots this is the single-symbol unipotent calculation. */
export function goOuterAverages(
  rows: SymbolRows,
  form: 'split' | 'nonsplit',
  data: NonsquareOuterClassData,
  budget: number,
): readonly GOOuterAverage[] {
  const capacity = 2 * data.exchanged.orbit.rank + 1;
  const groups = new Map<number, WeightedPair[]>();
  const epsilon =
    (1 - 2 * Number(form === 'nonsplit')) *
    data.blocks.reduce((sign, block) => sign * block.sign ** block.multiplicity, 1);
  for (const { h, pair, weight } of symbolFourier(rows, true, budget)) {
    if (h < 1 || h % 2 === 0 || h * h > capacity || (h > 1 && data.exchanged.identity)) {
      continue;
    }
    const group = groups.get(h) ?? [];
    group.push({ pair, weight: weight.mul(2 * epsilon ** ((h - 1) / 2)) });
    groups.set(h, group);
  }
  const linear = data.blocks.map((block) => linearMatchingBlock(block, data.parameter.multiplier));
  let count = 0;
  return Array.from(groups, ([height, columns]) => {
    const blocks = [exchangedBlock(data.exchanged, data.parameter.scalarRoot, height), ...linear];
    const cache = new Map<string, ValuePolynomial>();
    return {
      blocks,
      trace(marked?: SignedBlockAllocation): ValuePolynomial {
        const key = JSON.stringify(
          marked?.cycles.map((list) => list.map((c) => c.sign * c.length).sort((a, b) => a - b)) ??
            [],
        );
        const previous = cache.get(key);
        if (previous !== undefined) {
          return previous;
        }
        const values: (readonly [ValuePolynomial, Rational])[] = [];
        const terms = localTerms(blocks, budget, marked);
        for (const { pair, weight } of columns) {
          for (const term of terms) {
            if (++count > budget) {
              throw new RangeError('Outer GO Fourier evaluation exceeds maximumTerms');
            }
            const trace = signedCharacter(pair, term.cycles);
            if (trace !== 0n && !term.coefficient.isZero) {
              values.push([term.coefficient, weight.mul(new Rational(trace, term.denominator))]);
            }
          }
        }
        const value = polynomialCombination(values);
        cache.set(key, value);
        return value;
      },
    };
  });
}

/** Equation (2) of docs/orthogonal-outer-exchange.md, retaining exact Fourier coefficients.
 * The positive extension is fixed by its ordered O restriction at every odd field. */
export function goOuterUnipotentTrace(
  rows: SymbolRows,
  form: 'split' | 'nonsplit',
  data: NonsquareOuterClassData,
  budget: number,
): ValuePolynomial {
  const averages = goOuterAverages(rows, form, data, budget);
  return polynomialCombination(averages.map((average) => [average.trace(), 1]));
}
