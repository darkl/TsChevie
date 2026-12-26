import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { symbolicConstant, symbolicFrobenius } from '../../symbolic/SymbolicElements.js';
import {
  elementProduct,
  expressionPower,
  immutableElement,
} from '../../symbolic/SymbolicElementArithmetic.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import {
  normalizedLinearBlocks,
  linearMatchingBlock,
  type NormalizedLinearBlock,
} from '../../symbolic/signed-cycles/LinearBlocks.js';
import {
  nonSelfDualCycleConditions,
  type SignedCycleMatch,
} from '../../symbolic/signed-cycles/SignedCycleData.js';
import {
  signedBlockMatches,
  type SignedMatchingBlock,
  type RelativeSignedCycle,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import {
  orthogonalWittSign,
  selectOrthogonalBlock,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { OrthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import { orthogonalTorusOrientation } from '../orthogonal/OrthogonalCharacterTori.js';
import { traceBlock } from '../orthogonal/OrthogonalTraceMatches.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import { outerClassData } from '../full-orthogonal/OuterClasses.js';
import type { OddFieldData } from '../full-orthogonal/OuterTypes.js';
import type {
  GOClass,
  GSOSquareClass,
  GSONonsquareClass,
  GONonsquareOuterClass,
} from './GSOTypes.js';

/** Retain every original eigenvalue constraint, including those on merged representatives.
 * The rational class displayed on the expression uses the normalized primary list. */
export function gsoClassElements(
  parameter: GSOSquareClass | GSONonsquareClass,
): readonly SymbolicElement[] {
  let cycles;
  if (parameter.kind === 'square') {
    cycles = parameter.orthogonal.cycles;
  } else {
    cycles = parameter.cycles;
  }
  return Object.freeze([
    immutableElement(parameter.multiplier),
    immutableElement(parameter.scalarRoot),
    ...cycles.map((cycle) => immutableElement(cycle.element)),
  ]);
}

type SquareOuterClass = Extract<GOClass, { kind: 'square-outer' }>;

/** Retain the chosen rational root, with the same scalar condition on either component. */
export function squareScalars(parameter: GSOSquareClass | SquareOuterClass): {
  readonly mu: SymbolicElement;
  readonly c: SymbolicElement;
  readonly condition: SymbolicClassCondition;
} {
  const mu = immutableElement(parameter.multiplier);
  const c = immutableElement(parameter.scalarRoot);
  if (mu.field.degree !== 1 || c.field.degree !== 1) {
    throw new RangeError('Square GO data need a base-field multiplier and scalar root');
  }
  const h = parameter.orthogonal;
  if (parameter.kind === 'square') {
    if (h.kind !== 'even-orthogonal' || ('characteristic' in h && h.characteristic === 2)) {
      throw new RangeError('Square GSO data require an odd-q even SO class');
    }
  } else if (h.kind !== 'odd-field') {
    throw new RangeError('Expected odd-field outer class data');
  }

  const condition = Object.freeze({
    kind: 'equal' as const,
    left: expressionPower(c.expression, 2),
    right: mu.expression,
  });
  return { mu, c, condition };
}

/** Normalize the outer isometry and the scalar in g=c h, including on induced zero rows. */
export function squareOuterClass(
  domain: OrthogonalCharacterDomain,
  parameter: SquareOuterClass,
): {
  readonly parameter: SquareOuterClass;
  readonly conditions: readonly SymbolicClassCondition[];
  readonly elements: readonly SymbolicElement[];
  readonly isometry: OddFieldData;
} {
  const { mu, c, condition } = squareScalars(parameter);
  const validator = outerClassData(domain, parameter.orthogonal);
  if (!('plus' in validator)) {
    throw new RangeError('Expected odd-field outer class data');
  }
  const normalized: SquareOuterClass = Object.freeze({
    kind: 'square-outer',
    multiplier: mu,
    scalarRoot: c,
    orthogonal: validator.parameter,
  });
  const conditions = Object.freeze([...validator.conditions, condition]);
  const elements = Object.freeze([mu, c, ...validator.elements]);

  return { parameter: normalized, conditions, elements, isometry: validator };
}

/** Certified return-field local class, with the two roots in their marked order. */
export interface ReturnClass {
  readonly parameter: GSONonsquareClass;
  readonly conditions: readonly SymbolicClassCondition[];
  readonly elements: readonly SymbolicElement[];
  readonly linear: readonly SignedMatchingBlock[];
  readonly exchanged: OrthogonalBlockChoice | undefined;
}

/** Signed primary normalization and field constraints shared by both GO components. */
export interface NonsquarePrimaryData {
  readonly mu: SymbolicElement;
  readonly c: SymbolicElement;
  readonly blocks: readonly NormalizedLinearBlock[];
  readonly elements: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
}

/** An immutable improper class retaining its normalized primaries and odd return label. */
export interface NonsquareOuterClassData {
  readonly parameter: GONonsquareOuterClass;
  readonly conditions: readonly SymbolicClassCondition[];
  readonly elements: readonly SymbolicElement[];
  readonly blocks: readonly NormalizedLinearBlock[];
  readonly exchanged: OrthogonalBlockChoice;
}

/** Base and quadratic field conditions common to both determinant components. */
export function nonsquarePrimaries(
  input: Pick<GSONonsquareClass, 'multiplier' | 'scalarRoot' | 'cycles'>,
  freeRank: number,
): NonsquarePrimaryData {
  const mu = immutableElement(input.multiplier),
    c = immutableElement(input.scalarRoot);
  if (mu.field.degree !== 1 || c.field.degree !== 2) {
    throw new RangeError('Select a base-field multiplier and a quadratic-field root');
  }
  const { blocks, elements } = normalizedLinearBlocks(input, freeRank, mu);
  const conditions: SymbolicClassCondition[] = [
    { kind: 'characteristic-not', prime: 2 },
    { kind: 'equal', left: expressionPower(c.expression, 2), right: mu.expression },
    {
      kind: 'equal',
      left: symbolicFrobenius(c).expression,
      right: elementProduct([symbolicConstant(-1), c]).expression,
    },
    ...nonSelfDualCycleConditions(blocks, mu),
  ];
  return {
    mu,
    c,
    blocks,
    elements: Object.freeze([...elements, c]),
    conditions: Object.freeze(conditions.map((condition) => Object.freeze(condition))),
  };
}

/** Normalize a nonsquare improper similitude and validate its native odd return label.
 * Both canonical extensions and Clifford-induced zeros use this class boundary. */
export function nonsquareOuterClass(
  rank: number,
  input: GONonsquareOuterClass,
): NonsquareOuterClassData {
  const r = input.exchanged?.rank;
  if (!Number.isSafeInteger(r) || r < 0 || 2 * r + 1 > rank || 'form' in input.exchanged) {
    throw new RangeError('An outer nonsquare similitude requires a return space of dimension 2r+1');
  }
  const { mu, c, blocks, conditions, elements } = nonsquarePrimaries(input, rank - (2 * r + 1));
  const exchanged = selectOrthogonalBlock(r, input.exchanged.unipotentLabel);
  return Object.freeze({
    parameter: Object.freeze({
      multiplier: mu,
      scalarRoot: c,
      cycles: blocks,
      exchanged: Object.freeze({ ...input.exchanged }),
    }),
    conditions,
    elements,
    blocks,
    exchanged,
  });
}

/** Verify a marked proper similitude, including the return Witt form. */
export function nonsquareClass(
  domain: OrthogonalCharacterDomain,
  input: GSONonsquareClass,
): ReturnClass {
  if (input.orientation !== 'even' && input.orientation !== 'odd') {
    throw new RangeError('Select a marked GSO orientation');
  }
  const block = input.exchanged;
  let exchanged;
  if (block) {
    if (
      !Number.isSafeInteger(block.rank) ||
      block.rank < 1 ||
      block.rank * 2 > domain.rank ||
      (block.form !== 'split' && block.form !== 'nonsplit')
    ) {
      throw new RangeError('An exchanged GSO block requires its return rank and Witt form');
    }
    exchanged = selectOrthogonalBlock(block.rank, block.unipotentLabel, block.form);
  }
  const { mu, c, blocks, conditions, elements } = nonsquarePrimaries(
    input,
    domain.rank - 2 * (block?.rank ?? 0),
  );
  if ((orthogonalWittSign(blocks, exchanged) === -1) !== (domain.form === 'nonsplit')) {
    throw new RangeError('The primary Witt signs must match the ambient GSO form');
  }
  return {
    parameter: Object.freeze({
      ...input,
      ...(block && { exchanged: Object.freeze({ ...block }) }),
      cycles: blocks,
      multiplier: mu,
      scalarRoot: c,
    }),
    conditions,
    elements,
    linear: blocks.map((b) => linearMatchingBlock(b, mu)),
    exchanged,
  };
}

/** One turn exchanges c and −c. Two turns act on a single orthogonal group over F_(q²). */
export function exchangedBlock(
  block: OrthogonalBlockChoice,
  c: SymbolicElement,
  height: number,
): SignedMatchingBlock {
  const local = traceBlock(block, 1, height);
  return {
    ...local,
    phases: [c, elementProduct([symbolicConstant(-1), c])],
    relativeCycle(torus: RelativeSignedCycle) {
      if (torus.length % 2 !== 0) {
        return undefined;
      }
      return { length: torus.length / 2, sign: torus.sign };
    },
    phaseIsOdd(torus: RelativeSignedCycle, variant: number) {
      // Moving the start across a negative wrap reverses exactly one hyperbolic pair.
      return variant === 1 && torus.sign === -1;
    },
    greenValue(cycles: readonly RelativeSignedCycle[]) {
      const g = local.greenValue(cycles);
      // Both return transports are proper in the ambient group.
      if ('direct' in g) {
        return integralLeviPolynomialPower(g.direct.add(g.reversed), 2);
      }
      return integralLeviPolynomialPower(g, 2);
    },
  };
}

/** Match a marked rational torus after removing the required cuspidal support. */
export function nonsquareMatches(
  data: ReturnClass,
  cycles: readonly EvenTorusCycle[],
  height: number,
  reverse: boolean,
  budget: number,
): readonly SignedCycleMatch[] {
  const { exchanged, parameter } = data;
  if (
    height !== 0 &&
    (!exchanged || exchanged.identity || 2 * exchanged.orbit.rank < height * height)
  ) {
    return [];
  }
  if (data.linear.length === 0 && cycles.some((c) => c.length % 2 !== 0)) {
    return [];
  }
  const blocks = [...data.linear];
  if (exchanged) {
    blocks.push(exchangedBlock(exchanged, parameter.scalarRoot, height));
  }
  const target = cycles.map((c) => ({ ...c, indices: [], oddFrame: false }));
  if (height !== 0) {
    return signedBlockMatches(blocks, target, budget);
  }
  return signedBlockMatches(
    blocks,
    target,
    budget,
    orthogonalTorusOrientation(parameter.orientation, reverse),
  );
}
