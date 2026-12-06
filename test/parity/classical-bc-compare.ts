import assert from 'node:assert/strict';
import type { RootDatum } from 'tschevie';
import { greenTable, rootdatum, unipotentClasses, unipotentValues } from 'tschevie';
import { requiredFixture } from '../fixtures/FixtureIO.ts';
import { printRational, readBCOracle } from './ParityInput.ts';
const records = readBCOracle(process.argv[2]);
let checks = 0,
  entries = 0;
const groups = new Map<string, RootDatum>();
for (const e of records) {
  const key = `${e.family}:${e.dimension}`;
  if (!groups.has(key)) {
    groups.set(key, rootdatum(e.family, e.dimension));
  }
  const G = requiredFixture(groups.get(key)),
    uc = unipotentClasses(G),
    symbolic = e.fieldSize === 'symbolic';
  const green = symbolic ? greenTable(uc) : greenTable(uc, BigInt(e.fieldSize)),
    values = symbolic ? unipotentValues(uc) : unipotentValues(uc, BigInt(e.fieldSize));
  const convert = (x: import('tschevie').ValuePolynomial | bigint) => printRational(x, symbolic);
  for (const [name, table] of [
    ['green', green],
    ['unipotent', values],
  ] as const) {
    assert.deepEqual(
      table.scalar.map((row) => row.map(convert)),
      e[name],
      `${key} q=${e.fieldSize} ${name}`,
    );
    assert.deepEqual(table.cardClass.map(convert), e.classSizes, `${key} class sizes`);
    assert.deepEqual(table.classes, e.rationalClasses);
    assert.deepEqual(
      table.columnPartitions,
      e.rationalClasses.map(([c]) => e.classPartitions[c]),
    );
    entries += table.scalar.flat().length;
    checks += 4;
  }
  assert.deepEqual(
    uc.classes.map((c) => c.name),
    e.classNames,
  );
  assert.deepEqual(
    uc.classes.map((c) => c.dimBu),
    e.dimBu,
  );
  assert.deepEqual(
    uc.classes.map((c) => c.componentGroupOrder),
    e.componentGroupOrders,
  );
  assert.deepEqual(
    requiredFixture(values.rowSymbols).map((s) => s.toJSON()),
    e.unipotentSymbols,
  );
  checks += 4;
  entries += green.cardClass.length;
  // Every numeric case is also checked through symbolic specialization.
  if (!symbolic) {
    assert.deepEqual(greenTable(uc).specialize(BigInt(e.fieldSize)).scalar, green.scalar);
    assert.deepEqual(unipotentValues(uc).specialize(BigInt(e.fieldSize)).scalar, values.scalar);
    checks += 2;
  }
}
console.log(
  `Chevie.jl split B/C parity passed: ${records.length} cases, ${checks} comparisons, ${entries} exact entries through the installed package`,
);
