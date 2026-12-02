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
const G2=api.rootdatum('G2');
assert.equal(api.RationalLaurentPolynomial,values.RationalLaurentPolynomial);
assert.equal(api.Cyclotomic3,values.Cyclotomic3);
assert.equal(api.CyclotomicLaurentPolynomial,values.CyclotomicLaurentPolynomial);
assert(api.zeta3.pow(2).add(api.zeta3).add(1).isZero);
const cq=api.CyclotomicLaurentPolynomial.of(api.q);
assert(cq.sub(api.zeta3).mul(cq.sub(api.zeta3.conjugate())).equals(cq.pow(2).add(cq).add(1)));
assert.deepEqual(new api.CyclotomicLaurentPolynomial([new api.Cyclotomic3(-2,-3)]).evaluate(3).toJSON(),{a:'-2',b:'-3'});
assert.deepEqual(api.unipotentValues(G2,7).scalar[2],[5719n,-112n,7n,28n,-14n,14n,0n]);
assert.deepEqual(api.greenTable(G2,7).scalar[6],[0n,0n,0n,49n,-49n,49n,0n]);
const legacyG2=new core.Coxeter('G',2);
assert.deepEqual(values.greentable(legacyG2,7).scalar,api.greenTable(G2,7).scalar);
assert.deepEqual(values.unipotentvalues(values.unipotentclasses(legacyG2,7),49).scalar,api.unipotentValues(G2,49).scalar);
assert.equal(api.unipotentValues(G2).scalar[2][0].evaluate(7).toBigInt(),5719n);
assert.equal(api.greenTable(G2,25).cardClass.reduce((s,x)=>s+x,0n),25n**12n);
assert.equal(api.greenTable(G2).columnNames[4],'G2(a1)_(21)');
assert.deepEqual(api.unipotentValues(G2,5).scalar[2],[1085n,-40n,5n,0n,10n,-10n,0n]);
assert.deepEqual(api.greenTable(G2,5).scalar[6],[0n,0n,0n,-25n,25n,-25n,0n]);
assert.equal(api.greenTable(G2,125).qMod3,2);
assert.equal(api.greenTable(G2,25).qMod3,1);
assert.deepEqual(values.unipotentvalues(legacyG2,{qMod3:2}).specialize(5).scalar,api.unipotentValues(G2,5).scalar);
assert.throws(()=>api.greenTable(G2,{qMod3:2}).specialize(7),/residue branch/);
assert.throws(()=>api.greenTable(G2,3),/characteristic 3 requires cyclotomic value-table support/);
assert.throws(()=>api.unipotentValues(G2,9),/characteristic 3 requires cyclotomic value-table support/);
assert.throws(()=>values.unipotentclasses(legacyG2,3),/characteristic 3 requires cyclotomic value-table support/);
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
import { greenTable, unipotentValues, type ValuePolynomial, type ValueTableOptions, type SymbolicValueTable, Cyclotomic3, CyclotomicLaurentPolynomial, zeta3 } from 'tschevie/unipotent';
const W:Coxeter=new Coxeter('A',3);
const G:RootDatum=rootdatum('gl',3);
const WF:RootDatumCoset=rootdatum('3D4');
const R:Matrix=G.simpleroots;
const rank:number=G.rank;
const roots:readonly number[]=WF.phi;
const q:Rational=G.weights[0][0];
const numericValue:bigint=greenTable(rootdatum('gl',2),2).scalar[0][0];
const symbolicValue:ValuePolynomial=unipotentValues(rootdatum('gl',2)).scalar[0][0];
const exceptionalValue:ValuePolynomial=unipotentValues(rootdatum('G2')).scalar[2][0];
const exactValue:bigint=exceptionalValue.evaluate(7).toBigInt();
const className:string=greenTable(rootdatum('G2')).columnNames[3];
const branch:ValueTableOptions={qMod3:2};
const negative:SymbolicValueTable=greenTable(rootdatum('G2'),branch);
const residue:1|2|undefined=negative.qMod3;
const negativeValue:bigint=negative.specialize(5).scalar[6][3];
const cyclotomic:Cyclotomic3=zeta3.div(2).add(new Rational(1,3));
const lifted:CyclotomicLaurentPolynomial=CyclotomicLaurentPolynomial.of(symbolicValue);
const exact:Cyclotomic3=lifted.evaluate(3).mul(cyclotomic);
const json:{a:string;b:string}=exact.toJSON();
// @ts-expect-error Cyclotomic values require an explicit checked rational conversion.
const rationalOnly:Rational=cyclotomic;
// @ts-expect-error G2 symbolic branches must be 1 or 2 modulo 3.
greenTable(rootdatum('G2'),{qMod3:0});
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
