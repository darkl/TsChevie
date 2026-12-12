import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { SymplecticSelfDualBlock } from '../ConstrainedExpressionTypes.js';
import type { EigenvalueExpression } from '../ExpressionTypes.js';
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import {
  elementProduct,
  expressionKey,
  expressionPower,
  expressionProduct,
  immutableElement,
} from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicFrobenius } from '../SymbolicElements.js';
import {
  symbolicPowerRelationNormalizer,
  type SymbolicElementNormalizer,
  type SymbolicSubstitution,
} from '../SymbolicRelations.js';
import { symplecticBlockGreenValue } from './SymplecticBlockGreen.js';
import { selfDualUnipotentOrbit } from './SymplecticBlockClasses.js';
import type {
  SymplecticMatchingBlock,
  SymplecticRelativeCycle,
} from './SymplecticBlockMatching.js';
import type { TorusSignedCycle } from '../signed-cycles/SignedCycleMatching.js';

/** The named square root underlying a, -a or one of their Frobenius conjugates. */
function squareRootVariable(value: EigenvalueExpression): EigenvalueExpression | undefined {
  if (value.kind === 'eigenvalue') {
    return value;
  }
  if (value.kind === 'frobenius') {
    return squareRootVariable(value.value);
  }
  if (value.kind === 'product') {
    const factors = value.factors.filter((factor) => factor.kind !== 'constant');
    if (factors.length === 1) {
      return squareRootVariable(factors[0]);
    }
  }
  return undefined;
}

/** Normalize declared square-root relations while retaining every original field and norm. */
function selfDualNormalizer(
  inputs: readonly SymplecticSelfDualBlock[],
  mu: SymbolicElement,
): SymbolicElementNormalizer {
  const rules = new Map<string, SymbolicElementNormalizer>();
  for (const input of inputs) {
    const variable = squareRootVariable(input.element.expression);
    if (variable === undefined) {
      continue;
    }
    const substitutions: SymbolicSubstitution[] = [];
    if (input.element.field.degree === 2) {
      substitutions.push({
        value: { kind: 'frobenius' as const, value: variable, power: 1 },
        equals: expressionProduct([symbolicConstant(-1).expression, variable]),
      });
    }
    rules.set(
      expressionKey(variable),
      symbolicPowerRelationNormalizer(variable, 2, mu.expression, substitutions),
    );
  }
  return (input) => {
    let value = input;
    for (const rule of rules.values()) {
      value = rule(value);
    }
    return value;
  };
}

/**
 * A degree-one root of a^2=mu gives Sp_(2r)(q). A degree-two root outside
 * F_q gives two exchanged geometric factors and Sp_(2r)(q^2). Reciprocal
 * orientation fixes the eigenvalue, so a phase occurs once, rather than twice.
 */
