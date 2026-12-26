import { CyclotomicHalfPolynomial as Weight } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { typeAOrderProduct, unitaryOrderProduct } from '../../../type-a/TypeAProducts.js';
import {
  bottomSelections,
  graphPower,
  linearChoices,
  shortened,
  type Bottom,
} from './OrdinaryFlags.js';
import type { SignedDomain, SignedOrbit } from './SignedSpinDomain.js';
import type {
  SignedSpinColumn,
  SignedSpinComplement,
  SignedSpinPrimary,
  SignedSpinSelection,
  Sign,
} from './SignedSpinTypes.js';

type Step = SignedOrbit & { readonly width: number };
type ColumnResult = { readonly column: SignedSpinColumn; readonly weight: Weight };
type Selection = Bottom & SignedSpinSelection;
type Boundary = Omit<SignedSpinComplement, 'direction' | 'diagonal'>;

interface Chains {
  readonly length: number;
  readonly count: number;
  readonly sign?: Sign;
}

interface Choice {
  readonly model: SignedSpinComplement;
  readonly weight: Weight;
  readonly chains: readonly Chains[];
}

const one = Weight.of(ONE);

function result(
  step: Step,
  first: readonly Selection[],
  second: readonly SignedSpinComplement[],
  quotient: SignedSpinPrimary,
  weight: Weight,
): ColumnResult {
  const { primary, inverse, degree, width } = step;
  const column: SignedSpinColumn = {
    primary,
    inverse,
    degree,
    width,
    first: Object.freeze(
      first.map(({ length, selected, radical }) => Object.freeze({ length, selected, radical })),
    ),
    second: Object.freeze(second.map((x) => Object.freeze(x))),
  };
  if (quotient.partition.length === 0) {
    return { column: Object.freeze(column), weight };
  }
  return { column: Object.freeze({ ...column, quotient: Object.freeze(quotient) }), weight };
}

function linearStep(step: Step, block: SignedSpinPrimary, bottom: readonly Bottom[]): ColumnResult {
  // New odd lengths occur only just below a selection. The boundary is an
  // isomorphism there and zero on all the untouched even lengths.
  const first = bottom.map((x) => ({ ...x, radical: 0 }));
  const second: SignedSpinComplement[] = [];
  const spaces: Pick<Bottom, 'dimension' | 'selected'>[] = [];
  for (const { length, dimension, selected } of bottom) {
    spaces.push(
      { dimension: dimension - selected, selected: 0 },
      { dimension: selected, selected },
    );
    if (selected > 0) {
      second.push({
        length: length - 1,
        fromAbove: selected,
        untouched: 0,
        radical: 0,
        direction: 0,
        diagonal: 0,
      });
    }
  }
  const weight = Weight.of(linearChoices(bottom, step.degree)).shift(
    graphPower(spaces, step.degree),
  );
  const partition = Object.freeze(shortened(bottom, 2));
  return result(step, first, second, { ...block, partition }, weight);
}

// Use Q as indeterminate before substituting Q = q^degree in the unitary case.
function order(n: number, unitary: boolean): LaurentPolynomial {
  if (unitary) {
    return unitaryOrderProduct(n).shift((n * (n - 1)) / 2);
  }
  const a = n / 2;
  return integralLeviPolynomialPower(typeAOrderProduct(a), 2).shift(a * a);
}

function firstChoices(m: number, p: number, l: number, unitary: boolean): LaurentPolynomial {
  let isotropic = ONE;
  for (let i = 0; i < l; i++) {
    const n = m - 2 * i;
    if (unitary) {
      isotropic = isotropic.mul(q.pow(n).sub((-1) ** n)).mul(q.pow(n - 1).sub((-1) ** (n - 1)));
    } else {
      isotropic = isotropic.mul(q.pow(n).sub(1));
    }
  }
  // Cancel the powers k^i in the numerator and denominator of (16.6).
  let bases = typeAOrderProduct(l);
  if (unitary) {
    bases = integralLeviPolynomialPower(bases, 2);
  }
  const after = m - 2 * l;
  return isotropic
    .divExact(bases)
    .mul(order(after, unitary).divExact(order(p, unitary).mul(order(after - p, unitary))));
}

