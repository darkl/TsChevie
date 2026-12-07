import assert from 'node:assert/strict';
import type { CyclotomicHalfPolynomial } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { CyclotomicTerms } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { reducedCovers, productTuples } from './verify-products.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type FactorCycleTableCase = OracleFixtureMap['factor-cycle-tables.json']['cases'][number];
type ReturnTableData =
  | FactorCycleTableCase['reference']
  | NonNullable<FactorCycleTableCase['fixedReference']>;

export function factorCycleTableInput(api: FixtureAPI, c: FactorCycleTableCase) {
  const G = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  return new api.RootDatumCoset(G, c.F);
}

function exactMatrix(
  actual: readonly (readonly CyclotomicHalfPolynomial[])[],
  expected: readonly (readonly CyclotomicTerms[])[],
  label: string,
) {
  assert.deepEqual(
    actual.map((r) => r.map((p) => p.toCanonical(24))),
    expected,
    label,
  );
}

export function verifyFactorCycleTableCase(
  api: FixtureAPI,
  c: FactorCycleTableCase,
  kind: 'green' | 'unipotent',
) {
  const input = factorCycleTableInput(api, c);
  const uc = api.unipotentClasses(input, c.characteristic);
  const make = kind === 'green' ? api.greenTable : api.unipotentValues;
  const table = make(uc, { exact: true, fieldSize: c.fieldSize });
  assert.equal(table.uc.group, input.W);
  assert.equal(table.uc.coset, input);
  // Native twisted D2 retains its published stable-support catalog. General
  // factor orbits retain the complete Cartesian geometric catalog. Every
  // retained support still carries its full geometric component group.
  let geometry = c.geometric.names.map((_, i) => i);
  if (uc.classes.length !== geometry.length) {
    assert.equal(c.dimension, 2);
    assert.equal(c.extensionDegree, 2);
    geometry = c.native.classNames.map((name) => c.geometric.names.indexOf(name));
    assert(geometry.every((i) => i >= 0));
  }
  assert.deepEqual(
    uc.classes.map((x) => x.name),
    geometry.map((i) => c.geometric.names[i]),
  );
  assert.deepEqual(
    uc.classes.map((x) => x.dimBu),
    geometry.map((i) => c.geometric.dimBu[i]),
  );
  assert.deepEqual(
    uc.classes.map((x) => x.componentGroupOrder),
    geometry.map((i) => c.geometric.componentOrders[i]),
  );
  const covers = reducedCovers(c.geometric.closure);
  const reaches = (a: number, b: number): boolean =>
    a === b || covers[a].some((next) => reaches(next, b));
  const induced = geometry.map((a) =>
    geometry.flatMap((b, j) => (a !== b && reaches(a, b) ? [j] : [])),
  );
  assert.deepEqual(uc.closureCovers, reducedCovers(induced));
  const supports = table.classes.map(([i]) => uc.classes[i].name);
  assert.deepEqual(
    supports,
    c.native.rationalClasses.map(([i]) => c.native.classNames[i]),
  );
  const factorData: ReturnTableData[] = [c.reference];
  if (c.fixedReference !== null) {
    factorData.push(c.fixedReference);
  }
  const classLengths = factorData.map((f) => f.classes.length);
  const rationalColumns = productTuples(factorData.map((f) => f.rationalClasses.length)).sort(
    (a, b) => {
      const supports = (t: readonly number[]): number =>
        t.reduce((n, v, i) => n * classLengths[i] + factorData[i].rationalClasses[v][0], 0);
      return supports(a) - supports(b);
    },
  );
  const expectedLabels = rationalColumns.map((tuple) => {
    return tuple
      .map((v, i) => {
        const [support, component] = factorData[i].rationalClasses[v];
        const source = factorData[i].classes[support];
        const count = factorData[i].rationalClasses.filter(([s]) => s === support).length;
        let label = source.name;
        if (i === 0) {
          label = Array<string>(c.extensionDegree).fill(label).join(',');
        }
        if (count > 1) {
          label +=
            '(' +
            c.native.componentNames[c.native.rationalClasses[rationalColumns.indexOf(tuple)][0]][
              component
            ] +
            ')';
        }
        return label;
      })
      .join(',');
  });
  assert.deepEqual(table.columnNames, expectedLabels, 'norm-component labels');
  const greenNames = (factor: ReturnTableData, i: number): string[][] =>
    factor.series.map((s) =>
      s.greenClassNames.map((name) => {
        if (s.relativeRank !== 0) {
          return name;
        }
        const phase = s.centralCharacter[0];
        if (
          i === 0 &&
          !(c.dimension === 2 && c.extensionDegree === 2) &&
          phase !== undefined &&
          phase.order > 1
        ) {
          return `order${phase.order}^${phase.exponent}:cuspidal`;
        }
        return 'cuspidal';
      }),
    );
  let rowNames: string[];
  if (kind === 'green') {
    const catalogs = factorData.map(greenNames);
    rowNames = productTuples(catalogs.map((f) => f.length)).flatMap((s) =>
      productTuples(s.map((v, i) => catalogs[i][v].length)).map((r) =>
        r.map((v, i) => catalogs[i][s[i]][v]).join('\\otimes '),
      ),
    );
  } else {
    rowNames = productTuples(factorData.map((f) => f.catalog.characters.length)).map((r) =>
      r.map((v, i) => factorData[i].catalog.characters[v].name).join('\\otimes '),
    );
  }
  assert.deepEqual(table.rowNames, rowNames, 'return-provider row labels');
  exactMatrix(table.scalar, c.native[kind], c.name + ' native ' + kind);
  assert.deepEqual(
    table.cardClass.map((p) => api.CyclotomicHalfPolynomial.of(p).toCanonical(24)),
    c.native.classSizes,
  );
  assert.deepEqual(table.classes, uc.rationalClassesAt(c.fieldSize));

  // Invert the complete component character tables independently. These cases
  // have abelian rational component groups, so every class weight is 1/|A|.
  const local = table.scalar.map((row) =>
    c.native.localSystems.map(([support, character]) => {
      let result = new api.CyclotomicHalfPolynomial([]);
      for (const [j, [s, a]] of c.native.rationalClasses.entries()) {
        if (s !== support) {
          continue;
        }
        const coords = c.native.componentCharacters[s][character][a];
        const value = new api.CyclotomicNumber(
          24,
          coords.map((v) => {
            const [n, d = '1'] = v.split('/');
            return new api.Rational(BigInt(n), BigInt(d));
          }),
        )
          .conjugate()
          .div(c.native.componentNames[s].length);
        result = result.add(row[j].scale(value));
      }
      return result;
    }),
  );
  const expected = kind === 'green' ? c.native.localGreen : c.native.localUnipotent;
  exactMatrix(local, expected, c.name + ' local-system ' + kind);
  assert(Object.isFrozen(table) && Object.isFrozen(table.scalar));
}

