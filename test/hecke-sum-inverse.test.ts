import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { heckeInverseReference } from './fixtures/HeckeInverseReference.ts';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { vi } from 'vitest';
import * as coxeter from '../src/coxeter/Coxeter.js';
import { Coxeter } from '../src/coxeter/Coxeter.js';
const P = api.MultivariateLaurentPolynomial;
it('inverts a generic sum with a nonmonomial coefficient over the Laurent ring', async () => {
  const a = P.variable('a'),
    b = P.variable('b');
  const H = new api.HeckeAlgebra(new Coxeter('A', 1), [[a, b]]),
    h = H.generator(0).sub(a.add(b)),
    expected = H.generator(0).scale(a.mul(b).pow(-1).neg());
  const result = await api.invertHeckeElement(h);
  expect(result.equals(expected)).toBe(true);
  expect(h.mul(result).equals(H.one)).toBe(true);
  expect(result.mul(h).equals(H.one)).toBe(true);
  expect(result.algebra).toBe(H);
});
it('admits nilpotent corrections at zero and nonunit repeated roots', async () => {
  const u = P.variable('u'),
    t = P.variable('t');
  for (const root of [P.of(0), t.add(1)]) {
    const H = new api.HeckeAlgebra(new Coxeter('A', 1), [[root, root]]),
      n = H.generator(0).sub(root).scale(u),
      h = H.one.add(n),
      expected = H.one.sub(n);
    expect(n.mul(n).isZero).toBe(true);
    const result = await api.invertHeckeElement(h);
    expect(result.equals(expected)).toBe(true);
    expect(h.mul(result).equals(H.one)).toBe(true);
    expect(result.mul(h).equals(H.one)).toBe(true);
  }
});
it('distinguishes a rational-function inverse from a Laurent unit and a zero divisor', async () => {
  const q = P.variable('q'),
    H = new api.HeckeAlgebra(new Coxeter('A', 1), q),
    h = H.generator(0).add(2),
    numerator = H.scalar(q.add(1)).sub(H.generator(0));
  expect(h.mul(numerator).equals(q.add(2))).toBe(true);
  expect(numerator.mul(h).equals(q.add(2))).toBe(true);
  await expect(api.invertHeckeElement(h)).rejects.toThrow(/Laurent/);
  await expect(api.invertHeckeElement(H.generator(0).sub(q))).rejects.toThrow(/zero|unit/i);
});

