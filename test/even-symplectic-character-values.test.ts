import { expect, it } from 'vitest';
import * as api from '../src/index.js';

function negativeMixed(label: string = '2'): api.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      {
        length: 1,
        sign: -1,
        multiplicity: 1,
        element: api.symbolicElement('a', { fieldDegree: 2, norm: api.symbolicConstant(1) }),
        unipotentPartition: [1],
      },
    ],
    selfDualBlocks: [
      { rank: 1, element: api.symbolicConstant(1), unipotentClass: { label, characteristic: 2 } },
    ],
  };
}

const character = {
  residual: { rank: 1, characterIndex: 1 },
  factors: [{ degree: 1, sign: -1 as const, partition: [1], character: 'eta' }],
};

it('keeps the nonunipotent Sp4 mixed formula exact in q and formal eta', () => {
  const expression = api.symplecticCharacterExpression(
    api.rootdatum('sp', 4),
    character,
    negativeMixed(),
  );
  expect(expression.degree.coefficient(3).toString()).toBe('1');
  expect(expression.degree.coefficient(2).toString()).toBe('-1');
  expect(expression.degree.coefficient(1).toString()).toBe('1');
  expect(expression.degree.coefficient(0).toString()).toBe('-1');
  const a = { kind: 'eigenvalue' as const, name: 'a', degree: 2 };
  expect(expression.terms.map((t) => t.theta.argument)).toEqual([
    [{ kind: 'constant', value: 1 }],
    [a],
    [{ kind: 'power', value: a, exponent: -1 }],
  ]);
  expect(expression.terms.map((t) => t.coefficient.toString())).toEqual(['-1', '-1', '-1']);
  expect(expression.conditions).toContainEqual({ kind: 'characteristic-is', prime: 2 });
  expect(
    expression
      .specialize({ fieldSize: 4, eigenvalues: { a: new api.Rational(1, 5) }, character: [1] })
      .value.equals(
        api.CyclotomicNumber.rootOfUnity(5)
          .add(api.CyclotomicNumber.rootOfUnity(5, -1))
          .add(1)
          .neg(),
      ),
  ).toBe(true);
});

it('reuses the same induction with the Steinberg residual row and with semisimple unipotence', () => {
  const group = api.rootdatum('sp', 4);
  const steinberg = api.symplecticCharacterExpression(
    group,
    { ...character, residual: { rank: 1, characterIndex: 0 } },
    negativeMixed(),
  );
  expect(steinberg.terms).toHaveLength(1);
  expect(steinberg.terms[0].coefficient.equals(1)).toBe(true);
  const semisimple = api.symplecticCharacterExpression(group, character, negativeMixed('11'));
  expect(semisimple.terms.map((t) => t.coefficient.toString())).toEqual(['q - 1', '-1', '-1']);
  expect(steinberg.degree.evaluate(4).toString()).toBe('204');
});

it('retains the nonuniform rational regular label in the Sp6(2) degree-21 series', () => {
  const group = api.rootdatum('sp', 6);
  const cuspidal = api
    .unipotentCharacters(api.rootdatum('sp', 4))
    .characters.findIndex((c) => c.parameter.kind === 'symbol' && c.parameter.symbol.defect === 3);
  const values = ['4(11)', '4(2)'].map((label) => {
    const point = negativeMixed();
    return api.symplecticCharacterExpression(
      group,
      { ...character, residual: { rank: 2, characterIndex: cuspidal } },
      {
        ...point,
        selfDualBlocks: [
          {
            rank: 2,
            element: api.symbolicConstant(1),
            unipotentClass: { label, characteristic: 2 },
          },
        ],
      },
    );
  });
  expect(values.map((e) => e.degree.evaluate(2).toString())).toEqual(['21', '21']);
  expect(
    values
      .map((e) =>
        e
          .specialize({
            fieldSize: 2,
            eigenvalues: { a: new api.Rational(1, 3) },
            character: [1],
          })
          .value.toString(),
      )
      .sort(),
  ).toEqual(['0', '2']);
  expect(values[0].terms).not.toEqual(values[1].terms);
});

it('evaluates the unipotent series on arbitrary semisimple support, including empty residual factors', () => {
  const group = api.rootdatum('sp', 4);
  const point: api.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      {
        length: 2,
        sign: -1,
        multiplicity: 1,
        element: api.symbolicElement('b', {
          fieldDegree: 4,
          norm: api.symbolicConstant(1),
          normToDegree: 2,
        }),
      },
    ],
  };
  const catalog = api.unipotentCharacters(group);
  const trivial = catalog.characters.findIndex((c) => c.degree.equals(1));
  const expression = api.symplecticCharacterExpression(
    group,
    { residual: { rank: 2, characterIndex: trivial }, factors: [] },
    point,
  );
  expect(expression.terms).toHaveLength(1);
  expect(expression.terms[0].theta.argument).toEqual([]);
  expect(expression.terms[0].coefficient.equals(1)).toBe(true);
});

it('validates the characteristic and the dual orbit conditions after symbolic construction', () => {
  const expression = api.symplecticCharacterExpression(
    api.rootdatum('sp', 4),
    character,
    negativeMixed(),
  );
  expect(() =>
    expression.specialize({
      fieldSize: 3,
      eigenvalues: { a: new api.Rational(1, 4) },
      character: [1],
    }),
  ).toThrow(/characteristic/);
  expect(() =>
    expression.specialize({
      fieldSize: 4,
      eigenvalues: { a: new api.Rational(1, 5) },
      character: [0],
    }),
  ).toThrow(/dual|character|orbit/);
  expect(Object.isFrozen(expression.terms)).toBe(true);
});
