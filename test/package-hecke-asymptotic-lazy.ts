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
hooks.deregister();
console.log(
  'Installed asymptotic entry and type-A character requests preserve data/model isolation',
);
