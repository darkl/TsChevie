import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { evenSymplecticPoint } from './fixtures/SymplecticJordanCases.ts';

function exact(values: readonly a.ValuePolynomial[]) {
  return values.map((value) => canonicalPolynomial(value));
}
function negative(value: a.SymbolicElement): a.SymbolicElement {
  return {
    ...value,
    expression: { kind: 'product', factors: [{ kind: 'constant', value: -1 }, value.expression] },
  };
}
function square(value: a.SymbolicElement): a.SymbolicElement {
  return { ...value, expression: { kind: 'power', value: value.expression, exponent: 2 } };
}
function fixed(rank: number, element: a.SymbolicElement, label: string, characteristic: 0 | 2 = 0) {
  return { rank, element, unipotentClass: { characteristic, label } };
}
function mixed(
  left: string,
  right: string,
  root: a.SymbolicElement = a.symbolicConstant(1),
  multiplier?: a.SymbolicElement,
): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [fixed(1, root, left), fixed(2, negative(root), right)],
    ...(multiplier === undefined ? {} : { multiplier }),
  };
}

it('keeps the adjoint lattice, input Frobenius, original labels and canonical character records on Sp lifts', () => {
  const group = a.rootdatum('psp', 6);
  const coset = a.spets(group);
  const parameter = mixed('2(11)', '211(2)');
  const values = a.unipotentCharacterValues(coset, parameter);
  const cover = a.unipotentCharacterValues(a.rootdatum('sp', 6), parameter);
  expect(values.group).toBe(group);
  expect(values.coset).toBe(coset);
  expect(values.characters).toEqual(a.unipotentCharacters(coset).characters);
  expect(exact(values.scalar)).toEqual(exact(cover.scalar));
  expect(values.parameter.selfDualBlocks?.map((block) => block.unipotentClass?.label)).toEqual([
    '2(11)',
    '211(2)',
  ]);
  const opposite = a.unipotentCharacterValues(group, {
    ...parameter,
    selfDualBlocks: (parameter.selfDualBlocks ?? []).map((block) => ({
      ...block,
      element: negative(block.element),
    })),
  });
  expect(exact(opposite.scalar)).toEqual(exact(values.scalar));
});

it('uses one common odd-q similitude, preserving distinct relative rational signs', () => {
  const group = a.rootdatum('csp', 6);
  const same = a.unipotentCharacterValues(group, mixed('2(11)', '211(11)'));
  const simultaneous = a.unipotentCharacterValues(group, mixed('2(2)', '211(2)'));
  const opposite = a.unipotentCharacterValues(group, mixed('2(11)', '211(2)'));
  expect(same.selfDualUnipotentOrbit?.representatives).toHaveLength(2);
  expect(same.selfDualUnipotentOrbit).toEqual(simultaneous.selfDualUnipotentOrbit);
  expect(exact(same.scalar)).toEqual(exact(simultaneous.scalar));
  expect(exact(same.scalar)).not.toEqual(exact(opposite.scalar));
  expect(exact(same.uniform)).toEqual(exact(opposite.uniform));
  expect(same.characters).toEqual(a.unipotentCharacters(group).characters);
});

it('retains a formal multiplier and square-root class relation before choosing an odd field', () => {
  const mu = a.symbolicElement('mu', { fieldDegree: 1 });
  const rho = a.symbolicElement('rho', { fieldDegree: 1 });
  const parameter = mixed('2(11)', '211(2)', rho, mu);
  const values = a.unipotentCharacterValues(a.rootdatum('csp', 6), parameter);
  const cover = a.unipotentCharacterValues(a.rootdatum('sp', 6), mixed('2(11)', '211(2)'));
  expect(exact(values.scalar)).toEqual(exact(cover.scalar));
  expect(values.parameter.multiplier).toEqual(mu);
  expect(values.classConditions).toContainEqual({
    kind: 'equal',
    left: { kind: 'power', value: rho.expression, exponent: 2 },
    right: mu.expression,
  });
  const at = { fieldSize: 5, eigenvalues: { mu: new a.Rational(1, 2), rho: new a.Rational(1, 4) } };
  expect(values.specialize(at).scalar).toEqual(
    cover.specialize({ fieldSize: 5, eigenvalues: {} }).scalar,
  );
  expect(() =>
    values.specialize({
      fieldSize: 5,
      eigenvalues: { mu: new a.Rational(1, 4), rho: new a.Rational(1, 4) },
    }),
  ).toThrow(/condition|equal/);
});

