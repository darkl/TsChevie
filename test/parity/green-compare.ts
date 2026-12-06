import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rootdatum, greenTable, unipotentValues, unipotentClasses } from 'tschevie';
const records = JSON.parse(readFileSync(process.argv[2], 'utf8'));
let checks = 0,
  entries = 0;
const groups = new Map();
for (const expected of records) {
  const key = `${expected.family}:${expected.dimension}`;
  if (!groups.has(key)) groups.set(key, rootdatum(expected.family, expected.dimension));
  const G = groups.get(key);
  const uc = unipotentClasses(G);
  const symbolic = expected.fieldSize === 'symbolic';
  const green = symbolic ? greenTable(uc) : greenTable(uc, BigInt(expected.fieldSize));
  const values = symbolic ? unipotentValues(uc) : unipotentValues(uc, BigInt(expected.fieldSize));
  const convert = (x) => (symbolic ? x.toJSON() : x.toString());
  for (const [name, table, rows] of [
    ['green', green, expected.torusPartitions],
    ['unipotent', values, expected.characterPartitions],
  ]) {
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