export function verifyFactorCycleICC(api: FixtureAPI, c: FactorCycleTableCase) {
  const input = factorCycleTableInput(api, c);
  const uc = api.unipotentClasses(input, c.characteristic);
  const series = uc.springerSeriesAt(c.fieldSize);
  assert.equal(series.length, c.native.series.length);
  for (const [i, source] of c.native.series.entries()) {
    const table = api.iccTable(uc, i, { exact: true, fieldSize: c.fieldSize });
    for (const key of ['scalar', 'L', 'omega'] as const) {
      exactMatrix(table[key], source[key], c.name + ' ICC ' + i + ' ' + key);
    }
    assert.equal(table.group, input.W);
    assert.equal(table.coset, input);
    assert.equal(table.relativeRank, source.relativeRank);
    assert.deepEqual(table.relativeCartan, source.relativeCartan);
    let permutation = source.relativeFrobenius;
    if (table.relativeRank === input.W.semisimpleRank && c.name === 'sl3-inverse-flip') {
      // The new adapter frames copy k by F^k; the native oracle uses the
      // original root order. Conjugate the principal permutation explicitly.
      const frame = [0, 1, input.phi[0], input.phi[1]];
      permutation = frame.map((r) => frame.indexOf(source.relativeFrobenius[r]));
    }
    assert.deepEqual(
      table.relativeFrobenius ?? Array.from({ length: table.relativeRank }, (_, j) => j),
      permutation,
    );
    assert.deepEqual(table.levi, source.levi);
    assert.deepEqual(table.dimBu, source.dimBu);
    assert.deepEqual(table.localSystems, series[i].localSystems);
    // Central characters pick the full geometric product correspondence before
    // the reference compresses its component groups to the F-stable quotient.
    assert.deepEqual(series[i].centralCharacter, source.centralCharacter);
    const geometric = c.geometric.series.find(
      (s) => JSON.stringify(s.centralCharacter) === JSON.stringify(source.centralCharacter),
    );
    assert(geometric !== undefined, 'Independent full geometric Springer series');
    const stable = new Set(c.native.classNames);
    const expectedPairs = geometric.localSystems
      .filter(([support]) => stable.has(c.geometric.names[support]))
      .map(([support, character]) => {
        const name = c.geometric.names[support];
        const index = uc.classes.findIndex((cl) => cl.name === name);
        assert(index >= 0, 'Preserved geometric support');
        return [index, character];
      });
    assert.deepEqual(
      table.localSystems,
      expectedPairs,
      'full geometric component-character indices',
    );
  }
}

