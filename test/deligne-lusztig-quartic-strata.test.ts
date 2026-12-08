import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { quarticStratumCases } from './fixtures/deligne-lusztig-quartic-strata.ts';
import {
  quarticStratumParameter,
  verifyQuarticStratumCase,
  verifyQuarticStratumSpecialization,
} from './fixtures/verify-deligne-lusztig-quartic-strata.ts';
import { scalarSymbolicCases } from './fixtures/verify-deligne-lusztig-scalar.ts';

for (const c of quarticStratumCases) {
  it(`formal shorter quartic orbit: ${c.name}`, () => {
    verifyQuarticStratumCase(api, c);
  });
  if (c.relation === 'scalar') {
    for (const selected of scalarSymbolicCases('quartic').filter((item) => item.form === c.form)) {
      it(`formal quartic scalar Green column: ${c.name} p=${selected.characteristic} ${selected.label}`, () => {
        verifyQuarticStratumCase(api, c, selected);
      });
      let fields = [3, 5];
      if (selected.characteristic === 2) {
        fields = [2, 4];
      }
      for (const q of fields) {
        it(`specializes quartic scalar Green columns after formal checks: ${c.name} q=${q} ${selected.label}`, () => {
          expect(verifyQuarticStratumSpecialization(api, c, q, selected)).toBeGreaterThanOrEqual(3);
        });
      }
    }
  }
  let fields = [2, 3, 4, 5];
  if (c.relation === 'square-multiplier') {
    fields = [3, 5, 9];
  }
  for (const q of fields) {
    it(`specializes shorter quartic orbits after formal checks: ${c.name} q=${q}`, () => {
      expect(verifyQuarticStratumSpecialization(api, c, q)).toBeGreaterThanOrEqual(3);
    });
  }
}

it('independent scalar degree follows from the symplectic group and quartic torus orders', () => {
  const q = new api.LaurentPolynomial([0n, 1n]);
  const groupPrimePart = q.pow(2).sub(1).mul(q.pow(4).sub(1));
  const torusOrder = q.pow(2).add(1);
  const degree = new api.LaurentPolynomial([1n, 0n, -2n, 0n, 1n]);
  expect(degree.mul(torusOrder)).toEqual(groupPrimePart);
  // The connected multiplier torus contributes q-1 to both orders in GSp4.
  expect(degree.mul(torusOrder).mul(q.sub(1))).toEqual(groupPrimePart.mul(q.sub(1)));
});

it('independent exchanged-factor degree is the signed anisotropic A1 degree over q squared', () => {
  const q = new api.LaurentPolynomial([0n, 1n]);
  const degree = new api.LaurentPolynomial([1n, 0n, -1n]);
  expect(degree.mul(q.pow(2).add(1))).toEqual(q.pow(4).sub(1).neg());
});

it('constructs every shorter quartic orbit and named scalar coefficient without selecting a field', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was chosen');
  });
  try {
    for (const c of quarticStratumCases) {
      verifyQuarticStratumCase(api, c);
      if (c.relation === 'scalar') {
        for (const selected of scalarSymbolicCases('quartic').filter(
          (item) => item.form === c.form,
        )) {
          verifyQuarticStratumCase(api, c, selected);
        }
      }
    }
  } finally {
    spy.mockRestore();
  }
});

