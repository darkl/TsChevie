import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { HalfPolynomial, ValueKind } from './FixtureTypes.ts';
import { integralPolynomial, localValueKey } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import {
  localColumns,
  polynomial,
  verifyRegular,
  verifySpinComponent,
} from './verify-spin-values.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

export const splitSOValueCases = [
  [8, 0],
  [10, 0],
  [12, 0],
  [16, 0],
  [8, 3],
  [8, 5],
] as const;

export function verifySplitSOInventory(
  api: FixtureAPI,
  fixture: OracleFixtureMap['split-so-values.json'],
) {
  assert.equal(fixture.schema, 'chevie-split-so-values-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'i']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.dimension, c.characteristic]),
    splitSOValueCases,
  );

  // The four views repeat literal polynomials in the fixed (1,i) basis.
  // Reuse exact normalization within this pass, while comparing every cell.
  // A new pass rebuilds the cache so subsequent fixture mutations are rechecked.
  const normalized = new Map<string, ReturnType<typeof canonicalUnitaryPolynomial>>();

  for (const entry of fixture.cases) {
    assert.equal(entry.family, 'so');
    assert.equal(entry.cyclotomicOrder, 4);
    assert.deepEqual(entry.cyclotomicModulus, ['1', '0', '1']);
    assert.deepEqual(
      entry.localSystems,
      entry.geometricClasses.flatMap((c, i) => c.activeCharacters.map((chi) => [i, chi])),
    );
    assert.deepEqual(
      entry.rationalClasses,
      entry.geometricClasses.flatMap((c, i) => c.retainedClasses.map((a) => [i, a])),
    );

    for (const key of ['green', 'unipotent', 'localGreen', 'localUnipotent'] as const) {
      for (const row of entry[key]) {
        for (const terms of row) {
          const polynomialKey = JSON.stringify(terms);
          let canonical = normalized.get(polynomialKey);

          if (canonical === undefined) {
            canonical = canonicalUnitaryPolynomial(api, terms, entry);
            normalized.set(polynomialKey, canonical);
          }

          assert.deepEqual(terms, canonical);
          assert(terms.every(([e, c]) => e % 2 === 0 && c[1] === '0'));
        }
      }
    }
  }
}

