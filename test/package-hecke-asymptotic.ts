import assert from 'node:assert/strict';
import * as root from 'tschevie';
import * as hecke from 'tschevie/hecke';
import * as asymptotic from 'tschevie/hecke/asymptotic';
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
assert.equal(root.AsymptoticHeckeAlgebra, asymptotic.AsymptoticHeckeAlgebra);
assert.equal(hecke.heckeCharacterAsymptotics, asymptotic.heckeCharacterAsymptotics);
assert.equal(hecke.KazhdanLusztigBasis, asymptotic.KazhdanLusztigBasis);
const W = new Coxeter('A', 2),
  H = new HeckeAlgebra(W, P.variable('v').pow(2));
const B = new asymptotic.KazhdanLusztigBasis(H, [1, 1]);
const options: asymptotic.AsymptoticHeckeOptions = { maximumProducts: 36n };
const J = new asymptotic.AsymptoticHeckeAlgebra(new hecke.KazhdanLusztigCells(B), options);
const x: asymptotic.AsymptoticHeckeElement = J.basis([0]);
const terms: readonly asymptotic.AsymptoticTerm[] = J.structureConstants([0], [0, 1]);
assert.equal(terms.length, 1);
assert.equal(terms[0].coefficient, 1n);
assert(J.one.mul(x).equals(x));
assert(x.mul(x).equals(x));
const block: asymptotic.AsymptoticHeckeCell = J.cell([0]);
assert.equal(block.a, 1);
assert.equal(block.words.length, 4);
const X: asymptotic.HeckeCharacterAsymptotics = await asymptotic.heckeCharacterAsymptotics(B);
assert.deepEqual([X.row(1).a, X.row(1).A], [1, 2]);
const V: asymptotic.LusztigVirtualCharacter = await X.lusztigaw([0]);
assert.deepEqual(
  [...V.entries()].map((r) => r.coefficient),
  [0n, 1n, 0n],
);
console.log(
  'Installed asymptotic products, units, cell blocks, a/A invariants and native virtual vectors passed',
);
