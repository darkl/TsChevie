# TsChevie

Green functions, unipotent character values, and typed root data for a modern
[CHEVIE](https://github.com/jmichel7/Chevie.jl) implementation. The value API
supports split type A with a connected center, including GL2–GL8 and PGL2–PGL8,
and split G₂ in good characteristic p > 3 for both field-size residues modulo 3.
Node.js 22.18 or newer; no runtime dependencies.

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

```ts
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('gl', 2);
greenTable(G, 2).scalar; // [[3n, 1n], [-1n, 1n]]
unipotentValues(G, 2).scalar; // [[2n, 0n], [1n, 1n]]
greenTable(G).scalar[0][0].toString(); // 'q + 1'

const G2 = rootdatum('G2');
unipotentValues(G2, 7).scalar[2]; // [5719n, -112n, 7n, 28n, -14n, 14n, 0n]
greenTable(G2, 5).scalar[6]; // [0n, 0n, 0n, -25n, 25n, -25n, 0n]
greenTable(G2, { qMod3: 2 }).scalar[6][3].toString(); // '-q^2'
```

[Green/value conventions and scope](docs/green-values.md) describe labels,
characteristics, exact arithmetic, and current limits. Exact Q(ζ₃) scalar and
Laurent arithmetic is available; characteristic-3 G₂ tables still require a
scalar-aware table API and family implementation. The package also provides
finite crystallographic Coxeter operations and full integral root data.

```ts
import { CyclotomicLaurentPolynomial, zeta3, q } from 'tschevie';

zeta3.pow(3).toBigInt(); // 1n
CyclotomicLaurentPolynomial.of(q).sub(zeta3).evaluate(3).toJSON(); // { a: '3', b: '-1' }
```

Import from `tschevie`, `tschevie/coxeter`, `tschevie/rootdata`, or `tschevie/unipotent`. All root,
word, generator, and coweight indices are **zero based**. Matrices act on row
vectors. Root data keep separate integral character and cocharacter lattices;
`simplecoroots * transpose(simpleroots)` is the Cartan matrix. `coxgroup(type,
rank)` is adjoint by default; `{ sc: true }` constructs the simply connected
form. `rootdatum(roots, coroots)` accepts rectangular integral matrices; `torus(r)`
retains the rank even when there are no roots. Use `orderBigInt` for large Weyl
orders. Lattice quotient torsion and rational arithmetic use `bigint` internally.

Supported scope, root datum names, conventions, measured coverage, live oracle
instructions, and remaining gaps are in [the coverage inventory](docs/coverage.md).
The legacy port has been inventoried; character and Hecke tables, broader
unipotent families, and Kazhdan–Lusztig capabilities remain incomplete.

```sh
git clone https://github.com/darkl/TsChevie.git
cd TsChevie
npm ci --ignore-scripts
npm run check       # build, unit tests, packed-package consumer and declarations
npm run coverage    # all src modules, including unexecuted files
```

`src/algebra`, `src/coxeter`, `src/rootdata`, and `src/unipotent` contain the implementation;
`test` contains regression tests; `scripts` contains installed-package and live
upstream checks. CI runs the same build, coverage, and package-consumer gates.

MIT; see [LICENSE](LICENSE), [NOTICE](NOTICE), and [provenance](docs/provenance.md).
Credit to Elad Zelingher for the original TypeScript work; Jean Michel and the
CHEVIE team for CHEVIE; and Meinolf Geck for PyCox, used for behavioral comparison.
Attributed Chevie.jl adaptations retain its MIT license. PyCox's GPL-covered
implementation and unverified legacy tables or fixtures are not included.
