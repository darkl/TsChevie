import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Polynomial,
  CyclotomicNumber,
  generalLinearCharacterExpression,
  intermediateTypeACatalog,
  intermediateTypeACharacter,
  symbolicConstant,
  Rational,
  directProduct,
  intermediateTypeAPresentation,
  q,
  rootdatum,
  spets,
  ss,
  torus,
} from '../src/index.js';
import {
  blockDiagonal,
  fractions,
  identity,
  integerInverse,
  inverse,
  multiply,
  rationalMultiply,
  transpose,
} from '../src/algebra/Matrix.js';
import { connectedOrderPolynomial } from '../src/rootdata/semisimple/rational/ReductiveOrder.js';

const zero = new Rational(0);
const turn = (a: number) => new Rational(a, 7);

// Construct the quotient independently in the basis with the first simple
// coroot replaced by (b,1,2,...,n−1)/m. The last root pairs by n/m there.
function coupled(n: number, m: number, step: number) {
  const b = [2, 2, 2];
  const rank = n + 2;
  const sl = rootdatum('sl', n);
  const cover = identity(rank);
  const omitted = [...b.map((x) => -x), m, ...Array.from({ length: n - 2 }, (_, i) => -2 - i)];
  for (const [i, row] of cover.entries()) {
    row[3] = omitted[i];
  }
  const roots = sl.cartan.map((row, i) => [0, 0, 0, i === n - 2 ? n / m : 0, ...row.slice(1)]);
  const coroots = transpose(cover).slice(3);
  const M = [
    [0, step, 0],
    [0, 0, step],
    [step, 0, 0],
  ];
  const reversal = identity(n - 1);
  if (step === -1) {
    reversal.reverse();
  }
  const F = rationalMultiply(
    fractions(multiply(cover, blockDiagonal(M, reversal))),
    inverse(fractions(cover)),
  ).map((row) => row.map((x) => Number(x.toBigInt())));

  // Unimodular changes of both paired bases mix the two summands. The
  // central rows remain in Hermite form, so the b coordinates are known.
  const lower = identity(rank),
    upper = identity(rank);
  for (let i = 3; i < rank; i++) {
    lower[i][i % 3] = 2 - i;
    upper[(i + 1) % 3][i] = i + 2;
  }
  const S = multiply(lower, upper);
  const back = integerInverse(S);
  const order = Array.from({ length: n - 1 }, (_, i) => (1 + i) % (n - 1));
  const W = rootdatum(
    multiply(
      order.map((i) => roots[i]),
      back,
    ),
    multiply(
      order.map((i) => coroots[i]),
      transpose(S),
    ),
  );
  const input = spets(W, multiply(multiply(S, F), back));
  return {
    input,
    basis: multiply(S, cover),
    M,
    chain: identity(n - 1).map((_, i) => order.indexOf(i)),
  };
}

