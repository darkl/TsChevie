import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const x = a.symbolicElement('x', { fieldDegree: 1 }),
  y = a.symbolicElement('y', { fieldDegree: 1 });
const b = a.symbolicElement('b', { fieldDegree: 2 });

it('has exact GL2 principal-series values from rational stable lines', () => {
  const row = {
    factors: [
      { degree: 1, partition: [1], character: 'eta' },
      { degree: 1, partition: [1], character: 'xi' },
    ],
  } as const;
  const scalar = a.generalLinearCharacterExpression(a.rootdatum('gl', 2), row, [
    { degree: 1, partition: [1, 1], element: x },
  ]);
  expect(scalar.degree.equals(a.q.add(1))).toBe(true);
  expect(scalar.terms).toHaveLength(1);
  expect(scalar.terms[0].coefficient.equals(a.q.add(1))).toBe(true);
  expect(scalar.terms[0].theta.argument).toEqual([x.expression, x.expression]);
  const mixed = a.generalLinearCharacterExpression(a.rootdatum('gl', 2), row, [
    { degree: 1, partition: [2], element: x },
  ]);
  expect(mixed.terms[0].coefficient.equals(1)).toBe(true);
  const split = a.generalLinearCharacterExpression(a.rootdatum('gl', 2), row, [
    { degree: 1, partition: [1], element: x },
    { degree: 1, partition: [1], element: y },
  ]);
  expect(split.terms.map((t) => t.theta.argument)).toEqual([
    [x.expression, y.expression],
    [y.expression, x.expression],
  ]);
  expect(split.terms.every((t) => t.coefficient.equals(1))).toBe(true);
});

it('keeps separate Frobenius arguments and the cuspidal sign of an elliptic GL2 row', () => {
  const row = { factors: [{ degree: 2, partition: [1], character: 'eta' }] } as const;
  const scalar = a.generalLinearCharacterExpression(a.rootdatum('gl', 2), row, [
    { degree: 1, partition: [1, 1], element: x },
  ]);
  expect(scalar.degree.equals(a.q.sub(1))).toBe(true);
  expect(scalar.terms[0].coefficient.equals(a.q.sub(1))).toBe(true);
  const regular = a.generalLinearCharacterExpression(a.rootdatum('gl', 2), row, [
    { degree: 1, partition: [2], element: x },
  ]);
  expect(regular.terms[0].coefficient.equals(-1)).toBe(true);
  const elliptic = a.generalLinearCharacterExpression(a.rootdatum('gl', 2), row, [
    { degree: 2, partition: [1], element: b },
  ]);
  expect(elliptic.terms.map((t) => t.theta.argument)).toEqual([
    [b.expression],
    [{ kind: 'frobenius', value: b.expression, power: 1 }],
  ]);
  expect(elliptic.terms.every((t) => t.coefficient.equals(-1))).toBe(true);
  const miss = a.generalLinearCharacterExpression(a.rootdatum('gl', 2), row, [
    { degree: 1, partition: [1], element: x },
    { degree: 1, partition: [1], element: y },
  ]);
  expect(miss.terms).toEqual([]);
});

it('gives distinct coefficients to the two stable-plane allocations of a GL3 mixed series', () => {
  const row = {
    factors: [
      { degree: 1, partition: [1, 1], character: 'eta' },
      { degree: 1, partition: [1], character: 'xi' },
    ],
  } as const;
  const f = a.generalLinearCharacterExpression(a.rootdatum('gl', 3), row, [
    { degree: 1, partition: [1, 1], element: x },
    { degree: 1, partition: [1], element: y },
  ]);
  expect(f.terms.map((t) => String(t.coefficient))).toEqual(['q', 'q + 1']);
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [{ kind: 'power', value: x.expression, exponent: 2 }, y.expression],
    [{ kind: 'product', factors: [x.expression, y.expression] }, x.expression],
  ]);
  const mixed = a.generalLinearCharacterExpression(a.rootdatum('gl', 3), row, [
    { degree: 1, partition: [2], element: x },
    { degree: 1, partition: [1], element: y },
  ]);
  expect(mixed.terms).toHaveLength(1);
  expect(mixed.terms[0].coefficient.equals(1)).toBe(true);
  expect(mixed.terms[0].theta.argument).toEqual(f.terms[1].theta.argument);
});

it('uses an explicit norm node for a determinant twist of the GL2 Steinberg row', () => {
  const f = a.generalLinearCharacterExpression(
    a.rootdatum('gl', 2),
    { factors: [{ degree: 1, partition: [1, 1], character: 'eta' }] },
    [{ degree: 2, partition: [1], element: b }],
  );
  expect(f.terms[0].coefficient.equals(-1)).toBe(true);
  expect(f.terms[0].theta.argument).toEqual([
    { kind: 'norm', value: b.expression, fromDegree: 2, toDegree: 1 },
  ]);
});
