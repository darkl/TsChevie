import { ONE, q } from '../../../algebra/LaurentPolynomial.js';
import { finiteField } from '../../FiniteField.js';
import type {
  EvenOrthogonalRegularCycleParameter,
  OddOrthogonalRegularCycleParameter,
  SignedEigenvalueCycle,
} from '../symbolic/ConstrainedExpressionTypes.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import { planeSign } from '../symbolic/orthogonal/RegularOrthogonalCycles.js';
import { symbolicCycleElement } from '../symbolic/signed-cycles/SignedCycleData.js';
import { normalizedPrimary } from './PrimaryProfiles.js';
import { traceOrbitCount } from './TraceOrbitCounts.js';
import {
  traceOrbitKeys,
  traceOrbitMultiplicity,
  type DecoratedTraceOrbit,
  type SignedTraceOrbit,
  type TraceOrbitKey,
} from './TraceOrbits.js';

type RegularParameter = OddOrthogonalRegularCycleParameter | EvenOrthogonalRegularCycleParameter;

/** Admit odd prime powers for the orthogonal trace counts. */
export function orthogonalFieldSize(fieldSize: number | bigint): bigint {
  const field = finiteField(fieldSize, 0);
  if (field.characteristic === 2) {
    throw new RangeError('The orthogonal catalog requires odd characteristic');
  }
  return field.q;
}

/** Use a single copy of every primitive trace orbit on the regular locus. */
export function regularPrimary(
  primary: readonly SignedTraceOrbit[],
): readonly DecoratedTraceOrbit[] {
  const supplied = primary;
  if (!Array.isArray(supplied)) {
    throw new RangeError('A regular orthogonal profile requires an array of trace orbits');
  }
  return normalizedPrimary(
    primary.map((block) => {
      if (
        block === null ||
        typeof block !== 'object' ||
        'partition' in block ||
        'unipotentPartition' in block ||
        'multiplicity' in block
      ) {
        throw new RangeError('A regular orthogonal profile uses one copy of each trace orbit');
      }
      return { degree: block.degree, sign: block.sign, partition: [1] };
    }),
  );
}

/** Parameterize a sorted list of reciprocal pairs. Repeated degrees use separate variables. */
function markedCycles(primary: readonly SignedTraceOrbit[]): readonly SignedEigenvalueCycle[] {
  const unit = symbolicConstant(1);
  return Object.freeze(
    primary.map(({ degree, sign }, i) =>
      Object.freeze({
        length: degree,
        sign,
        element: symbolicCycleElement('x' + String(i + 1), degree, sign, unit),
      }),
    ),
  );
}

type RegularLabel = Pick<RegularParameter, 'minusOne'> & {
  readonly plusOne?: EvenOrthogonalRegularCycleParameter['plusOne'];
};

/**
 * The component group is separate from the connected torus and from
 * the number of rational classes. Count each trace multiset once per
 * supplied SO label. Defer symbolic eigenvalues until explicitly requested.
 */
export function regularOrthogonalRecord<Label extends RegularLabel, P extends RegularParameter>(
  rank: number,
  blocks: readonly DecoratedTraceOrbit[],
  label: Label,
  componentGroupOrder: 1n | 2n,
  parameterFor: (cycles: readonly SignedEigenvalueCycle[]) => P,
) {
  const primary = Object.freeze(blocks.map(({ degree, sign }) => Object.freeze({ degree, sign })));
  const profile = Object.freeze({ primary, ...label });
  let occupied = 0;
  let connected = ONE;
  for (const plane of [label.plusOne ?? 'absent', label.minusOne]) {
    const sign = planeSign(plane);
    if (sign !== undefined) {
      occupied++;
      connected = connected.mul(q.sub(sign));
    }
  }
  for (const block of primary) {
    occupied += block.degree;
  }
  if (occupied !== rank) {
    throw new RangeError('The trace degrees and orthogonal planes must fill the defining rank');
  }
  for (const block of primary) {
    connected = connected.mul(q.pow(block.degree).sub(block.sign));
  }
  const supply = traceOrbitMultiplicity(blocks, (degree, sign) =>
    traceOrbitCount(degree, sign, 'square'),
  );
  let parameter: P | undefined;
  let keys: readonly TraceOrbitKey[] | undefined;
  return {
    name: JSON.stringify(profile),
    profile,
    conditions: Object.freeze([
      Object.freeze({ kind: 'characteristic-not' as const, prime: 2 as const }),
      ...supply.conditions,
    ]),
    classMultiplicity: supply.multiplicity,
    connectedOrderPolynomial: connected,
    componentGroupOrder,
    centralizerOrderPolynomial: connected.mul(componentGroupOrder),
    get parameter(): P {
      parameter ??= parameterFor(markedCycles(primary));
      return parameter;
    },
    get traceOrbits(): readonly TraceOrbitKey[] {
      keys ??= traceOrbitKeys(this.parameter.cycles, symbolicConstant(1));
      return keys;
    },
  };
}

/** Keep the parameter and trace keys lazy when only a numerical count is requested. */
export function specializeRegularRecord<Label extends RegularLabel, P extends RegularParameter>(
  info: ReturnType<typeof regularOrthogonalRecord<Label, P>>,
  fieldSize: bigint,
) {
  const count = info.classMultiplicity.evaluate(fieldSize).toBigInt();
  if (count === 0n) {
    return undefined;
  }
  if (count < 0n) {
    throw new Error('A class multiplicity must be nonnegative');
  }
  return {
    name: info.name,
    profile: info.profile,
    fieldSize,
    classMultiplicity: count,
    conditions: info.conditions,
    connectedOrderPolynomial: info.connectedOrderPolynomial,
    componentGroupOrder: info.componentGroupOrder,
    centralizerOrderPolynomial: info.centralizerOrderPolynomial,
    get parameter(): P {
      return info.parameter;
    },
    get traceOrbits(): readonly TraceOrbitKey[] {
      return info.traceOrbits;
    },
  };
}