/** (T_s-a) X (T_s-b) has square zero by the quadratic relation. */
function squareZero(H: api.HeckeAlgebra, s: number, middle: readonly number[]): api.HeckeElement {
  const [a, b] = H.parameters[s];
  return H.generator(s).sub(a).mul(H.T(middle)).mul(H.generator(s).sub(b));
}
it.each([
  'A2-equal',
  'A2-zero',
  'B2-unequal',
  'G2-unequal',
  'B2-general',
  'B2-laurent',
  'A2-rational',
  'A3-equal',
])(
  'matches independent two-sided pinned %s products for a noncommuting sum',
  async (name) => {
    const reference = heckeInverseReference(api, name),
      H = reference.H;
    const middle = H.group.rank.length === 3 ? [1, 2] : [1];
    const n = squareZero(H, 0, middle),
      u = P.variable('z');
    expect(reference.multiply(n, n).size).toBe(0);
    const h = H.one.add(n.scale(u)),
      expected = H.one.sub(n.scale(u));
    expect(h.terms.length).toBeGreaterThan(1);
    const actual = await api.invertHeckeElement(h);
    expect(actual.equals(expected)).toBe(true);
    expect(reference.identity(reference.multiply(h, actual))).toBe(true);
    expect(reference.identity(reference.multiply(actual, h))).toBe(true);
    expect(h.mul(actual).equals(H.one)).toBe(true);
    expect(actual.mul(h).equals(H.one)).toBe(true);
  },
  30000,
);
it('inverts a noncommuting product with a nontrivial monomial norm', async () => {
  for (const name of ['A2-equal', 'B2-general']) {
    const reference = heckeInverseReference(api, name),
      H = reference.H,
      [a, b] = H.parameters[0],
      [c, d] = H.parameters[1];
    const h = H.generator(0).sub(a.add(b)).mul(H.generator(1));
    const expected = H.generator(1)
      .sub(c.add(d))
      .mul(H.generator(0))
      .scale(a.mul(b).mul(c).mul(d).pow(-1));
    const actual = await api.invertHeckeElement(h);
    expect(actual.equals(expected)).toBe(true);
    expect(reference.identity(reference.multiply(h, actual))).toBe(true);
    expect(reference.identity(reference.multiply(actual, h))).toBe(true);
  }
}, 30000);
it('preserves the zero-enumeration single-term path, including rank zero and unused singular roots', async () => {
  const H = new api.HeckeAlgebra(new Coxeter('G', 2), [
    [0, -1],
    [P.variable('q'), -1],
  ]);
  const spy = vi.spyOn(coxeter, 'allwords').mockImplementation(() => {
    throw new Error('Enumeration');
  });
  try {
    const h = H.generator(1).scale(new api.Rational(2n ** 80n, 3n));
    expect(
      (await api.invertHeckeElement(h, { maximumElements: 0, maximumOperations: 0 })).equals(
        h.inverse(),
      ),
    ).toBe(true);
    const U = new api.HeckeAlgebra(new Coxeter('A', 0));
    expect(
      (await api.invertHeckeElement(U.scalar(P.variable('u').pow(-3).mul(2)))).equals(
        U.scalar(P.variable('u').pow(3).mul(new api.Rational(1, 2))),
      ),
    ).toBe(true);
    await expect(api.invertHeckeElement(H.generator(0))).rejects.toThrow(/monomial|unit/);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});
it('uses the support parabolic in E8 and refuses a full unsupported enumeration before work', async () => {
  const W = new Coxeter('E', 8),
    H = new api.HeckeAlgebra(W);
  let edge: readonly [number, number] | undefined;
  for (const s of W.rank) {
    const t = W.cartan[s].findIndex((x, t) => t !== s && x !== 0);
    if (t !== -1) {
      edge = [s, t];
      break;
    }
  }
  if (edge === undefined) {
    throw new Error('Missing E8 edge');
  }
  const n = squareZero(H, edge[0], [edge[1]]),
    h = H.one.add(n);
  const result = await api.invertHeckeElement(h, { maximumElements: 6 });
  expect(result.equals(H.one.sub(n))).toBe(true);
  expect(result.algebra).toBe(H);
  const full = H.one.add(
    H.group.rank.map((s) => H.generator(s)).reduce((a, b) => a.add(b), H.zero),
  );
  await expect(api.invertHeckeElement(full, { maximumElements: 64 })).rejects.toThrow(
    /maximumElements/,
  );
});
it('supports a full rank-three unequal B model without a character-table assumption', async () => {
  const q = P.variable('q'),
    r = P.variable('r'),
    H = new api.HeckeAlgebra(new Coxeter('B', 3), [
      [q, -1],
      [r, -1],
      [r, -1],
    ]);
  const n = squareZero(H, 0, [1, 2]),
    h = H.one.add(n.scale(P.variable('u')));
  const inverse = await api.invertHeckeElement(h);
  expect(inverse.equals(H.one.sub(n.scale(P.variable('u'))))).toBe(true);
  expect(h.mul(inverse).equals(H.one)).toBe(true);
  expect(inverse.mul(h).equals(H.one)).toBe(true);
}, 30000);
it('transports unequal roots and handles independent commuting factors', async () => {
  const reference = heckeInverseReference(api, 'B2-general'),
    base = reference.H,
    order = [1, 0],
    W = new Coxeter(order.map((i) => order.map((j) => base.group.cartan[i][j])));
  const H = new api.HeckeAlgebra(
    W,
    order.map((s) => base.parameters[s]),
  );
  const n = squareZero(H, 1, [0]),
    h = H.one.add(n.scale(P.variable('u')));
  const inverse = await api.invertHeckeElement(h);
  const toBase = (x: api.HeckeElement): api.HeckeElement =>
    base.element(
      x.terms.map((t) => ({ word: t.word.map((s) => order[s]), coefficient: t.coefficient })),
    );
  expect(reference.identity(reference.multiply(toBase(h), toBase(inverse)))).toBe(true);
  expect(reference.identity(reference.multiply(toBase(inverse), toBase(h)))).toBe(true);
  const A = new Coxeter('A', 1),
    B = new Coxeter('A', 2),
    product = blockDiagonal(A.cartan, B.cartan),
    frame = [1, 0, 2],
    G = new Coxeter(frame.map((i) => frame.map((j) => product[i][j]))),
    q = P.variable('q'),
    a = P.variable('a'),
    b = P.variable('b');
  const K = new api.HeckeAlgebra(G, [
    [q, -1],
    [a, b],
    [q, -1],
  ]);
  const m = squareZero(K, 0, [2]),
    u = K.one.add(m);
  const factor = K.generator(1).sub(a.add(b));
  const element = factor.mul(u),
    expected = K.one.sub(m).mul(K.generator(1)).scale(a.mul(b).pow(-1).neg());
  const actual = await api.invertHeckeElement(element);
  expect(actual.equals(expected)).toBe(true);
  expect(element.mul(actual).equals(K.one)).toBe(true);
  expect(actual.mul(element).equals(K.one)).toBe(true);
}, 30000);
it('separates nonunits from resource exhaustion and validates exact allowances', async () => {
  const H = new api.HeckeAlgebra(new Coxeter('A', 1), 1),
    h = H.generator(0).add(2);
  expect(
    (await api.invertHeckeElement(h)).equals(
      H.scalar(2).sub(H.generator(0)).scale(new api.Rational(1, 3)),
    ),
  ).toBe(true);
  await expect(api.invertHeckeElement(h, { maximumElements: 1 })).rejects.toThrow(
    /maximumElements/,
  );
  await expect(api.invertHeckeElement(h, { maximumOperations: 0 })).rejects.toThrow(
    /maximumOperations/,
  );
  await expect(api.invertHeckeElement(h, { maximumOperations: 5 })).rejects.toThrow(
    /maximumOperations/,
  );
  await expect(api.invertHeckeElement(H.zero)).rejects.toThrow(/zero/i);
  await expect(api.invertHeckeElement(H.one, { maximumElements: -1 })).rejects.toThrow(
    /nonnegative/,
  );
  await expect(api.invertHeckeElement(H.one, { maximumOperations: 1.5 })).rejects.toThrow(
    /safe integer/,
  );
  await expect(
    api.invertHeckeElement(H.one, null as unknown as api.HeckeInverseOptions),
  ).rejects.toThrow(/option record/);
  const q = P.variable('q'),
    u = P.variable('u');
  const symbolic = new api.HeckeAlgebra(new Coxeter('A', 1), q);
  await expect(api.invertHeckeElement(symbolic.generator(0).scale(q.add(1)))).rejects.toThrow(
    /monomial/,
  );
  await expect(
    api.invertHeckeElement(symbolic.one.add(symbolic.generator(0).scale(u))),
  ).rejects.toThrow(/Laurent/);
});
