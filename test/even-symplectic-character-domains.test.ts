import { expect, it } from 'vitest';
import * as a from '../src/index.js';

function identity(rank: number): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [{ rank, element: a.symbolicConstant(1) }],
  };
}
it('substitutes the return field in higher-rank linear and unitary centralizers', () => {
  for (const [rank, degree, sign, multiplicity, power, expectedSign] of [
    [4, 2, 1, 2, 2, 1],
    [3, 1, -1, 3, 3, 1],
    [2, 1, -1, 2, 1, -1],
  ] as const) {
    const group = a.rootdatum('sp', 2 * rank);
    const catalog = a.unipotentCharacters(group);
    const trivial = catalog.characters.findIndex((c) => c.degree.equals(1));
    const steinberg = catalog.characters.findIndex((c) => c.degree.equals(a.q.pow(rank * rank)));
    let elementOptions: a.SymbolicElementOptions = { fieldDegree: degree };
    if (sign === -1) {
      elementOptions = {
        fieldDegree: 2 * degree,
        norm: a.symbolicConstant(1),
        normToDegree: degree,
      };
    }
    const element = a.symbolicElement('a', elementOptions);
    const parameter: a.SymplecticSemisimpleCycleParameter = {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      cycles: [{ length: degree, sign, multiplicity, element }],
    };
    const value = (characterIndex: number, partition: readonly number[]) =>
      a.symplecticCharacterExpression(
        group,
        { residual: { rank, characterIndex }, factors: [] },
        { ...parameter, cycles: [{ ...parameter.cycles[0], unipotentPartition: partition }] },
      );
    expect(value(trivial, Array<number>(multiplicity).fill(1)).terms[0].coefficient.equals(1)).toBe(
      true,
    );
    expect(
      value(steinberg, Array<number>(multiplicity).fill(1)).terms[0].coefficient.equals(
        a.q.pow(power).mul(expectedSign),
      ),
    ).toBe(true);
    expect(value(steinberg, [multiplicity]).terms).toEqual([]);
  }
});
it('gives the induced degree at identity and retains the original root frame', () => {
  const original = a.rootdatum('sp', 6);
  const order = [2, 0, 1];
  const group = new a.RootDatum(
    order.map((i) => original.simpleroots[i]),
    order.map((i) => original.simplecoroots[i]),
  );
  const coset = a.spets(group);
  const character: a.SymplecticJordanCharacter = {
    residual: { rank: 1, characterIndex: 0 },
    factors: [{ degree: 1, sign: 1, partition: [1, 1], character: 'eta' }],
  };
  const expression = a.symplecticCharacterExpression(coset, character, identity(3));
  expect(expression.group).toBe(group);
  expect(expression.coset).toBe(coset);
  expect(expression.terms).toHaveLength(1);
  for (let power = 0; power <= expression.degree.degree; power++) {
    expect(String(expression.terms[0].coefficient.coefficient(power))).toBe(
      String(expression.degree.coefficient(power)),
    );
  }
  expect(expression.terms[0].theta.argument).toEqual([{ kind: 'constant', value: 1 }]);
  expect(expression.terms).toEqual(
    a.symplecticCharacterExpression(original, character, identity(3)).terms,
  );
});
it('keeps disjoint dual orbits, term budgets and unsupported dual factors explicit', () => {
  const group = a.rootdatum('sp', 4);
  const character: a.SymplecticJordanCharacter = {
    factors: [
      { degree: 1, sign: -1, partition: [1], character: 'eta' },
      { degree: 1, sign: -1, partition: [1], character: 'psi' },
    ],
  };
  const expression = a.symplecticCharacterExpression(group, character, identity(2));
  expect(expression.characterConditions).toContainEqual({
    kind: 'distinct-dual-orbits',
    left: 0,
    right: 1,
  });
  expect(() => expression.specialize({ fieldSize: 4, eigenvalues: {}, character: [1, 4] })).toThrow(
    /disjoint/,
  );
  expect(
    expression.specialize({ fieldSize: 4, eigenvalues: {}, character: [1, 2] }).value.toString(),
  ).toBe(expression.degree.evaluate(4).toString());
  expect(() =>
    a.symplecticCharacterExpression(
      group,
      { ...character, factors: [character.factors[0], character.factors[0]] },
      identity(2),
    ),
  ).toThrow(/distinct/);
  expect(() => a.symplecticCharacterExpression(group, character, identity(2), 0)).toThrow(
    /maximumTerms/,
  );
  const gsp = a.rootdatum('csp', 4);
  expect(a.symplecticCharacterExpression(gsp, character, identity(2)).terms).toEqual(
    expression.terms,
  );
  expect(() =>
    a.symplecticCharacterExpression(
      gsp,
      {
        orthogonal: { rank: 2, sign: 1, characterIndex: 0 },
        factors: [],
      },
      identity(2),
    ),
  ).toThrow(/odd-characteristic/);
});

it('retains exact norm and inverse-Frobenius determinant arguments for variable eigenvalues', () => {
  const group = a.rootdatum('sp', 4);
  const parameter: a.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      { length: 2, sign: 1, multiplicity: 1, element: a.symbolicElement('a', { fieldDegree: 2 }) },
    ],
  };
  const eigenvalue = { kind: 'eigenvalue', name: 'a', degree: 2 } as const;
  const conjugate = { kind: 'frobenius', value: eigenvalue, power: 1 } as const;
  const character = (sign: 1 | -1): a.SymplecticJordanCharacter => ({
    factors: [{ degree: 1, sign, partition: [2], character: 'eta' }],
  });
  const linear = a.symplecticCharacterExpression(group, character(1), parameter);
  // Half the four signed phases gives eta(N(a)) + eta(N(a)^-1).
  const phases = [
    eigenvalue,
    conjugate,
    { kind: 'power', value: eigenvalue, exponent: -1 },
    { kind: 'power', value: conjugate, exponent: -1 },
  ] as const;
  expect(linear.terms.map((t) => t.theta.argument)).toEqual(
    phases.map((value) => [{ kind: 'norm', value, fromDegree: 2, toDegree: 1 }]),
  );
  expect(linear.terms.map((t) => String(t.coefficient.coefficient(0)))).toEqual([
    '1/2',
    '1/2',
    '1/2',
    '1/2',
  ]);
  const unitary = a.symplecticCharacterExpression(group, character(-1), parameter);
  expect(unitary.terms.map((t) => t.theta.argument)).toEqual([
    [{ kind: 'product', factors: [eigenvalue, { kind: 'power', value: conjugate, exponent: -1 }] }],
    [{ kind: 'product', factors: [conjugate, { kind: 'power', value: eigenvalue, exponent: -1 }] }],
  ]);
  expect(unitary.terms.map((t) => String(t.coefficient.coefficient(0)))).toEqual(['-1', '-1']);
  const marks = { fieldSize: 4, eigenvalues: { a: new a.Rational(1, 15) }, character: [1] };
  expect(linear.specialize(marks).value.equals(-1)).toBe(true);
  expect(
    unitary
      .specialize(marks)
      .value.equals(
        a.CyclotomicNumber.rootOfUnity(5).add(a.CyclotomicNumber.rootOfUnity(5, -1)).neg(),
      ),
  ).toBe(true);
});
