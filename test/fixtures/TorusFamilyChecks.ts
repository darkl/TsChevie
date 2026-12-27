import { expect } from 'vitest';
import {
  CyclotomicNumber as C,
  CyclotomicHalfPolynomial as Value,
  type TorusOrbitDomain,
  type TorusOrbitExpression,
} from '../../src/index.js';

interface Column {
  readonly domain: TorusOrbitDomain;
  readonly classSize: Value;
  readonly centralizerOrder: Value;
}
interface Families<T extends Column> {
  readonly order: Value;
  readonly classes: readonly T[];
  readonly characters: readonly {
    readonly domain: TorusOrbitDomain;
    readonly degree: Value;
    expression(c: T): TorusOrbitExpression;
  }[];
}

export function checkMass<T extends Column>(group: Families<T>): void {
  const zero = new Value([]);
  const classCount = group.classes.reduce((s, c) => s.add(c.domain.multiplicity), zero);
  const rowCount = group.characters.reduce((s, r) => s.add(r.domain.multiplicity), zero);
  expect(classCount.toCanonical(8)).toEqual(rowCount.toCanonical(8));
  for (const c of group.classes) {
    expect(c.classSize.mul(c.centralizerOrder).toCanonical(8)).toEqual(group.order.toCanonical(8));
  }
  const sum = group.classes.reduce((s, c) => s.add(c.domain.multiplicity.mul(c.classSize)), zero);
  const degrees = group.characters.reduce(
    (s, r) => s.add(r.domain.multiplicity.mul(r.degree).mul(r.degree)),
    zero,
  );
  expect(sum.toCanonical(8)).toEqual(group.order.toCanonical(8));
  expect(degrees.toCanonical(8)).toEqual(group.order.toCanonical(8));
}

export function checkGram<T extends Column>(group: Families<T>, size: number): C[][] {
  function expand<A extends { readonly domain: TorusOrbitDomain }>(family: A) {
    const digits = [...family.domain.representatives(size)];
    expect(BigInt(digits.length)).toBe(family.domain.multiplicity.evaluate(size).toBigInt());
    return digits.map((k) => ({ family, k }));
  }
  const rows = group.characters.flatMap((r) => expand(r));
  const columns = group.classes.flatMap((c) => expand(c));
  expect(rows.length).toBe(columns.length);
  const order = group.order.evaluate(size).toBigInt();
  const weights = columns.map(({ family }) => family.classSize.evaluate(size).toBigInt());
  const table = rows.map(({ family: r, k }) =>
    columns.map(({ family: c, k: j }) => {
      const value = r.expression(c).specialize(size, k, j);
      expect(value.b.isZero).toBe(true);
      return value.a;
    }),
  );
  for (const [i, a] of table.entries()) {
    for (const [j, b] of table.entries()) {
      const product = a.reduce(
        (s, x, k) => s.add(x.mul(b[k].conjugate()).mul(weights[k])),
        C.of(0),
      );
      if (i === j) {
        expect(product.toBigInt()).toBe(order);
      } else {
        expect(product.toBigInt()).toBe(0n);
      }
    }
  }
  return table;
}
