import type { CubicCoordinate, RawValue } from './ParityInput.ts';
import { readG2CubicOracle, requirePolynomial } from './ParityInput.ts';
// The small characteristic-3 expectations follow MIT Chevie.jl src/Ucl.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import assert from 'node:assert/strict';
import {
  Cyclotomic3,
  cyclotomicGreenTable,
  CyclotomicLaurentPolynomial,
  cyclotomicUnipotentValues,
  greenTable,
  Rational,
  rootdatum,
  unipotentClasses,
  unipotentValues,
} from 'tschevie';

const records = readG2CubicOracle(process.argv[2]);
const generic = records.find((row: { fieldSize: string }) => row.fieldSize === 'symbolic');
assert(generic);
assert.equal(
  records.filter((row: { fieldSize: string }) => row.fieldSize === 'symbolic').length,
  1,
);
const expectedClasses = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [3, 1],
  [4, 0],
  [4, 1],
  [4, 2],
  [5, 0],
] as const;
const expectedLabels = [
  '1',
  'A_1',
  '\\tilde A_1',
  'G_2(a_1)',
  'G_2(a_1)_(2)',
  'G_2',
  'G_2_(\\zeta_3)',
  'G_2_(\\zeta_3^2)',
  '(\\tilde A_1)_3',
] as const;
const expectedGeometry = [
  ['1', 0, 6, 1],
  ['A_1', 6, 3, 1],
  ['\\tilde A_1', 8, 2, 1],
  ['G_2(a_1)', 10, 1, 2],
  ['G_2', 12, 0, 3],
  ['(\\tilde A_1)_3', 6, 3, 1],
] as const;
function fraction(value: string) {
  const [n, d = '1'] = value.split('/');
  const result = new Rational(BigInt(n), BigInt(d));
  assert.equal(result.toString(), value, 'Canonical exact rational coordinate');
  return result;
}
// Verify each coordinate's specialization independently with public rational arithmetic.
// The coordinate calculation is independent of the cyclotomic polynomial evaluation.
function evaluate(value: RawValue<CubicCoordinate>, q: bigint) {
  const poly = requirePolynomial(value);
  assert(Number.isSafeInteger(poly.valuation));
  let a = new Rational(0),
    b = new Rational(0);
  for (let i = poly.coefficients.length - 1; i >= 0; i--) {
    a = a.mul(q).add(fraction(poly.coefficients[i].a));
    b = b.mul(q).add(fraction(poly.coefficients[i].b));
  }
  const power = q ** BigInt(Math.abs(poly.valuation));
  if (poly.valuation < 0) {
    a = a.div(power);
    b = b.div(power);
  } else {
    a = a.mul(power);
    b = b.mul(power);
  }
  return { a: a.toString(), b: b.toString() };
}
const lift = (value: RawValue<CubicCoordinate>): CyclotomicLaurentPolynomial => {
  const p = requirePolynomial(value);
  return new CyclotomicLaurentPolynomial(
    p.coefficients.map((c) => new Cyclotomic3(fraction(c.a), fraction(c.b))),
    p.valuation,
  );
};
const lifted = {
  green: generic.green.map((row) => row.map(lift)),
  unipotent: generic.unipotent.map((row) => row.map(lift)),
  classSizes: generic.classSizes.map(lift),
};
for (const kind of ['green', 'unipotent'] as const) {
  for (let i = 0; i < generic[kind].length; i++) {
    for (let j = 0; j < 9; j++) {
      assert.deepEqual(lifted[kind][i][j].toJSON(), generic[kind][i][j]);
    }
  }
}
for (let j = 0; j < 9; j++) {
  assert.deepEqual(lifted.classSizes[j].toJSON(), generic.classSizes[j]);
}
let entries = 0,
  specializations = 0;