function* radicalChoices(
  bottom: readonly Bottom[],
  unitary: boolean,
  prefix: Selection[] = [],
  factor: LaurentPolynomial = ONE,
): Generator<{ first: readonly Selection[]; factor: LaurentPolynomial }, void, undefined> {
  if (prefix.length === bottom.length) {
    yield { first: prefix, factor };
    return;
  }
  const b = bottom[prefix.length],
    { length, dimension, selected } = b;
  if (selected === 0 || length % 2 !== 0) {
    yield* radicalChoices(bottom, unitary, [...prefix, { ...b, radical: 0 }], factor);
    return;
  }
  for (let l = 0; l <= Math.min(selected, dimension - selected); l++) {
    const p = selected - l;
    if ((length === 2 && p !== 0) || (!unitary && p % 2 !== 0)) {
      continue;
    }
    const choices = firstChoices(dimension, p, l, unitary);
    yield* radicalChoices(bottom, unitary, [...prefix, { ...b, radical: l }], factor.mul(choices));
  }
}

function boundaries(first: readonly Selection[]): Boundary[] {
  const byLength = new Map(first.map((x) => [x.length, x]));
  const levels = new Set<number>();
  for (const { length: r } of first) {
    levels.add(r);
    if (r > 1) {
      levels.add(r - 1);
    }
    if (r > 2) {
      levels.add(r - 2);
    }
  }
  const spaces: Boundary[] = [];
  for (const length of [...levels].sort((a, b) => b - a)) {
    const above = byLength.get(length + 2),
      here = byLength.get(length);
    const radical = byLength.get(length + 1)?.radical ?? 0;
    const fromAbove = (above?.selected ?? 0) - (above?.radical ?? 0);
    const untouched = (here?.dimension ?? 0) - (here?.selected ?? 0) - (here?.radical ?? 0);
    if (fromAbove + untouched + radical > 0) {
      spaces.push({ length, fromAbove, untouched, radical });
    }
  }
  return spaces;
}

function* oddChoices(
  domain: Pick<SignedDomain, 'minus' | 'two'>,
  b: Boundary,
  primitive: ReadonlyMap<number, Sign>,
): Generator<Choice, void, undefined> {
  const { length: t, fromAbove: i, untouched: j, radical: l } = b;
  const common = one.shift(l * j + (l * (l - 1)) / 2);
  // The nonisotropic D graph. Its two lowerings negate the pairing twice.
  if (i === 1 && t > 1) {
    let factor = 1;
    if (j === 1) {
      factor = -domain.two;
    }
    const chains: Chains[] = [
      { length: t - 2, count: 1, sign: primitive.get(t + 2)! },
      { length: t - 1, count: 2 * l },
    ];
    if (j === 1) {
      chains.push({ length: t, count: 1, sign: primitive.get(t)! });
    }
    yield {
      model: { ...b, direction: 0, diagonal: 0 },
      weight: common.shift(l).scale(factor),
      chains,
    };
  }
  if (i > j) {
    return;
  }
  let directions: readonly (0 | Sign)[] = [0];
  if (i === 1) {
    directions = [1, -1];
  }
  for (const direction of directions) {
    const model = { ...b, direction };
    const chains: Chains[] = [{ length: t - 1, count: 2 * (i + l) }];
    if (j > i) {
      chains.push({ length: t, count: 1, sign: primitive.get(t)! });
    }
    yield { model: { ...model, diagonal: 0 }, weight: common, chains };
    if (t === 1 || l === 0 || j !== i) {
      continue;
    }
    // One rank-one graph for each square class. Its orthogonal line and
    // the twice-shortened chain both have primitive coefficient −ξ.
    const weight = common.mul(q.pow(l).sub(1)).scale(new Rational(1, 2));
    for (const diagonal of [1, -1] as const) {
      const sign = checkedProduct(domain.minus, diagonal);
      yield {
        model: { ...model, diagonal },
        weight,
        chains: [
          { length: t, count: 1, sign },
          { length: t - 1, count: 2 * (i + l - 1) },
          { length: t - 2, count: 1, sign },
        ],
      };
    }
  }
}

