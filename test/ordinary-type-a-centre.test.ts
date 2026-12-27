import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  ordinaryTypeABranches,
  ordinarySelectionGroups,
  rootdatum,
  type OrdinaryFamily,
  type OrdinaryGroup,
} from '../src/index.js';

function blocks(...sizes: number[]) {
  return (x: OrdinaryFamily) =>
    x.domain.kind === 'determinant' &&
    x.domain.order === 1 &&
    x.domain.slots.length === sizes.length &&
    x.domain.slots.every((p, i) => p.degree === 1 && p.partition.join() === String(sizes[i]));
}

it('refreshes field choices when resizing a determinant template', () => {
  const choice = ordinarySelectionGroups().find((c) => c.group.kind === 'psl')!;
  expect(choice.size).toEqual({ key: 'dimension', minimum: 1, step: 1 });
  if (choice.group.kind !== 'psl') {
    throw new Error('Missing PSL template');
  }
  const resized = ordinaryTypeABranches({ ...choice.group, dimension: 4 });
  expect(resized.map((x) => x.group.fieldIndex)).toEqual([1, 2, 4, 8]);
});

it('reads prime-to-characteristic kernel conditions and keeps the actual unitary central lattice', () => {
  const choices = ordinaryTypeABranches({
    kind: 'type-a',
    dimension: 3,
    kernelOrder: 3,
    kernelCoordinates: [1],
    frobenius: [[-1]],
    form: 'linear',
  });
  expect(choices.map((c) => c.field)).toEqual([
    {
      kind: 'determinant',
      characteristic: 3,
      modulus: 6,
      step: 1,
      index: 2,
      requiredPrimePart: 3,
    },
  ]);
  const special = ordinaryCharacterSelector(choices[0].group);
  const p = {
    characterId: special.characters().items.find(blocks(3))!.id,
    classId: special.classes().items.find(blocks(3))!.id,
  };
  const x = { fieldSize: 3, character: [0], classCoordinates: [0] };
  expect(special.specialize(p, x).a.coefficients).toEqual(['1']);
  expect(() => special.specialize(p, { ...x, fieldSize: 5 })).toThrow(/Frobenius stable/);
  const menu = ordinaryTypeABranches(rootdatum('u', 5));
  expect(menu.find((c) => c.group.fieldIndex === 5)!.group).toMatchObject({
    form: 'unitary',
    frobenius: [[-1]],
    kernelOrder: 5,
    kernelCoordinates: ['4'],
  });
});

it('reads central torus turns or Smith digits, retaining large integral weights', () => {
  const g = ordinaryCharacterSelector({
    kind: 'type-a',
    form: 'unitary',
    dimension: 1,
    fieldIndex: 2,
    kernelOrder: 1,
    frobenius: [[-1]],
  });
  const row = g.characters().items[0];
  const col = g.classes().items[0];
  const pair = { characterId: row.id, classId: col.id };
  const x = { fieldSize: 3, character: [0], classCoordinates: [0] };
  const weight = ['9007199254740993'];
  expect(row.domain).toMatchObject({ central: { variables: ['w1'], frobenius: [[-1]] } });
  expect(col.domain).toMatchObject({ central: { variables: ['t1'] } });
  const v = g.specialize(pair, { ...x, central: { weight, torus: ['1/4'] } });
  expect(v.a).toEqual({ order: 4, coefficients: ['0', '1'] });
  expect(g.specialize(pair, { ...x, central: { weight, digits: [1] } })).toEqual(v);
  expect(() => g.specialize(pair, { ...x, central: { weight, torus: ['1/3'] } })).toThrow(
    /discrepancy/,
  );
  expect(() => g.specialize(pair, { ...x, central: { weight: [2 ** 54] } })).toThrow(/safe/);
  expect(() => g.specialize(pair, { ...x, central: { weight: [] } })).toThrow(/central/);
  expect(() => g.specialize(pair, { ...x, central: { digits: [1], torus: ['1/4'] } })).toThrow(
    /either/,
  );
});

