import { symplecticCoreValues } from '../odd-symplectic/CoreValues.js';
import type { SymplecticSelfDualBlock } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import type { UnipotentCharacterParameter } from '../../../UnipotentCharacterTypes.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import type { SymplecticSemisimpleClassData } from '../../symbolic/symplectic/SymplecticSemisimpleCycles.js';
import {
  elementPower,
  elementProduct,
  elementRecord,
  symbolicPointKey,
} from '../../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { reciprocalCyclePhases } from '../../symbolic/signed-cycles/SignedCycleMatching.js';
import type { PreparedSymplecticValueClass } from '../SymplecticValueForms.js';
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
import { valueProduct } from '../../../green/factorization/GreenPolynomials.js';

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
      readonly degree: number;
      readonly source: SymplecticSelfDualBlock;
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

/** Preserve primary partitions and the rational self-dual labels alongside the matcher. */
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
    if (!block.unipotentClass) {
      throw new Error('A normalized symplectic block must have a rational label');
    }
    result.push({
      kind: 'symplectic',
      size: block.rank,
      degree: block.element.field.degree,
      source: block,
      matching: data.matching[data.parameter.cycles.length + i],
    });
  }
  return Object.freeze(result.map((block) => Object.freeze(block)));
}

/** The inverse of squaring on the rational multiplier torus in characteristic two. */
export function evenMultiplierRoot(mu: SymbolicElement): SymbolicElement {
  return elementRecord(Object.freeze({ kind: 'even-square-root', value: mu.expression }), 1, [mu]);
}

/**
 * For even q, g maps to (g/c, mu) in Sp x F_q^*, where c^2 = mu.
 * Rescaling preserves the rational centralizers and all their unipotent labels.
 * Change only the matching phases, before taking any GL or U determinants.
 * The original class marks and constraints still govern specialization.
 */
export function ordinaryClassChart({ form, characteristic, data }: PreparedSymplecticValueClass): {
  readonly blocks: readonly EvenClassBlock[];
  readonly determinantMultiplier: SymbolicElement;
} {
  const blocks = evenClassBlocks(data);
  const mu = data.multiplier;
  if (characteristic !== 2 || !form.similitude) {
    return { blocks, determinantMultiplier: mu };
  }
  const one = symbolicConstant(1);
  let root = data.parameter.selfDualBlocks?.[0]?.element;
  if (mu.expression.kind === 'constant' && mu.expression.value === 1) {
    root = one;
  }
  root ??= evenMultiplierRoot(mu);
  const inverse = elementPower(root, -1);
  const normalized = blocks.map((block) => {
    let phases: readonly SymbolicElement[] = [one];
    if (block.kind === 'linear') {
      const cycle = block.matching.primary;
      if (cycle === undefined) {
        throw new Error('A linear matching block requires a marked signed primary');
      }
      const element = elementProduct([cycle.element, inverse]);
      phases = reciprocalCyclePhases({ ...cycle, element }, one);
    }
    return { ...block, matching: { ...block.matching, phases } };
  });
  return { blocks: normalized, determinantMultiplier: one };
}

/** Evaluate B_(M,K) B_(H,K)^T U_H for one partial torus allocation. */
function positionValue(
  rank: number,
  characterIndex: number,
  blocks: readonly EvenClassBlock[],
  remaining: readonly number[],
  cycles: readonly (readonly RelativeSignedCycle[])[],
): ValuePolynomial {
  const fixed = blocks.flatMap((block, i) => {
    if (block.kind !== 'symplectic' || remaining[i] === 0) {
      return [];
    }
    return [{ source: block.source, cycles: cycles[i], rank: block.degree * remaining[i] }];
  });
  const residual = fixed.reduce((sum, b) => sum + b.rank, 0);
  // The two local systems in a nonprincipal almost character are paired.
  // Retain this pairing until all the assigned torus cycles have been induced.
  let joint: readonly ValuePolynomial[] | undefined;
  if (fixed.length === 2 || fixed[0]?.source.element.field.degree === 2) {
    joint = symplecticCoreValues(
      residual,
      fixed.map((b) => b.source),
      0,
      fixed.map((b) => b.cycles),
    );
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
    const values: ValuePolynomial[] = [];
    if (joint !== undefined) {
      values.push(joint[spIndex]);
    }
    for (const [i, block] of blocks.entries()) {
      if (block.kind === 'symplectic') {
        if (remaining[i] === 0) {
          const green = block.matching.greenValue(cycles[i]);
          if ('reversed' in green) {
            throw new Error('Unexpected oriented symplectic Green value');
          }
          values.push(green);
        } else if (joint === undefined) {
          const choice = block.source.unipotentClass;
          if (!choice) {
            throw new Error('Missing rational Sp label');
          }
          values.push(
            localSymplecticInduction(
              block.size,
              remaining[i],
              spIndex,
              cycles[i],
              choice.label,
              choice.characteristic,
            ),
          );
        }
        continue;
      }
      let partition: readonly number[] = [];
      if (remaining[i] > 0) {
        const parameter = parameters[at++];
        if (parameter.kind !== 'partition') {
          throw new Error('A residual linear factor requires its partition');
        }
        partition = parameter.parts;
      }
      values.push(
        localLinearInduction(block.degree, block.sign, block.partition, partition, cycles[i]),
      );
    }
    terms.push([valueProduct(values), multiplicity]);
  }
  return polynomialCombination(terms);
}

/**
 * Match only the inducing torus coordinates. Unused primary multiplicities form
 * the residual rational Levi; connectedness gives one position for each
 * such point and leftover spectrum. No binomial factor labels identical copies.
 */
export function evenMixedPositions(
  blocks: readonly EvenClassBlock[],
  target: readonly EvenTorusCycle[],
  residualRank: number,
  characterIndex: number,
  maximumTerms: number,
): readonly EvenMixedPosition[] {
  return mixedTorusPositions(blocks, target, residualRank, maximumTerms, (remaining, cycles) =>
    positionValue(residualRank, characterIndex, blocks, remaining, cycles),
  );
}

/** Match signed positions once, then evaluate the residual rational blocks in the chosen local series. */
export function mixedTorusPositions(
  blocks: readonly Pick<EvenClassBlock, 'size' | 'degree' | 'matching'>[],
  target: readonly EvenTorusCycle[],
  residualRank: number,
  maximumTerms: number,
  local: (
    remaining: readonly number[],
    cycles: readonly (readonly RelativeSignedCycle[])[],
  ) => ValuePolynomial,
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
        coefficient = local(remaining, cycles);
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
