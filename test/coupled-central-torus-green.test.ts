import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { directFactors, IntegralFactorizationError } from '../src/rootdata/DirectFactors.js';
import { CentralTorusClassFamily } from '../src/unipotent/products/CentralTorusClasses.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import {
  coupledGreenFixture,
  coupledGreenInput,
  verifyCoupledGreenCase,
  verifyMixedInvolutionGreen,
} from './fixtures/verify-coupled-green.ts';

for (const entry of coupledGreenFixture().cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`matches full exact ${kind} coefficients for ${entry.name}`, () => {
      verifyCoupledGreenCase(api, entry, coupledGreenInput(api, entry), kind);
    });
    it(`checks independent ${kind} formulas on the adjoint quotient for ${entry.name}`, () => {
      const quotient = entry.blockDimensions
        .map((n) => api.rootdatum('pgl', n))
        .reduce((a, b) => a.product(b));
      verifyCoupledGreenCase(api, entry, quotient, kind);
    });
  }
}

it('gives q+1 and 1-q for the two PGL4 mixed-involution transports', () => {
  verifyMixedInvolutionGreen(api);
});

it('leaves class construction independent of Green factorization', () => {
  const blocked = vi.spyOn(kernel, 'greenFactorization').mockImplementation((): never => {
    throw new Error('Unexpected Green factorization');
  });
  try {
    const entry = coupledGreenFixture().cases[0];
    const uc = api.unipotentClasses(coupledGreenInput(api, entry), 3);
    expect(uc.classes.map((c) => c.name)).toEqual(entry.columnNames);
    expect(uc.springerSeries).toHaveLength(1);
    expect(uc.rationalClassesAt(3)).toEqual(entry.rationalClasses);
    expect(blocked).not.toHaveBeenCalled();
  } finally {
    blocked.mockRestore();
  }
});

for (const entry of coupledGreenFixture().cases) {
  it(`accepts the ordinary root datum for ${entry.name}`, () => {
    const input = coupledGreenInput(api, entry).W;
    verifyCoupledGreenCase(api, entry, input);
    verifyCoupledGreenCase(api, entry, input, 'unipotent');
  });
}

it('preserves central Frobenius while reusing the same split root values', () => {
  const entry = coupledGreenFixture().cases[0];
  const H = coupledGreenInput(api, entry).W;
  const F = api.spets(H, [
    [1, 0, 0],
    [-1, -1, -1],
    [0, 0, 1],
  ]);
  expect(F.order).toBe(2);
  expect(F.phi).toEqual(api.spets(H).phi);
  verifyCoupledGreenCase(api, entry, F);
  verifyCoupledGreenCase(api, entry, F, 'unipotent');
  expect(api.greenTable(F).uc.coset).toBe(F);
});

it('retains exact coefficients through paired-root reordering and an integral basis shear', () => {
  const entry = coupledGreenFixture().cases[1];
  const H = coupledGreenInput(api, entry).W;
  const basis = [
    [1, 1000, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ];
  const inverse = integerInverse(basis);
  const order = [0, 2, 1];
  const changed = new api.RootDatum(
    multiply(
      order.map((i) => H.simpleroots[i]),
      basis,
    ),
    multiply(
      order.map((i) => H.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  verifyCoupledGreenCase(api, entry, changed);
  verifyCoupledGreenCase(api, entry, changed, 'unipotent');
});

it('specializes the exact split formula in even and odd characteristic', () => {
  const entry = coupledGreenFixture().cases[0];
  const H = coupledGreenInput(api, entry);
  const symbolic = api.greenTable(H);
  for (const q of [2, 3, 4, 5, 9]) {
    const table = api.greenTable(H, q);
    expect(table.scalar).toEqual(
      symbolic.scalar.map((r) => r.map((p) => p.evaluate(q).toBigInt())),
    );
    expect(table.cardClass).toEqual([
      1n,
      BigInt(q * q - 1),
      BigInt(q * q - 1),
      BigInt(q * q - 1) ** 2n,
    ]);
    expect(table.uc.coset).toBe(H);
  }
  const fixed = api.unipotentClasses(H, 3);
  expect(() => api.greenTable(fixed, 5)).toThrow(/characteristic/);
});

it('keeps the coupled lattice and unsupported capabilities explicit', () => {
  const H = coupledGreenInput(api, coupledGreenFixture().cases[0]).W;
  expect(() => directFactors(H)).toThrow(IntegralFactorizationError);
  expect(() => api.iccTable(H)).toThrow(/ICC series.*not available/);
  expect(() => api.unipotentCharacters(H)).toThrow(IntegralFactorizationError);
  const W = api.rootdatum('pgl', 4);
  const splitting = api.rationalSemisimpleClasses(W, api.ss(W, [0, new api.Rational(1, 2), 0]), 3);
  const nonsplit = splitting.classes[1].connectedFrobenius;
  const model = new CentralTorusClassFamily(nonsplit.W, 3, nonsplit);
  expect(model.valueProvider().greenRowNames).toEqual(['11', '2']);
  const original = api.rootdatum('pgl', 6);
  const inner = api.subspets(original, [0, 1, 3, 4]).W;
  let longest = inner.reflectionMatrices[0];
  for (const root of [1, 0, 2, 3, 2]) {
    longest = multiply(longest, inner.reflectionMatrices[root]);
  }
  const twist = api.spets(
    inner,
    longest.map((row) => row.map((v) => -v)),
  );
  const unsupported = new CentralTorusClassFamily(inner, 3, twist);
  expect(() => unsupported.valueProvider()).toThrow(/split root Frobenius on the return factor/);
});
