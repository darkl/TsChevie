import assert from 'node:assert/strict';
import { registerHooks, type LoadHookSync } from 'node:module';
const loaded = new Set<string>();
const hooks = registerHooks({
  load(url: string, context: Parameters<LoadHookSync>[1], nextLoad: Parameters<LoadHookSync>[2]) {
    loaded.add(url);
    return nextLoad(url, context);
  },
});
const { heckeCosetTable } = await import('tschevie/hecke/cosets');
assert(![...loaded].some((p) => /\/dist\/hecke\/(?:characters|wgraphs|representation)\//.test(p)));
const { Coxeter } = await import('tschevie/coxeter');
const { HeckeAlgebra } = await import('tschevie/hecke/algebra');
const { spets } = await import('tschevie/rootdata');
const { MultivariateLaurentPolynomial: P } = await import('tschevie/hecke/algebra');
const v = P.variable('v'),
  W = new Coxeter('A', 2);
const table = await heckeCosetTable(new HeckeAlgebra(W, v.pow(2)), spets(W.datum, [1, 0]), {
  rootParameter: v,
});
assert.equal(table.value(1, 2).toString(), 'v');
assert.equal(table.trace(1, [0, 1, 0]).toString(), table.value(1, 0).toString());
const D = new Coxeter('D', 4);
const twisted = await heckeCosetTable(new HeckeAlgebra(D), spets(D.datum, [1, 0, 2, 3]));
const row = twisted.rowIndex({ family: '2D', bipartition: [[4], []] });
const column = twisted.classIndex({ family: '2D', bipartition: [[], [4]] });
assert.equal(twisted.value(row, column).toString(), 'q^3');
const forbidden = [...loaded].filter((p) =>
  /\/dist\/hecke\/(?:characters\/(?:e[678]\/|f4\/)|wgraphs\/|representation\/(?!Columns\.js))/.test(
    p,
  ),
);
assert.deepEqual(
  forbidden,
  [],
  'Classical coset trace requests loaded model or exceptional data modules',
);
const triality = await heckeCosetTable(new HeckeAlgebra(D, v.pow(2)), spets(D.datum, [1, 3, 2, 0]));
assert.equal(triality.value(6, 5).toString(), '2*v^8');
assert(![...loaded].some((p) => /\/cosets\/triality\/(?:Model|MatrixData)\.js$/.test(p)));
assert(
  ![...loaded].some((p) =>
    /\/dist\/hecke\/(?:representation\/(?!Columns\.js)|wgraphs\/|characters\/e[678]\/)/.test(p),
  ),
);
hooks.deregister();
console.log(
  'Installed coset factory/classical isolation and triality trace/matrix separation passed',
);
