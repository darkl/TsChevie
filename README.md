# TsChevie

Typed foundations for a modern [CHEVIE](https://github.com/jmichel7/Chevie.jl)
implementation. This first milestone provides finite crystallographic Coxeter
operations and integral root data. Node.js 22.18 or newer; no runtime dependencies.

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

```ts
import { Coxeter, bruhat, longestperm, rootdatum, Frobenius } from 'tschevie';

const W = new Coxeter('B', 3);
W.order; // 48
W.permtoword(longestperm(W)).length; // 9
bruhat(W, W.wordtocoxelm([0]), W.wordtocoxelm([0, 1])); // true

const GL3 = rootdatum('gl', 3);
GL3.rank; // 3, the full torus rank
GL3.semisimpleRank; // 2
GL3.simpleroots; // [[1,-1,0], [0,1,-1]]
GL3.centralCocharacters.basis; // [[1,1,1]]
Frobenius(rootdatum('3D4'))(0); // 3: inverse triality action
```

Import from `tschevie`, `tschevie/coxeter`, or `tschevie/rootdata`. All root,
word, generator, and coweight indices are **zero based**. Matrices act on row
vectors. Root data keep separate integral character and cocharacter lattices;
`simplecoroots * transpose(simpleroots)` is the Cartan matrix. `coxgroup(type,
rank)` is adjoint by default; `{ sc: true }` constructs the simply connected
form. `rootdatum(roots, coroots)` accepts rectangular integral matrices; `torus(r)`
retains the rank even when there are no roots. Use `orderBigInt` for large Weyl
orders. Lattice quotient torsion and rational arithmetic use `bigint` internally.

Supported scope, root datum names, conventions, measured coverage, live oracle
instructions, and remaining gaps are in [the coverage inventory](docs/coverage.md).
The legacy port has been inventoried; this package does not yet replace its
character, unipotent, Hecke, or Kazhdan–Lusztig capabilities.

```sh
git clone https://github.com/darkl/TsChevie.git
cd TsChevie
npm ci --ignore-scripts
npm run check       # build, unit tests, packed-package consumer and declarations
npm run coverage    # all src modules, including unexecuted files
```

`src/algebra`, `src/coxeter`, and `src/rootdata` contain the implementation;
`test` contains regression tests; `scripts` contains installed-package and live
upstream checks. CI runs the same build, coverage, and package-consumer gates.

MIT; see [LICENSE](LICENSE), [NOTICE](NOTICE), and [provenance](docs/provenance.md).
Credit to Elad Zelingher for the original TypeScript work; Jean Michel and the
CHEVIE team for CHEVIE; and Meinolf Geck for PyCox, used for behavioral comparison.
Attributed Chevie.jl adaptations retain its MIT license. PyCox's GPL-covered
implementation and unverified legacy tables or fixtures are not included.
