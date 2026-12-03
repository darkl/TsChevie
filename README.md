# TsChevie

TsChevie is a TypeScript library for computational Lie theory, inspired by
[CHEVIE](https://github.com/jmichel7/Chevie.jl). Finite Coxeter groups and
integral root data provide the foundations, including isogenies and Frobenius
actions. Computations include exact Green functions and unipotent character
values for finite groups of Lie type. The package has no runtime dependencies.

## Quick start

Use Node.js 22.18 or newer. Install from GitHub:

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

Save this as `example.mjs` and run `node example.mjs`. The `.mjs` extension
selects ES modules.

```js
import { Coxeter, rootdatum, greenTable, unipotentValues } from 'tschevie';

const W = new Coxeter('A', 2);
console.log(W.order);

const G = rootdatum('gl', 2);
const green = greenTable(G);
console.log(green.columnNames.join(', '));
console.log(green.scalar[0][0].toString());
console.log(green.specialize(2).scalar[0].join(', '));
console.log(unipotentValues(G, 2).scalar[0].join(', '));
```

```text
6
11, 2
q + 1
3, 1
2, 0
```

The Coxeter group of type A₂ has order six. For GL₂, the columns are the identity
and regular unipotent classes. The first Green row corresponds to the split
torus; the first unipotent-character row is Steinberg. These symbolic entries
are exact polynomials in q; specialization returns `bigint` values.

## Public namespaces

Import the complete API from `tschevie`, or choose a subpath. Each namespace
includes ESM exports and TypeScript declarations with editor documentation.

| Namespace            | Contents                                                             | Selected exports                                                           |
| -------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `tschevie`           | Complete public API                                                  | All exports below                                                          |
| `tschevie/coxeter`   | Finite Coxeter groups, roots, words and Bruhat order                 | `Coxeter`, `cartanmat`, `allwords`, `bruhat`                               |
| `tschevie/rootdata`  | Paired integral lattices, isogenies and Frobenius actions            | `rootdatum`, `RootDatum`, `spets`, `IntegerLattice`                        |
| `tschevie/unipotent` | Geometric classes, character records, value tables and exact scalars | `unipotentClasses`, `unipotentCharacters`, `greenTable`, `unipotentValues` |

## Coverage and conventions

The [coverage table](docs/coverage.md#implemented-and-verified) records specific
families, isogenies, characteristics, tested ranks and scalar domains.
The [class metadata matrix](docs/unipotent-data.md#coverage-matrix) distinguishes
class records, character records and ICC data. Classical algorithms are
rank-general; complete tables grow rapidly with rank.

- [Root data](docs/root-data.md): lattice conventions, named forms and Frobenius.
- [Green functions and unipotent values](docs/green-values.md): table axes,
  field branches, rational scalars, half-powers and cyclotomic coefficients.
- [Unipotent character records](docs/unipotent-characters.md): labels, degrees,
  Harish–Chandra series and Fourier families.

## Develop and verify

```sh
git clone https://github.com/darkl/TsChevie.git
cd TsChevie
npm ci --ignore-scripts
npm run check:fast   # default push and pull-request checks
npm run check:full   # all tests, full coverage and exhaustive installed fixtures
```

Source uses braced control flow, explicit numeric comparisons and clear spacing.
Named functions have explicit parameter types; public APIs also have explicit
return types. Private helpers and contextual callbacks use clear local inference.
`npm run test:quality` checks source and emitted declarations. CI checks Node 22
and 24, executes the documentation examples and tests an installed package.
Default CI uses representative complete exact tables; the exhaustive suite is
available through `workflow_dispatch` and `npm run check:full`. See the
[testing guide](docs/testing.md) for targeted provider tests and both entry points.

Ordinary tests compare exact coefficients against committed fixtures without
starting Julia. See the [shared Green algorithm](docs/green-algorithm.md) for
providers and interpolation, and [oracle methodology](docs/oracles.md) for
source pins and explicit fixture regeneration.

## Credits and license

MIT; see [LICENSE](LICENSE), [NOTICE](NOTICE) and [provenance](docs/provenance.md).
Credit to Elad Zelingher for the original TypeScript work, Jean Michel and the
CHEVIE team for CHEVIE, and Meinolf Geck for PyCox behavioral comparisons.
Chevie.jl adaptations retain their source notices and MIT license.
