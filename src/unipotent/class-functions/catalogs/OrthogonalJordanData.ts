import { ONE, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { linearCentralizerOrder } from '../GeneralLinearClasses.js';
import { orthogonalFieldSize } from './RegularOrthogonalClasses.js';
import type { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type {
  ConstrainedDeligneLusztigExpression,
  ConstrainedParameter,
  SignedJordanCycle,
} from '../symbolic/ConstrainedExpressionTypes.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import {
  orthogonalBlockChoices,
  type OrthogonalBlockChoice,
} from '../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalUnipotentOrder } from '../symbolic/orthogonal/OrthogonalBlockGreen.js';
import { primaryBlockSize, primaryProfiles } from './PrimaryProfiles.js';
import {
  orthogonalTraceSupply,
  traceOrbitKeys,
  type DecoratedTraceOrbit,
  type TraceOrbitKey,
} from './TraceOrbits.js';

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

interface JordanBlocks<Positive extends OrthogonalBlockChoice | undefined> {
  readonly plus: Positive;
  readonly minus: OrthogonalBlockChoice | undefined;
  readonly primary: readonly DecoratedTraceOrbit[];
}

/**
 * Distribute the rank among +1, −1 and the remaining signed trace orbits.
 * A +1 block of rank zero is a line in odd dimension and empty in even
 * dimension. The −1 space is always even by the determinant condition.
 */
export function* orthogonalJordanBlocks<Positive extends OrthogonalBlockChoice | undefined>(
  rank: number,
  scope: 'semisimple' | 'all',
  positiveChoices: (size: number, identity: boolean) => Iterable<Positive, void, undefined>,
): Generator<JordanBlocks<Positive>, void, undefined> {
  const identity = scope === 'semisimple';
  for (let i = 0; i <= rank; i++) {
    for (const plus of positiveChoices(i, identity)) {
      for (let j = 0; j <= rank - i; j++) {
        for (const minus of evenBlockChoices(j, identity)) {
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
>(formula: ConstrainedDeligneLusztigExpression<Parameter>, classInfo: Info) {
  return Object.freeze({
    ...formula,
    classInfo,
    classExists(fieldSize: number | bigint): boolean {
      const q = orthogonalFieldSize(fieldSize);
      return classInfo.classMultiplicity.evaluate(q).toBigInt() > 0n;
    },
  });
}

function orderOfElement(
  primary: readonly DecoratedTraceOrbit[],
  plus: OrthogonalBlockChoice | undefined,
  minus: OrthogonalBlockChoice | undefined,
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
  readonly componentGroupOrder: 1n | 2n;
  readonly componentStabilizerOrder: 1n | 2n;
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
  parameterFor: () => Parameter,
) {
  const {
    profile: { primary },
    componentGroupOrder,
    componentStabilizerOrder,
  } = selection;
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
      return (connected ??= orderOfElement(primary, plus, minus, 1n, true));
    },
    get centralizerOrderPolynomial(): LaurentPolynomial {
      if (isSemisimple) {
        return (full ??= this.connectedOrderPolynomial.mul(componentGroupOrder));
      }
      return (full ??= orderOfElement(primary, plus, minus, componentStabilizerOrder, false));
    },
  });
}
