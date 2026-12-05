# TsChevie

TsChevie is a TypeScript library for computational Lie theory, inspired by
[CHEVIE](https://github.com/jmichel7/Chevie.jl). Finite Coxeter groups and
integral root data provide the foundations, including isogenies and Frobenius
actions. Computations include unipotent class and character records,
intersection-cohomology matrices, exact Green functions and character values
for finite groups of Lie type. The package has no runtime dependencies.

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

ICC matrices express intersection-cohomology functions in the local-system basis.
Select a Springer series and its finite-field branch while keeping q symbolic:

```js
import { rootdatum, iccTable } from 'tschevie';

const icc = iccTable(rootdatum('su', 6), 1, { fieldSize: 3 });
console.log(icc.rowNames.join(', '));
console.log(icc.scalar[0][1].toString());
console.log(icc.specialize(9).scalar[0][1]);
```

```text
222^(11), 42^(11), 6^(-1)
-q^3 + q^2
-648n
```

The record contains the transition matrix `scalar` and pairing matrices `L` and
`omega`. `fieldSize` selects the stable Springer series; `specialize` evaluates
the polynomials. The [ICC guide](docs/icc.md) explains indexing and normalization.

Supported direct products reuse factor APIs with exact tensor coefficients and
factorwise Frobenius descent. `directProduct` retains each original factor;
see the [product guide](docs/products.md) for indexing and a tested SL₂×SL₂ example.

## Public namespaces

Import the complete API from `tschevie`, or choose a subpath. Each namespace
includes ESM exports and TypeScript declarations with editor documentation.

| Namespace            | Main APIs and computations                                                                      |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `tschevie`           | Complete public API                                                                             |
| `tschevie/coxeter`   | `Coxeter`, `bruhat`: finite Coxeter groups, roots and words                                     |
| `tschevie/rootdata`  | `rootdatum`, `directProduct`, `spets`, `ReeFrobenius`: paired lattices and Frobenius            |
| `tschevie/unipotent` | `unipotentClasses`, `unipotentCharacters`: geometric, Springer and character metadata           |
| `tschevie/unipotent` | `iccTable`, `greenTable`, `unipotentValues`: exact ICC matrices and value tables                |
| `tschevie/unipotent` | `harishChandraInduction`, `lusztigInduction` and adjoint restriction: exact Levi character maps |

Levi induction and adjoint restriction compute exact character maps in split
type A. Harish–Chandra maps cover split Levis; Lusztig maps also cover rational
Levis with nonsplit Frobenius and signed coefficients. The [Levi guide](docs/harish-chandra.md)
includes tested split and nonsplit examples, indexing and isogeny conventions.

## Coverage and conventions

The [coverage table](docs/coverage.md#implemented-and-verified) records specific
families, isogenies, characteristics, tested ranks and scalar domains.
The [class metadata matrix](docs/unipotent-data.md#coverage-matrix) distinguishes
class records, character records and ICC data. Classical family algorithms
are rank-general; the tables distinguish supported APIs and checked ranks.
Complete value tables grow rapidly with rank.

Split F₄ provides class metadata, standalone character records, generalized
Green functions, ICC tables and actual unipotent values in every characteristic.
Pass the defining prime to `unipotentClasses` to select characteristic-specific
geometry, and use `{ exact: true }` for Green and actual-value tables in
characteristics 2 and 3. The [class guide](docs/unipotent-data.md#split-f₄-in-characteristics-two-and-three)
explains its component bases and Springer labels.

Ree F₄ provides an integral Frobenius isogeny, stable Springer metadata,
standalone character records, ICC matrices, generalized Green functions and actual
unipotent values for field sizes Q=2^(2m+1). For example, compute the
identity flag count at Q=8:

```js
import { rootdatum, greenTable } from 'tschevie';

const Q = 8;
const green = greenTable(rootdatum('2F4'), { exact: true });
console.log(green.scalar.length, green.columnNames.length);
console.log(green.specialize(Q).scalar[0][0].toBigInt().toString());
```

```text
19 19
78671025225
```

The public API takes the field size Q; CHEVIE's Ree table parameter is v=√Q.
`exact: true` retains square-root and cyclotomic coefficients in Green and ICC
matrices. The [Ree ICC guide](docs/icc.md#ree-f4) includes a √Q transition example;
the [Ree Green guide](docs/green-values.md#ree-f4-ordinary-green-functions)
explains row words, specialization and the full-group boundary at Q=2; the
[root-data](docs/root-data.md#ree-f4-isogeny) and
[class guides](docs/unipotent-data.md#ree-f4-classes) describe its Frobenius and
component indices. The [Ree character guide](docs/unipotent-characters.md#ree-f4)
explains the 21-character catalog and its actual Harish–Chandra series.
Use `unipotentValues(rootdatum('2F4'), { exact: true })` for all 21 actual-character
rows; the [value guide](docs/green-values.md#ree-f4-unipotent-values) explains its phases
and the full-group Q=2 boundary.

- [Unipotent classes](docs/unipotent-data.md): geometric records, Springer metadata,
  closure covers and field-aware rational labels.
- [Intersection-cohomology matrices](docs/icc.md): classical isogenies and supported twists,
  stable Springer series, exact transitions, pairings and indexing.
- [Root data](docs/root-data.md): lattice conventions, named forms including GSpin,
  and Frobenius.
- [Green functions and unipotent values](docs/green-values.md): split SL quotients,
  central-torus descent, field branches and exact scalar domains.
- [Unipotent character records](docs/unipotent-characters.md): classical families, split F₄ and supported twists,
  generic and fake degrees, actual/almost Harish–Chandra series and Fourier families.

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
Default CI uses representative complete exact tables. Main pushes that cross a
six-commit first-parent boundary also run the exhaustive suite, available anytime
through `workflow_dispatch` and `npm run check:full`. See the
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
