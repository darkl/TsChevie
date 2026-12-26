import { ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { linearCentralizerOrder } from '../../GeneralLinearClasses.js';
import type { EvenOrthogonalCharacteristicTwoInfo } from './CharacteristicTwoTypes.js';
import type { EvenOrthogonalJordanInfo } from './EvenOrthogonalJordanTypes.js';
import type { OddOrthogonalJordanInfo } from './OddOrthogonalJordanTypes.js';
import { orthogonalFieldSize } from './RegularOrthogonalClasses.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type {
  ConstrainedDeligneLusztigExpression,
  ConstrainedParameter,
  SignedJordanCycle,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import {
  orthogonalBlockChoices,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import {
  orthogonalUnipotentOrder,
  type OrthogonalGreenBlock,
} from '../../symbolic/orthogonal/OrthogonalBlockGreen.js';
import { primaryBlockSize, primaryProfiles } from '../PrimaryProfiles.js';
import {
  orthogonalTraceSupply,
  traceOrbitKeys,
  type DecoratedTraceOrbit,
  type TraceOrbitKey,
} from '../TraceOrbits.js';

/** A zero-dimensional eigenspace contributes one empty choice, with no Witt sign. */
export function* evenBlockChoices(
  rank: number,
  identity: boolean,
): Generator<OrthogonalBlockChoice | undefined, void, undefined> {
  if (rank === 0) {
    yield undefined;
    return;
  }
  for (const form of ['split', 'nonsplit'] as const) {
    yield* orthogonalBlockChoices(rank, form, identity);
  }
}

/** A rank-zero odd block is a line in either odd-dimensional eigenspace. */
export function oddBlockChoices(rank: number, identity: boolean): readonly OrthogonalBlockChoice[] {
  return orthogonalBlockChoices(rank, undefined, identity);
}

interface JordanBlocks<Positive, Negative> {
  readonly plus: Positive;
  readonly minus: Negative;
  readonly primary: readonly DecoratedTraceOrbit[];
}

/**
 * Distribute the rank among +1, −1 and the remaining signed trace orbits.
 * A rank-zero odd block is a line and an even one is empty. Subtract
 * the rank occupied by the two lines first on the improper component.
 */
export function* orthogonalJordanBlocks<Positive, Negative>(
  rank: number,
  scope: 'semisimple' | 'all',
  positiveChoices: (size: number, identity: boolean) => Iterable<Positive, void, undefined>,
  negativeChoices: (size: number, identity: boolean) => Iterable<Negative, void, undefined>,
): Generator<JordanBlocks<Positive, Negative>, void, undefined> {
  const identity = scope === 'semisimple';
  for (let i = 0; i <= rank; i++) {
    for (const plus of positiveChoices(i, identity)) {
      for (let j = 0; j <= rank - i; j++) {
        for (const minus of negativeChoices(j, identity)) {
          for (const primary of primaryProfiles(rank - i - j, scope)) {
            yield { primary, plus, minus };
          }
        }
      }
    }
  }
}

/** Keep field availability independent of the torus, the marking and any theta cancellation. */
export function withOrthogonalClass<
  Parameter extends ConstrainedParameter,
  Info extends {
    readonly classMultiplicity: RationalLaurentPolynomial;
    readonly parameter: Parameter;
  },
>(
  formula: ConstrainedDeligneLusztigExpression<Parameter>,
  classInfo: Info,
  checkField: (fieldSize: number | bigint) => bigint = orthogonalFieldSize,
) {
  return Object.freeze({
    ...formula,
    classInfo,
    classExists(fieldSize: number | bigint): boolean {
      const q = checkField(fieldSize);
      return classInfo.classMultiplicity.evaluate(q).toBigInt() > 0n;
    },
  });
}

/** Multiply the occupied connected factors and the stabilizer of the selected labels once. */
export function orthogonalCentralizerOrder(
  primary: readonly DecoratedTraceOrbit[],
  plus: OrthogonalGreenBlock | undefined,
  minus: OrthogonalGreenBlock | undefined,
  stabilizer: bigint,
  semisimple: boolean,
): LaurentPolynomial {
  let order = ONE.mul(stabilizer);
  for (const block of [plus, minus]) {
    if (block === undefined) {
      continue;
    }
    if (semisimple) {
      order = order.mul(block.order);
    } else {
      order = order.mul(orthogonalUnipotentOrder(block));
    }
  }
  for (const p of primary) {
    let partition = p.partition;
    if (semisimple) {
      partition = Array<number>(primaryBlockSize(p)).fill(1);
    }
    order = order.mul(linearCentralizerOrder({ degree: p.degree, partition }, p.sign));
  }
  return order;
}

interface JordanSelection {
  readonly profile: { readonly primary: readonly DecoratedTraceOrbit[] };
}

/**
 * Keep trace counting independent of both parameter marking and class sizes.
 * The order for s uses the connected factors. The order for su includes
 * exactly those rational components that stabilize its connected u class.
 */
export function orthogonalJordanRecord<
  Selection extends JordanSelection,
  Parameter extends { readonly cycles: readonly SignedJordanCycle[] },
>(
  selection: Selection,
  plus: OrthogonalBlockChoice | undefined,
  minus: OrthogonalBlockChoice | undefined,
  connectedTupleCount: number,
  parameterFor: () => Parameter,
) {
  const { primary } = selection.profile;

  // With both eigenspaces present the second component reverses both
  // orientations. It stabilizes the connected class exactly when its
  // orbit of label tuples has one element.
  let componentGroupOrder: 1n | 2n = 1n;
  let componentStabilizerOrder: 1n | 2n = 1n;
  if (plus !== undefined && minus !== undefined) {
    componentGroupOrder = 2n;
    if (connectedTupleCount === 1) {
      componentStabilizerOrder = 2n;
    }
  }

  const isSemisimple =
    (plus === undefined || plus.identity) &&
    (minus === undefined || minus.identity) &&
    primary.every((b) => b.partition[0] === 1);
  const supply = orthogonalTraceSupply(primary);
  let parameter: Parameter | undefined;
  let keys: readonly TraceOrbitKey[] | undefined;
  let connected: LaurentPolynomial | undefined;
  let full: LaurentPolynomial | undefined;

  return Object.freeze({
    ...selection,
    componentGroupOrder,
    componentStabilizerOrder,
    isSemisimple,
    classMultiplicity: supply.multiplicity,
    conditions: supply.conditions,
    get parameter(): Parameter {
      return (parameter ??= parameterFor());
    },
    get traceOrbits(): readonly TraceOrbitKey[] {
      return (keys ??= traceOrbitKeys(this.parameter.cycles, symbolicConstant(1)));
    },
    get connectedOrderPolynomial(): LaurentPolynomial {
      return (connected ??= orthogonalCentralizerOrder(primary, plus, minus, 1n, true));
    },
    get centralizerOrderPolynomial(): LaurentPolynomial {
      if (isSemisimple) {
        return (full ??= this.connectedOrderPolynomial.mul(componentGroupOrder));
      }
      return (full ??= orthogonalCentralizerOrder(
        primary,
        plus,
        minus,
        componentStabilizerOrder,
        false,
      ));
    },
  });
}

type JordanInfo =
  | OddOrthogonalJordanInfo
  | EvenOrthogonalJordanInfo
  | EvenOrthogonalCharacteristicTwoInfo;

/**
 * Specialize the count and keep the original label data. Forward the lazy
 * fields explicitly so counting classes never builds marks or Green factors.
 */
export function numericJordanRecord<Info extends JordanInfo, Labels extends Pick<Info, 'plusOne'>>(
  info: Info,
  fieldSize: bigint,
  classMultiplicity: bigint,
  labels: Labels,
) {
  // Preserve the specific field predicate and component orders of this catalog.
  const metadata: Pick<
    Info,
    'profile' | 'conditions' | 'componentGroupOrder' | 'componentStabilizerOrder'
  > = {
    profile: info.profile,
    conditions: info.conditions,
    componentGroupOrder: info.componentGroupOrder,
    componentStabilizerOrder: info.componentStabilizerOrder,
  };
  return Object.freeze({
    name: info.name,
    ...metadata,
    isSemisimple: info.isSemisimple,
    ...labels,
    fieldSize,
    classMultiplicity,
    get parameter(): Info['parameter'] {
      return info.parameter;
    },
    get traceOrbits(): readonly TraceOrbitKey[] {
      return info.traceOrbits;
    },
    get connectedOrderPolynomial(): LaurentPolynomial {
      return info.connectedOrderPolynomial;
    },
    get centralizerOrderPolynomial(): LaurentPolynomial {
      return info.centralizerOrderPolynomial;
    },
  });
}
