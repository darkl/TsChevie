import { requiredFixture } from '../fixtures/FixtureIO.ts';
import type { RawValue } from './ParityInput.ts';
import { printRational, readG2Oracle, requirePolynomial } from './ParityInput.ts';
// G2 expectations follow MIT Chevie.jl src/Ucl.jl and src/tbl/weylg2.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import assert from 'node:assert/strict';
import { greenTable, Rational, rootdatum, unipotentClasses, unipotentValues } from 'tschevie';

const records = readG2Oracle(process.argv[2]);
const G = rootdatum('G2'),
  uc = unipotentClasses(G, 2);
const generic = new Map(
  records.filter((r: { fieldSize: string }) => r.fieldSize === 'symbolic').map((r) => [r.qMod3, r]),
);
assert.equal(generic.size, 2);
const canonical = (name: string) =>
  name
    .replaceAll('\\tilde ', '~')
    .replace(/_(?=[0-9{])/g, '')
    .replaceAll('{', '')
    .replaceAll('}', '');
const fractions = (value: string) => {
  const [n, d = '1'] = value.split('/');
  return new Rational(BigInt(n), BigInt(d));
};
function evaluate(input: RawValue<string>, q: bigint) {
  const poly = requirePolynomial(input);
  let value = new Rational(0);
  for (let i = poly.coefficients.length - 1; i >= 0; i--) {
    value = value.mul(q).add(fractions(poly.coefficients[i]));
  }
  return value
    .mul(q ** BigInt(poly.valuation))
    .toBigInt()
    .toString();
}
const symbolicTables = new Map(
  ([1, 2] as const).map((qMod3) => [
    qMod3,
    {
      green: greenTable(uc, { qMod3 }),
      unipotent: unipotentValues(uc, { qMod3 }),
    },
  ]),
);
let comparisons = 0,
  entries = 0,
  specializations = 0;
for (const expected of records) {
  assert.equal(expected.characteristic, 2);
  assert.deepEqual(
    expected.springerSeries.map((s) => s.relativeRank),
    [2, 0, 0],
  );
  assert.deepEqual(
    expected.springerSeries.map((s) => s.localSystems),
    [
      [
        [4, 1],
        [0, 0],
        [3, 1],
        [1, 0],
        [3, 2],
        [2, 0],
      ],
      [[3, 0]],
      [[4, 0]],
    ],
  );
  assert.deepEqual(expected.fourierRows, [[0, 1, 2, 3, 4, 5], [7], [6]]);
  assert.equal(
    expected.normalization,
    expected.qMod3 === 1
      ? 'generic'
      : 'documented negative subregular cuspidal Frobenius trace before Fourier transform',
  );
  const symbolic = expected.fieldSize === 'symbolic';
  let green;
  if (symbolic) {
    green = requiredFixture(symbolicTables.get(expected.qMod3)).green;
  } else {
    green = greenTable(G, BigInt(expected.fieldSize));
  }
  let values;
  if (symbolic) {
    values = requiredFixture(symbolicTables.get(expected.qMod3)).unipotent;
  } else {
    values = unipotentValues(G, BigInt(expected.fieldSize));
  }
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
  comparisons += 2;
  for (const [kind, table, entryPoint] of [
    ['green', green, greenTable],
    ['unipotent', values, unipotentValues],
  ] as const) {
    assert.deepEqual(table.classes, expected.classes, `${kind}: rational class indices`);
    assert.deepEqual(
      table.columnNames,
      expected.columnNames.map(canonical),
      `${kind}: rational class labels`,
    );
    assert.equal(table.qMod3, expected.qMod3);
    const convert = (p: import('tschevie').ValuePolynomial | bigint) => printRational(p, symbolic);
    assert.deepEqual(
      table.scalar.map((r) => r.map(convert)),
      expected[kind],
      `${kind}, q=${expected.fieldSize}: every entry`,
    );
    assert.deepEqual(table.cardClass.map(convert), expected.classSizes, `${kind}: class sizes`);
    comparisons += 5;
    entries += table.scalar.flat().length;
    if (!symbolic) {
      const q = BigInt(expected.fieldSize);
      assert.deepEqual(entryPoint(uc, q), table);
      assert.deepEqual(
        requiredFixture(symbolicTables.get(expected.qMod3))[kind].specialize(q),
        table,
      );
      assert('characteristic' in table);
      assert.equal(table.characteristic, 2);
      assert.equal(table.fieldSize, q);
      assert.equal(table.frobeniusPower, q.toString(2).length - 1);
      comparisons += 5;
      for (let i = 0; i < table.scalar.length; i++) {
        for (let j = 0; j < 8; j++) {
          assert.equal(
            expected[kind][i][j],
            evaluate(requiredFixture(generic.get(expected.qMod3))[kind][i][j], q),
          );
          specializations++;
        }
      }
    }
  }
  entries += green.cardClass.length;
  if (symbolic) {
    continue;
  }
  const q = BigInt(expected.fieldSize),
    order = q ** 6n * (q ** 6n - 1n) * (q ** 2n - 1n);
  assert.deepEqual(green.cardClass, [
    1n,
    q ** 6n - 1n,
    q ** 2n * (q ** 6n - 1n),
    order / (6n * q ** 4n),
    order / (2n * q ** 4n),
    order / (3n * q ** 4n),
    order / (2n * q ** 2n),
    order / (2n * q ** 2n),
  ]);
  assert.equal(
    green.cardClass.reduce((sum, n) => sum + n, 0n),
    q ** 12n,
  );
  for (let j = 0; j < 8; j++) {
    assert.equal(
      expected.classSizes[j],
      evaluate(requiredFixture(generic.get(expected.qMod3)).classSizes[j], q),
    );
    specializations++;
  }
}
console.log(
  `Chevie.jl characteristic-2 G2 parity passed: ${records.length} cases, ${comparisons} installed comparisons, ${entries} exact entries, ${specializations} independent specializations; both residues and all rational class labels match.`,
);
