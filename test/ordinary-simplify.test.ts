import { expect, it } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryValue,
} from '../src/ordinary/index.js';

function terms(value: OrdinaryValue) {
  if (value.kind !== 'generic') {
    throw new Error('Expected a generic sum');
  }
  expect(value.terms.nextOffset).toBeNull();
  return value.terms.items;
}

it('certifies the complete GSp4 square cancellation and retains q times the common phase', async () => {
  const s = await open({ kind: 'gsp', rank: 2, characteristic: 0, qMod4: 1 });
  const characterId = s
    .characters({ limit: 100 })
    .items.find((f) => f.label === '(0 | ) +1[1,1]')!.id;
  const pair = (label: string) => ({
    characterId,
    classId: s.classes({ limit: 100 }).items.find((f) => f.label === label)!.id,
  });
  const zero = pair('square minus 4(11)');
  const first = s.expression(zero, { limit: 1 }).value;
  expect(first).toMatchObject({ kind: 'generic', terms: { nextOffset: 1 } });
  expect(() => s.simplify(zero, 1)).toThrow(/complete/);
  expect(s.simplify(zero)).toMatchObject({ certifiedZero: true, value: { terms: { items: [] } } });
  expect(terms(s.expression(zero).value)).toHaveLength(2);
  const mu = { kind: 'eigenvalue', name: 'mu', degree: 1 };
  const nonzero = s.simplify(pair('square minus 22(11)'));
  expect(nonzero.certifiedZero).toBe(false);
  expect(terms(nonzero.value)).toEqual([
    {
      coefficient: { terms: [{ twicePower: 2, coefficient: { order: 1, coefficients: ['1'] } }] },
      phase: { kind: 'eigenvalues', arguments: [mu, mu], powers: [] },
    },
  ]);
  const nonsquare = s.simplify(pair('nonsquare exchanged 2(11)'));
  expect(terms(nonsquare.value)).toMatchObject([
    {
      phase: {
        arguments: [{ kind: 'product', factors: [{ kind: 'constant', value: -1 }, mu] }, mu],
      },
    },
  ]);
  const point = { fieldSize: 5, character: [1, 0], eigenvalues: { mu: 0, rho: 0 } };
  expect(s.specialize(zero, point).a.coefficients).toEqual(['0']);
  expect(s.specialize(pair('square minus 22(11)'), point).a.coefficients).toEqual(['5']);
});

it('keeps field alternatives separate and never infers zero from the last page', async () => {
  const s = await open({ kind: 'sl', dimension: 2, fieldIndex: 4 });
  const r = s
    .characters()
    .items.find((f) => f.domain.kind === 'determinant' && f.domain.order === 2)!;
  const c = s.classes().items.find((f) => f.label.startsWith('1:[2]'))!;
  const selection = { characterId: r.id, classId: c.id };
  s.expression(selection, { offset: 100, limit: 1 });
  const simplified = s.simplify(selection);
  expect(simplified.value.kind).toBe('cases');
  expect(simplified.certifiedZero).toBe(false);
});