/** Complete coefficient comparisons; component-character inversion supplies the local-system basis. */
export function verifySplitSOCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['split-so-values.json']['cases'][number],
  kind: ValueKind,
) {
  const group = api.rootdatum('so', entry.dimension);
  const uc = api.unipotentClasses(group, entry.characteristic);
  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  assert.deepEqual(
    uc.classes.map((c) => c.name),
    entry.geometricClasses.map((c) => c.name),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.dimBu),
    entry.geometricClasses.map((c) => c.dimBu),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.componentGroupOrder),
    entry.geometricClasses.map((c) => c.componentOrder),
  );
  assert.deepEqual(
    uc.springerSeries.map((s) => s.localSystems),
    entry.springerSeries.map((s) => s.localSystems),
  );
  assert.deepEqual(
    uc.springerSeries.map((s) => s.levi),
    entry.springerSeries.map((s) => s.levi),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.componentClassNames),
    entry.geometricClasses.map((c) => c.componentClassNames),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.componentCharacterNames),
    entry.geometricClasses.map((c) => c.componentCharacterNames),
  );
  assert.deepEqual(uc.rationalClasses, entry.rationalClasses);
  assert.deepEqual(uc.rationalClassNames, entry.columnNames);
  assert.deepEqual(
    entry.localSystems.map(
      ([c, chi]) =>
        uc.classes[c].name +
        '^(' +
        requiredFixture(uc.classes[c].componentCharacterNames)[chi] +
        ')',
    ),
    entry.localSystemNames,
  );
  let method: FixtureAPI['greenTable'] | FixtureAPI['unipotentValues'] = api.unipotentValues;

  if (kind === 'green') {
    method = api.greenTable;
  }

  const table = method(uc);
  const canonical = (p: HalfPolynomial) => canonicalUnitaryPolynomial(api, p, entry);
  assert.equal(table.uc, uc);
  assert.deepEqual(table.rowNames, entry[`${kind}RowNames` as const]);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(
    table.columnPartitions,
    entry.rationalClasses.map(([c]) => entry.geometricClasses[c].partition),
  );

  if (kind === 'green') {
    assert.deepEqual(table.rowBipartitions, entry.rowBipartitions);
    assert.deepEqual(
      table.rowDegeneracies ?? table.rowNames.map(() => null),
      entry.rowDegeneracies,
    );
  } else {
    assert.deepEqual(
      requiredFixture(table.rowSymbols).map((s) => s.toJSON()),
      entry.unipotentSymbols,
    );
    assert.deepEqual(
      requiredFixture(table.rowSymbols).map((s) => s.degeneracy ?? null),
      entry.symbolDegeneracies,
    );
  }

  const actual = table.scalar.map((row) => row.map(canonical));
  const localKey = localValueKey(kind);
  assert.deepEqual(actual, entry[kind]);
  assert.deepEqual(localColumns(api, table, entry), entry[localKey]);
  assert.deepEqual(table.cardClass.map(canonical), entry.classSizes);
  verifyRegular(api, table, entry, kind);

  for (const c of entry.geometricClasses) {
    verifySpinComponent(api, {
      order: c.componentOrder,
      classSizes: c.componentClassSizes,
      characters: c.componentCharacters,
      active: c.activeCharacters,
      retained: c.retainedClasses,
      weights: c.weights,
    });
  }

  const adjoint = method(api.rootdatum('pso', entry.dimension));
  assert.deepEqual(adjoint.columnNames, entry.adjointColumnNames);
  const descending = adjoint.scalar.map((row) => entry.adjointFusion.map((j) => canonical(row[j])));
  let lifted = actual;

  if (kind === 'green') {
    lifted = entry.adjointGreenRows.map((i) => actual[i]);
  }

  assert.deepEqual(lifted, descending);
  let numericEntries = 0;

  for (const sample of entry.specializations) {
    const q = BigInt(sample.fieldSize);
    const numeric = method(group, q);
    const specialized = table.specialize(q);
    assert.deepEqual(numeric.columnNames, entry.columnNames);
    assert.deepEqual(numeric.cardClass.map(String), sample.classSizes);
    assert.equal(
      numeric.cardClass.reduce((a, b) => a + b, 0n),
      q ** BigInt(2 * entry.rank * (entry.rank - 1)),
    );

    for (const [i, row] of entry[kind].entries()) {
      for (const [j, terms] of row.entries()) {
        const expected = polynomial(api, terms).evaluate(q).toBigInt();
        assert.equal(numeric.scalar[i][j], expected);
        assert.equal(specialized.scalar[i][j], expected);
        numericEntries += 2;
      }
    }
  }

  return {
    polynomials:
      actual.length * (entry.rationalClasses.length + entry.localSystems.length) +
      entry.classSizes.length,
    coefficients: [...entry[kind].flat(), ...entry[localKey].flat(), ...entry.classSizes].reduce(
      (n, p) => n + p.length,
      0,
    ),
    numericEntries,
  };
}

// Independent group orders and centralizer orders, Gonshaw–Liebeck–O'Brien,
// Table 5. Each pair except 3311 has equal centralizers; 3311 has (q±1)^2.
export function so8LiteratureSizes(api: FixtureAPI) {
  const q = new api.LaurentPolynomial([1], 1);
  const one = api.LaurentPolynomial.of(1);
  const sp2 = q.mul(q.pow(2).sub(one));
  const sp4 = q.pow(4).mul(q.pow(2).sub(one)).mul(q.pow(4).sub(one));
  const so4 = q.pow(2).mul(q.pow(2).sub(one).pow(2));
  const order = q
    .pow(12)
    .mul(q.pow(4).sub(one))
    .mul(q.pow(2).sub(one))
    .mul(q.pow(4).sub(one))
    .mul(q.pow(6).sub(one));
  const centralizers = new Map([
    ['11111111', [order]],
    ['311111', [q.pow(6).mul(sp4).mul(2), q.pow(6).mul(sp4).mul(2)]],
    ['221111', [q.pow(9).mul(sp2).mul(so4)]],
    ['5111', [q.pow(5).mul(sp2).mul(2), q.pow(5).mul(sp2).mul(2)]],
    ['3311', [q.pow(8).mul(q.sub(one).pow(2)).mul(2), q.pow(8).mul(q.add(one).pow(2)).mul(2)]],
    ['3221', [q.pow(9).mul(sp2).mul(2), q.pow(9).mul(sp2).mul(2)]],
    ['71', [q.pow(4).mul(2), q.pow(4).mul(2)]],
    ['53', [q.pow(6).mul(2), q.pow(6).mul(2)]],
    ['2222+', [q.pow(6).mul(sp4)]],
    ['2222-', [q.pow(6).mul(sp4)]],
    ['44+', [q.pow(5).mul(sp2)]],
    ['44-', [q.pow(5).mul(sp2)]],
  ]);
  return {
    order,
    centralizers,
    sizes: new Map(
      [...centralizers].map(([name, values]) => [
        name,
        values.map((c) => new api.RationalLaurentPolynomial(order.mul(2).divExact(c), 2)),
      ]),
    ),
  };
}

