import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as scalars from '../src/unipotent/class-functions/catalogs/projective/ScalarStabilizer.js';
import * as unitary from '../src/unipotent/class-functions/catalogs/UnitaryClassCatalog.js';

it('keeps numeric PGL and PGU iteration frozen and primary marks lazy', () => {
  const splitMark = vi.spyOn(scalars, 'projectiveParameter');
  const unitaryMark = vi.spyOn(unitary, 'markUnitaryPrimary');
  try {
    const catalogs = [
      api.projectiveLinearClassTypes(api.rootdatum('pgl', 4), { scope: 'all' }),
      api.projectiveUnitaryClassTypes(api.rootdatum('psu', 4), { scope: 'all' }),
    ];
    const numeric = catalogs.map((c) => [...c.specialize(3)]);
    expect(splitMark).not.toHaveBeenCalled();
    expect(unitaryMark).not.toHaveBeenCalled();
    for (const rows of numeric) {
      const regular = rows.find((row) => {
        const primary = row.profile.primary;
        return (
          primary.length === 1 &&
          primary[0].degree === 1 &&
          primary[0].partition.length === 1 &&
          primary[0].partition[0] === 4
        );
      });
      if (regular === undefined) {
        throw new Error('Expected the regular unipotent projective family');
      }
      expect(Object.isFrozen(regular)).toBe(true);
      expect(Object.isFrozen(regular.profile)).toBe(true);
      expect(regular.classMultiplicity).toBe(1n);
      expect(regular.centralizerOrder).toBe(27n);
      const parameter = regular.parameter;
      expect(Object.isFrozen(parameter)).toBe(true);
      expect(regular.parameter).toBe(parameter);
    }
    expect(splitMark).toHaveBeenCalledTimes(1);
    expect(unitaryMark).toHaveBeenCalledTimes(1);
    for (const c of catalogs) {
      expect(() => c.specialize(6)).toThrow(/prime power/);
      expect(() =>
        c.classInfo({ primary: [{ degree: 1, partition: [4] }], scalarOrder: 3 }),
      ).toThrow(/rational scalar stabilizer.*divisor/);
    }
  } finally {
    vi.restoreAllMocks();
  }
});
