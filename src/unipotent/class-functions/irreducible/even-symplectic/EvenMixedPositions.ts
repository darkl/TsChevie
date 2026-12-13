import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import type { UnipotentCharacterParameter } from '../../../UnipotentCharacterTypes.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import type { SymplecticSemisimpleClassData } from '../../symbolic/symplectic/SymplecticSemisimpleCycles.js';
import { symbolicPointKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type {
  RelativeSignedCycle,
  SignedMatchingBlock,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { EvenLeviFactor } from './EvenCharacterTypes.js';
import { evenSymplecticLevi, characterParameterKey } from './EvenLeviModels.js';
import {
  sourceParameters,
  localSymplecticInduction,
  localLinearInduction,
} from './EvenUnipotentInputs.js';
import { valueProduct } from './EvenPolynomials.js';

export type EvenClassBlock =
  | {
      readonly kind: 'linear';
      readonly size: number;
      readonly degree: number;
      readonly sign: 1 | -1;
      readonly partition: readonly number[];
      readonly matching: SignedMatchingBlock;
    }
  | {
      readonly kind: 'symplectic';
      readonly size: number;
      readonly degree: 1;
      readonly label: string;
      readonly matching: SignedMatchingBlock;
    };

export interface EvenTorusCycle extends RelativeSignedCycle {
  readonly factor: number;
  readonly relativeLength: number;
}

export interface EvenMixedPosition {
  readonly point: readonly SymbolicElement[];
  readonly coefficient: ValuePolynomial;
}

/** Preserve primary partitions and the rational unit-eigenspace label alongside the matcher. */
export function evenClassBlocks(data: SymplecticSemisimpleClassData): readonly EvenClassBlock[] {
  const result: EvenClassBlock[] = data.parameter.cycles.map((cycle, i) => ({
    kind: 'linear',
    size: cycle.multiplicity,
    degree: cycle.length,
    sign: cycle.sign,
    partition: cycle.unipotentPartition ?? Array<number>(cycle.multiplicity).fill(1),
    matching: data.matching[i],
  }));
  for (const [i, block] of (data.parameter.selfDualBlocks ?? []).entries()) {
    if (
      block.unipotentClass?.characteristic !== 2 ||
      block.element.expression.kind !== 'constant' ||
      block.element.expression.value !== 1
    ) {
      throw new RangeError(
        'Even Sp uses one unit-eigenvalue block with a characteristic-two rational label',
      );
    }
    result.push({
      kind: 'symplectic',
      size: block.rank,
      degree: 1,
      label: block.unipotentClass.label,
      matching: data.matching[data.parameter.cycles.length + i],
    });
  }
  return Object.freeze(result.map((block) => Object.freeze(block)));
}

/** Evaluate B_(M,K) B_(H,K)^T U_H for one partial torus allocation. */
function positionValue(
  rank: number,
  characterIndex: number,
  blocks: readonly EvenClassBlock[],
  remaining: readonly number[],
  cycles: readonly (readonly RelativeSignedCycle[])[],
): ValuePolynomial {
  const fixed = blocks.findIndex((block) => block.kind === 'symplectic');
  let residual = 0;
  if (fixed >= 0) {
    residual = remaining[fixed];
  }
  const linear: EvenLeviFactor[] = blocks.flatMap((block, i) => {
    if (block.kind !== 'linear' || remaining[i] === 0) {
      return [];
    }
    return [{ size: remaining[i], degree: block.degree, sign: block.sign }];
  });
  let rows = [1n];
  let table: ReturnType<typeof evenSymplecticLevi> | undefined;
  if (rank > 0) {
    table = evenSymplecticLevi(rank, residual, linear);
    rows = table.scalar.map((row) => row[characterIndex]);
  }
  const terms: (readonly [ValuePolynomial, bigint])[] = [];
  for (const [row, multiplicity] of rows.entries()) {
    if (multiplicity === 0n) {
      continue;
    }
    let parameters: readonly UnipotentCharacterParameter[] = [];
    if (table !== undefined) {
      parameters = sourceParameters(table, row);
    }
    let at = 0,
      spIndex = 0;
    if (residual > 0) {
      const key = characterParameterKey(parameters[at++]);
      spIndex = unipotentCharacters(rootdatum('sp', 2 * residual)).characters.findIndex(
        (c) => characterParameterKey(c.parameter) === key,
      );
      if (spIndex < 0) {
        throw new Error('A residual symplectic parameter lost its catalog index');
      }
    }
    const values = blocks.map((block, i) => {
      if (block.kind === 'symplectic') {
        return localSymplecticInduction(block.size, remaining[i], spIndex, cycles[i], block.label);
      }
      let partition: readonly number[] = [];
      if (remaining[i] > 0) {
        const parameter = parameters[at++];
        if (parameter.kind !== 'partition') {
          throw new Error('A residual linear factor requires its partition');
        }
        partition = parameter.parts;
      }
      return localLinearInduction(block.degree, block.sign, block.partition, partition, cycles[i]);
    });
    terms.push([valueProduct(values), multiplicity]);
  }
  return polynomialCombination(terms);
}

/**
 * Match only the inducing torus coordinates. Unused primary multiplicities form
 * the residual rational Levi; connectedness in p=2 gives one position for each
 * such point and leftover spectrum. No binomial factor labels identical copies.
 */
export function evenMixedPositions(
  blocks: readonly EvenClassBlock[],
  target: readonly EvenTorusCycle[],
  residualRank: number,
  characterIndex: number,
  maximumTerms: number,
): readonly EvenMixedPosition[] {
  const remaining = blocks.map((block) => block.size);
  const cycles = blocks.map((): RelativeSignedCycle[] => []);
  const point: SymbolicElement[] = [];
  const result = new Map<string, EvenMixedPosition>();
  const coefficients = new Map<string, ValuePolynomial>();
  const visit = (position: number): void => {
    if (position === target.length) {
      if (blocks.reduce((sum, block, i) => sum + block.degree * remaining[i], 0) !== residualRank) {
        return;
      }
      const key = symbolicPointKey(point);
      if (result.has(key)) {
        return;
      }
      if (result.size >= maximumTerms) {
        throw new RangeError('Mixed character positions exceed maximumTerms');
      }
      const allocation = JSON.stringify([remaining, cycles]);
      let coefficient = coefficients.get(allocation);
      if (coefficient === undefined) {
        coefficient = positionValue(residualRank, characterIndex, blocks, remaining, cycles);
        coefficients.set(allocation, coefficient);
      }
      if (!coefficient.isZero) {
        result.set(key, Object.freeze({ point: Object.freeze([...point]), coefficient }));
      }
      return;
    }
    for (const [i, block] of blocks.entries()) {
      const relative = block.matching.relativeCycle({
        ...target[position],
        indices: [],
        oddFrame: false,
      });
      if (relative === undefined || relative.length > remaining[i]) {
        continue;
      }
      remaining[i] -= relative.length;
      cycles[i].push(relative);
      for (const phase of block.matching.phases) {
        point[position] = phase;
        visit(position + 1);
      }
      cycles[i].pop();
      remaining[i] += relative.length;
    }
  };
  visit(0);
  return Object.freeze([...result.values()]);
}