for (const form of ['linear', 'unitary'] as const) {
  let step = 1;
  if (form === 'unitary') {
    step = -1;
  }

  it(
    'recovers every kernel on the ' + form + ' twelve-space, including the defining-prime part',
    () => {
      for (const m of [1, 2, 3, 4, 6, 12]) {
        // The constructor uses the index n/m of the central subgroup.
        let group = rootdatum('sl', 12);
        if (m > 1) {
          group = rootdatum('slmod', 12, 12 / m);
        }
        const diagram = identity(11).map((_, i) => i);
        if (step === -1) {
          diagram.reverse();
        }
        const input = spets(group, diagram);
        const frame = intermediateTypeAPresentation(input);
        expect(frame.form).toBe(form);
        expect(frame.dimension).toBe(12);
        expect(frame.kernelOrder).toBe(m);
        expect(frame.kernelCoordinates).toEqual([]);
        expect(frame.frobenius).toEqual([]);
        expect(frame.catalog.groupOrder).toEqual(connectedOrderPolynomial(input));
        expect(frame.catalog.branch(12).obstructionCount).toBe(m);
      }
    },
  );

  it(
    'certifies a reordered ' +
      form +
      ' chain and a coupled torus of order-three diagram action up to sign',
    () => {
      for (const [n, m, scalarKernel] of [
        [6, 3, 1],
        [12, 6, 2],
        [20, 5, 1],
      ]) {
        const { input, basis, M, chain } = coupled(n, m, step);
        const frame = intermediateTypeAPresentation(input, { firstRoot: chain[0] });
        expect(frame.chain).toEqual(chain);
        expect(frame.form).toBe(form);
        expect(frame.centralBasis).toEqual(transpose(basis).slice(0, 3));
        expect(frame.coveringMatrix).toEqual(basis);
        expect(frame.frobenius).toEqual(M);
        expect(frame.kernelOrder).toBe(m);
        expect(frame.kernelCoordinates).toEqual([2n, 2n, 2n]);
        expect(frame.catalog.centralOrder).toEqual(q.pow(3).sub(step));
        expect(frame.catalog.groupOrder).toEqual(connectedOrderPolynomial(input));
        expect(frame.catalog.branch(m).requiredPrimePart).toBe(1);
        expect(frame.catalog.branch(m).scalarKernel).toBe(scalarKernel);

        const reverse = intermediateTypeAPresentation(input);
        expect(reverse.chain).toEqual([...chain].reverse());
        expect(reverse.kernelCoordinates).toEqual(Array<bigint>(3).fill(BigInt(m - 2)));
        expect(reverse.frobenius).toEqual(M);
        const generator = {
          central: [2, 2, 2].map((i) => new Rational(i, m)),
          derived: chain.map((_, i) => new Rational(i + 1, m)),
        };
        expect(frame.combine(generator).equals(ss(input.W))).toBe(true);

        const y = {
          central: [turn(3), turn(0), turn(2)],
          derived: chain.map((_, i) => turn(i + 1)),
        };
        const elt = frame.combine(y);
        const derived = [...y.derived];
        if (step === -1) {
          derived.reverse();
        }
        const expected = frame.combine({
          central: [zero, turn(step * 2), turn(step * 3)],
          derived,
        });
        expect(elt.pullback(input.F).equals(expected)).toBe(true);
        expect(frame.combine(frame.split(elt)).equals(elt)).toBe(true);
        expect(reverse.combine(reverse.split(elt)).equals(elt)).toBe(true);
        const weight = basis.map((_, i) => (1n << 79n) + BigInt(i));
        const v = frame.restrictWeight(weight);
        expect(frame.liftWeight(v)).toEqual(weight);
        const sum = (xs: readonly Rational[], w: readonly bigint[]) =>
          xs.reduce((s, x, i) => s.add(x.mul(w[i])), zero);
        const expectedPhase = sum(y.central, v.central).add(sum(y.derived, v.derived));
        expect(elt.evaluate(weight).sub(expectedPhase).denominator).toBe(1n);
      }
    },
  );

  it('evaluates the ' + form + ' determinant in both central bases on a nonlifting class', () => {
    let input = spets(rootdatum('gl', 4));
    if (step === -1) {
      input = rootdatum('u', 4);
    }
    for (const sign of [1, -1]) {
      const frame = intermediateTypeAPresentation(input, {
        centralBasis: [Array<number>(4).fill(sign)],
      });
      const weight = frame.restrictWeight([1, 1, 1, 1]);
      expect(weight.central).toEqual([4n * BigInt(sign)]);
      const field = 4 + step;
      const at = frame.catalog.at(field);
      const row = at.reduceRow({
        primary: [{ degree: 1, partition: [4] }],
        exponents: [1],
        torusWeight: weight.central,
        scalarWeight: -4,
      });
      const xi = new Rational(1, 16);
      const column = at.reduceClass({
        primary: [
          { degree: 1, partition: [3] },
          { degree: 1, partition: [1] },
        ],
        exponents: [0, 1],
        scalar: xi,
        torus: [xi.mul(sign)],
      });
      expect(column.family.obstruction).toBe(1);
      expect(row.value(column)).toEqual(new Polynomial([CyclotomicNumber.rootOfUnity(4, 1)]));
    }
  });

  it(
    'runs the nonlifting ' + form + ' projector from the lattice without a kernel or a permutation',
    () => {
      const W = rootdatum('slmod', 6, 3);
      const order = [0, 1, 2, 3, 4];
      if (step === -1) {
        order.reverse();
      }
      const frame = intermediateTypeAPresentation(spets(W, order));
      const branch = frame.catalog.branch(6);
      const pair = (length: number) =>
        [0, 1].map(() => ({ degree: 1, partition: [length], residue: 0 }));
      const [row] = branch.rowFamilies({ order: 3, primary: pair(1) });
      const cols = [...branch.classFamilies({ order: 1, primary: pair(3) })];
      const col = cols.find((x) => x.obstruction === 1 && x.labelPower === 0)!;
      const trace = row.expression(col);
      expect(trace.formula.components.map((x) => x.order)).toEqual([1, 3]);
      expect(trace.polynomialValue(18 + step, { starts: [3, 15] }, { starts: [0, 1] })).toEqual(
        new Polynomial([1]).add(new Polynomial([2], 2)).scale(new Rational(step, 3)),
      );
    },
  );
}

