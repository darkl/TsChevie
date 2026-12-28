import assert from 'node:assert/strict';
import { registerHooks, type LoadHookSync } from 'node:module';
const loaded = new Set<string>();
const hook = registerHooks({
  load(url: string, context: Parameters<LoadHookSync>[1], next: Parameters<LoadHookSync>[2]) {
    loaded.add(url);
    return next(url, context);
  },
});
const api = await import('tschevie/hecke/algebra');
assert.equal(typeof api.invertHeckeElement, 'function');
const finite = () => [...loaded].some((p) => /\/inversion\/(Finite|Budget)\.js$/.test(p));
const payload = () =>
  [...loaded].filter((p) =>
    /\/dist\/(?:unipotent|green|hecke\/(?:cells|representation|wgraphs))\/|\/hecke\/characters\/(?!products\/TableIndex\.js$)/.test(
      p,
    ),
  );
assert(!finite());
assert.deepEqual(payload(), []);
const { Coxeter } = await import('tschevie/coxeter');
const H = new api.HeckeAlgebra(new Coxeter('A', 2));
const T = H.generator(0);
assert(
  (await api.invertHeckeElement(T, { maximumElements: 0, maximumOperations: 0 })).equals(
    T.inverse(),
  ),
);
assert(!finite());
const q = api.MultivariateLaurentPolynomial.variable('q');
const n = T.sub(q).mul(H.generator(1)).mul(T.add(1));
const inverse = await api.invertHeckeElement(H.one.add(n));
assert(inverse.equals(H.one.sub(n)));
assert(finite());
assert.deepEqual(payload(), []);
hook.deregister();
console.log(
  'Installed inverse keeps general arithmetic lazy and loads no character or representation data',
);