export function verifyFactorCycleCharacters(api: FixtureAPI, c: FactorCycleTableCase) {
  const input = factorCycleTableInput(api, c);
  const chars = api.unipotentCharacters(input);
  const catalogs = [c.reference.catalog];
  if (c.fixedReference !== null) {
    catalogs.push(c.fixedReference.catalog);
  }
  const names = productTuples(catalogs.map((f) => f.characters.length)).map((r) =>
    r.map((v, i) => catalogs[i].characters[v].name).join('\\otimes '),
  );
  assert.deepEqual(
    chars.characters.map((r) => r.name),
    names,
    'standalone return labels',
  );
  for (const key of ['degree', 'fakeDegree'] as const) {
    const expected = key === 'degree' ? c.native.catalog.degrees : c.native.catalog.fakeDegrees;
    assert.deepEqual(
      chars.characters.map((r) => api.CyclotomicHalfPolynomial.of(r[key]).toCanonical(24)),
      expected,
    );
  }
  assert.deepEqual(
    chars.characters.map((r) => r.a),
    c.native.catalog.a,
  );
  assert.deepEqual(
    chars.characters.map((r) => r.A),
    c.native.catalog.A,
  );
  assert.deepEqual(
    chars.characters.map((r) => r.frobeniusEigenvalue),
    c.native.catalog.phases,
  );
  if (c.fixedReference === null && !(c.dimension === 2 && c.extensionDegree === 2)) {
    assert.deepEqual(
      chars.families.map((f) => ({
        ...f,
        fourier: f.fourier.map((r) => r.map((v) => api.CyclotomicNumber.of(v).toCanonical(24))),
      })),
      c.reference.catalog.families,
      'return Fourier families',
    );
    for (const kind of ['harishChandraSeries', 'almostHarishChandraSeries'] as const) {
      const source = c.reference.catalog[kind];
      assert.equal(chars[kind].length, source.length);
      for (const [i, s] of source.entries()) {
        const actual = chars[kind][i];
        assert.equal(actual.relativeRank, s.relativeRank);
        assert.deepEqual(actual.characterIndices, s.characterIndices);
        assert.deepEqual(
          actual.parameterExponents,
          s.parameterExponents.map((v) => c.extensionDegree * v),
        );
        assert.deepEqual(actual.frobeniusEigenvalue, s.frobeniusEigenvalue);
        const roots: number[] = [];
        for (const r of s.levi) {
          let root = r;
          for (let k = 0; k < c.extensionDegree; k++) {
            roots.push(root);
            root = input.phi[root];
          }
        }
        assert.deepEqual(
          [...actual.levi].sort((a, b) => a - b),
          roots.sort((a, b) => a - b),
          'full cuspidal Levi root indices',
        );
      }
    }
  }
}

export function verifyFactorCycleTableInventory(
  fixture: OracleFixtureMap['factor-cycle-tables.json'],
) {
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.cases.length, 8);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.schema, 'chevie-factor-cycle-tables-v1');
  assert.equal(fixture.cyclotomicOrder, 24);
}

export function verifyFactorCycleTableFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'factor-cycle-tables.json',
    new URL('./oracles/factor-cycle-tables.json', import.meta.url),
  );
  verifyFactorCycleTableInventory(fixture);
  for (const c of fixture.cases) {
    if (c.fixedReference === null) {
      for (const key of [
        'green',
        'unipotent',
        'localGreen',
        'localUnipotent',
        'classSizes',
      ] as const) {
        assert.deepEqual(c.native[key], c.reference[key], c.name + ' independent return ' + key);
      }
      for (const [i, s] of c.native.series.entries()) {
        for (const key of ['scalar', 'L', 'omega'] as const) {
          assert.deepEqual(s[key], c.reference.series[i].icc[key], 'independent return ICC ' + key);
        }
      }
    }
    verifyFactorCycleTableCase(api, c, 'green');
    verifyFactorCycleTableCase(api, c, 'unipotent');
    verifyFactorCycleICC(api, c);
    verifyFactorCycleCharacters(api, c);
  }
}
