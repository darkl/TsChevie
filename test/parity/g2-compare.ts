import assert from 'node:assert/strict';
import { greenTable, rootdatum, unipotentClasses, unipotentValues } from 'tschevie';
import { printRational, readG2Oracle } from './ParityInput.ts';

const records = readG2Oracle(process.argv[2]);
const G = rootdatum('G2');
const canonical = (name: string) =>
  name
    .replaceAll('\\tilde ', '~')
    .replace(/_(?=[0-9{])/g, '')
    .replaceAll('{', '')
    .replaceAll('}', '');
let checks = 0,
  entries = 0;
for (const expected of records) {
  const uc = unipotentClasses(G, expected.characteristic);
  const symbolic = expected.fieldSize === 'symbolic';
  let green;
  if (symbolic) {
    green = greenTable(uc, { qMod3: expected.qMod3 });
  } else {
    green = greenTable(uc, BigInt(expected.fieldSize));
  }
  let values;
  if (symbolic) {
    values = unipotentValues(uc, { qMod3: expected.qMod3 });
  } else {
    values = unipotentValues(uc, BigInt(expected.fieldSize));
  }
  const convert = (x: import('tschevie').ValuePolynomial | bigint) => printRational(x, symbolic);
  assert.deepEqual(
    uc.classes.map(({ name, dimension, dimBu, componentGroupOrder }) => ({
      name,
      dimension,
      dimBu,
      componentGroupOrder,
    })),
    expected.geometricClasses.map((c: { name: string }) => ({ ...c, name: canonical(c.name) })),
  );
  assert.deepEqual(green.rowNames.slice(0, 6), expected.weylClassNames.map(canonical));
  checks += 2;
  for (const [name, table] of [
    ['green', green],
    ['unipotent', values],
  ] as const) {
    assert.deepEqual(table.classes, expected.classes, `G2 ${name}: rational class indices`);
    assert.deepEqual(
      table.columnNames,
      expected.columnNames.map(canonical),
      `G2 ${name}: rational class labels`,
    );
    assert.equal(table.qMod3, expected.qMod3, `G2 ${name}: residue branch`);
    assert.deepEqual(
      table.scalar.map((row) => row.map(convert)),
      expected[name],
      `G2 p=${expected.characteristic} q=${expected.fieldSize}: ${name}`,
    );
    assert.deepEqual(table.cardClass.map(convert), expected.classSizes, `G2 ${name}: class sizes`);
    checks += 5;
    entries += table.scalar.flat().length;
  }
  entries += green.cardClass.length;
}
console.log(
  `Chevie.jl split G2 parity passed: ${records.length} cases, ${checks} comparisons, ${entries} exact entries through the installed package`,
);
