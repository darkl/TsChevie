// Restricted extraction from the MIT Chevie.jl E7 and E8 tables. No Julia evaluation.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { LaurentPolynomial } from '../../dist/algebra/LaurentPolynomial.js';
import { parseJson } from '../../test/fixtures/JsonValues.ts';
import type { HeckeSourceReference } from '../../test/fixtures/HeckeSourceReference.ts';
import {
  heckeSourceRevision as revision,
  checkedHeckeSources,
  heckeLiteral,
  heckeIntegers as numbers,
  heckeIntegerRows as matrix,
  heckeStrings as strings,
  sourceCyclotomic as cyclotomic,
} from './HeckeLiteralSource.ts';

const tables = {
  E7: {
    file: ['src/tbl/weyle7.jl', 'e04ff1dd10ad294e59900b685ac8a1630122d8d026b895164ea12a537a5c4f4e'],
    origin: 'Meinolf Geck, July 1992',
    library: 'Meinolf Geck and Jean Michel',
    expansion: [7, 6, 5, 4, 3, 2, 1],
    size: 60,
    order: 2903040,
    duals: 30,
    rootEntries: 18,
  },
  E8: {
    file: ['src/tbl/weyle8.jl', '627f53eb31ce27911d7105f16ac8569902a1cfd1d9d468ddf55fbe6c6c869ce1'],
    origin: 'Jean Michel, March 1995',
    library: 'Jean Michel',
    expansion: [1, 2, 3, 4, 5, 6, 7, 8],
    size: 112,
    order: 696729600,
    duals: 47,
    rootEntries: 96,
  },
} as const;
export type ExceptionalFamily = keyof typeof tables;

/** Literal (c,j). The exponent convention differs between the two source files. */
interface Descriptor {
  readonly coefficients: readonly string[];
  readonly valuation: number;
}

/** Normal form q^k (A(q) + v B(q)), with q=v^2. */
export type Trace = readonly [valuation: number, even: readonly string[], odd?: readonly string[]];

interface ExceptionalHeckeSource {
  readonly fixture: HeckeSourceReference & {
    readonly schema: string;
    readonly family: ExceptionalFamily;
    readonly rawWords: readonly (readonly number[])[];
    readonly nativeRows: readonly (
      | readonly (
          | Descriptor
          | {
              readonly coefficients: readonly string[];
              readonly rootValuation: number;
            }
        )[]
      | null
    )[];
  };
  readonly normalized: readonly (readonly Trace[])[];
  readonly library: string;
}

function tuples(text: string): readonly (readonly Descriptor[] | null)[] {
  const entries: Descriptor[] = [];
  const encoded = text
    .replace(
      /\(\s*(\[[\d,\s-]*\])\s*,\s*(-?\d+)\s*\)/g,
      (_all: string, c: string, v: string): string => {
        const valuation = Number(v);
        assert(Number.isSafeInteger(valuation));
        entries.push({ coefficients: numbers(parseJson(c)).map(String), valuation });
        return String(entries.length - 1);
      },
    )
    .replaceAll('nothing', 'null');
  assert(/^[\d,\s[\]null]+$/.test(encoded), 'Unrecognized source tuple expression');
  const encodedRows = parseJson(encoded);
  assert(Array.isArray(encodedRows));
  let next = 0;
  const result = encodedRows.map((row) => {
    if (row === null) {
      return null;
    }
    return numbers(row).map((i) => {
      assert.equal(i, next++);
      return entries[i];
    });
  });
  assert.equal(next, entries.length);
  return result;
}

/** Apply the native sign twist (-q)^length P(q^-1,v^-1) to each original
 * monomial before dropping zeros. E8 can mix both parities in one trace. */
function normalize(family: ExceptionalFamily, p: Descriptor, length: number, dual: boolean): Trace {
  const j = p.valuation;
  let first = j,
    stride = 2;
  if (family === 'E8') {
    if (j < 0) {
      first = -j;
      stride = 1;
    } else {
      first = 2 * j;
    }
  }
  const coefficients: [string[], string[]] = [[], []];
  let valuation = Infinity;
  for (const [i, c] of p.coefficients.entries()) {
    if (c === '0') {
      continue;
    }
    let exponent = first + stride * i;
    let value = BigInt(c);
    if (dual) {
      exponent = 2 * length - exponent;
      if (length % 2 !== 0) {
        value = -value;
      }
    }
    const k = Math.floor(exponent / 2),
      parity = exponent % 2;
    assert(k >= 0 && k + parity <= length, 'Non-polynomial homogeneous trace');
    valuation = Math.min(valuation, k);
    coefficients[parity][k] = String(value);
  }
  if (valuation === Infinity) {
    return [0, []];
  }
  const [even, odd] = coefficients.map((row) => Array.from(row.slice(valuation), (c) => c ?? '0'));
  if (odd.length !== 0) {
    return [valuation, even, odd];
  }
  return [valuation, even];
}