it('evaluates the regular nonsquare-multiplier Levi stratum with exact constant coefficients', () => {
  const mu = a.symbolicElement('mu', { fieldDegree: 1 });
  const parameter: a.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier: mu,
    cycles: [
      {
        length: 2,
        sign: -1,
        multiplicity: 1,
        element: a.symbolicElement('z', { fieldDegree: 4, norm: mu, normToDegree: 2 }),
      },
    ],
  };
  const values = a.unipotentCharacterValues(a.rootdatum('csp', 4), parameter);
  const paired = canonicalPolynomial(
    new a.RationalLaurentPolynomial(a.q.mul(a.q.pow(2).add(1)), 2n),
  );
  const wide = canonicalPolynomial(new a.RationalLaurentPolynomial(a.q.mul(a.q.add(1).pow(2)), 2n));
  const cusp = canonicalPolynomial(new a.RationalLaurentPolynomial(a.q.mul(a.q.sub(1).pow(2)), 2n));
  for (const [i, character] of values.characters.entries()) {
    const degree = canonicalPolynomial(character.degree);
    let coefficient = 1;
    if (JSON.stringify(degree) === JSON.stringify(paired)) {
      coefficient = 0;
    } else if (JSON.stringify(degree) === JSON.stringify(wide)) {
      coefficient = -1;
    } else {
      expect([
        canonicalPolynomial(a.q.pow(4)),
        canonicalPolynomial(a.q.pow(0)),
        cusp,
      ]).toContainEqual(degree);
    }
    // Independent Coxeter-torus restriction: (1,St,paired,paired,wide,cusp)=(1,1,0,0,-1,1).
    expect(canonicalPolynomial(values.scalar[i])).toEqual(
      canonicalPolynomial(a.LaurentPolynomial.of(coefficient)),
    );
  }
  expect(
    values.specialize({
      fieldSize: 3,
      eigenvalues: { mu: new a.Rational(1, 2), z: new a.Rational(1, 20) },
    }).scalar,
  ).toHaveLength(6);
});

it('retains mixed unitary partitions in the nonsquare-multiplier Levi route', () => {
  const mu = a.symbolicElement('mu', { fieldDegree: 1 });
  const point = (
    multiplier: a.SymbolicElement,
    partition: readonly number[],
  ): a.SymplecticSemisimpleCycleParameter => ({
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier,
    cycles: [
      {
        length: 1,
        sign: -1,
        multiplicity: 2,
        unipotentPartition: partition,
        element: a.symbolicElement('z', { fieldDegree: 2, norm: multiplier }),
      },
    ],
  });
  for (const partition of [[1, 1], [2]]) {
    const values = a.unipotentCharacterValues(a.rootdatum('csp', 4), point(mu, partition));
    const cover = a.unipotentCharacterValues(
      a.rootdatum('sp', 4),
      point(a.symbolicConstant(1), partition),
    );
    expect(exact(values.scalar)).toEqual(exact(cover.scalar));
    expect(
      values.specialize({
        fieldSize: 3,
        eigenvalues: { mu: new a.Rational(1, 2), z: new a.Rational(1, 8) },
      }).scalar,
    ).toEqual(
      cover.specialize({
        fieldSize: 3,
        eigenvalues: { z: new a.Rational(1, 4) },
      }).scalar,
    );
  }
});

