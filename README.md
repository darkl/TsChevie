# TsChevie

Green functions, unipotent character values, and typed root data for a modern
[CHEVIE](https://github.com/jmichel7/Chevie.jl) implementation. The value API
supports rank-generic split type A with a connected center, including GLn and PGLn,
rank-generic split B/C/D with connected center in odd characteristic, and split G₂
in characteristic 2, characteristic 3, and good characteristic p > 3.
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
unipotentValues(rootdatum('pgl', 9), 2).scalar[0][0]; // 2n ** 36n

greenTable(rootdatum('psp', 4), 3).scalar[0]; // [10n, 4n, 160n, 16n, 1n]
unipotentValues(rootdatum('pso', 9)).rowSymbols?.length; // 25
unipotentValues(rootdatum('pso', 8)).rowSymbols?.[0].degeneracy; // 0
greenTable(rootdatum('pso', 8), 3).columnNames.includes('2222+'); // true

const G2 = rootdatum('G2');
unipotentValues(G2, 7).scalar[2]; // [5719n, -112n, 7n, 28n, -14n, 14n, 0n]
greenTable(G2, 5).scalar[6]; // [0n, 0n, 0n, -25n, 25n, -25n, 0n]
greenTable(G2, { qMod3: 2 }).scalar[6][3].toString(); // '-q^2'
unipotentValues(G2, 2).scalar[4]; // [21n, 5n, 3n, 1n, 1n, -1n, 1n, -1n]
```

[Green/value conventions and scope](docs/green-values.md) describe labels,
characteristics, exact arithmetic, and current limits. Characteristic-3 G₂ uses
explicit Q(ζ₃) table entry points, with exact Laurent coefficients and scalar
values. Existing rational and bigint table APIs retain their types. The package
also provides finite crystallographic Coxeter operations and full integral root data.

```ts
import { unipotentClasses, cyclotomicGreenTable, cyclotomicUnipotentValues } from 'tschevie';

const classes3 = unipotentClasses(G2, 3);
cyclotomicGreenTable(classes3).specialize(3).scalar[7][6].toJSON(); // { a: '0', b: '3' }
cyclotomicUnipotentValues(G2, 3).scalar[8][6].toJSON(); // { a: '-2', b: '-3' }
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
npm run coverage    # all src modules and committed exact oracle fixtures
npm run test:fixtures # installed API against the committed fixtures; no Julia
```

`src/algebra`, `src/coxeter`, `src/rootdata`, and `src/unipotent` contain the implementation;
`test` contains regression tests; `scripts` contains installed-package and live
upstream checks. Ordinary CI runs the same build, coverage, package-consumer, and
committed-fixture gates without Julia. Fixture regeneration and live upstream
checks are explicit steps; see [fixture instructions](test/fixtures/README.md).

MIT; see [LICENSE](LICENSE), [NOTICE](NOTICE), and [provenance](docs/provenance.md).
Credit to Elad Zelingher for the original TypeScript work; Jean Michel and the
CHEVIE team for CHEVIE; and Meinolf Geck for PyCox, used for behavioral comparison.
Attributed Chevie.jl adaptations retain its MIT license. PyCox's GPL-covered
implementation and unverified legacy tables or fixtures are not included.