/** Read and check the shared metadata and retain each family's original tuple convention. */
export async function exceptionalHeckeSource(
  family: ExceptionalFamily,
): Promise<ExceptionalHeckeSource> {
  assert(
    process.argv.length === 4 && process.argv[2] === '--source',
    'Supply --source <pinned Chevie.jl checkout>',
  );
  const { file, origin, library, expansion, size, order, duals, rootEntries } = tables[family];
  const inputs = [
    file,
    ['src/tbl/util.jl', '9f0658c159ba60df52564f8c126633c0d35dcebf1e35de00090cfb202dd05256'],
    ['src/tbl/exceptio.jl', 'ca5c56abfac3bd6474c483a30c26eb6c248a0b0b966d7cfece4192e7583ad54b'],
  ] as const;
  const [source] = await checkedHeckeSources(resolve(process.argv[3]), inputs);
  const literal = (marker: string): string => heckeLiteral(source, marker);
  const rowParameters = matrix(parseJson(literal(':charparams,')));
  const columnLabels = strings(parseJson(literal(':classnames,')));
  const rawWords = matrix(
    parseJson(literal('=>[' + expansion.join(',') + ']),').replaceAll('Int[]', '[]')),
  );
  const classWords = rawWords.map((word) =>
    word.flatMap((s) => (s === 0 ? expansion.map((x) => x - 1) : [s - 1])),
  );
  const classOrders = numbers(parseJson(literal(':orders =>')));
  const classSizes = numbers(parseJson(literal(':classes =>')));
  const schurModels = matrix(parseJson(literal(':CycPolSchurElements,')));
  const rows = tuples(literal(':vpolheckeirreducibles,'));
  for (const vector of [
    rowParameters,
    columnLabels,
    classWords,
    classSizes,
    classOrders,
    schurModels,
    rows,
  ]) {
    assert.equal(vector.length, size);
  }
  assert(classWords.every((word) => word.every((s) => s >= 0 && s < expansion.length)));
  assert.equal(
    classSizes.reduce((a, b) => a + b, 0),
    order,
  );
  assert.equal(rows.filter((row) => row === null).length, duals);
  const normalized = rows.map((row, i) => {
    const seed = row ?? rows[i - 1];
    assert(seed !== null && seed !== undefined && seed.length === size);
    const result = seed.map((p, j) => normalize(family, p, classWords[j].length, row === null));
    assert.equal(rowParameters[i].length, 2);
    assert.deepEqual(result[0], [0, [String(rowParameters[i][0])]]);
    return result;
  });
  assert.equal(normalized.flat().filter((t) => t[2] !== undefined).length, rootEntries);
  const rowLabels = rowParameters.map(([d, b]) => '\\phi_{' + d + ',' + b + '}');
  assert.equal(new Set(rowLabels).size, size);
  const schurs = schurModels.map(([c, v, ...orders]) => {
    let polynomial = new LaurentPolynomial([BigInt(c)], v);
    for (const d of orders) {
      polynomial = polynomial.mul(cyclotomic(d));
    }
    return { coefficients: polynomial.coefficients.map(String), valuation: polynomial.valuation };
  });
  const nativeRows = rows.map((row) => {
    if (family === 'E8' || row === null) {
      return row;
    }
    return row.map(({ coefficients, valuation }) => ({ coefficients, rootValuation: valuation }));
  });
  const fixture = {
    schema: 'chevie-hecke-' + family.toLowerCase() + '-source-v1',
    source: {
      url: 'https://github.com/darkl/Chevie.jl',
      revision,
      license: 'MIT',
      method: 'literal-source-extraction',
      origin,
      sourceFiles: inputs.map(([path, sha256]) => ({ path, sha256 })),
    },
    family,
    order: String(order),
    rowParameters,
    rowLabels,
    columnLabels,
    rawWords,
    classWords,
    classOrders,
    classSizes,
    nativeRows,
    schurModels,
    schurs,
  };
  return { fixture, normalized, library };
}
