import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { goClass } from '../../irreducible/gso/full/GOClassParameters.js';
import { nonsquarePrimaries, squareScalars } from '../../irreducible/gso/GSOClass.js';
import type { GOClass } from '../../irreducible/gso/GSOTypes.js';
import type { SignedEigenvalueCycle } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import type { OrthogonalBlockOrbit } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalUnipotentOrder } from '../../symbolic/orthogonal/OrthogonalBlockGreen.js';
import { nonSelfDualCycleConditions } from '../../symbolic/signed-cycles/SignedCycleData.js';
import { reciprocalCyclePhases } from '../../symbolic/signed-cycles/SignedCycleMatching.js';
import { symbolicConstant, symbolicElement } from '../../symbolic/SymbolicElements.js';
import type { SpectrumSpecialization } from '../DeterminantOneDomain.js';
import {
  projectiveTraceMultiplicity,
  scaleTraceClassCount,
} from '../projective/ProjectiveTraceCounts.js';
import { rationalClassSize } from '../PrimaryCounting.js';
import { scalarStabilizer } from '../projective/ScalarStabilizer.js';
import { traceOrbitCount } from '../TraceOrbitCounts.js';
import {
  jordanCycles,
  traceOrbitKeys,
  traceOrbitMultiplicity,
  type TraceOrbitKey,
} from '../TraceOrbits.js';
import type { EvenOrthogonalBlockOrbit } from './EvenOrthogonalJordanTypes.js';
import type { GOClassCatalog } from './GOClassCatalog.js';
import type { GOMarkSelection } from './GOClassMarks.js';
import type { GOClassInfo, GOClassProfile } from './GOClassTypes.js';
import { orthogonalCentralizerOrder } from './OrthogonalJordanData.js';

const multiplier = symbolicElement('mu', { fieldDegree: 1 });
const rationalRoot = symbolicElement('c', { fieldDegree: 1 });
const quadraticRoot = symbolicElement('c', { fieldDegree: 2 });
const one = symbolicConstant(1);
type VectorFrame = RootDatum | RootDatumCoset;

function label({ rank, unipotentLabel }: OrthogonalBlockOrbit) {
  return Object.freeze({ rank, unipotentLabel });
}

function evenLabel(orbit: EvenOrthogonalBlockOrbit) {
  return Object.freeze({ ...label(orbit), form: orbit.form });
}

function profileFor(selection: GOMarkSelection, scalarOrder: 1 | 2): GOClassProfile {
  const {
    primary,
    rationalMarks: [mark],
  } = selection;
  const { kind } = mark;
  if (kind === 'square') {
    return Object.freeze({
      kind,
      primary,
      scalarOrder,
      ...(mark.plusOne && { plusOne: evenLabel(mark.plusOne) }),
      ...(mark.minusOne && { minusOne: evenLabel(mark.minusOne) }),
      orientation: mark.orientations[0],
    });
  }
  if (kind === 'square-outer') {
    return Object.freeze({
      kind,
      primary,
      scalarOrder,
      plusOne: label(mark.plusOne),
      minusOne: label(mark.minusOne),
      minusDiscriminant: mark.minusDiscriminant,
    });
  }
  return Object.freeze({
    kind,
    primary,
    scalarOrder,
    ...(mark.exchanged && { returnLabel: mark.exchanged.unipotentLabel }),
  });
}

function lift(vector: VectorFrame, profile: GOClassProfile): GOClass {
  if (profile.kind === 'square') {
    const { primary, plusOne, minusOne, orientation } = profile;
    return goClass(vector, {
      multiplier,
      scalarRoot: rationalRoot,
      orthogonal: {
        kind: 'even-orthogonal',
        stratum: 'semisimple-cycles',
        cycles: jordanCycles(primary, one),
        ...(plusOne && { plusOne }),
        ...(minusOne && { minusOne }),
        orientation: orientation ?? 'even',
      },
    });
  }
  if (profile.kind === 'square-outer') {
    return goClass(vector, {
      multiplier,
      scalarRoot: rationalRoot,
      orthogonal: {
        kind: 'odd-field',
        cycles: jordanCycles(profile.primary, one),
        plusOne: profile.plusOne,
        minusOne: profile.minusOne,
        minusDiscriminant: profile.minusDiscriminant ?? 1,
      },
    });
  }
  return goClass(vector, {
    multiplier,
    scalarRoot: quadraticRoot,
    cycles: jordanCycles(profile.primary, multiplier, quadraticRoot),
    ...(profile.returnLabel !== undefined && { returnLabel: profile.returnLabel }),
  });
}

function chart(parameter: GOClass) {
  if (parameter.kind === 'connected') {
    return parameter.class;
  }
  return parameter;
}

function traces(parameter: GOClass): readonly TraceOrbitKey[] {
  const source = chart(parameter);
  if ('orthogonal' in source) {
    return traceOrbitKeys(source.orthogonal.cycles, one);
  }
  return traceOrbitKeys(source.cycles, multiplier);
}

// The class constructor certifies the frame, blocks and labels. Reuse the
// exact conditions of its chart before testing negation of decorated points.
function checkRepresentative(info: GOClassInfo, options: SpectrumSpecialization): void {
  const { parameter, profile } = info;
  const source = chart(parameter);
  let cycles;
  let mu = multiplier;
  let conditions;
  if ('orthogonal' in source) {
    mu = one;
    cycles = source.orthogonal.cycles;
    conditions = [
      { kind: 'characteristic-not', prime: 2 } as const,
      squareScalars(source).condition,
      ...nonSelfDualCycleConditions(cycles, one),
    ];
  } else {
    cycles = source.cycles;
    const rank = cycles.reduce((sum, cycle) => sum + cycle.length * cycle.multiplicity, 0);
    conditions = nonsquarePrimaries(source, rank).conditions;
  }
  const { q: fieldSize, values } = validatedEigenvalues(
    [source.multiplier, source.scalarRoot, ...cycles.map((cycle) => cycle.element)],
    conditions,
    options,
  );
  validateOrthogonalScalarOrder(profile, info.selfDualFixed, cycles, mu, fieldSize, values);
}