export function selfDualBlockData(
  inputs: readonly SymplecticSelfDualBlock[],
  mu: SymbolicElement,
  rank: number,
  similitude: boolean,
) {
  const supplied = inputs;
  if (!Array.isArray(supplied)) {
    throw new RangeError('Self-dual blocks must be an array');
  }
  const elements = inputs.map((input) => immutableElement(input.element));
  const normalize = selfDualNormalizer(inputs, mu);
  const blocks: SymplecticSelfDualBlock[] = [];
  let characteristic: 0 | 2 | undefined;
  for (const input of inputs) {
    if (input.unipotentClass !== undefined) {
      const branch = input.unipotentClass.characteristic;
      if (
        (branch !== 0 && branch !== 2) ||
        (characteristic !== undefined && characteristic !== branch)
      ) {
        throw new RangeError(
          'Named self-dual classes must share one characteristic branch, 0 or 2',
        );
      }
      characteristic = branch;
    }
  }
  const indices = new Map<string, number>();
  let total = 0;
  for (const [index, input] of inputs.entries()) {
    const element = elements[index];
    const degree = element.field.degree;
    if (!Number.isSafeInteger(input.rank) || input.rank < 1 || (degree !== 1 && degree !== 2)) {
      throw new RangeError(
        'A self-dual block requires positive integral rank and field degree one or two',
      );
    }
    if ('unipotentPartition' in input || 'unipotent' in input) {
      throw new RangeError('Select an exact rational unipotentClass on each self-dual block');
    }
    if (degree === 2 && mu.expression.kind === 'constant' && mu.expression.value === 1) {
      throw new RangeError('An exchanged self-dual block requires a nonsquare multiplier');
    }
    total += degree * input.rank;
    if (total > rank) {
      throw new RangeError('The self-dual block ranks exceed the defining rank');
    }
    const first = normalize(element);
    let phases = [first];
    if (degree === 2) {
      phases = [first, elementProduct([symbolicConstant(-1), first])];
    }
    const key = JSON.stringify([
      degree,
      phases.map((phase) => expressionKey(phase.expression)).sort(),
    ]);
    const previous = indices.get(key);
    if (previous === undefined) {
      indices.set(key, blocks.length);
      let selection: Pick<SymplecticSelfDualBlock, 'unipotentClass'> = {};
      if (input.unipotentClass !== undefined) {
        selection = { unipotentClass: Object.freeze({ ...input.unipotentClass }) };
      }
      blocks.push(Object.freeze({ rank: input.rank, element, ...selection }));
    } else {
      if (input.unipotentClass !== undefined || blocks[previous].unipotentClass !== undefined) {
        throw new RangeError(
          'Select one complete self-dual block per eigenvalue orbit for named unipotence',
        );
      }
      blocks[previous] = Object.freeze({
        ...blocks[previous],
        rank: blocks[previous].rank + input.rank,
      });
    }
  }

  const count = blocks.reduce((sum, block) => sum + block.element.field.degree, 0);
  if (count > 2) {
    throw new RangeError('A multiplier permits at most two distinct self-dual eigenvalues');
  }
  const conditions: SymbolicClassCondition[] = [];
  const recorded = new Set<string>();
  const add = (condition: SymbolicClassCondition): void => {
    const key = JSON.stringify(condition);
    if (!recorded.has(key)) {
      recorded.add(key);
      conditions.push(Object.freeze(condition));
    }
  };
  if (characteristic === 2 && count === 2) {
    throw new RangeError('Distinct self-dual eigenvalues require odd characteristic');
  }
  if (count === 2 || characteristic === 0) {
    add({ kind: 'characteristic-not', prime: 2 });
  } else if (characteristic === 2) {
    add({ kind: 'characteristic-is', prime: 2 });
  }
  for (const block of blocks) {
    const a = block.element;
    add({ kind: 'equal', left: expressionPower(a.expression, 2), right: mu.expression });
    if (a.field.degree === 2) {
      add({ kind: 'not-equal', left: a.expression, right: symbolicFrobenius(a).expression });
      add({
        kind: 'equal',
        left: Object.freeze({ kind: 'norm', value: a.expression, fromDegree: 2, toDegree: 1 }),
        right: expressionProduct([symbolicConstant(-1).expression, mu.expression]),
      });
    }
  }
  if (blocks.length === 2) {
    add({
      kind: 'not-equal',
      left: normalize(blocks[0].element).expression,
      right: normalize(blocks[1].element).expression,
    });
  }

  let classData: ReturnType<typeof selfDualUnipotentOrbit> | undefined;
  if (characteristic !== undefined) {
    classData = selfDualUnipotentOrbit(blocks, characteristic, similitude);
  }
  const matching: SymplecticMatchingBlock[] = blocks.map((block, index) => {
    const degree = block.element.field.degree;
    const first = normalize(block.element);
    let phases = [first];
    if (degree === 2) {
      phases = [first, elementProduct([symbolicConstant(-1), first])];
    }
    return Object.freeze({
      capacity: block.rank,
      phases: Object.freeze(phases),
      relativeCycle(torus: TorusSignedCycle): SymplecticRelativeCycle | undefined {
        if (torus.length % degree !== 0) {
          return undefined;
        }
        return { length: torus.length / degree, sign: torus.sign };
      },
      greenValue(cycles: readonly SymplecticRelativeCycle[]): LaurentPolynomial {
        return symplecticBlockGreenValue(block.rank, degree, classData?.classes[index], cycles);
      },
    });
  });
  return {
    blocks: Object.freeze(blocks),
    matching: Object.freeze(matching),
    conditions: Object.freeze(conditions),
    elements: Object.freeze(elements),
    rank: total,
    unipotentOrbit: classData?.orbit,
  };
}
