import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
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
