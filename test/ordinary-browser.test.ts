import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { ordinaryCharacterSelector, ordinaryTypeABranches } from '../src/index.js';
import {
  loadOrdinaryCharacterSelector,
  loadOrdinaryTypeABranches,
  ordinarySelectionGroups,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';

it('preserves every template, field, replay id and menu position of the synchronous catalog', async () => {
  const menu = ordinarySelectionGroups();
  expect(menu).toHaveLength(399);
  // JSON from the catalog immediately before separating menu construction.
  expect(createHash('sha256').update(JSON.stringify(menu)).digest('hex')).toBe(
    'aa94d798459c3843bfebc4537786796180cdd2865abdd915c70262786f726a7e',
  );
  for (const { group, field, id } of menu) {
    if ('fieldIndex' in group) {
      const { fieldIndex, ...request } = group;
      const branches = ordinaryTypeABranches(request);
      expect(branches.find((b) => b.group.fieldIndex === fieldIndex)).toStrictEqual({
        group,
        field,
        id,
      });
    }
  }
  const request = { kind: 'psu', dimension: 5 } as const;
  expect(await loadOrdinaryTypeABranches(request)).toStrictEqual(ordinaryTypeABranches(request));
});

it('evaluates GL₂ principal series with both ordered eigenvalue phases on the lazy path', async () => {
  const group = { kind: 'gl', dimension: 2 } as const;
  const opened = await loadOrdinaryCharacterSelector(group);
  const pair = {
    characterId: opened.characters({ limit: 1 }).items[0].id,
    classId: opened.classes({ limit: 1 }).items[0].id,
  };
  const formula = opened.expression(pair);
  expect(formula).toStrictEqual(ordinaryCharacterSelector(group).expression(pair));
  expect(formula.value.kind).toBe('generic');
  if (formula.value.kind === 'generic') {
    expect(formula.value.terms.items.map((t) => t.phase.kind)).toEqual([
      'eigenvalues',
      'eigenvalues',
    ]);
  }
  const point = { fieldSize: 5, character: [0, 1], eigenvalues: { x1: 0, x2: '1/2' } };
  expect(opened.specialize(pair, point).a.coefficients).toEqual(['0']);
  expect(opened.specialize(pair, { ...point, character: [0, 2] }).a.coefficients).toEqual(['2']);
});

it('uses the same validation and snapshots the request before crossing the import boundary', async () => {
  await expect(loadOrdinaryCharacterSelector({ kind: 'gl', dimension: 0 })).rejects.toThrow(
    /dimension/,
  );
  await expect(
    loadOrdinaryCharacterSelector({ kind: 'gu', dimension: 2 }, { maximumTerms: 0 }),
  ).rejects.toThrow(/maximumTerms/);
  const stale = { kind: 'gl', dimension: 2, qMod4: 1 } as const;
  await expect(loadOrdinaryCharacterSelector(stale)).rejects.toThrow(/Unexpected option/);
  const matrix = [[1]];
  const request: OrdinaryGroup = { kind: 'torus', frobenius: matrix };
  const opening = loadOrdinaryCharacterSelector(request);
  matrix[0][0] = -1;
  expect((await opening).classes({ limit: 1 })).toStrictEqual(
    ordinaryCharacterSelector({ kind: 'torus', frobenius: [[1]] }).classes({ limit: 1 }),
  );
});

it('opens independently split plane, Suzuki, Ree F₄ and Tits providers in native order', async () => {
  const menu = ordinarySelectionGroups();
  for (const kind of ['plane', 'suzuki', 'ree-f4', 'tits'] as const) {
    const choice = menu.find((c) => c.group.kind === kind);
    if (!choice) {
      throw new Error('Missing group ' + kind);
    }
    const lazy = await loadOrdinaryCharacterSelector(choice.group);
    const direct = ordinaryCharacterSelector(choice.group);
    const characterId = lazy.characters({ limit: 1 }).items[0].id;
    const classId = lazy.classes({ limit: 1 }).items[0].id;
    const pair = { characterId, classId };
    expect(lazy.expression(pair)).toStrictEqual(direct.expression(pair));
  }
}, 30000);