it('rejects the unverified odd nonsquare return-two symplectic trace explicitly', () => {
  const mu = a.symbolicElement('mu', { fieldDegree: 1 });
  const parameter: a.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    multiplier: mu,
    selfDualBlocks: [fixed(1, a.symbolicElement('rho', { fieldDegree: 2 }), '2(11)')],
  };
  expect(() => a.unipotentCharacterValues(a.rootdatum('csp', 4), parameter)).toThrow(
    /Frobenius-exchanged.*self-dual/,
  );
  const catalog = a.projectiveSymplecticClassTypes(a.rootdatum('psp', 4), { scope: 'all' });
  const info = catalog.classInfo({
    primary: [],
    selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel: '2(11)' }],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  expect(info.classExists(3)).toBe(true);
  expect(() => a.unipotentCharacterValues(catalog.group, info.parameter)).toThrow(
    /Frobenius-exchanged.*self-dual/,
  );
});

it('keeps projective mixed labels, scalar stabilizers and class availability separate from values', () => {
  const group = a.rootdatum('psp', 4);
  const catalog = a.projectiveSymplecticClassTypes(group, { scope: 'all' });
  const profile = {
    primary: [],
    selfDual: [
      { root: 'plus' as const, rank: 1, unipotentLabel: '2(11)' },
      { root: 'minus' as const, rank: 1, unipotentLabel: '2(2)' },
    ],
    multiplierSquareClass: 'square' as const,
    scalarOrder: 2 as const,
  };
  const info = catalog.classInfo(profile);
  const values = a.unipotentCharacterValues(group, info.parameter);
  const cover = a.unipotentCharacterValues(catalog.coveringGroup, info.parameter.lift);
  expect(values.classInfo?.profile).toEqual(info.profile);
  expect(values.projectiveParameter?.kind).toBe('projective-symplectic');
  expect(exact(values.scalar)).toEqual(exact(cover.scalar));
  const mark = { fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } };
  expect(values.specialize(mark).scalar).toEqual(cover.specialize(mark).scalar);
  const absent = a.unipotentCharacterValues(group, {
    ...info.parameter,
    profile: { ...info.profile, scalarOrder: 1 },
  });
  expect(absent.classInfo?.classExists(3)).toBe(false);
  expect(() => absent.specialize(mark)).toThrow(/absent/);
  const changed = {
    ...info.parameter,
    lift: {
      ...info.parameter.lift,
      selfDualBlocks: (info.parameter.lift.selfDualBlocks ?? []).map((block) => ({
        ...block,
        unipotentClass: { characteristic: 0 as const, label: '2(11)' },
      })),
    },
  };
  expect(() => a.unipotentCharacterValues(group, changed)).toThrow(/parallel|rational labels/);
});