function checkedProduct(a: Sign, b: Sign): Sign {
  if (a === b) {
    return 1;
  }
  return -1;
}

function* complements(
  domain: Pick<SignedDomain, 'minus' | 'two'>,
  b: Boundary,
  returnDegree: number,
  primitive: ReadonlyMap<number, Sign>,
): Generator<Choice, void, undefined> {
  const { length: t, fromAbove: i, untouched: j, radical: l } = b;
  const model: SignedSpinComplement = { ...b, direction: 0, diagonal: 0 };
  if (t % 2 === 0) {
    let weight = one.shift((i * j) / 2);
    if (returnDegree > 0) {
      weight = one.shift(returnDegree * i * j).scale((-1) ** (i * j));
    }
    yield {
      model,
      weight,
      chains: [
        { length: t, count: j },
        { length: t - 2, count: i },
      ],
    };
  } else if (returnDegree > 0) {
    yield {
      model,
      weight: one.shift(returnDegree * l * l),
      chains: [{ length: t - 1, count: 2 * l }],
    };
  } else {
    yield* oddChoices(domain, b, primitive);
  }
}

function quotient(
  block: SignedSpinPrimary,
  chains: readonly Chains[],
): SignedSpinPrimary | undefined {
  const partition: number[] = [],
    signs: Sign[] = [];
  const ordered = chains
    .filter((x) => x.count > 0 && x.length > 0)
    .sort((a, b) => b.length - a.length);
  for (const { length, count, sign } of ordered) {
    if (length % 2 !== 0) {
      if (partition.at(-1) === length) {
        return undefined;
      }
      if (sign === undefined) {
        throw new Error('Missing primitive line in the signed quotient');
      }
      signs.push(sign);
    }
    partition.push(...Array<number>(count).fill(length));
  }
  Object.freeze(partition);
  if ('eigenvalue' in block) {
    return { eigenvalue: block.eigenvalue, partition, signs: Object.freeze(signs) };
  }
  return { ...block, partition };
}

function* isometryStep(
  domain: Pick<SignedDomain, 'minus' | 'two'>,
  step: Step,
  block: SignedSpinPrimary,
  first: readonly Selection[],
  factor: LaurentPolynomial,
): Generator<ColumnResult, void, undefined> {
  const spaces = boundaries(first);
  const primitive = new Map<number, Sign>();
  let returnDegree = 0;
  if ('eigenvalue' in block) {
    block.partition.filter((r) => r % 2 !== 0).forEach((r, i) => primitive.set(r, block.signs[i]));
  } else {
    returnDegree = block.degree;
  }
  const graph = spaces.map(({ fromAbove: i, untouched: j, radical: l }) => ({
    dimension: i + j + 2 * l,
    selected: i + l,
  }));
  const exponent = graphPower(first, step.degree) + graphPower(graph, step.degree);
  const initial = Weight.of(integralLeviPolynomialPower(factor, Math.max(returnDegree, 1))).shift(
    exponent,
  );
  function* visit(
    at: number,
    models: SignedSpinComplement[],
    chains: Chains[],
    weight: Weight,
  ): Generator<ColumnResult, void, undefined> {
    if (at === spaces.length) {
      const next = quotient(block, chains);
      if (next !== undefined) {
        yield result(step, first, models, next, weight);
      }
      return;
    }
    for (const choice of complements(domain, spaces[at], returnDegree, primitive)) {
      yield* visit(
        at + 1,
        [...models, choice.model],
        [...chains, ...choice.chains],
        weight.mul(choice.weight),
      );
    }
  }
  yield* visit(0, [], [], initial);
}

/** Two successive bottom spaces for one prescribed signed flag quotient, with all cancellations. */
export function* signedQuotients(
  domain: Pick<SignedDomain, 'minus' | 'two'>,
  step: Step,
  block: SignedSpinPrimary,
): Generator<ColumnResult, void, undefined> {
  for (const bottom of bottomSelections(block.partition, step.width, 2)) {
    if ('sign' in block && block.sign === 1) {
      yield linearStep(step, block, bottom);
      continue;
    }
    for (const { first, factor } of radicalChoices(bottom, 'sign' in block)) {
      yield* isometryStep(domain, step, block, first, factor);
    }
  }
}