it('retains the central discrepancy on a nonlifting class after recognizing GL₂', () => {
  const choice = ordinaryTypeABranches(rootdatum('gl', 2)).find((c) => c.group.fieldIndex === 2)!;
  const s = ordinaryCharacterSelector(choice.group);
  const c = s
    .classes()
    .items.find(
      (c) =>
        c.domain.kind === 'determinant' &&
        c.domain.order === 1 &&
        c.domain.slots[0].degree === 2 &&
        c.marks.some((m) => m.kind === 'determinant-class' && m.obstruction === 1),
    )!;
  const pair = { characterId: s.characters().items.find(blocks(2))!.id, classId: c.id };
  const x = { fieldSize: 3, character: [1], classCoordinates: [1] };
  expect(s.specialize(pair, { ...x, central: { torus: ['3/4'] } }).a.coefficients).toEqual(['-1']);
  expect(() => s.specialize(pair, { ...x, central: { torus: ['0'] } })).toThrow(/discrepancy/);
  expect(() => s.specialize(pair, { ...x, central: { weight: [1] } })).toThrow(/extension/);
});

for (const [form, kind, step] of [
  ['linear', 'psl', 1],
  ['unitary', 'psu', -1],
] as const) {
  it('keeps the nonzero scalar extension in a ' + form + ' fourth-root phase', () => {
    const p = ordinaryCharacterSelector({
      kind: 'type-a',
      dimension: 4,
      form,
      kernelOrder: 2,
      fieldIndex: 4,
    });
    const r = p.characters({ limit: 90 }).items.find(blocks(1, 3))!;
    const c = p
      .classes({ limit: 90 })
      .items.find(
        (c) =>
          blocks(1, 3)(c) &&
          c.marks.some((m) => m.kind === 'determinant-class' && m.obstruction === 1),
      )!;
    const pair = { characterId: r.id, classId: c.id };
    expect(r.domain).toMatchObject({
      translationOrder: 2,
      central: { extensionCount: 2, kernelOrder: 2 },
    });
    const x = { fieldSize: 4 + step, character: [0, 2], classCoordinates: [0, 2] };
    expect(p.specialize(pair, { ...x, central: { extension: 1 } }).a).toEqual({
      order: 4,
      coefficients: ['0', String(2 * step)],
    });
    expect(p.specialize(pair, x)).toEqual(
      p.specialize(pair, { ...x, character: [2, 0], central: { extension: 1 } }),
    );
    expect(() => p.specialize(pair, { ...x, central: { extension: 0 } })).toThrow(/extension/);
    expect(() => p.specialize(pair, { ...x, central: { extension: 2 } })).toThrow(/extension/);
  });

  it('filters the central sector and identifies ' + kind + ' class translates', () => {
    const p = ordinaryCharacterSelector({ kind, dimension: 3, fieldIndex: 6 });
    const r = p.characters().items.find(blocks(1, 2))!;
    const c = p.classes().items.find(blocks(3))!;
    const pair = { characterId: r.id, classId: c.id };
    const x = { fieldSize: 6 + step, character: [0, 3], classCoordinates: [0] };
    const value = p.specialize(pair, x);
    expect(value.a.coefficients).toEqual(['1']);
    expect(p.specialize(pair, { ...x, classCoordinates: [2] })).toEqual(value);
    expect(() => p.specialize(pair, { ...x, character: [0, 1] })).toThrow(/extension/);
    expect(() => p.specialize(pair, { ...x, central: { extension: 1 } })).toThrow(/extension/);
  });
}

it('reopens a saved type A family under a different native expansion budget', () => {
  const groups: OrdinaryGroup[] = [
    { kind: 'gl', dimension: 2 },
    { kind: 'gu', dimension: 2 },
    { kind: 'psl', dimension: 2, fieldIndex: 2 },
    { kind: 'pgu', dimension: 2, fieldIndex: 2 },
    { kind: 'type-a', dimension: 2, form: 'unitary', kernelOrder: 2, fieldIndex: 2 },
  ];
  for (const group of groups) {
    const s = ordinaryCharacterSelector(group, { maximumTerms: 1 });
    const pair = { characterId: s.characters().items[0].id, classId: s.classes().items[0].id };
    expect(() => s.expression(pair, { limit: 1 })).toThrow(/maximumTerms/);
    const full = ordinaryCharacterSelector(group, { maximumTerms: 12 });
    const x = full.expression(pair, { limit: 1 });
    expect(x).toEqual(ordinaryCharacterSelector(group).expression(pair, { limit: 1 }));
    expect(x.value).toMatchObject({ kind: 'generic', terms: { nextOffset: 1 } });
  }
  expect(() => ordinaryCharacterSelector(groups[0], { maximumTerms: 0 })).toThrow(/positive/);
  expect(() => ordinaryCharacterSelector({ kind: 'suzuki' }, { maximumTerms: 1 })).toThrow(
    /type A/,
  );
});