/** Compare the decorated trace set after testing the fixed-space labels in the target group. */
export function validateOrthogonalScalarOrder(
  profile: Pick<GOClassProfile, 'primary' | 'scalarOrder'>,
  selfDualFixed: boolean,
  cycles: readonly SignedEigenvalueCycle[],
  mu: SymbolicElement,
  fieldSize: bigint,
  values: ReturnType<typeof validatedEigenvalues>['values'],
): void {
  let order = 1;
  if (selfDualFixed) {
    order = 2;
    if (cycles.length > 0) {
      const points = cycles.flatMap((cycle, i) =>
        reciprocalCyclePhases(cycle, mu).map((point) => ({
          phase: eigenvaluePhase(point.expression, fieldSize, values),
          label: profile.primary[i].partition.join(','),
        })),
      );
      order = scalarStabilizer(
        points.map((p) => p.phase),
        fieldSize,
        points.map((p) => p.label),
        1,
        [2],
      ).rationalOrder;
    }
  }
  if (order !== profile.scalarOrder) {
    throw new RangeError('The marked Jordan class has a different rational scalar order');
  }
}

// The multiplier image of C_GO has index equal to the common diagonal orbit
// size. On the quadratic return, one full isometry over q² acts on both roots.
function centralizer(
  selection: GOMarkSelection,
  scalarOrder: 1 | 2,
  projective: boolean,
): LaurentPolynomial {
  let order = orthogonalCentralizerOrder(selection.primary, undefined, undefined, 1n, false);
  const { rationalMarks, blocks } = selection;
  const { kind } = rationalMarks[0];
  for (const block of blocks) {
    if (block) {
      let factor = orthogonalUnipotentOrder(block);
      if (kind === 'nonsquare' || kind === 'nonsquare-outer') {
        factor = integralLeviPolynomialPower(factor, 2);
      }
      if (block.orbit.partition.some((size) => size % 2 !== 0)) {
        factor = factor.mul(2);
      }
      order = order.mul(factor);
    }
  }
  order = order.divExact(rationalMarks.length);
  if (projective) {
    return order.mul(scalarOrder);
  }
  return order.mul(q.sub(1));
}

/** One canonical common-root orbit and one scalar stabilizer stratum, without choosing q. */
export function goClassRecord(
  catalog: GOClassCatalog,
  selection: GOMarkSelection,
  scalarOrder: 1 | 2,
): GOClassInfo {
  const { specialOrthogonal: vector, projective } = catalog;
  const profile = profileFor(selection, scalarOrder);
  const { kind, primary } = profile;
  const { rationalMarks, selfDualFixed, blocks } = selection;
  let determinantSign: 1 | -1 = 1;
  if (kind === 'square-outer' || kind === 'nonsquare-outer') {
    determinantSign = -1;
  }
  let branch: 'square' | 'nonsquare' = 'square';
  let squareRoot = rationalRoot;
  if (kind === 'nonsquare' || kind === 'nonsquare-outer') {
    branch = 'nonsquare';
    squareRoot = quadraticRoot;
  }
  const supply = traceOrbitMultiplicity(primary, (degree, sign) =>
    traceOrbitCount(degree, sign, branch),
  );
  const scalarFiber = new RationalLaurentPolynomial(q.sub(1), scalarOrder);
  let count = projectiveTraceMultiplicity(
    supply.multiplicity,
    supply.conditions,
    branch,
    scalarOrder,
    0,
    selection,
  );
  if (!projective) {
    count = scaleTraceClassCount(count, scalarFiber);
  }
  let parameter: GOClass | undefined;
  let keys: readonly TraceOrbitKey[] | undefined;
  let order: LaurentPolynomial | undefined;
  let size: RationalLaurentPolynomial | undefined;
  const info: GOClassInfo = Object.freeze({
    name: JSON.stringify(profile),
    profile,
    determinantSign,
    multiplierSquareClass: branch,
    rationalMarks,
    selfDualFixed,
    isSemisimple:
      blocks.every((b) => !b || b.identity) && primary.every((p) => p.partition[0] === 1),
    classMultiplicity: count,
    scalarFiber,
    conditions: Object.freeze([
      Object.freeze({ kind: 'characteristic-not', prime: 2 } as const),
      Object.freeze({
        kind: 'multiplier-square-class',
        squareClass: branch,
        multiplier,
        squareRoot,
      } as const),
      ...supply.conditions,
      Object.freeze({ kind: 'rational-scalar-order', order: scalarOrder } as const),
    ]),
    get parameter(): GOClass {
      return (parameter ??= lift(vector, profile));
    },
    get traceOrbits(): readonly TraceOrbitKey[] {
      return (keys ??= traces(info.parameter));
    },
    get centralizerOrderPolynomial(): LaurentPolynomial {
      return (order ??= centralizer(selection, scalarOrder, projective));
    },
    get classSize(): RationalLaurentPolynomial {
      return (size ??= rationalClassSize(catalog.groupOrder, info.centralizerOrderPolynomial));
    },
    classExists(fieldSize: number | bigint): boolean {
      return count.evaluate(fieldSize).toBigInt() > 0n;
    },
    validateRepresentative(options: SpectrumSpecialization): void {
      checkRepresentative(info, options);
    },
  });
  return info;
}