it('distinguishes central attachments of equal order in both forms of type A', () => {
  const gl = intermediateTypeAPresentation(rootdatum('gl', 5));
  const gu = intermediateTypeAPresentation(rootdatum('u', 5));
  const W = rootdatum('tgl', 5, 2);
  const twist = intermediateTypeAPresentation(W);
  const inversion = identity(W.rank).map((row) => row.map((x) => -x));
  const twistedUnitary = intermediateTypeAPresentation(spets(W, inversion));

  // The first fundamental weight needs central charge 1 or 2, respectively.
  // Inversion changes the Frobenius, preserving this integral distinction.
  const derived = [1n, 0n, 0n, 0n];
  const ordinary = { central: [1n], derived };
  const attached = { central: [2n], derived };
  for (const [standard, other, step] of [
    [gl, twist, 1],
    [gu, twistedUnitary, -1],
  ] as const) {
    expect(other.form).toBe(standard.form);
    expect(other.catalog.groupOrder).toEqual(standard.catalog.groupOrder);
    for (const frame of [standard, other]) {
      expect(frame.kernelOrder).toBe(5);
      expect(frame.frobenius).toEqual([[step]]);
    }
    expect(standard.kernelCoordinates).toEqual([4n]);
    expect(other.kernelCoordinates).toEqual([2n]);
    expect(standard.restrictWeight(standard.liftWeight(ordinary))).toEqual(ordinary);
    expect(other.restrictWeight(other.liftWeight(attached))).toEqual(attached);
    expect(() => standard.liftWeight(attached)).toThrow(/kernel/);
    expect(() => other.liftWeight(ordinary)).toThrow(/kernel/);
  }
  expect(gl.restrictWeight([1, 0, 0, 0, 0])).toEqual({ central: [1n], derived: [1n, 0n, 0n, 0n] });
  expect(gl.liftWeight({ central: [1], derived: [1, 0, 0, 0] })).toEqual([1n, 0n, 0n, 0n, 0n]);
  expect(() => gl.liftWeight({ central: [], derived: [1, 0, 0, 0, 0] })).toThrow(/central/);
  expect(() => gl.restrictWeight([1])).toThrow(/rank/);
  expect(() => gl.combine({ central: [], derived: [zero, zero, zero, zero, zero] })).toThrow(
    /central/,
  );
});

it('transports the central action by conjugation in the chosen cocharacter basis', () => {
  const { input, chain, M } = coupled(12, 6, -1);
  const standard = intermediateTypeAPresentation(input, { firstRoot: chain[0] });
  const change = [
    [1, 3, 0],
    [0, 1, 1],
    [0, 0, 1],
  ];
  const basis = multiply(transpose(change), standard.centralBasis);
  const frame = intermediateTypeAPresentation(input, { firstRoot: chain[0], centralBasis: basis });
  expect(frame.frobenius).toEqual(multiply(multiply(integerInverse(change), M), change));
  expect(frame.kernelCoordinates).toEqual([2n, 0n, 2n]);
  expect(frame.catalog.groupOrder).toEqual(standard.catalog.groupOrder);
  const doubled = basis.map((row) => row.map((x) => 2 * x));
  expect(() => intermediateTypeAPresentation(input, { centralBasis: doubled })).toThrow(
    /saturated/,
  );
  expect(() => intermediateTypeAPresentation(input, { centralBasis: basis.slice(1) })).toThrow(
    /saturated/,
  );
});

