import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { repository, run, withInstalledPackage } from './package-consumer.mjs';

await withInstalledPackage(async (consumer, pack) => {
  await writeFile(
    join(consumer, 'smoke.mjs'),
    `
import assert from 'node:assert/strict';
import * as api from 'tschevie';
import * as core from 'tschevie/coxeter';
import * as data from 'tschevie/rootdata';
import * as values from 'tschevie/unipotent';
assert.equal(api.Coxeter,core.Coxeter);
assert.equal(api.RootDatum,data.RootDatum);
assert.equal(api.greenTable,values.greenTable);
const W=new api.Coxeter('B',3);
assert.equal(W.order,48);
assert.equal(api.allwords(W).length,48);
assert.equal(W.permtoword(api.longestperm(W)).length,9);
assert(api.bruhat(W,W.wordtocoxelm([0]),W.wordtocoxelm([0,1])));
const G=api.rootdatum('gl',3);
assert.equal(G.rank,3);
assert.deepEqual(G.centralCocharacters.basis,[[1,1,1]]);
assert.deepEqual(api.derived_datum(G).rootLattice.quotient.torsion,[3n]);
assert.equal(api.Frobenius(api.rootdatum('3D4'))(0),3);
assert.deepEqual(api.greenTable(api.rootdatum('gl',2),2).scalar,[[3n,1n],[-1n,1n]]);
assert.deepEqual(api.unipotentValues(api.rootdatum('gl',2),3).scalar,[[3n,0n],[1n,1n]]);
await assert.rejects(import('tschevie/dist/index.js'),{code:'ERR_PACKAGE_PATH_NOT_EXPORTED'});
console.log('Installed ESM root and subpath imports passed');
`,
  );
  await writeFile(
    join(consumer, 'smoke.mts'),
    `
import { Coxeter, rootdatum, Rational, type Matrix } from 'tschevie';
import { cartanmat } from 'tschevie/coxeter';
import { RootDatum, type RootDatumCoset } from 'tschevie/rootdata';
import { greenTable, unipotentValues, type LaurentPolynomial } from 'tschevie/unipotent';
const W:Coxeter=new Coxeter('A',3);
const G:RootDatum=rootdatum('gl',3);
const WF:RootDatumCoset=rootdatum('3D4');
const R:Matrix=G.simpleroots;
const rank:number=G.rank;
const roots:readonly number[]=WF.phi;
const q:Rational=G.weights[0][0];
const numericValue:bigint=greenTable(rootdatum('gl',2),2).scalar[0][0];
const symbolicValue:LaurentPolynomial=unipotentValues(rootdatum('gl',2)).scalar[0][0];
cartanmat('B',3);
// @ts-expect-error The public lattice arrays are immutable.
G.simpleroots[0][0]=1;
// @ts-expect-error Split data do not masquerade as Frobenius cosets.
const coset:RootDatumCoset=G;
`,
  );
  console.log(run(process.execPath, [join(consumer, 'smoke.mjs')], { cwd: consumer }).trim());
  run(
    process.execPath,
    [
      join(repository, 'node_modules/typescript/bin/tsc'),
      '--strict',
      '--module',
      'NodeNext',
      '--target',
      'ES2022',
      '--skipLibCheck',
      '--noEmit',
      join(consumer, 'smoke.mts'),
    ],
    { cwd: consumer },
  );
  console.log(
    `Installed TypeScript declarations passed; ${pack.files.length} packed files, ${pack.size} bytes`,
  );
});
