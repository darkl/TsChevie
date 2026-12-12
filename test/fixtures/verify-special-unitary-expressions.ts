import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import { canonicalPolynomial } from './canonical.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';

/** A (2,3) torus has six marked returns and one global determinant equation. */
export function verifySpecialUnitaryTorus(api: FixtureAPI): void {
  const G = api.rootdatum('su', 5);
  const catalog = api.specialUnitaryClassTypes(G);
  const profile = {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  };
  const info = catalog.classInfo(profile);
  const f = api.deligneLusztigExpression(G, [1], info.parameter);
  const x = { kind: 'eigenvalue', name: 'x1', degree: 2 } as const;
  const y = { kind: 'eigenvalue', name: 'x2', degree: 6 } as const;
  const inverseF = (value: typeof x | typeof y) => ({
    kind: 'power',
    exponent: -1,
    value: { kind: 'frobenius', power: 1, value },
  });
  const phases = [y, inverseF(y), { kind: 'frobenius', power: 2, value: y }];
  assert.deepEqual(
    f.terms.map((t) => [t.theta.argument, canonicalPolynomial(t.coefficient)]),
    [x, inverseF(x)].flatMap((a) => phases.map((b) => [[a, b], [[0, '1', '0']]])),
  );
  assert.equal(f.group, G.W);
  assert.equal(f.torus.parent, G);
  assert.equal(f.torus.W.rank, 4);
  assert.deepEqual(f.torus.F, api.subspets(G, [], [1]).F);
  assert.deepEqual(f.weightFrame, catalog.weightFrame);
  assert.deepEqual(f.coordinateWeights, [
    [1, 0, 0, 0],
    [-1, 1, 0, 0],
  ]);
  assert.deepEqual(f.parameter, info.parameter);
  assert.deepEqual(f.conditions.at(-1), {
    kind: 'equal',
    left: info.parameter.determinant,
    right: { kind: 'constant', value: 1 },
  });
  const viaCatalog = catalog.expression([1], profile);
  assert.deepEqual(viaCatalog.terms, f.terms);

  // Neither orbit has determinant one. Their determinants cancel in SU.
  // At q=3 the determinant character has exponents (1−q,1−q+q²).
  const at = {
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(1, 28) },
  };
  const value = f.specialize({ ...at, character: [1, 2] });
  const shifted = f.specialize({ ...at, character: [-1, 9] });
  assert.equal(value.determinant.toString(), '1');
  assert(value.terms.every((term, i) => term.theta.equals(shifted.terms[i].theta)));
  assert.equal(viaCatalog.specialize(at).value.toString(), '6');
}

/** Distinct determinant cosets in SU6 share a single uniform sum, with no label factor. */
export function verifySpecialUnitarySplitFormula(api: FixtureAPI): void {
  const G = api.rootdatum('su', 6);
  const catalog = api.specialUnitaryClassTypes(G, { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2, 2] },
    ],
  };
  const f = catalog.expression([], profile);
  const x = { kind: 'eigenvalue', name: 'x1', degree: 2 };
  const y = { kind: 'eigenvalue', name: 'x2', degree: 2 };
  const points = [
    [x, y, y],
    [y, x, y],
    [y, y, x],
  ];
  // Every allocation gives the regular U2 value 1 times the ordinary
  // U4 Green entry for torus (2,2) and class (2,2).
  const oracle = readFixture(
    'unitary-values.json',
    new URL('./oracles/unitary-values.json', import.meta.url),
  );
  const table = requiredFixture(
    oracle.cases.find((c) => c.family === 'u' && c.dimension === 4 && c.fieldBranch === 3),
  );
  const entry = table.green[table.greenRowNames.indexOf('22')][table.columnNames.indexOf('22')];
  const coefficient = new api.LaurentPolynomial([1, 1, 2]);
  assert.deepEqual(canonicalUnitaryPolynomial(api, coefficient, table), entry);
  assert.deepEqual(
    f.terms.map((t) => [t.theta.argument, canonicalPolynomial(t.coefficient)]),
    points.map((p) => [p, canonicalPolynomial(coefficient)]),
  );
  assert.deepEqual(f.determinant, {
    kind: 'product',
    factors: [
      { kind: 'power', value: x, exponent: 2 },
      { kind: 'power', value: y, exponent: 4 },
    ],
  });
  assert.equal(f.classExists(2), false);
  assert.equal(f.classExists(3), true);
  const options = {
    fieldSize: 3,
    eigenvalues: { x1: 0, x2: new api.Rational(1, 4) },
    character: [1, 0, 0],
  };
  const values = f.specializeLabels(options);
  assert.deepEqual(
    values.map((r) => r.label),
    [
      { power: 0, order: 2, name: '11' },
      { power: 1, order: 2, name: '2' },
    ],
  );
  assert.deepEqual(
    values.map((r) => r.label),
    f.classInfo.labelsAt(3),
  );
  assert.deepEqual(
    values.map((r) => r.value.toCanonical(4)),
    [
      ['22', '44'],
      ['22', '44'],
    ],
  );
  assert.deepEqual(f.specialize(options).value.toCanonical(4), ['22', '44']);
  assert.throws(
    () => f.specializeLabels({ ...options, eigenvalues: { x1: new api.Rational(1, 4), x2: 0 } }),
    /equality|determinant/,
  );
}

