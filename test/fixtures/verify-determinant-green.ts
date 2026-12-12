import assert from 'node:assert/strict';
import type { SpecialLinearJordanCatalog, SpecialUnitaryJordanCatalog } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';

type GreenCase =
  | OracleFixtureMap['split-a-center-values.json']['cases'][number]
  | OracleFixtureMap['unitary-values.json']['cases'][number];

/** At semisimple part 1, recover every rational column in the supplied ordinary torus rows. */
export function verifyDeterminantGreen(
  api: FixtureAPI,
  catalog: SpecialLinearJordanCatalog | SpecialUnitaryJordanCatalog,
  table: GreenCase,
  tori: readonly (readonly [name: string, word: readonly number[]])[],
): void {
  const q = table.fieldBranch;
  for (const [row, [name, word]] of tori.entries()) {
    assert.equal(table.greenRowNames[row], name);
    const columns: string[] = [];
    for (const { partition, name: className } of table.geometricClasses) {
      const f = catalog.expression(word, { primary: [{ degree: 1, partition }] });
      assert.equal(f.terms.length, 1);
      const coefficient = canonicalUnitaryPolynomial(api, f.terms[0].coefficient, table);
      for (const { label } of f.specializeLabels({ fieldSize: q, eigenvalues: { x1: 0 } })) {
        let column = className;
        if (label.order > 1) {
          column += '(' + label.name + ')';
        }
        assert.deepEqual(coefficient, table.green[row][columns.length], name + ' on ' + column);
        columns.push(column);
      }
    }
    assert.deepEqual(columns, table.columnNames);
  }
}
