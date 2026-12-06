import assert from 'node:assert/strict';
import type { RootDatum } from 'tschevie';
import { greenTable, rootdatum, unipotentClasses, unipotentValues } from 'tschevie';
import { requiredFixture } from '../fixtures/FixtureIO.ts';
import { printRational, readTypeAOracle } from './ParityInput.ts';
const records = readTypeAOracle(process.argv[2]);
let checks = 0,
  entries = 0;
const groups = new Map<string, RootDatum>();
for (const expected of records) {
  const key = `${expected.family}:${expected.dimension}`;
  if (!groups.has(key)) {
    groups.set(key, rootdatum(expected.family, expected.dimension));
  }
  const G = requiredFixture(groups.get(key));
  const uc = unipotentClasses(G);
  const symbolic = expected.fieldSize === 'symbolic';
  let green;
  if (symbolic) {
    green = greenTable(uc);
  } else {
    green = greenTable(uc, BigInt(expected.fieldSize));
  }
  let values;
  if (symbolic) {
    values = unipotentValues(uc);
  } else {
    values = unipotentValues(uc, BigInt(expected.fieldSize));
  }
  const convert = (x: import('tschevie').ValuePolynomial | bigint) => printRational(x, symbolic);
  for (const [name, table, rows] of [
    ['green', green, expected.torusPartitions],
    ['unipotent', values, expected.characterPartitions],
  ] as const) {
    assert.deepEqual(
      table.rowPartitions,
      rows,
      `${expected.family}${expected.dimension}: ${name} row labels`,
    );
    assert.deepEqual(table.columnPartitions, expected.classPartitions);
    assert.deepEqual(
      table.scalar.map((row) => row.map(convert)),
      expected[name],
      `${expected.family}${expected.dimension} q=${expected.fieldSize}: ${name}`,
    );
    assert.deepEqual(table.cardClass.map(convert), expected.classSizes);
    checks += 4;
    entries += table.scalar.flat().length;
  }
  assert.deepEqual(
    uc.classes.map((x) => x.dimBu),
    expected.dimBu,
  );
  checks++;
  entries += green.cardClass.length;
}
console.log(
  `Chevie.jl Green/unipotent parity passed: ${records.length} tables, ${checks} comparisons, ${entries} exact entries through the installed package`,
);