const G = rootdatum('G2');
const uc = unipotentClasses(G, 3);
const canonical = (name: string) =>
  name
    .replaceAll('\\tilde ', '~')
    .replace(/([A-Za-z])_(?=[0-9{])/g, '$1')
    .replaceAll('{', '')
    .replaceAll('}', '')
    .replaceAll('\\zeta', 'zeta');
let comparisons = 0;
assert.deepEqual(
  uc.classes.map(({ name, dimension, dimBu, componentGroupOrder }) => ({
    name,
    dimension,
    dimBu,
    componentGroupOrder,
  })),
  generic.geometricClasses.map((c: { name: string }) => ({ ...c, name: canonical(c.name) })),
);
comparisons++;
const symbolicTables = {
  green: cyclotomicGreenTable(uc),
  unipotent: cyclotomicUnipotentValues(uc),
};
for (const row of records) {
  assert.equal(row.characteristic, 3);
  assert.deepEqual(row.basis, ['1', 'zeta3']);
  assert.equal(row.relation, 'zeta3^2+zeta3+1=0');
  assert.deepEqual(row.classes, expectedClasses);
  assert.deepEqual(row.columnNames, expectedLabels);
  assert.deepEqual(
    row.geometricClasses.map((c) => [c.name, c.dimension, c.dimBu, c.componentGroupOrder]),
    expectedGeometry,
  );
  assert.deepEqual(
    row.springerSeries.map((s) => s.relativeRank),
    [2, 0, 0, 0],
  );
  assert.deepEqual(
    row.springerSeries.map((s) => s.localSystems),
    [
      [
        [4, 0],
        [0, 0],
        [5, 0],
        [1, 0],
        [3, 1],
        [2, 0],
      ],
      [[3, 0]],
      [[4, 1]],
      [[4, 2]],
    ],
  );
  for (const [kind, size] of [
    ['green', 9],
    ['unipotent', 10],
  ] as const) {
    assert.equal(row[kind].length, size);
    assert(row[kind].every((values) => values.length === 9));
    entries += size * 9;
  }
  assert.equal(row.classSizes.length, 9);
  entries += 9;
  const symbolic = row.fieldSize === 'symbolic';
  for (const [kind, entryPoint] of [
    ['green', cyclotomicGreenTable],
    ['unipotent', cyclotomicUnipotentValues],
  ] as const) {
    let table;
    if (symbolic) {
      table = symbolicTables[kind];
    } else {
      table = entryPoint(G, BigInt(row.fieldSize));
    }
    assert.deepEqual(table.classes, row.classes, `${kind}: rational class indices`);
    assert.deepEqual(
      table.columnNames,
      row.columnNames.map(canonical),
      `${kind}: rational class labels`,
    );
    assert.deepEqual(
      table.scalar.map((r) => r.map((p) => p.toJSON())),
      row[kind],
      `${kind}, q=${row.fieldSize}: all entries`,
    );
    let sizes;
    if (symbolic) {
      sizes = table.cardClass.map((p) => {
        assert(typeof p !== 'bigint');
        return CyclotomicLaurentPolynomial.of(p).toJSON();
      });
    } else {
      sizes = table.cardClass.map((n) => ({ a: String(n), b: '0' }));
    }
    assert.deepEqual(sizes, row.classSizes, `${kind}: class sizes`);
    assert.equal(table.qMod3, undefined);
    comparisons += 5;
    if (!symbolic) {
      const direct = entryPoint(uc, BigInt(row.fieldSize));
      const specialized = symbolicTables[kind].specialize(BigInt(row.fieldSize));
      assert.deepEqual(direct, table);
      assert.deepEqual(specialized, table);
      assert('characteristic' in table);
      assert.equal(table.characteristic, 3);
      assert.equal(table.fieldSize, BigInt(row.fieldSize));
      comparisons += 4;
    }
  }
  if (symbolic) {
    continue;
  }
  const q = BigInt(row.fieldSize);
  for (const kind of ['green', 'unipotent'] as const) {
    for (let i = 0; i < row[kind].length; i++) {
      for (let j = 0; j < 9; j++) {
        assert.deepEqual(
          row[kind][i][j],
          evaluate(generic[kind][i][j], q),
          `q=${q}: ${kind}[${i},${j}]`,
        );
        assert.deepEqual(lifted[kind][i][j].evaluate(q).toJSON(), row[kind][i][j]);
        specializations++;
      }
    }
  }
  for (let j = 0; j < 9; j++) {
    assert.deepEqual(row.classSizes[j], evaluate(generic.classSizes[j], q));
    assert.deepEqual(lifted.classSizes[j].evaluate(q).toJSON(), row.classSizes[j]);
    specializations++;
  }
  const order = q ** 6n * (q ** 6n - 1n) * (q ** 2n - 1n);
  const sizes = [
    1n,
    q ** 6n - 1n,
    order / q ** 6n,
    order / (2n * q ** 4n),
    order / (2n * q ** 4n),
    order / (3n * q ** 2n),
    order / (3n * q ** 2n),
    order / (3n * q ** 2n),
    q ** 6n - 1n,
  ];
  assert.deepEqual(
    row.classSizes,
    sizes.map((x) => ({ a: String(x), b: '0' })),
  );
  assert.equal(
    sizes.reduce((s, x) => s + x, 0n),
    q ** 12n,
  );
  assert.deepEqual(row.green[7][6], { a: '0', b: String(q) });
  assert.deepEqual(row.green[7][7], { a: String(-q), b: String(-q) });
  assert.deepEqual(row.unipotent[8][6], { a: String((-2n * q) / 3n), b: String(-q) });
  assert.deepEqual(row.unipotent[8][7], { a: String(q / 3n), b: String(q) });
  for (const table of [greenTable, unipotentValues]) {
    assert.throws(() => table(G, q), /cyclotomicGreenTable.*cyclotomicUnipotentValues/);
  }
}
assert.throws(() => greenTable(uc), /cyclotomicGreenTable/);
assert.throws(() => unipotentValues(uc), /cyclotomicUnipotentValues/);
console.log(
  `Chevie.jl characteristic-3 G2 parity passed: ${records.length} cases, ${comparisons} installed comparisons, ${entries} exact entries, ${specializations} independent specialization checks; all generic and numeric tables and rational class labels match through the installed package.`,
);
