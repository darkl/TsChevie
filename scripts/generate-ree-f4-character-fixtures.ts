import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; normal tests read committed exact coefficients.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyReeCharacterInventory } from '../test/fixtures/verify-ree-f4-characters.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';

const from = process.argv.indexOf('--from');
let output;
if (from >= 0) {
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  if (project === undefined || project.length === 0) {
    throw new Error('Set CHEVIE_JULIA_PROJECT or use --from');
  }
  assert.equal(run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim(), forkRevision);
  output = run(process.env.JULIA ?? 'julia', [
    '--startup-file=no',
    `--project=${resolve(project)}`,
    join(repository, 'scripts/oracles/ree-f4-characters.jl'),
  ]);
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_REE_F4_CHARACTERS_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('ree-f4-characters.json', header.slice(prefix.length));
assert.equal(source?.revision, forkRevision);
assert.equal(source?.schema, 'chevie-ree-f4-characters-v1');

// Read degrees only: literal rows, Galois conjugates and tensor products of
// previously defined rows. The raw GAP table remains outside the repository.
const gapFrom = process.argv.indexOf('--gap-from');
assert(gapFrom >= 0, 'Supply the public CTblLib ctotwis1.tbl with --gap-from');
const gap = await readFile(process.argv[gapFrom + 1], 'utf8');
const gapDigest = createHash('sha256').update(gap).digest('hex');
assert.equal(gapDigest, 'c98913edec288dfcc671ea20a1beb48099ed63595fd1cc5e871b447db96fc8c2');
const start = gap.indexOf(`MOT("2F4(2)'.2"`);
assert(start >= 0);
const irreducibles = gap.indexOf('[[1,1,1', start);
assert(irreducibles > start);
let depth = 0;
let rowStart;
const degrees: number[] = [];
for (let i = irreducibles; i < gap.length; i++) {
  if (gap[i] === '[') {
    depth++;
    if (depth === 2) {
      rowStart = i;
    }
  } else if (gap[i] === ']') {
    if (depth === 2) {
      const row = gap.slice(rowStart, i + 1);
      const literal = /^\[\s*(\d+)\s*,/.exec(row);
      const transform = /^\[(GALOIS|TENSOR),\[(\d+),(\d+)\]\]$/.exec(row);
      if (literal !== null) {
        degrees.push(Number(literal[1]));
      } else {
        assert(transform !== null, 'Unexpected GAP degree-row encoding');
        const previous = degrees[Number(transform[2]) - 1];
        if (transform[1] === 'GALOIS') {
          degrees.push(previous);
        } else {
          degrees.push(previous * degrees[Number(transform[3]) - 1]);
        }
      }
    }
    depth--;
    if (depth === 0) {
      break;
    }
  }
}
assert.equal(degrees.length, 29);
assert.equal(
  degrees.reduce((sum, d) => sum + BigInt(d) ** 2n, 0n),
  35942400n,
);
const fixture = checkedFixture('ree-f4-characters.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/ree-f4-characters.jl',
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1',
  cyclotomicOrder: 16,
  cyclotomicModulus: ['1', '0', '0', '0', '0', '0', '0', '0', '1'],
  sourceFiles: source.sourceFiles,
  conventions:
    'All indices zero based. Field size Q=2^(2m+1); CHEVIE variable v=sqrt(Q). Degree/fake polynomials use sorted nonzero [integer v exponent,eight exact rational coordinates] in the Phi16 power basis. a/A are exponents in Q, hence half the source v-exponents. Relative Cartan and Fourier entries use the same exact basis. Hecke parameter exponents retain the native v convention. Actual Harish-Chandra series are 7+2+2+ten singletons; almost series are 11+3+seven singletons. These differ from the seven stable Springer blocks. Families are ordered by least global member; their member order and nonsymmetric Fourier orientation are literal source data, with D=S^T f. Paired-root frames transport Levi indices while retaining the input datum and exceptional isogeny. The full Q=2 group has two linear characters; its Tits subgroup is distinct. GAP degree multiplicities check the complete 21-degree catalog as a submultiset of the 29 ordinary irreducible degrees; degrees alone do not identify equal-degree characters.',
  gapControl: {
    project: 'GAP Character Table Library',
    version: '1.3.11',
    table: "2F4(2)'.2",
    url: 'https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctotwis1.tbl/',
    sha256: gapDigest,
    ordinaryDegrees: degrees,
    comparison:
      'Complete Q=2 unipotent degree submultiset, retaining multiplicities and both linear characters; raw ordinary table is not included.',
  },
  cases: lines
    .filter((line) => line.startsWith('TSCHEVIE_REE_F4_CHARACTERS '))
    .map((line) =>
      parseOracleItem(
        'ree-f4-characters.json',
        'cases',
        line.slice('TSCHEVIE_REE_F4_CHARACTERS '.length),
      ),
    ),
});
verifyReeCharacterInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/ree-f4-characters.json'),
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((entry) => '    ' + JSON.stringify(entry)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(
  `Wrote ${cases.length} complete exact Ree character catalogs and the GAP Q=2 degree control`,
);
