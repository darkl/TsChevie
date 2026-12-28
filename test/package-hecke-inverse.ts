import assert from 'node:assert/strict';
import * as root from 'tschevie';
import * as hecke from 'tschevie/hecke';
import * as algebra from 'tschevie/hecke/algebra';
import { Coxeter } from 'tschevie/coxeter';
assert.equal(root.invertHeckeElement, algebra.invertHeckeElement);
assert.equal(hecke.invertHeckeElement, algebra.invertHeckeElement);
const P = algebra.MultivariateLaurentPolynomial,
  q = P.variable('q'),
  u = P.variable('u');
const H = new algebra.HeckeAlgebra(new Coxeter('A', 2), q),
  n = H.generator(0).sub(q).mul(H.generator(1)).mul(H.generator(0).add(1)),
  h = H.one.add(n.scale(u));
const options: hecke.HeckeInverseOptions = { maximumElements: 6n, maximumOperations: 1000000n };
const inverse: algebra.HeckeElement = await algebra.invertHeckeElement(h, options);
assert(inverse.equals(H.one.sub(n.scale(u))));
assert(h.mul(inverse).equals(H.one));
assert(inverse.mul(h).equals(H.one));
assert.equal(inverse.algebra, H);
assert(Object.isFrozen(inverse.terms));
assert.throws(() => h.inverse(), /single.*term/);
const T = H.generator(0);
assert(
  (await root.invertHeckeElement(T, { maximumElements: 0, maximumOperations: 0 })).equals(
    T.inverse(),
  ),
);
const A = new algebra.HeckeAlgebra(new Coxeter('A', 1), q);
await assert.rejects(algebra.invertHeckeElement(A.generator(0).add(2)), /Laurent/);
await assert.rejects(algebra.invertHeckeElement(h, { maximumElements: 1 }), /maximumElements/);
console.log(
  'Installed finite-sum Laurent inversion, native facade types and two-sided identities passed',
);
