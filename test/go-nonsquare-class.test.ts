import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { goOuterDatum } from './fixtures/OrthogonalSimilitudes.ts';
import { canonicalPolynomial } from './fixtures/canonical.ts';

const multiplier = a.symbolicElement('mu', { fieldDegree: 1 });
const scalarRoot = a.symbolicElement('c', { fieldDegree: 2 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: multiplier });
const linear = { length: 1, sign: 1, element: a.symbolicConstant(1), multiplicity: 1 } as const;
const primary = { multiplier, scalarRoot, cycles: [] } as const;
const tensorAxis: a.OrthogonalJordanCharacter = {
  factors: [],
  residual: { rank: 2, characterIndex: 1 },
};

it('infers the GSO return form using unitary multiplicity independently of the trace degree', () => {
  for (const [form, opposite] of [
    ['split', 'nonsplit'],
    ['nonsplit', 'split'],
  ] as const) {
    const group = goOuterDatum(8, form);
    for (const [multiplicity, expected] of [
      [1, opposite],
      [2, form],
    ] as const) {
      const block: a.SignedJordanCycle = {
        length: 2,
        sign: -1,
        element: a.symbolicElement('t', { fieldDegree: 4, norm: multiplier, normToDegree: 2 }),
        multiplicity,
        unipotentPartition: [multiplicity],
      };
      const parameter = a.goNonsquareClass(group, { ...primary, cycles: [block] });
      expect(parameter).toMatchObject({
        kind: 'connected',
        class: {
          kind: 'nonsquare',
          orientation: 'even',
          exchanged: { rank: 4 - multiplicity, form: expected },
        },
      });
    }
  }
});

it('retains both GSO orientations although their induced GO values agree', () => {
  const G = goOuterDatum(2, 'split');
  const family = a.goCharacterParameters(G, tensorAxis, 'omega');
  for (const [orientation, expected] of [
    ['even', 1],
    ['odd', -1],
  ] as const) {
    const parameter = a.goNonsquareClass(G, { ...primary, orientation });
    if (parameter.kind !== 'connected') {
      throw new Error('Expected a proper similitude');
    }
    const gso = a.gsoCharacterExpression(G, family.connected[0], parameter.class);
    expect(gso.terms[0].coefficient.equals(expected)).toBe(true);
    expect(a.goCharacterExpression(G, family.characters[0], parameter).terms).toEqual([]);
  }
});

it('keeps Jordan partitions and all field conditions when the primaries fill the rank', () => {
  const G = goOuterDatum(2, 'split');
  const [label] = a.goCharacterParameters(G, tensorAxis, 'omega').characters;
  const partition = [2];
  const mixed = a.goNonsquareClass(G, {
    ...primary,
    cycles: [{ ...linear, multiplicity: 2, unipotentPartition: partition }],
  });
  partition[0] = 1;
  expect(a.goCharacterExpression(G, label, mixed).terms[0].coefficient.equals(1)).toBe(true);

  const restricted: a.SymbolicElement = {
    ...linear.element,
    constraints: [{ kind: 'characteristic-not', prime: 3 }],
  };
  const semisimple = a.goNonsquareClass(G, {
    ...primary,
    cycles: [linear, { ...linear, element: restricted }],
  });
  if (semisimple.kind !== 'connected') {
    throw new Error('Expected a proper similitude');
  }
  expect(semisimple.class.exchanged).toBeUndefined();
  expect(Object.isFrozen(semisimple.class.cycles)).toBe(true);
  const f = a.pgoCharacterExpression(goOuterDatum(2, 'split', true), label, semisimple);
  // The two split tensor axes give St(diag(1,mu)) + St(I).
  expect(f.terms[0].coefficient.equals(a.q.add(1))).toBe(true);
  const options = {
    fieldSize: 3,
    character: [0],
    eigenvalues: { mu: new a.Rational(1, 2), c: new a.Rational(1, 4) },
  };
  expect(() => f.specialize(options)).toThrow(/characteristic/);
  expect(
    f
      .specialize({
        ...options,
        fieldSize: 5,
        eigenvalues: { mu: new a.Rational(1, 4), c: new a.Rational(1, 8) },
      })
      .value.equals(6),
  ).toBe(true);
});

it('keeps the ordered rational marks on an odd return, including a line at rank zero', () => {
  for (const [form, characterIndex, epsilon] of [
    ['split', 56, 1],
    ['nonsplit', 185, -1],
  ] as const) {
    const line = a.goNonsquareClass(goOuterDatum(2, form), {
      ...primary,
      cycles: [{ ...linear, sign: -1, element: z }],
    });
    expect(line).toMatchObject({ kind: 'nonsquare-outer', exchanged: { rank: 0 } });
    const G = goOuterDatum(9, form);
    const row = a.goCharacterParameters(
      G,
      { factors: [], residual: { rank: 9, form, characterIndex } },
      'omega',
    );
    for (const [returnLabel, sign] of [
      ['531(11,2)', 1],
      ['531(2,11)', -1],
    ] as const) {
      const parameter = a.goNonsquareClass(G, { ...primary, returnLabel });
      expect(parameter).toMatchObject({
        kind: 'nonsquare-outer',
        exchanged: { rank: 4, unipotentLabel: returnLabel },
      });
      const value = a.goCharacterExpression(G, row.characters[0], parameter);
      const numerator = a.q
        .pow(8)
        .sub(a.q.pow(4))
        .mul(epsilon * sign);
      expect(canonicalPolynomial(value.terms[0].coefficient)).toEqual(
        canonicalPolynomial(new a.RationalLaurentPolynomial(numerator, 4)),
      );
    }
  }
});

it('rejects inconsistent marks, excess dimensions and incompatible Witt signs at construction', () => {
  const G = goOuterDatum(2, 'split');
  expect(() =>
    a.goNonsquareClass(G, { ...primary, cycles: [linear], orientation: 'even' }),
  ).toThrow(/orientation/);
  expect(() =>
    a.goNonsquareClass(G, { ...primary, cycles: [linear, linear], returnLabel: '2' }),
  ).toThrow(/return/);
  expect(() => a.goNonsquareClass(G, { ...primary, cycles: [linear, linear, linear] })).toThrow(
    /rank/,
  );
  expect(() => a.goNonsquareClass(G, { ...primary, scalarRoot: multiplier })).toThrow(/quadratic/);
  expect(() => a.goNonsquareClass(G, { ...primary, returnLabel: 'unknown' })).toThrow();
  expect(() =>
    a.goNonsquareClass(goOuterDatum(2, 'nonsplit'), { ...primary, cycles: [linear, linear] }),
  ).toThrow(/Witt/);
  expect(() => a.goNonsquareClass(goOuterDatum(2, 'split', true), primary)).toThrow();
});