it('takes the prime-to-characteristic geometric lift for a nonreduced kernel', () => {
  const W = rootdatum('gl', 6);
  const frame = intermediateTypeAPresentation(W);
  const x = ss(W, [new Rational(1, 5), 0, 0, 0, 0, 0]);
  for (const [p, order] of [
    [0, 6],
    [2, 3],
    [3, 2],
    [7, 6],
  ]) {
    const y = frame.split(x, p);
    expect(frame.combine(y).equals(x)).toBe(true);
    const a = y.derived[0].mul(order);
    expect(a.numerator >= 0n && a.numerator < a.denominator).toBe(true);
    if (p !== 0) {
      expect([...y.derived, ...y.central].every((z) => z.denominator % BigInt(p) !== 0n)).toBe(
        true,
      );
    }
  }
  expect(() => frame.split(x, 5)).toThrow(/order/);
  expect(() => frame.split(x, 4)).toThrow(/prime/);
  expect(() => frame.split(ss(rootdatum('gl', 6)))).toThrow(/datum/);
});

it('handles arbitrary central actions independently of the root action, including rank zero and A₁', () => {
  const product = directProduct(
    torus([
      [1, 3],
      [-1, -2],
    ]),
    rootdatum('su', 4),
  );
  const frame = intermediateTypeAPresentation(product);
  expect(frame.form).toBe('unitary');
  expect(frame.kernelOrder).toBe(1);
  expect(frame.frobenius).toEqual([
    [1, 3],
    [-1, -2],
  ]);
  expect(frame.catalog.centralOrder).toEqual(q.pow(2).add(q).add(1));
  const pure = intermediateTypeAPresentation(torus([[-1]]));
  expect(pure.dimension).toBe(1);
  expect(pure.catalog.groupOrder).toEqual(q.add(1));
  const trivial = intermediateTypeAPresentation(torus(0));
  expect(trivial.combine(trivial.split(ss(trivial.coset.W))).order).toBe(1n);
  expect(trivial.liftWeight(trivial.restrictWeight([]))).toEqual([]);

  const U = rootdatum('u', 2);
  const linear = intermediateTypeAPresentation(U);
  const unitary = intermediateTypeAPresentation(U, { form: 'unitary' });
  expect(linear.form).toBe('linear');
  expect(unitary.form).toBe('unitary');
  expect(linear.frobenius).toEqual([[-1]]);
  expect(linear.catalog.groupOrder).toEqual(unitary.catalog.groupOrder);
  expect(linear.catalog.at(3).branch.determinantIndex).toBe(1);
});

it('checks the derived component, the endpoint and the full graph action', () => {
  expect(() => intermediateTypeAPresentation(rootdatum('sp', 6))).toThrow(/type A/);
  const W = rootdatum('sl', 4);
  expect(() => intermediateTypeAPresentation(W.product(W))).toThrow(/type A/);
  expect(() => intermediateTypeAPresentation(W, { firstRoot: 1 })).toThrow(/endpoint/);
  expect(() => intermediateTypeAPresentation(torus(3), { firstRoot: 0 })).toThrow(/endpoint/);
  expect(() => intermediateTypeAPresentation(W, { form: 'unitary' })).toThrow(/action/);
  expect(() => intermediateTypeAPresentation(rootdatum('su', 4), { form: 'linear' })).toThrow(
    /action/,
  );
});

it('requires the recognized dimension and diagram action when descending an existing expression', () => {
  const source = generalLinearCharacterExpression(
    rootdatum('gl', 4),
    { factors: [{ degree: 1, partition: [4], character: 'a' }] },
    [{ degree: 1, partition: [4], element: symbolicConstant(1) }],
  );
  const frame = intermediateTypeAPresentation(rootdatum('slmod', 4, 2));
  expect(intermediateTypeACharacter(source, frame).centralConditions.kernelOrder).toBe(2);
  const wrong = intermediateTypeAPresentation(rootdatum('su', 4));
  expect(() => intermediateTypeACharacter(source, wrong)).toThrow(/form/);
  expect(() => intermediateTypeACatalog(8, 'linear', frame)).toThrow(/dimension/);
  expect(() => intermediateTypeAPresentation(rootdatum('sl', 3), { maximumTerms: 0 })).toThrow(
    /maximumTerms/,
  );
});
