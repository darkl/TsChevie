import { ONE, q, LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { projectiveTraceMultiplicity, type TraceClassCount } from './ProjectiveTraceCounts.js';
import { linearCentralizerOrder } from '../../GeneralLinearClasses.js';
import { symplecticBlockClass } from '../../symbolic/symplectic/SymplecticBlockClasses.js';
import type { SymplecticClassCatalog } from '../SymplecticClassCatalog.js';
import type { SymplecticClassInfo, SymplecticClassProfile } from '../SymplecticClassTypes.js';
import type { ProjectiveSymplecticJordanScalarAction } from './ProjectiveSymplecticJordanTypes.js';

function rootedKey(info: SymplecticClassInfo): string {
  const roots = ['plus', 'minus', 'exchanged', 'unique'];
  return JSON.stringify(
    info.profile.selfDual.map((block) => [
      roots.indexOf(block.root),
      block.rank,
      block.unipotentLabel,
    ]),
  );
}

/**
 * Negation exchanges the two square-root eigenspaces. Normalize that exchange
 * through GSp's single simultaneous similitude orbit, rather than identifying
 * the two factor labels independently. An unequal orbit has two profile types
 * and therefore contributes T classes, not T/2, to the scalar-order-one stratum.
 */
export function projectiveSymplecticJordanLift(
  cover: SymplecticClassCatalog,
  input: SymplecticClassProfile,
): {
  readonly lift: SymplecticClassInfo;
  readonly canonical: boolean;
  readonly action: ProjectiveSymplecticJordanScalarAction;
} {
  const first = cover.classInfo(input);
  let swapped = first;
  if (cover.characteristic === 0 && cover.multiplierSquareClass === 'square') {
    swapped = cover.classInfo({
      primary: first.profile.primary,
      selfDual: first.profile.selfDual.map((block) => {
        let root = block.root;
        if (root === 'plus') {
          root = 'minus';
        } else if (root === 'minus') {
          root = 'plus';
        }
        return { ...block, root };
      }),
    });
  }
  const key = rootedKey(first),
    partner = rootedKey(swapped);
  let lift = first;
  if (partner < key) {
    lift = swapped;
  }
  const size = lift.selfDualUnipotentOrbit?.representatives.length ?? 1;
  if (size !== 1 && size !== 2) {
    throw new Error('The common similitude orbit has size one or two');
  }
  return {
    lift,
    canonical: key <= partner,
    action: Object.freeze({ selfDualFixed: key === partner, similitudeOrbitSize: size }),
  };
}

/** The multiplier and root are common to all signed trace pools of a class. */
export function symplecticMultiplierCondition(lift: SymplecticClassInfo) {
  const condition = lift.conditions.find((c) => c.kind === 'multiplier-square-class');
  if (condition === undefined) {
    throw new Error('Missing symplectic multiplier condition');
  }
  return condition;
}

/** Projective Jordan count at one multiplier, using precisely the orbit pools of the lift. */
export function symplecticJordanMultiplicity(
  lift: SymplecticClassInfo,
  characteristic: 0 | 2,
  scalarOrder: 1 | 2,
  selfDualFixed: boolean,
): TraceClassCount {
  const condition = symplecticMultiplierCondition(lift);
  return projectiveTraceMultiplicity(
    lift.classMultiplicity,
    lift.conditions.filter((c) => c.kind === 'orbit-capacity'),
    condition.squareClass,
    scalarOrder,
    characteristic,
    { primary: lift.profile.primary, selfDualFixed },
  );
}

function symplecticOrder(rank: number): LaurentPolynomial {
  let order = q.pow(rank * rank);
  for (let i = 1; i <= rank; i++) {
    order = order.mul(q.pow(2 * i).sub(1));
  }
  return order;
}

function returnField(polynomial: LaurentPolynomial, degree: number): LaurentPolynomial {
  let result = ONE.mul(0);
  for (const [i, coefficient] of polynomial.coefficients.entries()) {
    result = result.add(new LaurentPolynomial([coefficient], degree * (polynomial.valuation + i)));
  }
  return result;
}

/**
 * Kernel of the common multiplier in C_GSp(g) is the product of the GL/U and
 * Sp unipotent centralizers. Its multiplier image has index equal to the joint
 * Sp-label orbit size. Divide by that index and multiply by the scalar image
 * preserving the rational mixed class. Green factors remain lazy until this
 * centralizer is requested; counts and profiles use only class metadata.
 */
export function projectiveSymplecticJordanCentralizer(
  lift: SymplecticClassInfo,
  characteristic: 0 | 2,
  scalarOrder: 1 | 2,
  orbitSize: 1 | 2,
): LaurentPolynomial {
  let order = ONE;
  for (const block of lift.profile.primary) {
    order = order.mul(linearCentralizerOrder(block, block.sign));
  }
  for (const block of lift.selfDualClasses) {
    const choice = symplecticBlockClass(block.rank, block.returnDegree, characteristic, {
      label: block.unipotentLabel,
      characteristic,
    });
    const size = choice.provider.classSizes[choice.column];
    let centralizer: LaurentPolynomial;
    if (size instanceof RationalLaurentPolynomial) {
      centralizer = symplecticOrder(block.rank).mul(size.denominator).divExact(size.numerator);
    } else {
      centralizer = symplecticOrder(block.rank).divExact(size);
    }
    order = order.mul(returnField(centralizer, block.returnDegree));
  }
  return order.mul(scalarOrder).divExact(orbitSize);
}