it('accepts existing regular projective marks without counting scalar lifts twice', () => {
  const group = a.rootdatum('psp', 4);
  const catalog = a.projectiveSymplecticClassTypes(group);
  const info = catalog.classInfo({
    primary: [
      { degree: 1, sign: -1 },
      { degree: 1, sign: -1 },
    ],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const values = a.unipotentCharacterValues(group, info.parameter);
  const coverParameter: a.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier: info.parameter.multiplier,
    cycles: info.parameter.cycles.map((cycle) => ({ ...cycle, multiplicity: 1 })),
  };
  const cover = a.unipotentCharacterValues(catalog.coveringGroup, coverParameter);
  expect(exact(values.scalar)).toEqual(exact(cover.scalar));
  expect(values.classInfo?.profile).toEqual(info.profile);
  expect(values.projectiveParameter).toEqual(info.parameter);
  const marked = a.unipotentCharacterValues(group, {
    ...info.parameter,
    cycles: info.parameter.cycles.map((cycle, i) => ({
      ...cycle,
      element: a.symbolicElement(`x${i + 1}`, {
        fieldDegree: 2,
        norm: info.parameter.multiplier,
      }),
    })),
  });
  const numeric = marked.specialize({
    fieldSize: 3,
    eigenvalues: {
      mu: new a.Rational(1, 2),
      x1: new a.Rational(1, 8),
      x2: new a.Rational(5, 8),
    },
  });
  // The central Weyl torus has values (1,St,paired,paired,wide,cusp)=(1,1,-1,-1,0,-2).
  const expected = new Map<bigint, bigint>([
    [1n, 1n],
    [81n, 1n],
    [15n, -1n],
    [24n, 0n],
    [6n, -2n],
  ]);
  expect(numeric.scalar).toEqual(
    marked.characters.map((character) =>
      expected.get(a.Rational.of(character.degree.evaluate(3)).toBigInt()),
    ),
  );
});

it('keeps characteristic-two nonprincipal values and distinct regular labels in every form', () => {
  for (const family of ['sp', 'psp', 'csp'] as const) {
    const group = a.rootdatum(family, 4);
    const left = a.unipotentCharacterValues(group, evenSymplecticPoint(2, '4(11)', false));
    const right = a.unipotentCharacterValues(group, evenSymplecticPoint(2, '4(2)', false));
    expect(left.characteristic).toBe(2);
    expect(left.conditions).toEqual([{ kind: 'characteristic-is', prime: 2 }]);
    expect(exact(left.scalar)).not.toEqual(exact(right.scalar));
    expect(exact(left.uniform)).toEqual(exact(right.uniform));
    expect(left.selfDualUnipotentOrbit?.representatives).toEqual([['4(11)']]);
  }
});

it('uses the unique characteristic-two multiplier root with original covering marks', () => {
  const mu = a.symbolicElement('mu', { fieldDegree: 1 });
  const rho = a.symbolicElement('rho', { fieldDegree: 1 });
  const parameter: a.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier: mu,
    cycles: [
      {
        length: 1,
        sign: -1,
        multiplicity: 1,
        element: a.symbolicElement('a', { fieldDegree: 2, norm: mu }),
      },
    ],
    selfDualBlocks: [fixed(1, rho, '2', 2)],
  };
  const reference = a.unipotentCharacterValues(
    a.rootdatum('sp', 4),
    evenSymplecticPoint(1, '2', true),
  );
  for (const family of ['csp', 'psp'] as const) {
    const values = a.unipotentCharacterValues(a.rootdatum(family, 4), parameter);
    expect(exact(values.scalar)).toEqual(exact(reference.scalar));
    expect(values.parameter.multiplier).toEqual(mu);
    expect(
      values.specialize({
        fieldSize: 4,
        eigenvalues: {
          mu: new a.Rational(2, 3),
          rho: new a.Rational(1, 3),
          a: new a.Rational(8, 15),
        },
      }).scalar,
    ).toEqual(
      reference.specialize({
        fieldSize: 4,
        eigenvalues: { a: new a.Rational(1, 5) },
      }).scalar,
    );
  }
});

it('retains the legacy four-symbol API on the symplectic image in the other forms', () => {
  const parameter: a.SymplecticInvolutionParameter = {
    kind: 'symplectic-involution',
    plus: { rank: 1, unipotentLabel: '2(11)' },
    minus: { rank: 2, unipotentLabel: '211(2)' },
  };
  const reference = a.unipotentCharacterValues(a.rootdatum('sp', 6), parameter);
  for (const family of ['psp', 'csp'] as const) {
    const values = a.unipotentCharacterValues(a.rootdatum(family, 6), parameter);
    expect(exact(values.scalar)).toEqual(exact(reference.scalar));
    expect(values.classOrbit.representatives.length).toBeGreaterThanOrEqual(2);
    expect(values.specialize(3).scalar).toEqual(reference.specialize(3).scalar);
  }
});

it('keeps the characteristic-two A1 boundary in every symplectic form', () => {
  for (const family of ['sp', 'psp', 'csp'] as const) {
    for (const label of ['11', '2']) {
      const values = a.unipotentCharacterValues(a.rootdatum(family, 2), {
        kind: 'symplectic',
        stratum: 'semisimple-cycles',
        cycles: [],
        selfDualBlocks: [fixed(1, a.symbolicConstant(1), label, 2)],
      });
      expect(values.characters).toHaveLength(2);
      for (const [i, character] of values.characters.entries()) {
        expect(character.parameter.kind).toBe('partition');
        let expected = a.LaurentPolynomial.of(1);
        if (character.degree.equals(a.q)) {
          expected = a.LaurentPolynomial.of(0);
          if (label === '11') {
            expected = a.q;
          }
        } else {
          expect(character.degree.equals(1)).toBe(true);
        }
        expect(canonicalPolynomial(values.scalar[i])).toEqual(canonicalPolynomial(expected));
      }
    }
  }
});
