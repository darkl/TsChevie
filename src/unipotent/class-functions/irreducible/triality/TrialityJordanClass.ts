import { smithNormalForm } from '../../../../algebra/IntegerLattice.js';
import { identity } from '../../../../algebra/Matrix.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { unipotentClasses, type UnipotentClasses } from '../../../green/UnipotentClasses.js';
import type { DeligneLusztigUnipotentClass } from '../../DeligneLusztigMixedTypes.js';
import { symbolicConstant, symbolicFrobenius } from '../../symbolic/SymbolicElements.js';
import {
  elementPower,
  elementProduct,
  immutableElement,
} from '../../symbolic/SymbolicElementArithmetic.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import { ownedTrialityTorus, trialityDomainInput } from './TrialityToralDomain.js';

/** Supplied semisimple root stratum and one native rational unipotent mark; q remains formal. */
export interface TrialityJordanClassParameter {
  readonly torus: RootDatumSubcoset;
  /** One multiplicative coordinate per original integral X basis vector. */
  readonly coordinates: readonly SymbolicElement[];
  /** Ambient root indices generating the complete vanishing-root subsystem. */
  readonly centralizerRoots: readonly number[];
  /** 0 selects odd characteristic; a prime selects that characteristic exactly. */
  readonly characteristic: number;
  /** Exact native rational unipotent label in the embedded centralizer. */
  readonly label: string;
}

/** Evaluate an original integral character row, retaining all symbolic field assumptions. */
export function trialityWeightValue(
  weight: readonly number[],
  point: readonly SymbolicElement[],
): SymbolicElement {
  return elementProduct(point.map((x, i) => elementPower(x, weight[i])));
}

/** Retain exact qF-fixity, the full vanishing-root pattern and a characteristic branch. */
export function trialityJordanConditions(
  input: RootDatumCoset,
  torus: RootDatumSubcoset,
  point: readonly SymbolicElement[],
  rootInclusion: readonly number[],
  characteristic: number,
): readonly SymbolicClassCondition[] {
  const one = symbolicConstant(1).expression;
  const conditions: SymbolicClassCondition[] = [];
  if (characteristic === 0) {
    conditions.push({ kind: 'characteristic-not', prime: 2 });
  } else {
    conditions.push({ kind: 'characteristic-is', prime: characteristic });
  }
  for (const [i, row] of torus.F.entries()) {
    conditions.push({
      kind: 'equal',
      left: symbolicFrobenius(trialityWeightValue(row, point)).expression,
      right: point[i].expression,
    });
  }
  for (const [i, root] of input.W.roots.slice(0, input.W.N).entries()) {
    let kind: 'equal' | 'not-equal' = 'not-equal';
    if (rootInclusion.includes(i)) {
      kind = 'equal';
    }
    conditions.push({ kind, left: trialityWeightValue(root, point).expression, right: one });
  }
  return Object.freeze(conditions.map((c) => Object.freeze(c)));
}

/** Triality has no fixed points or H1 on the simply connected D4 center.
 * Centralizer components inject into that center equivariantly; hence no rational
 * components act on connected unipotent labels. The same statement holds in p=2
 * since the central isogeny is then radicial on geometric points. */
export function certifyRationalComponents(input: RootDatumCoset): void {
  const id = identity(4);
  const difference = id.map((_, i) => id[input.phi[i]].map((x, j) => x - id[i][j]));
  const smith = smithNormalForm([...input.W.cartan, ...difference]);
  if (smith.rank !== 4 || smith.diagonal.some((row, i) => i < 4 && row[i] !== 1n)) {
    throw new RangeError('Triality requires a trivial rational central-cover obstruction');
  }
}

/**
 * A q-symbolic rational Jordan class in triality, retaining its original lattice and Frobenius.
 * The first domain has a nonempty proper type-A centralizer with connected center and
 * trivial rational centralizer components. Native unipotent labels are then field-independent.
 * Root equalities, complementary root inequalities and rationality remain separate conditions.
 */
export class TrialityJordanClass {
  readonly kind = 'jordan' as const;
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly coordinates: readonly SymbolicElement[];
  /** Embedded connected centralizer; inputF retains the class torus action before normalization. */
  readonly centralizer: RootDatumSubcoset;
  readonly unipotentClasses: UnipotentClasses;
  /** Native rational mark and its original geometric/component indices. */
  readonly unipotentClass: DeligneLusztigUnipotentClass;
  readonly characteristic: number;
  /** Availability of the supplied class, independent of every character and torus intersection. */
  readonly conditions: readonly SymbolicClassCondition[];

  /**
   * Construct a marked supplied class without choosing a field size or evaluating its character.
   * @throws RangeError for a different owner, an unstable/incompatible subsystem, unsupported
   * component data, a non-type-A centralizer, or an unknown native unipotent label.
   */
  constructor(input: RootDatumCoset, parameter: TrialityJordanClassParameter) {
    trialityDomainInput(input);
    ownedTrialityTorus(input, parameter.torus);
    if (parameter.coordinates.length !== input.W.rank) {
      throw new RangeError('A Jordan point needs every original X coordinate');
    }
    const C = subspets(input, parameter.centralizerRoots, parameter.torus.twistWord);
    if (
      C.W.semisimpleRank === 0 ||
      C.W.semisimpleRank === input.W.semisimpleRank ||
      C.W.components.some((c) => c.type !== 'A') ||
      C.W.rootLattice.quotient.torsion.length !== 0
    ) {
      throw new RangeError(
        'This Jordan bridge requires a proper nonempty type-A centralizer with connected center',
      );
    }
    certifyRationalComponents(input);
    const uc = unipotentClasses(C, parameter.characteristic);
    const matches = uc.rationalClassNames.flatMap((label, index) =>
      label === parameter.label ? [index] : [],
    );
    if (matches.length !== 1) {
      throw new RangeError('Select one exact native rational unipotent label');
    }
    const index = matches[0];
    const [geometricIndex, componentIndex] = uc.rationalClasses[index];
    const point = Object.freeze(parameter.coordinates.map(immutableElement));
    const conditions = trialityJordanConditions(
      input,
      parameter.torus,
      point,
      C.rootInclusion,
      parameter.characteristic,
    );
    this.coset = input;
    this.torus = parameter.torus;
    this.coordinates = point;
    this.centralizer = C;
    this.unipotentClasses = uc;
    this.unipotentClass = Object.freeze({ label: parameter.label, geometricIndex, componentIndex });
    this.characteristic = parameter.characteristic;
    this.conditions = conditions;
    Object.freeze(this);
  }
}

/** Construct a marked rational triality Jordan class with symbolic availability conditions.
 * @throws RangeError outside the certified connected type-A centralizer domain. */
export function trialityJordanClass(
  input: RootDatumCoset,
  parameter: TrialityJordanClassParameter,
): TrialityJordanClass {
  return new TrialityJordanClass(input, parameter);
}
