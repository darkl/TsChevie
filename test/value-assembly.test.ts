import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as signed from '../src/unipotent/classical/characters/SignedCharacters.js';
import * as springer from '../src/unipotent/green/SpringerGreen.js';
import * as typeA from '../src/unipotent/type-a/TypeAValues.js';

it('keeps geometric and rational-class queries independent of Weyl tables and Green factors', () => {
  const blocks = vi.spyOn(springer, 'springerGreenBlock');
  const values = vi.spyOn(typeA, 'typeAValueData');
  const characters = vi.spyOn(signed, 'signedCharacterData');

  try {
    const symplectic = api.unipotentClasses(api.rootdatum('sp', 4), 3);
    const triality = api.unipotentClasses(api.rootdatum('3D4sc'), 3);
    const spin = api.unipotentClasses(api.rootdatum('spin-', 10), 3);
    const halfSpin = api.unipotentClasses(api.rootdatum('halfspin', 8), 3);
    const linear = api.unipotentClasses(api.rootdatum('gl', 3), 3);
    const specialLinear = api.unipotentClasses(api.rootdatum('sl', 6), 3);
    const gspin = api.unipotentClasses(api.rootdatum('gspin-', 10), 3);
    const spinTorus = api.unipotentClasses(api.rootdatum('spin', 10).product(api.torus(1)), 3);

    for (const classes of [
      symplectic,
      triality,
      spin,
      halfSpin,
      linear,
      specialLinear,
      gspin,
      spinTorus,
    ]) {
      expect(Object.isFrozen(classes)).toBe(true);
      expect(Object.isFrozen(classes.classes)).toBe(true);
      expect(classes.classes.length).toBeGreaterThan(0);
    }

    for (const classes of [symplectic, triality, gspin]) {
      expect(classes.rationalClasses.length).toBe(classes.rationalClassNames.length);
      expect(classes.springerSeries.length).toBeGreaterThan(0);
    }

    for (const classes of [symplectic, triality, spin, halfSpin, gspin, spinTorus]) {
      expect(classes.closureCovers).toHaveLength(classes.classes.length);
    }

    expect(spin.rationalClassCounts(3).length).toBe(spin.classes.length);
    expect(halfSpin.rationalClassCounts(3).length).toBe(halfSpin.classes.length);
    expect(blocks).not.toHaveBeenCalled();
    expect(values).not.toHaveBeenCalled();
    expect(characters).not.toHaveBeenCalled();

    // Positive controls make the laziness assertions sensitive to actual table work.
    api.greenTable(symplectic, { squareRoots: true });
    api.unipotentValues(linear);
    expect(blocks).toHaveBeenCalled();
    expect(values).toHaveBeenCalled();
    expect(characters).toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('keeps effective triality columns aligned and immutable alongside full geometric components', () => {
  const classes = api.unipotentClasses(api.rootdatum('3D4sc'), 3);
  expect(classes.classes.map((c) => c.componentGroupOrder)).toEqual([1, 1, 2, 4, 4, 4]);
  expect(classes.rationalClassCounts(3)).toEqual([1, 1, 2, 1, 1, 1]);

  for (const table of [api.greenTable(classes), api.unipotentValues(classes)]) {
    expect(table.columnNames).toEqual(classes.rationalClassNames);
    expect(table.classes).toEqual(classes.rationalClasses);
    expect(table.cardClass).toHaveLength(7);
    expect(table.scalar.every((row) => row.length === 7)).toBe(true);

    for (const value of [
      table,
      table.scalar,
      table.scalar[0],
      table.classes,
      table.classes[0],
      table.columnNames,
      table.cardClass,
      classes.rationalClasses,
      classes.rationalClasses[0],
    ]) {
      expect(Object.isFrozen(value)).toBe(true);
    }

    expect(Reflect.set(table.classes[0], '0', 99)).toBe(false);
    expect(Reflect.set(table.scalar[0], '0', api.q)).toBe(false);
    expect(table.specialize(3).cardClass.reduce((sum, size) => sum + size, 0n)).toBe(3n ** 24n);
  }
});

it('preserves multidigit partition labels and the type-A trivial-character convention', () => {
  for (const family of ['gl', 'u'] as const) {
    const classes = api.unipotentClasses(api.rootdatum(family, 12), 3);
    expect(classes.classes.find((c) => c.partition.join(',') === '10,2')?.name).toBe('(10,2)');
  }

  const orthogonal = api.unipotentClasses(api.rootdatum('pso', 12), 3);
  expect(orthogonal.classes.find((c) => c.dimBu === 0)?.name).toBe('(11,1)');
  expect(api.unipotentCharacters(api.rootdatum('gl', 12)).characters.at(-1)?.name).toBe('(12)');
  expect(api.unipotentCharacters(api.rootdatum('gl', 1)).characters[0].name).toBe('Id');
});