/** Every ordinary torus row against the labeled Chevie.jl SU4 Green columns. */
export function verifySpecialUnitaryGreen(api: FixtureAPI): void {
  const catalog = api.specialUnitaryClassTypes(api.rootdatum('su', 4), { scope: 'all' });
  const oracle = readFixture(
    'unitary-values.json',
    new URL('./oracles/unitary-values.json', import.meta.url),
  );
  // Multiplication by the reversing permutation gives the displayed physical cycles.
  const tori = [
    ['1111', [0, 1, 0, 2, 1, 0]],
    ['211', [1, 0, 2, 1, 0]],
    ['22', []],
    ['31', [0, 1]],
    ['4', [0]],
  ] as const;
  for (const q of [2, 3, 4, 5]) {
    const table = requiredFixture(
      oracle.cases.find((c) => c.family === 'su' && c.dimension === 4 && c.fieldBranch === q),
    );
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
}

/** A period-two mark on a double Jordan block must satisfy x^(2−2q) = 1. */
export function verifySpecialUnitaryObstruction(api: FixtureAPI): void {
  const catalog = api.specialUnitaryClassTypes(api.rootdatum('su', 4), { scope: 'all' });
  const profile = { primary: [{ degree: 2, partition: [2] }] };
  const hit = catalog.expression([], profile);
  const miss = catalog.expression([0, 1], profile);
  const x = { kind: 'eigenvalue', name: 'x1', degree: 2 };
  const z = { kind: 'power', exponent: -1, value: { kind: 'frobenius', value: x, power: 1 } };
  assert.deepEqual(
    hit.terms.map((t) => [t.theta.argument, canonicalPolynomial(t.coefficient)]),
    [
      [x, x],
      [x, z],
      [z, x],
      [z, z],
    ].map((p) => [p, [[0, '1', '0']]]),
  );
  assert.deepEqual(miss.terms, []);
  const eigenvalues = { x1: new api.Rational(1, 8) };
  // All period-two marks in F9× are primitive. Their squared orbit
  // product is −1. The same phase in F25× has squared orbit product 1.
  for (const f of [hit, miss]) {
    assert.equal(f.classExists(3), false);
    assert.equal(f.classExists(5), true);
    assert.throws(() => f.specialize({ fieldSize: 3, eigenvalues }), /equality|determinant/);
  }
  assert.deepEqual(
    miss.specializeLabels({ fieldSize: 5, eigenvalues }).map((r) => r.value.toString()),
    ['0', '0'],
  );
  assert.equal(hit.specialize({ fieldSize: 5, eigenvalues }).value.toString(), '4');
  assert.equal(
    hit.specialize({ fieldSize: 5, eigenvalues, character: [1, 2] }).value.toString(),
    '0',
  );
}
