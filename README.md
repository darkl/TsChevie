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

## Public namespaces

Import the complete API from `tschevie`, or choose a subpath. Each namespace
includes ESM exports and TypeScript declarations with editor documentation.

| Namespace            | Main APIs and computations                                                           |
| -------------------- | ------------------------------------------------------------------------------------ |
| `tschevie`           | Complete public API                                                                  |
| `tschevie/coxeter`   | `Coxeter`, `bruhat`: finite Coxeter groups, roots and words                          |
| `tschevie/rootdata`  | `rootdatum`, `directProduct`, `spets`, `ReeFrobenius`: paired lattices and Frobenius |
| `tschevie/unipotent` | `unipotentClasses`, `unipotentCharacters`: metadata, tables and Levi maps            |

## Products and Levi maps

Products compose the supported factor APIs and retain each factor's root datum
and Frobenius. For example, the split-torus Green row of GL₂×GL₂ has identity
value (q+1)²:

```js
import { rootdatum, directProduct, greenTable } from 'tschevie';

const G = directProduct(rootdatum('gl', 2), rootdatum('gl', 2));
const green = greenTable(G, { exact: true });
console.log(green.scalar[0][0].toRationalPolynomial().toString());
console.log(green.specialize(3).scalar[0][0].toBigInt().toString());
```

```text
q^2 + 2q + 1
16
```

The [product guide](docs/products.md) explains row/column order, nonprincipal
blocks, exact scalars and the integral-factor certificate.

Harish–Chandra induction computes character multiplicities for Frobenius-stable
standard Levis in split types A/B/C/D and unitary type A. Lusztig induction
handles rational Levis in split A/B/C/D and unitary A, including nonsplit
Frobenius and signed coefficients. Here both outputs use GL₃ partition order `111, 21, 3`:

```js
import { rootdatum, harishChandraInduction, lusztigInduction } from 'tschevie';

const G = rootdatum('gl', 3);
console.log(harishChandraInduction(G, [0]).apply([0, 1]).join(', '));
console.log(lusztigInduction(G, [], [0]).apply([1]).join(', '));
```

```text
0, 1, 1
-1, 0, 1
```

The first map induces the trivial GL₂×GL₁ character; the second induces from
the (2,1)-torus. The [Levi guide](docs/harish-chandra.md) covers actual lattices,
Frobenius words and the adjoint `harishChandraRestriction` and
`lusztigRestriction` maps. Its [unitary examples](docs/harish-chandra.md#unitary-ambient-groups)
include U₃'s rational-parabolic torus and a non-torus SU₆ Levi. The
[split B/C examples](docs/harish-chandra.md#split-types-b-and-c) include a
nonprincipal symplectic series and elliptic tori with cuspidal coefficients.
The [split D examples](docs/harish-chandra.md#split-type-d) distinguish the two
end-node Levis, retain degenerate character pairs, and include nonsplit tori
and twisted orthogonal source factors.
[ICC examples](docs/icc.md) show how to compute transition and pairing matrices
for a selected Springer series.

## Coverage and conventions

The [coverage table](docs/coverage.md#implemented-and-verified) records specific
families, isogenies, characteristics, tested ranks and scalar domains.
The [class metadata matrix](docs/unipotent-data.md#coverage-matrix) distinguishes
class records, character records and ICC data. Classical family algorithms
are rank-general; the tables distinguish supported APIs and checked ranks.
Complete value tables grow rapidly with rank.

Split F₄ supports class and character metadata, Green and ICC tables, and
actual unipotent values in every characteristic. Its [class guide](docs/unipotent-data.md#split-f₄-in-characteristics-two-and-three)
and [value guide](docs/green-values.md) explain characteristic branches and scalar modes.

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
`exact: true` retains square-root and cyclotomic coefficients. See the
[Ree Green guide](docs/green-values.md#ree-f4-ordinary-green-functions),
[ICC guide](docs/icc.md#ree-f4), [character guide](docs/unipotent-characters.md#ree-f4)
and [actual-value guide](docs/green-values.md#ree-f4-unipotent-values) for
row conventions, phases and the full-group Q=2 boundary.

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
