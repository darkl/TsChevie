# TsChevie

TsChevie is a TypeScript library for computational Lie theory, inspired by
[CHEVIE](https://github.com/jmichel7/Chevie.jl). It provides finite Coxeter groups
and integral root data, including isogenies and Frobenius actions. Its computations
include exact Green functions and unipotent character values for finite groups
of Lie type. The package has no runtime dependencies.

## Install and run

Use Node.js 22.18 or newer. Install the current source from GitHub:

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

Save this as `example.mjs` and run `node example.mjs`. The `.mjs` extension
runs the example as an ES module.

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('gl', 2);
const green = greenTable(G);
console.log(green.columnNames.join(', '));
console.log(green.scalar[0][0].toString());
console.log(green.specialize(2).scalar[0].join(', '));
console.log(unipotentValues(G, 2).scalar[0].join(', '));
```

```text
11, 2
q + 1
3, 1
2, 0
```

The columns are the identity and regular unipotent classes of GL₂. The first
Green row corresponds to the split torus; the first unipotent-character row
is Steinberg. Without a field size, the functions return exact Laurent
polynomials in q. At a prime-power field size, the entries are `bigint`.
See [table conventions and examples](docs/green-values.md) for labels,
normalization, scalar types and characteristic-dependent branches.

## API and coverage

| Entry point                                         | What it returns                                                             | Current scope                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Coxeter`, `allwords`, `bruhat`                     | Coxeter groups, roots, elements and Bruhat comparisons                      | Finite crystallographic types and reducible Cartan matrices                                                                                                                                                                                                                                                                                                               |
| `rootdatum`, `RootDatum`, `spets`                   | Paired integral lattices and Frobenius actions                              | Finite crystallographic types, named isogenies, products and central tori                                                                                                                                                                                                                                                                                                 |
| `unipotentClasses`                                  | Geometric classes and available class metadata                              | Split A/B/C/D/G₂, unitary A and supported order-two and triality D forms; metadata varies by isogeny and characteristic                                                                                                                                                                                                                                                   |
| `unipotentCharacters`, `UnipotentCharacters`        | Exact character degrees, labels, Harish–Chandra series and Fourier families | Split type A across isogenies and central extensions; split tori                                                                                                                                                                                                                                                                                                          |
| `greenTable`, `unipotentValues`                     | Symbolic tables or exact finite-field values, with labels and class sizes   | Split A with connected center; unitary A across isogenies; split B/C/D across isogenies in characteristic 2; connected-center B/C/D and Sp/SL₂ in odd characteristic; odd-characteristic split/order-two Spin D and ²D with connected center or SO; characteristic-two ²D₄/²D₅ across isogenies; ³D₄ and ³D₄sc in every characteristic; split G₂ outside characteristic 3 |
| `cyclotomicGreenTable`, `cyclotomicUnipotentValues` | Exact tables over Q(ζ₃)                                                     | Characteristic-3 split G₂; also accepts the supported rational families                                                                                                                                                                                                                                                                                                   |

See [character metadata and conventions](docs/unipotent-characters.md) for a working
character-degree example.

For split Sp in odd characteristic, request `greenTable(G, {squareRoots: true})` to retain exact half-powers
of q. `unipotentValues(G)` retains rational polynomials and bigint specialization.
See the [symplectic example](docs/green-values.md#split-symplectic-groups).
Order-two D tables include characteristic-two unipotent values in ranks four and five; see the
[orthogonal examples and scope](docs/green-values.md#nonsplit-even-orthogonal-groups).
Triality tables retain the characteristic-two cuspidal contribution; see the
[³D₄ example](docs/green-values.md#triality).

For odd-characteristic Spin D, `{exact: true, fieldSize: Q}` selects the Green
table’s central-character branch and retains Q(i) coefficients and half-powers.
`unipotentValues(G, {fieldSize: Q})` returns rational polynomials. See the
[Spin example](docs/green-values.md#spin-groups-in-odd-characteristic).
Spin and half-spin geometric records, component centers, closures and rational
counts are available through `unipotentClasses` and `rationalClassCounts(q)`.

Classical algorithms are rank-general; full tables grow rapidly with rank.
The [coverage inventory](docs/coverage.md) records tested ranks and exact oracle
evidence. The [class metadata matrix](docs/unipotent-data.md#coverage-matrix)
distinguishes forms, characteristics and remaining dependencies. See
[root-data conventions](docs/root-data.md) for lattice and Frobenius semantics.

## Package imports

| Import               | Contents                                                         |
| -------------------- | ---------------------------------------------------------------- |
| `tschevie`           | All public exports                                               |
| `tschevie/coxeter`   | Finite Coxeter groups, words, root permutations and Bruhat order |
| `tschevie/rootdata`  | Root data, named forms, lattices, isogenies and Frobenius        |
| `tschevie/unipotent` | Class and character records, value tables and exact scalar types |

These entry points include TypeScript declarations with API documentation.
The [implementation guide](docs/green-algorithm.md) explains family providers,
the shared Green solver and exact interpolation.

## Develop and verify

```sh
git clone https://github.com/darkl/TsChevie.git
cd TsChevie
npm ci --ignore-scripts
npm run check        # build, source quality, units, installed API, fixtures and docs
npm run coverage
npm run format:check
```

Source uses braced control flow, with conditional expressions reserved for short
lambdas. Named functions have explicit parameter types; public APIs also have
explicit return types. Numeric conditions use explicit zero/nonzero comparisons.
Private helpers and contextual callbacks use clear inference. `npm run test:quality`
checks these conventions and precise types in source and emitted declarations.

CI checks Node 22 and 24. Ordinary tests run on Node.js using committed exact
fixtures. Documentation examples and public declaration comments are checked
through an installed package. [Oracle methodology and regeneration](docs/oracles.md)
describe the separate, explicit Julia step and pinned sources.

## Credits and license

MIT; see [LICENSE](LICENSE), [NOTICE](NOTICE) and [provenance](docs/provenance.md).
Credit to Elad Zelingher for the original TypeScript work, Jean Michel and the
CHEVIE team for CHEVIE, and Meinolf Geck for PyCox behavioral comparisons.
Chevie.jl adaptations retain their source notices and MIT license.
