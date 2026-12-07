import assert from 'node:assert/strict';
import type {
  CyclotomicHalfPolynomial,
  CyclotomicNumber,
  RootDatum,
  RootDatumCoset,
  RootDatumProduct,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import type { CyclotomicTerms } from './FixtureTypes.ts';
import { localValueKey } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';
type WholeData = OracleFixtureMap['products.json']['cases'][number]['whole'];
type CompleteWholeData = Required<Omit<WholeData, 'error'>> & Pick<WholeData, 'error'>;
function hasWholeData(value: WholeData): value is CompleteWholeData {
  if (value.error) {
    return false;
  }
  for (const key of [
    'classes',
    'catalog',
    'closure',
    'series',
    'green',
    'unipotent',
    'localGreen',
    'localUnipotent',
    'rationalClasses',
    'localSystems',
    'classSizes',
  ] as const) {
    assert(value[key] !== undefined, 'Incomplete product oracle: ' + key);
  }
  return true;
}

export function productTuples(lengths: readonly number[]): number[][] {
  let out: number[][] = [[]];
  for (const n of lengths) {
    out = out.flatMap((prefix) => Array.from({ length: n }, (_, i) => [...prefix, i]));
  }
  return out;
}
function encode(tuple: readonly number[], lengths: readonly number[]): number {
  return tuple.reduce((n, v, i) => n * lengths[i] + v, 0);
}
function scalar(api: FixtureAPI, coords: readonly string[]) {
  return new api.CyclotomicNumber(
    24,
    coords.map((s) => {
      const [a, b = '1'] = s.split('/');
      return new api.Rational(BigInt(a), BigInt(b));
    }),
  );
}
function polynomial(api: FixtureAPI, terms: CyclotomicTerms) {
  if (terms.length === 0) {
    return new api.CyclotomicHalfPolynomial([]);
  }
  const first = terms[0][0],
    last = requiredFixture(terms.at(-1))[0];
  const a = Array.from({ length: last - first + 1 }, () => api.CyclotomicNumber.of(0));
  for (const [e, c] of terms) {
    a[e - first] = scalar(api, c);
  }
  return new api.CyclotomicHalfPolynomial(a, first / 2);
}
function tensorPolynomial(
  api: FixtureAPI,
  values: readonly CyclotomicTerms[],
): [number, readonly string[]][] {
  let out: [number, CyclotomicNumber][] = [[0, scalar(api, ['1'])]];
  for (const p of values) {
    const next = new Map<number, CyclotomicNumber>();
    for (const [i, a] of out) {
      for (const [j, b] of p) {
        const key = i + j;
        next.set(key, (next.get(key) ?? api.CyclotomicNumber.of(0)).add(a.mul(scalar(api, b))));
      }
    }
    out = [...next].sort((a, b) => a[0] - b[0]).filter(([, c]) => !c.isZero);
  }
  return out.map(([e, c]) => [e, c.toCanonical(24)]);
}
function tensorCoordinates(api: FixtureAPI, values: readonly (readonly string[])[]) {
  return values.reduce((a, c) => a.mul(scalar(api, c)), api.CyclotomicNumber.of(1)).toCanonical(24);
}
export function reducedCovers(edges: readonly (readonly number[])[]): number[][] {
  const reaches = (a: number, b: number, seen: Set<number> = new Set()): boolean => {
    if (a === b) {
      return true;
    }
    if (seen.has(a)) {
      return false;
    }
    seen.add(a);
    return edges[a].some((v) => reaches(v, b, seen));
  };
  return edges.map((row) =>
    row.filter((b) => !row.some((a) => a !== b && reaches(a, b))).sort((a, b) => a - b),
  );
}

// Transport source component bases using the full Springer correspondence, then
// match complete irreducible-character columns. This never consults actual tables.
function sourceTransport(
  api: FixtureAPI,
  entry: OracleFixtureMap['products.json']['cases'][number],
) {
  const fs = entry.factorData,
    w = entry.whole;
  const cs = productTuples(fs.map((f) => f.classes.length));
  const chars = cs.map((tuple) =>
    productTuples(tuple.map((c, i) => fs[i].classes[c].characters.length)),
  );
  const rowMap = cs.map(() => new Map<number, number>());
  const series = productTuples(fs.map((f) => f.series.length));
  if (hasWholeData(w)) {
    for (const [s, indices] of series.entries()) {
      const relative = productTuples(indices.map((v, i) => fs[i].series[v].localSystems.length));
      for (const [r, tuple] of relative.entries()) {
        const pairs = tuple.map((v, i) => fs[i].series[indices[i]].localSystems[v]);
        const c = encode(
          pairs.map((x) => x[0]),
          fs.map((f) => f.classes.length),
        );
        const a = encode(
          pairs.map((x) => x[1]),
          pairs.map((x, i) => fs[i].classes[x[0]].characters.length),
        );
        assert.equal(w.series[s].localSystems[r][0], c);
        rowMap[c].set(a, w.series[s].localSystems[r][1]);
      }
    }
    assert(
      rowMap.every((m, i) => m.size === chars[i].length),
      'Complete component character transport',
    );
  } else {
    for (const [c, rows] of chars.entries()) {
      for (const [a] of rows.entries()) {
        rowMap[c].set(a, a);
      }
    }
  }
  const cols = cs.map((tuple, c) => {
    const canonical = productTuples(tuple.map((v, i) => fs[i].classes[v].characters[0].length));
    if (!hasWholeData(w)) {
      return canonical.map((_, i) => i);
    }
    return canonical.map((b) => {
      const signature = chars[c].map((a) =>
        tensorCoordinates(
          api,
          a.map((v, i) => fs[i].classes[tuple[i]].characters[v][b[i]]),
        ),
      );
      const matches = w.classes[c].characters[0].flatMap((_, j) => {
        const actual = chars[c].map(
          (_, a) => w.classes[c].characters[requiredFixture(rowMap[c].get(a))][j],
        );
        if (JSON.stringify(actual) === JSON.stringify(signature)) {
          return [j];
        } else {
          return [];
        }
      });
      assert.equal(matches.length, 1, 'Unique full component column signature');
      return matches[0];
    });
  });
  return { cs, chars, rowMap, cols, series };
}

function exactMatrix(
  actual: readonly (readonly CyclotomicHalfPolynomial[])[],
  expected: readonly (readonly CyclotomicTerms[])[],
  label: string,
) {
  assert.equal(actual.length, expected.length, label);
  for (const [i, row] of actual.entries()) {
    assert.equal(row.length, expected[i].length, label);
    for (const [j, p] of row.entries()) {
      assert.deepEqual(p.toCanonical(24), expected[i][j], `${label}[${i},${j}]`);
    }
  }
}
export function verifyProductInventory(fixture: OracleFixtureMap['products.json']) {
  assert.equal(fixture.schema, 'chevie-products-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cyclotomicOrder, 24);
  assert.equal(
    fixture.sourceOverlay.sha256,
    'c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678',
  );
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.sha256),
    [
      '618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf',
      '68e70092f3c80ebbe1f1ce865f017a5a41cef2c21e3b3e455024622fbbc10334',
      'fb27d98bd75ec026e8500a7c9a733c191af4c4be17fd14f8d6fa26109c56d68b',
    ],
  );
  assert.equal(fixture.cases.length, 8);
  assert.equal(fixture.cases.filter((c) => !c.whole.error).length, 7);
  assert.match(requiredFixture(fixture.cases[5].whole.error), /InexactError/);
}