/** Independent full class sizes and full nonprincipal-block orthogonality, as exact polynomials. */
export function verifySplitSOLiterature(api: FixtureAPI) {
  const group = api.rootdatum('so', 8);
  const green = api.greenTable(group);
  const values = api.unipotentValues(group);
  const { order, sizes } = so8LiteratureSizes(api);
  assert.equal(green.columnNames.length, 18);
  assert.equal(values.columnNames.length, 18);
  const seen = new Map<string, number>();

  for (const [j, [c]] of green.classes.entries()) {
    const name = green.uc.classes[c].name;
    const a = seen.get(name) ?? 0;
    assert(requiredFixture(sizes.get(name))[a].equals(green.cardClass[j]), name);
    seen.set(name, a + 1);
  }

  const q = new api.LaurentPolynomial([1], 1);
  const one = api.LaurentPolynomial.of(1);
  const zero = api.LaurentPolynomial.of(0);
  const block = green.rowNames.flatMap((name, i) => {
    if (name.startsWith('B2:')) {
      return [i];
    }
    return [];
  });
  assert.equal(block.length, 5);

  // Lübeck, Remarks on computing Green functions, §2.2 equation (3).
  // CHEVIE multiplies the geometric functions by q^(rank [L,L]/2)=q.
  // This cancels q^d=q^-2 in the norm for the regular cuspidal D2 pair.
  // The torus orders and Weyl centralizers below follow directly from signed cycles.
  for (const i of block) {
    const [positive, negative] = requiredFixture(green.rowBipartitions)[i];
    let torus = one;
    let centralizer = 1;

    for (const [parts, sign] of [
      [positive, 1],
      [negative, -1],
    ] as const) {
      const counts = new Map<number, number>();
      for (const k of parts) {
        torus = torus.mul(q.pow(k).sub(api.LaurentPolynomial.of(sign)));
        const m = (counts.get(k) ?? 0) + 1;
        counts.set(k, m);
        centralizer *= 2 * k * m;
      }
    }

    for (const k of block) {
      let product = zero;
      for (const j of green.classes.keys()) {
        const expectedSize = requiredFixture(sizes.get(green.uc.classes[green.classes[j][0]].name))[
          green.classes[j][1]
        ];
        const doubledSize = expectedSize.numerator.mul(2n / expectedSize.denominator);
        product = product.add(
          integralPolynomial(api, green.scalar[i][j])
            .mul(integralPolynomial(api, green.scalar[k][j]))
            .mul(doubledSize),
        );
      }
      let expected = zero;
      if (i === k) {
        expected = order.mul(2 * centralizer);
      }
      assert.deepEqual(
        product.mul(torus).toJSON(),
        expected.toJSON(),
        `Independent norm ${green.rowNames[i]} / ${green.rowNames[k]}`,
      );
    }
  }

  const regular = green.classes.flatMap(([c], j) => {
    if (green.uc.classes[c].dimBu === 0) {
      return [j];
    }
    return [];
  });
  assert.equal(regular.length, 2);

  for (const i of block) {
    assert.deepEqual(green.scalar[i][regular[0]].toJSON(), q.toJSON());
    assert.deepEqual(green.scalar[i][regular[1]].toJSON(), q.neg().toJSON());
  }

  // Ordinary torus values at 1: epsilon_G epsilon_T |G|_{p'}/|T|.
  // Malle–Rotilio §2.1 equation (1); regular values are all 1.
  const pPrime = order.divExact(q.pow(12));
  for (let i = 0; i < 13; i++) {
    const [positive, negative] = requiredFixture(green.rowBipartitions)[i];
    let torus = one;
    for (const k of positive) {
      torus = torus.mul(q.pow(k).sub(one));
    }
    for (const k of negative) {
      torus = torus.mul(q.pow(k).add(one));
    }
    let sign = 1;
    if (positive.length % 2 !== 0) {
      sign = -1;
    }
    assert.deepEqual(green.scalar[i][0].toJSON(), pPrime.divExact(torus).mul(sign).toJSON());
    for (const j of regular) {
      assert.deepEqual(green.scalar[i][j].toJSON(), one.toJSON());
    }
  }

  // The trivial and Steinberg characters give independent representative values.
  assert(values.scalar.some((row) => row.every((p) => p.equals(one))));
  assert(
    values.scalar.some(
      (row) => row[0].equals(q.pow(12)) && row.slice(1).every((p) => p.equals(zero)),
    ),
  );
}
