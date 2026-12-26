import { ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { linearCentralizerOrder } from '../../GeneralLinearClasses.js';
import { orthogonalFactorOrder } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { nonSelfDualCycleConditions } from '../../symbolic/signed-cycles/SignedCycleData.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import type { HalfSpinObstruction } from '../assembly/HalfSpinLevi.js';
import { chainCounts, orthogonalCentralizerDimension } from '../signed/OrdinaryFlags.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import type { SpinFieldResidue, SpinPacketOrbit } from '../spin-packets/PacketShape.js';
import { rationalVolumes, volumeKernels, type HalfSpinKernel } from './SpinCentre.js';
import { spinClassFrame, type SpinClassFibre, type SpinClassMarks } from './SpinClassFibre.js';
import {
  fusionOrbit,
  negationCases,
  negationTests,
  oppositeLift,
  oppositeProjection,
  reversalResidue,
  spinOrbitValues,
  type SpinFusionProjection,
  type SpinNegationCase,
  type SpinNegationTest,
  type SpinOppositeLift,
  type SpinOrbitOptions,
} from './SpinClassTransport.js';

/** Central translations of Spin. V₁=zV₀ and V₀²=z^n in dimension 2n. */
export type SpinCentralElement = '1' | 'z' | 'V0' | 'V1';

/** Relative coordinates in the two frames over g and −g. The two
 * obstruction bits belong to a selected Levi position, independently of the frame. */
export interface SpinFusionMarks extends SpinClassMarks {
  /** 0 for g, 1 for the opposite frame, even when they are SO-conjugate. */
  readonly side: 0 | 1;
  readonly obstruction?: HalfSpinObstruction;
}

/** Central fusion in a finite image of the rational Spin group. */
export interface SpinQuotientFusion {
  readonly kernel: readonly SpinCentralElement[];
  /** Kernel elements preserving a Spin class. This subgroup is common to all listed orbits. */
  readonly stabilizer: readonly SpinCentralElement[];
  /** One orbit per image class, with zero-based indices in spinClasses. */
  readonly orbits: readonly (readonly number[])[];
  /** Common order of the centralizers in the image group. */
  readonly centralizerOrder: RationalLaurentPolynomial;
}

/** One symbolic alternative for the action of the rational centre. */
export interface SpinClassFusionBranch extends SpinNegationCase {
  /** Representatives in fibre order, followed by the opposite fibre if distinct. */
  readonly spinClasses: readonly SpinFusionMarks[];
  /** Individual lifts and their vector images before projective descent. */
  readonly spin: SpinQuotientFusion;
  readonly omega: SpinQuotientFusion;
  readonly projectiveOmega: SpinQuotientFusion;
  /** Quotients of rational Spin only, ordered by their weight lattices. */
  readonly halfSpin: readonly (HalfSpinKernel & SpinQuotientFusion)[];
  /** Locate a Spin class in either frame, identifying the two frames on a fixed branch.
   * @throws RangeError outside the rational Spin image or for invalid marks. */
  classIndex(marks: SpinFusionMarks): number;
}

/** Symbolic fusion of the Spin classes over one proper vector class and its central translates. */
export interface SpinClassFusion {
  readonly residue: SpinFieldResidue;
  readonly projection: SpinFusionProjection;
  /** The transported primaries, present exactly when −I belongs to Ω. */
  readonly opposite: SpinFusionProjection | undefined;
  /** V₀ transport in the ordinary evaluator’s reduced half-determinant convention. */
  readonly oppositeLift: SpinOppositeLift | undefined;
  /** Both frames have the same subgroup of changes of marks. */
  readonly fibre: SpinClassFibre;
  readonly soCentralizerOrder: LaurentPolynomial;
  readonly spinCentralizerOrder: RationalLaurentPolynomial;
  /** One entry per free primary, with the required quadratic sign on the return torus. */
  readonly orbits: readonly SpinPacketOrbit[];
  /** Primitive, distinct reciprocal orbits away from ±1. */
  readonly conditions: readonly SymbolicClassCondition[];
  /** Alternative tests for negating each free primary, indexed in orbits. */
  readonly matches: readonly (readonly SpinNegationTest[])[];
  readonly branches: readonly SpinClassFusionBranch[];
  /** Carry the signs between frames. This operation on marks preserves both
   * obstruction bits even on a geometric lift outside the rational Spin image.
   * @throws RangeError for invalid marks or an unavailable central translation. */
  translate(marks: SpinFusionMarks, element: SpinCentralElement): SpinFusionMarks;
  /** Select the branch at exact eigenvalue phases in turns, retaining the order polynomials.
   * @throws RangeError if the field, orbit or quadratic conditions fail. */
  specialize(options: SpinOrbitOptions): SpinClassFusionBranch;
}

// Primitive odd lengths give full O factors and even lengths give Sp.
// The radical contributes the difference of Lie dimensions.
function fixedOrder(block: SignedSpinFixed, minus: Sign): LaurentPolynomial {
  let order = ONE;
  let index = 0;
  for (const [length, multiplicity] of chainCounts(block.partition)) {
    const rank = Math.floor(multiplicity / 2);
    let form: SpinClassFibre['form'] | undefined;
    if (length % 2 !== 0) {
      const determinant = block.signs[index++];
      if (multiplicity % 2 === 0) {
        form = 'split';
        if (determinant !== minus ** rank) {
          form = 'nonsplit';
        }
      }
      order = order.mul(2);
    }
    order = order.mul(orthogonalFactorOrder(rank, form));
  }
  return order.shift(orthogonalCentralizerDimension(block.partition) - order.degree);
}

function centralizer(point: SpinFusionProjection, minus: Sign): LaurentPolynomial {
  let order = ONE;
  let determinantIndex = 1;
  for (const block of point.primary) {
    if ('eigenvalue' in block) {
      order = order.mul(fixedOrder(block, minus));
      if (block.signs.length > 0) {
        determinantIndex = 2;
      }
    } else {
      order = order.mul(linearCentralizerOrder(block, block.sign));
    }
  }
  return order.divExact(determinantIndex);
}

function frameAction(fibre: SpinClassFibre, volumes: boolean, comparison?: SpinClassMarks) {
  if (!volumes && comparison !== undefined) {
    throw new RangeError('A second reference requires a rational volume');
  }
  const change = comparison ?? { spinor: 1, lift: 1 };
  const spinor = checkedSign(change.spinor, 'Opposite spinor mark');
  const lift = checkedSign(change.lift, 'Opposite covering lift');
  const rank = fibre.dimension / 2;
  const halfSpin = volumes && volumeKernels(fibre.dimension).length > 0;

  function validate(marks: SpinFusionMarks): void {
    if (marks.side !== 0 && !(volumes && marks.side === 1)) {
      throw new RangeError('Select an available SO frame');
    }
    checkedSign(marks.lift, 'Covering lift');
    checkedSign(marks.spinor, 'Spinor mark');
    if (marks.obstruction !== undefined) {
      const { volume, kernel } = marks.obstruction;
      if (!halfSpin || (volume !== 0 && volume !== 1) || (kernel !== 0 && kernel !== 1)) {
        throw new RangeError('Use two binary obstruction marks on a half-spin quotient');
      }
    }
  }

  function translate(marks: SpinFusionMarks, element: SpinCentralElement): SpinFusionMarks {
    validate(marks);
    let { side, spinor: nextSpinor, lift: nextLift } = marks;
    if (element === 'V0' || element === 'V1') {
      if (!volumes) {
        throw new RangeError('Neither volume is rational on this field branch');
      }
      // V₀² contributes on the return, even with a changed reference.
      const parity = side * rank + Number(element === 'V1');
      nextLift = (nextLift * lift * (-1) ** parity) as Sign;
      nextSpinor = (nextSpinor * spinor) as Sign;
      side = (1 - side) as 0 | 1;
    } else if (element === 'z') {
      nextLift = -nextLift as Sign;
    } else if (element !== '1') {
      throw new RangeError('Unknown Spin central element');
    }

    const next = { side, spinor: nextSpinor, lift: nextLift };
    if (marks.obstruction === undefined) {
      return Object.freeze(next);
    }
    const { volume, kernel } = marks.obstruction;
    return Object.freeze({ ...next, obstruction: Object.freeze({ volume, kernel }) });
  }
  return { validate, translate, spinor, lift };
}

type Action = ReturnType<typeof frameAction>;

function fuseKernel(
  kernel: readonly SpinCentralElement[],
  classes: readonly SpinFusionMarks[],
  index: (marks: SpinFusionMarks) => number,
  translate: Action['translate'],
  order: RationalLaurentPolynomial,
): SpinQuotientFusion {
  const stabilizer = kernel.filter((k) => index(translate(classes[0], k)) === 0);
  const seen = new Set<number>();
  const orbits: (readonly number[])[] = [];
  for (const [i, member] of classes.entries()) {
    if (!seen.has(i)) {
      const orbit = new Set(kernel.map((k) => index(translate(member, k))));
      for (const j of orbit) {
        seen.add(j);
      }
      orbits.push(Object.freeze([...orbit].sort((a, b) => a - b)));
    }
  }
  // |C_(S/K)(xK)|=|C_S(x)| |Stab_K([x])| / |K|.
  const centralizerOrder = new RationalLaurentPolynomial(
    order.numerator.mul(stabilizer.length),
    order.denominator * BigInt(kernel.length),
  );
  return Object.freeze({
    kernel: Object.freeze(kernel),
    stabilizer: Object.freeze(stabilizer),
    orbits: Object.freeze(orbits),
    centralizerOrder,
  });
}

function fusionBranch(
  branch: SpinNegationCase,
  fibre: SpinClassFibre,
  action: Action,
  order: RationalLaurentPolynomial,
): SpinClassFusionBranch {
  const { kind, reversalResidues } = branch;
  const spinClasses: SpinFusionMarks[] = [];
  for (const side of [0, 1] as const) {
    if (side === 0 || kind === 'distinct') {
      for (const marks of fibre.representatives) {
        spinClasses.push(Object.freeze({ side, ...marks }));
      }
    }
  }

  // If matching fixed spaces contain odd chains, z already stabilizes
  // the class. Otherwise the signed Weyl comparison has parity
  // (n+R)/2 plus the chosen proper end.
  let correction = 1;
  if (kind === 'fixed' && fibre.orientation !== 'unique') {
    const exponent =
      fibre.dimension / 4 + reversalResidues[0] / 2 + Number(fibre.orientation === 'odd');
    correction = (-1) ** exponent;
  }

  function classIndex(marks: SpinFusionMarks): number {
    action.validate(marks);
    if (marks.obstruction?.volume === 1) {
      throw new RangeError('A nonlifting half-spin class lies outside the rational Spin image');
    }
    if (marks.side === 0) {
      return fibre.classIndex(marks);
    }
    if (kind === 'distinct') {
      return fibre.representatives.length + fibre.classIndex(marks);
    }
    return fibre.classIndex({
      spinor: (marks.spinor * action.spinor) as Sign,
      lift: (marks.lift * action.lift * correction) as Sign,
    });
  }

  const quotient = (kernel: readonly SpinCentralElement[]) =>
    fuseKernel(kernel, spinClasses, classIndex, action.translate, order);
  const centre: SpinCentralElement[] = ['1', 'z'];
  const halfSpin: (HalfSpinKernel & SpinQuotientFusion)[] = [];
  if (kind !== 'no-volume') {
    centre.push('V0', 'V1');
    const names = ['V0', 'V1'] as const;
    for (const kernel of volumeKernels(fibre.dimension)) {
      const volume = names[kernel.volumeIndex];
      halfSpin.push(Object.freeze({ ...kernel, ...quotient(['1', volume]) }));
    }
  }
  return Object.freeze({
    ...branch,
    spinClasses: Object.freeze(spinClasses),
    classIndex,
    spin: quotient(['1']),
    omega: quotient(['1', 'z']),
    projectiveOmega: quotient(centre),
    halfSpin: Object.freeze(halfSpin),
  });
}

/**
 * Fuse marked lifts above g and −g under the full rational centre and
 * each available half-spin kernel. All class indices are local to this union.
 * @param point Cayley primaries, with a symbolic eigenvalue on each free return and the SO end.
 * @param residue Odd field size modulo eight.
 * @param comparison Marks of V₀x relative to an independently chosen opposite reference.
 * The default opposite reference is V₀x itself.
 * @example
 * const a = {eigenvalue:1,partition:[3,1],signs:[1,1]} as const;
 * const f = spinClassFusion({primary:[a,{...a,eigenvalue:-1}]},3);
 * f.branches[0].projectiveOmega.stabilizer; // ['1','z','V0','V1']
 * @throws RangeError for incompatible marked primaries, opposite reference or residue.
 */
export function spinClassFusion(
  point: SpinFusionProjection,
  residue: SpinFieldResidue,
  comparison?: SpinClassMarks,
): SpinClassFusion {
  const {
    fibre,
    primary,
    free: orbits,
    fixed,
    minus,
  } = spinClassFrame(point, residue, fusionOrbit);
  const projection = Object.freeze({ primary, orientation: fibre.orientation });
  const volumes = rationalVolumes(fibre.dimension, fibre.form, residue);
  const action = frameAction(fibre, volumes, comparison);
  const conditions = nonSelfDualCycleConditions(
    orbits.map(({ degree, sign, element }) => ({ length: degree, sign, element })),
    symbolicConstant(1),
  );
  const domain = { residue, orbits, conditions };

  const soCentralizerOrder = centralizer(projection, minus);
  const ratio = fibre.centralizerRatio;
  const spinCentralizerOrder = new RationalLaurentPolynomial(
    soCentralizerOrder.mul(ratio.numerator),
    ratio.denominator,
  );

  let matches: SpinClassFusion['matches'] = Object.freeze([]);
  let opposite: SpinFusionProjection | undefined;
  let lift: SpinOppositeLift | undefined;
  if (volumes) {
    opposite = oppositeProjection(projection, minus);
    lift = oppositeLift(domain, fixed.get(-1), fibre);
    matches = negationTests(orbits, minus, residue);
  }

  const branches = Object.freeze(
    negationCases(fibre, fixed, orbits, matches, volumes).map((b) =>
      fusionBranch(b, fibre, action, spinCentralizerOrder),
    ),
  );
  return Object.freeze({
    ...domain,
    fibre,
    projection,
    opposite,
    oppositeLift: lift,
    soCentralizerOrder,
    spinCentralizerOrder,
    matches,
    branches,
    translate: action.translate,
    specialize(options: SpinOrbitOptions): SpinClassFusionBranch {
      const { q, values } = spinOrbitValues(domain, options);
      if (branches.length === 1) {
        return branches[0];
      }
      const r = reversalResidue(matches, q, values);
      if (r !== undefined) {
        const fixedBranch = branches.find((b) => b.reversalResidues.includes(r));
        if (fixedBranch) {
          return fixedBranch;
        }
      }
      return branches[branches.length - 1];
    },
  });
}