export function verifyProductCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['products.json']['cases'][number],
  mode: 'ordinary' | 'explicit' = 'ordinary',
) {
  const inputs = entry.factors.map((f) => {
    const input = api.rootdatum(f.family, ...f.parameters);
    assert(!(input instanceof api.ReeFrobenius));
    return input;
  });
  let group: RootDatum | RootDatumCoset | RootDatumProduct;
  if (mode === 'explicit') {
    group = api.directProduct(...inputs);
  } else if (inputs.every((g) => g instanceof api.RootDatum)) {
    group = inputs.reduce((a, b) => a.product(b));
  } else {
    const data = inputs.map((g) => (g instanceof api.RootDatumCoset ? g.W : g));
    const W = data.reduce((a, b) => a.product(b));
    const F = Array.from({ length: W.rank }, () => Array<number>(W.rank).fill(0));
    let offset = 0;
    for (const [i, g] of inputs.entries()) {
      const f =
        ('F' in g ? g.F : undefined) ??
        Array.from({ length: data[i].rank }, (_, r) =>
          Array.from({ length: data[i].rank }, (_, c) => Number(r === c)),
        );
      for (let r = 0; r < f.length; r++) {
        for (let c = 0; c < f.length; c++) {
          F[r + offset][c + offset] = f[r][c];
        }
      }
      offset += f.length;
    }
    group = new api.RootDatumCoset(W, F);
  }
  const uc = api.unipotentClasses(group, entry.characteristic),
    fs = entry.factorData,
    w = entry.whole;
  const tr = sourceTransport(api, entry),
    lengths = fs.map((f) => f.classes.length);
  assert.deepEqual(
    uc.classes.map((c) => [c.name, c.dimension, c.dimBu, c.componentGroupOrder]),
    tr.cs.map((tuple) => [
      tuple.map((c, i) => fs[i].classes[c].name).join(','),
      tuple.reduce((n, c, i) => n + fs[i].classes[c].dimension, 0),
      tuple.reduce((n, c, i) => n + fs[i].classes[c].dimBu, 0),
      tuple.reduce((n, c, i) => n * fs[i].classes[c].componentGroupOrder, 1),
    ]),
  );
  const covers = tr.cs.map((tuple) =>
    tuple
      .flatMap((c, i) =>
        reducedCovers(fs[i].closure)[c].map((v) =>
          encode(
            tuple.map((x, j) => (i === j ? v : x)),
            lengths,
          ),
        ),
      )
      .sort((a, b) => a - b),
  );
  assert.deepEqual(uc.closureCovers, covers);
  if (hasWholeData(w)) {
    assert.deepEqual(uc.closureCovers, reducedCovers(w.closure));
  }
  const ss = uc.springerSeriesAt(entry.fieldSize);
  assert.equal(ss.length, tr.series.length);
  const charLengths = fs.map((f) => f.catalog.characters.length);
  const catalog = api.unipotentCharacters(group);
  const charRows = productTuples(charLengths);
  assert.equal(catalog.characters.length, charRows.length);
  for (const [i, tuple] of charRows.entries()) {
    const record = catalog.characters[i];
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(record.degree).toCanonical(24),
      tensorPolynomial(
        api,
        tuple.map((r, j) => fs[j].catalog.characters[r].degree),
      ),
    );
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(record.fakeDegree).toCanonical(24),
      tensorPolynomial(
        api,
        tuple.map((r, j) => fs[j].catalog.characters[r].fakeDegree),
      ),
    );
    assert.equal(
      record.a,
      tuple.reduce((n, r, j) => n + fs[j].catalog.characters[r].aTwice / 2, 0),
    );
    assert.equal(
      record.A,
      tuple.reduce((n, r, j) => n + fs[j].catalog.characters[r].ATwice / 2, 0),
    );
    assert.equal(
      record.name,
      tuple.map((r, j) => fs[j].catalog.characters[r].name).join('\\otimes '),
    );
    assert.equal(record.parameter.kind, 'product');
    assert(record.parameter.kind === 'product');
    const parameters = record.parameter.factors.map((p) => {
      if (p.kind === 'symbol') {
        return { kind: p.kind, symbol: p.symbol.toJSON() };
      }
      return p;
    });
    assert.deepEqual(
      parameters,
      tuple.map((r, j) => fs[j].catalog.characters[r].parameter),
    );
    const root = tuple.reduce(
      (a, r, j) =>
        a.mul(
          api.CyclotomicNumber.rootOfUnity(
            fs[j].catalog.characters[r].frobeniusEigenvalue.order,
            fs[j].catalog.characters[r].frobeniusEigenvalue.exponent,
          ),
        ),
      api.CyclotomicNumber.of(1),
    );
    assert.deepEqual(
      api.CyclotomicNumber.rootOfUnity(
        record.frobeniusEigenvalue.order,
        record.frobeniusEigenvalue.exponent,
      ).toCanonical(24),
      root.toCanonical(24),
    );
    if (hasWholeData(w)) {
      assert.deepEqual(
        api.CyclotomicHalfPolynomial.of(record.degree).toCanonical(24),
        w.catalog.characters[i].degree,
      );
      assert.deepEqual(
        api.CyclotomicHalfPolynomial.of(record.fakeDegree).toCanonical(24),
        w.catalog.characters[i].fakeDegree,
      );
    }
  }
  if (hasWholeData(w)) {
    for (const key of ['harishChandraSeries', 'almostHarishChandraSeries'] as const) {
      const actual = catalog[key].map((s) => ({
        ...s,
        // Exact explicit products express Hecke exponents in v; this fixture uses q=v^2.
        parameterExponents: s.parameterExponents.map((v) => (mode === 'explicit' ? v / 2 : v)),
        relativeCartan: s.relativeCartan.map((r) =>
          r.map((c) => api.CyclotomicNumber.of(c).toCanonical(24)),
        ),
      }));
      if (key === 'harishChandraSeries') {
        assert.deepEqual(actual, w.catalog[key], key);
      } else {
        // The pinned whole-product constructor reuses relativeType root indices
        // in some almost series (A1 x A1 is reported as rank one). Keep that
        // literal oracle output and compare its unaffected fields separately.
        const strip = <
          T extends {
            relativeRank: number;
            relativeCartan: readonly (readonly (readonly string[])[])[];
            relativeFrobenius?: readonly number[];
          },
        >({
          relativeRank,
          relativeCartan,
          relativeFrobenius,
          ...metadata
        }: T): Omit<T, 'relativeRank' | 'relativeCartan' | 'relativeFrobenius'> => metadata;
        assert.deepEqual(actual.map(strip), w.catalog[key].map(strip), key + ' metadata');
      }
    }
    assert.deepEqual(
      catalog.families.map((f) => ({
        ...f,
        fourier: f.fourier.map((r) => r.map((c) => api.CyclotomicNumber.of(c).toCanonical(24))),
      })),
      w.catalog.families,
      'all Fourier families and indices',
    );
  }
  for (const key of ['harishChandraSeries', 'almostHarishChandraSeries'] as const) {
    const source = fs.map((f, i) => {
      const source = f.catalog[key];
      if (
        key === 'almostHarishChandraSeries' &&
        entry.factors[i].family === 'so' &&
        entry.factors[i].parameters[0] === 4
      ) {
        // The pinned SO4 almost-series frame collapses two commuting A1 roots to one.
        // Retain its literal metadata and recover the frame from the independent paired Cartan rows.
        const input = inputs[i];
        const group = 'W' in input ? input.W : input;
        assert.deepEqual(group.cartan, [
          [2, 0],
          [0, 2],
        ]);
        assert.equal(source.length, 1);
        assert.equal(source[0].relativeRank, 1);
        return source.map((s) => ({
          ...s,
          relativeRank: 2,
          relativeCartan: group.cartan.map((row) =>
            row.map((x) => scalar(api, [String(x)]).toCanonical(24)),
          ),
        }));
      }
      return source;
    });
    const tuples = productTuples(source.map((s) => s.length));
    assert.equal(catalog[key].length, tuples.length);
    for (const [i, tuple] of tuples.entries()) {
      const selected = tuple.map((v, j) => source[j][v]),
        actual = catalog[key][i];
      const rank = selected.reduce((n, s) => n + s.relativeRank, 0);
      const cartan = Array.from({ length: rank }, () =>
        Array.from({ length: rank }, () => scalar(api, ['0']).toCanonical(24)),
      );
      let offset = 0;
      for (const series of selected) {
        for (const [r, row] of series.relativeCartan.entries()) {
          for (const [c, value] of row.entries()) {
            cartan[offset + r][offset + c] = value;
          }
        }
        offset += series.relativeRank;
      }
      assert.equal(actual.relativeRank, rank);
      assert.deepEqual(
        actual.relativeCartan.map((r) => r.map((v) => api.CyclotomicNumber.of(v).toCanonical(24))),
        cartan,
      );
      assert.deepEqual(
        actual.characterIndices,
        productTuples(selected.map((s) => s.characterIndices.length)).map((a) =>
          encode(
            a.map((v, j) => selected[j].characterIndices[v]),
            charLengths,
          ),
        ),
      );
      assert.deepEqual(
        actual.parameterExponents.map((v) => (mode === 'explicit' ? v / 2 : v)),
        selected.flatMap((s) => s.parameterExponents),
      );
    }
  }
  const factorClasses = inputs.map((g) => api.unipotentClasses(g, entry.characteristic));
  const factorTables = factorClasses.map((u) =>
    api.greenTable(u, { exact: true, fieldSize: entry.fieldSize }),
  );
  const ratTuples = productTuples(fs.map((f) => f.rationalClasses.length)).sort((a, b) => {
    const ca = encode(
        a.map((v, i) => fs[i].rationalClasses[v][0]),
        lengths,
      ),
      cb = encode(
        b.map((v, i) => fs[i].rationalClasses[v][0]),
        lengths,
      );
    return ca - cb || a.reduce((n, v, i) => (n === 0 ? v - b[i] : n), 0);
  });
  const localTuples = productTuples(fs.map((f) => f.localSystems.length)).sort((a, b) => {
    const ca = encode(
        a.map((v, i) => fs[i].localSystems[v][0]),
        lengths,
      ),
      cb = encode(
        b.map((v, i) => fs[i].localSystems[v][0]),
        lengths,
      );
    return ca - cb || a.reduce((n, v, i) => (n === 0 ? v - b[i] : n), 0);
  });
  const greenRows = [];
  for (const [s, tuple] of tr.series.entries()) {
    const source = tuple.map((v, i) => fs[i].series[v]);
    const loc = productTuples(source.map((x) => x.localSystems.length));
    const expectedLoc = loc.map((t) => {
      const pairs = t.map((v, i) => source[i].localSystems[v]);
      return [
        encode(
          pairs.map((x) => x[0]),
          lengths,
        ),
        encode(
          pairs.map((x) => x[1]),
          pairs.map((x, i) => fs[i].classes[x[0]].characters.length),
        ),
      ];
    });
    assert.deepEqual(ss[s].localSystems, expectedLoc);
    assert.deepEqual(ss[s].levi, hasWholeData(w) ? w.series[s].levi : ss[s].levi);
    assert.deepEqual(
      ss[s].centralCharacter,
      source.flatMap((x) => x.centralCharacter),
    );
    if (hasWholeData(w)) {
      assert.deepEqual(ss[s].relativeCartan, w.series[s].relativeCartan);
      assert.equal(ss[s].harishChandraSeries, w.series[s].hc < 0 ? null : w.series[s].hc);
    }
    const icc = api.iccTable(uc, s, { exact: true, fieldSize: entry.fieldSize });
    for (const key of ['scalar', 'L', 'omega'] as const) {
      const expected = loc.map((a) =>
        loc.map((b) =>
          tensorPolynomial(
            api,
            a.map((v, i) => source[i].icc[key][v][b[i]]),
          ),
        ),
      );
      exactMatrix(icc[key], expected, `ICC ${s} ${key}`);
      if (hasWholeData(w)) {
        exactMatrix(icc[key], w.series[s].icc[key], `whole ICC ${s} ${key}`);
      }
    }
    for (const t of productTuples(source.map((x) => x.greenClassNames.length))) {
      greenRows.push(
        t.map(
          (r, i) =>
            r + fs[i].series.slice(0, tuple[i]).reduce((n, x) => n + x.greenClassNames.length, 0),
        ),
      );
    }
  }
  for (const [kind, make, rows] of [
    ['green', api.greenTable, greenRows],
    ['unipotent', api.unipotentValues, charRows],
  ] as const) {
    const table = make(uc, { exact: true, fieldSize: entry.fieldSize });
    assert.equal(table.uc, uc);
    assert.deepEqual(table.factorRows, rows);
    if (kind === 'green') {
      assert.deepEqual(
        table.rowNames,
        rows.map((t) => t.map((v, i) => factorTables[i].rowNames[v]).join('\\otimes ')),
      );
    } else {
      assert.deepEqual(
        table.rowNames,
        rows.map((t) =>
          t
            .map(
              (v, i) =>
                api.unipotentValues(factorClasses[i], { exact: true, fieldSize: entry.fieldSize })
                  .rowNames[v],
            )
            .join('\\otimes '),
        ),
      );
    }
    assert.deepEqual(
      table.columnNames,
      ratTuples.map((t) => t.map((r, i) => factorTables[i].columnNames[r]).join(',')),
    );
    const expected = rows.map((t, r) =>
      ratTuples.map((col) => {
        if (!hasWholeData(w)) {
          return tensorPolynomial(
            api,
            t.map((v, i) => fs[i][kind][v][col[i]]),
          );
        }
        const pairs = col.map((v, i) => fs[i].rationalClasses[v]);
        const c = encode(
          pairs.map((x) => x[0]),
          lengths,
        );
        const b = encode(
          pairs.map((x) => x[1]),
          pairs.map((x, i) => fs[i].classes[x[0]].characters[0].length),
        );
        const index = w.rationalClasses.findIndex((x) => x[0] === c && x[1] === tr.cols[c][b]);
        assert(index >= 0);
        return w[kind][r][index];
      }),
    );
    exactMatrix(table.scalar, expected, `${kind} rational`);
    // Reconstruct the independent source local-system mode by exact component
    // character orthogonality. The factor weights avoid imposing an arbitrary
    // product component-group presentation on the API.
    const local = rows.map((t, r) =>
      localTuples.map((col) => {
        const pairs = col.map((v, i) => fs[i].localSystems[v]);
        const c = encode(
          pairs.map((x) => x[0]),
          lengths,
        );
        let p = new api.CyclotomicHalfPolynomial([]);
        for (const [j, b] of ratTuples.entries()) {
          const bp = b.map((v, i) => fs[i].rationalClasses[v]);
          if (bp.some((x, i) => x[0] !== pairs[i][0])) {
            continue;
          }
          let weight = api.CyclotomicNumber.of(1);
          for (let i = 0; i < fs.length; i++) {
            const comp = fs[i].classes[pairs[i][0]];
            weight = weight
              .mul(scalar(api, comp.characters[pairs[i][1]][bp[i][1]]).conjugate())
              .mul(
                new api.Rational(
                  BigInt(comp.componentClassSizes[bp[i][1]]),
                  BigInt(comp.componentGroupOrder),
                ),
              );
          }
          p = p.add(table.scalar[r][j].scale(weight));
        }
        return p;
      }),
    );
    const localExpected = rows.map((t, r) =>
      localTuples.map((col) => {
        if (!hasWholeData(w)) {
          return tensorPolynomial(
            api,
            t.map((v, i) => fs[i][localValueKey(kind)][v][col[i]]),
          );
        }
        const pairs = col.map((v, i) => fs[i].localSystems[v]);
        const c = encode(
            pairs.map((x) => x[0]),
            lengths,
          ),
          a = encode(
            pairs.map((x) => x[1]),
            pairs.map((x, i) => fs[i].classes[x[0]].characters.length),
          );
        const index = w.localSystems.findIndex((x) => x[0] === c && x[1] === tr.rowMap[c].get(a));
        assert(index >= 0);
        return w[localValueKey(kind)][r][index];
      }),
    );
    exactMatrix(local, localExpected, `${kind} local systems`);
    assert(Object.isFrozen(table) && table.scalar.every(Object.isFrozen));
    assert.deepEqual(
      table.cardClass.map((p) => api.CyclotomicHalfPolynomial.of(p).toCanonical(24)),
      ratTuples.map((t) =>
        tensorPolynomial(
          api,
          t.map((v, i) => fs[i].classSizes[v]),
        ),
      ),
    );
  }
}

export function verifyProductFixtures(api: FixtureAPI) {
  const fixture = readFixture('products.json', new URL('./oracles/products.json', import.meta.url));
  verifyProductInventory(fixture);
  for (const entry of fixture.cases) {
    verifyProductCase(api, entry);
    if (entry.factors[0].family === 'so') {
      verifyProductCase(api, entry, 'explicit');
    }
  }
  return { cases: fixture.cases.length, wholeProductOracles: 7, factorTensorControls: 1 };
}
