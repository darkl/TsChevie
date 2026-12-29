import assert from 'node:assert/strict';
import { registerHooks, type LoadHookSync } from 'node:module';
const loaded = new Set<string>();
const hooks = registerHooks({
  load(url: string, context: Parameters<LoadHookSync>[1], next: Parameters<LoadHookSync>[2]) {
    loaded.add(url);
    return next(url, context);
  },
});
const api = await import('tschevie/hecke/asymptotic');
assert.equal(typeof api.AsymptoticHeckeAlgebra, 'function');
assert.equal(typeof api.heckeCharacterAsymptotics, 'function');
assert.equal(typeof api.lusztigHomomorphism, 'function');
assert.equal(typeof api.AsymptoticLaurentElement, 'function');
assert.equal(typeof api.asymptoticCharacterTable, 'function');
assert(
  ![...loaded].some((p) =>
    /\/dist\/(?:unipotent|hecke\/(?:characters\/(?!products\/TableIndex)|representation|cells|wgraphs))\//.test(
      p,
    ),
  ),
);
const { Coxeter } = await import('tschevie/coxeter');
const { HeckeAlgebra, MultivariateLaurentPolynomial: P } = await import('tschevie/hecke/algebra');
const W = new Coxeter('A', 2),
  B = new api.KazhdanLusztigBasis(new HeckeAlgebra(W, P.variable('v').pow(2)), [1, 1]);
const X = await api.heckeCharacterAsymptotics(B);
assert.equal(X.row(1).a, 1);
assert.equal((await X.lusztigaw([0])).coefficient(1), 1n);
assert(
  ![...loaded].some((p) =>
    /\/dist\/hecke\/(?:characters\/(?:e[678]\/|f4\/|G2)|wgraphs\/|representation\/(?!Columns\.js))/.test(
      p,
    ),
  ),
);
const afterA = new Set(loaded);
const v = P.variable('v');
const G = new api.KazhdanLusztigBasis(
  new HeckeAlgebra(new Coxeter('G', 2), [
    [v.pow(2), -1],
    [v.pow(4), -1],
  ]),
  [1, 2],
);
const Y = await api.heckeCharacterAsymptotics(G);
assert.equal((await Y.lusztigaw([1, 0, 1])).coefficient(4), -1n);
assert(
  ![...loaded].some((p) =>
    /\/dist\/hecke\/(?:characters\/(?:e[678]\/|f4\/)|wgraphs\/|representation\/(?!Columns\.js))/.test(
      p,
    ),
  ),
);
// The existing shared reducer imports partition/signed-word helpers for A too.
assert.deepEqual(
  [...loaded].filter((p) => p.includes('/dist/unipotent/') && !afterA.has(p)),
  [],
);
const F = new api.KazhdanLusztigBasis(
  new HeckeAlgebra(
    new Coxeter('F', 4),
    [1, 1, 2, 2].map((d) => [v.pow(2 * d), -1] as const),
  ),
  [1, 1, 2, 2],
);
const Z = await api.heckeCharacterAsymptotics(F);
assert.equal(Z.row(1).a, 15);
assert.equal((await Z.lusztigaw([0])).coefficient(0), 0n);
assert(
  ![...loaded].some(
    (p) =>
      /e[678]/.test(p.split('/characters/')[1] ?? '') ||
      p.includes('/wgraphs/') ||
      (p.includes('/hecke/representation/') && !p.endsWith('/Columns.js')),
  ),
);
assert.deepEqual(
  [...loaded].filter((p) => p.includes('/dist/unipotent/') && !afterA.has(p)),
  [],
);
// The broad facade supplies the cell constructor. Even after that import,
// the new J model adapter is lazy until representation() is requested.
const { KazhdanLusztigCells } = await import('tschevie/hecke');
const J = new api.AsymptoticHeckeAlgebra(new KazhdanLusztigCells(B));
const table = await api.asymptoticCharacterTable(J);
assert.equal(table.value(1, [0]), 1n);
const modelFiles = ['Model', 'Specialization', 'CyclicCell'].map(
  (name) => '/asymptotic/modules/' + name + '.js',
);
assert(modelFiles.every((file) => ![...loaded].some((p) => p.endsWith(file))));
assert((await table.representation(1)).trace(J.one).equals(2));
assert(modelFiles.every((file) => [...loaded].some((p) => p.endsWith(file))));
hooks.deregister();
console.log(
  'Installed asymptotic entry, character requests and J tables preserve lazy model isolation',
);