it('separates scalar, two-point and regular quartic guards before theta evaluation', () => {
  const scalar = quarticStratumCases.find((c) => c.form === 'csp' && c.relation === 'scalar');
  const square = quarticStratumCases.find((c) => c.relation === 'square-multiplier');
  if (scalar === undefined || square === undefined) {
    throw new Error('Missing shorter-orbit expectations');
  }
  const one = verifyQuarticStratumCase(api, scalar);
  const two = verifyQuarticStratumCase(api, square);
  const spy = vi.spyOn(api.CyclotomicNumber, 'rootOfUnity').mockImplementation(() => {
    throw new Error('Theta was evaluated before class guards');
  });
  try {
    expect(() =>
      one.specialize({
        fieldSize: 3,
        eigenvalues: { a: new api.Rational(1, 4), mu: new api.Rational(1, 2) },
      }),
    ).toThrow(/equality/);
    expect(() => two.specialize({ fieldSize: 3, eigenvalues: { a: 0, mu: 0 } })).toThrow(
      /regularity/,
    );
    expect(() => two.specialize({ fieldSize: 2, eigenvalues: { a: 0, mu: 0 } })).toThrow(
      /characteristic/,
    );
    expect(() =>
      one.specialize({
        fieldSize: 3,
        eigenvalues: { a: new api.Rational(1, 20), mu: new api.Rational(1, 2) },
      }),
    ).toThrow(/equality/);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('keeps nonsquare multipliers and scalar rational labels explicit', () => {
  const scalar = quarticStratumCases.find((c) => c.form === 'sp' && c.relation === 'scalar');
  const square = quarticStratumCases.find((c) => c.relation === 'square-multiplier');
  if (scalar === undefined || square === undefined) {
    throw new Error('Missing shorter-orbit expectations');
  }
  const parameter = quarticStratumParameter(api, scalar);
  const invalidSquare = {
    ...parameter,
    relation: 'square-multiplier' as const,
    unipotent: 'identity' as const,
  };
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('sp', 4), scalar.word, invalidSquare),
  ).toThrow(/nonsquare multiplier/);
  expect((): void => {
    const result: unknown = Reflect.apply(api.deligneLusztigExpression, undefined, [
      api.rootdatum('sp', 4),
      scalar.word,
      { ...parameter, unipotent: 'regular' },
    ]);
    if (result !== undefined) {
      throw new Error('Invalid scalar alias was accepted');
    }
  }).toThrow(/rational unipotent label/);
  const selected = scalarSymbolicCases('quartic').find(
    (c) => c.form === 'sp' && c.characteristic === 2,
  );
  if (selected === undefined) {
    throw new Error('Missing characteristic-two scalar fixture');
  }
  const even = verifyQuarticStratumCase(api, scalar, selected);
  expect(() => even.specialize({ fieldSize: 3, eigenvalues: { a: 0 } })).toThrow(/characteristic/);
});

it('rejects unsupported JavaScript quartic unipotent selections', () => {
  const c = quarticStratumCases.find((item) => item.relation === 'square-multiplier');
  if (c === undefined) {
    throw new Error('Missing outside-field expectation');
  }
  const parameter = quarticStratumParameter(api, c);
  for (const extra of [
    { unipotent: 'subregular' },
    { unipotentClass: { label: '2,2(11)', characteristic: 0 } },
  ]) {
    expect((): void => {
      const result: unknown = Reflect.apply(api.deligneLusztigExpression, undefined, [
        api.rootdatum('csp', 4),
        c.word,
        { ...parameter, ...extra },
      ]);
      if (result !== undefined) {
        throw new Error('An unsupported quartic unipotent selection was accepted');
      }
    }).toThrow(/identity or regular/);
  }
});

it('snapshots the quartic scalar rational selection without retaining unrelated caller data', () => {
  const c = quarticStratumCases.find((item) => item.form === 'sp' && item.relation === 'scalar');
  if (c === undefined) {
    throw new Error('Missing scalar expectation');
  }
  const selection = { label: '22(11)', characteristic: 0 as const, context: ['caller-owned'] };
  const parameter = quarticStratumParameter(api, c);
  if (parameter.relation !== 'scalar') {
    throw new Error('Expected scalar test parameters');
  }
  const expression = api.deligneLusztigExpression(api.rootdatum('sp', 4), c.word, {
    ...parameter,
    unipotentClass: selection,
  });
  selection.label = '4(11)';
  if (expression.parameter.stratum !== 'quartic' || expression.parameter.relation !== 'scalar') {
    throw new Error('Expected a quartic scalar expression');
  }
  expect(expression.parameter.unipotentClass).toEqual({ label: '22(11)', characteristic: 0 });
  expect(Object.isFrozen(expression.parameter.unipotentClass)).toBe(true);
});
