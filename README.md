# TsChevie

TsChevie is a TypeScript library for computational Lie theory, inspired by
[CHEVIE](https://github.com/jmichel7/Chevie.jl). It provides finite Coxeter
groups, Hecke algebras and Kazhdan–Lusztig bases, integral root data, isogenies and Frobenius actions, together with
unipotent class and character records, Green functions, character values,
intersection-cohomology matrices, full Deligne–Lusztig class functions and Levi induction.

Computations use exact integers, rationals, cyclotomic numbers and polynomials.
The library has no runtime dependencies.

## Public namespaces

The package provides ES modules and TypeScript declarations with editor documentation.
Import the complete API or choose a namespace:

| Import               | Main APIs                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `tschevie`           | Complete public API                                                                       |
| `tschevie/coxeter`   | `Coxeter`, `allwords`, `bruhat`: roots, words and Bruhat order                            |
| `tschevie/hecke`     | `HeckeAlgebra`, `HeckeElement`, `KazhdanLusztigBasis`: exact arithmetic, bar and C′ bases |
| `tschevie/rootdata`  | `RootDatum`, `rootdatum`, `spets`, `directProduct`: lattices, forms and Frobenius         |
| `tschevie/unipotent` | Class/character records, exact tables, `deligneLusztigCharacter` and Levi maps            |

## Install and run

The ESM runtime works in modern browser apps with BigInt support. Node.js 22.18
or newer is the requirement for source builds and repository tooling. Install from GitHub:

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

Save the following as `example.mjs` and run `node example.mjs`:

```js
import { Coxeter, rootdatum, unipotentCharacters } from 'tschevie';

const W = new Coxeter('A', 2);
console.log(W.order);

const G = rootdatum('gl', 3);
console.log(G.rank, G.semisimpleRank);

const characters = unipotentCharacters(G).characters;
console.log(characters.map((character) => character.name).join(', '));
console.log(characters.map((character) => character.degree.toString()).join('; '));
```

```text
6
3 2
111, 21, 3
q^3; q^2 + q; 1
```

The A₂ Coxeter group has order six. The GL₃ datum has ambient rank three and
semisimple rank two. Its unipotent characters are indexed by partitions of
three; the displayed generic degrees are polynomials in q.

## Hecke algebras

The standard T basis supports independent unequal parameters and exact
multivariate Laurent coefficients. Generator indices follow the Coxeter frame:

```js
import { Coxeter, HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie';

const x = P.variable('x');
const y = P.variable('y');
const H = new HeckeAlgebra(new Coxeter('B', 2), [
  [x, -1],
  [y, -1],
]);
console.log(H.T([0, 1, 0, 1]).equals(H.T([1, 0, 1, 0])));
console.log(H.T([0, 0]).coefficient([0]).toString());
console.log(H.T([0, 0]).coefficient([]).toString());
```

```text
true
x - 1
x
```

These values express `T₀² = (x−1)T₀ + x`. `KazhdanLusztigBasis` adds the bar
involution and C′ basis for an explicit positive one-variable weight function.
The [Hecke guide](docs/hecke.md#bar-involution-and-kazhdanlusztig-basis) gives
runnable examples, normalizations and exact coefficient conventions.

## Class and Springer metadata

Class records provide geometric classes, component groups, closure covers and
Springer series. Field-aware getters retain the geometric indexing while
selecting rational classes and stable local systems over F_q:

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const classes = unipotentClasses(rootdatum('sl', 4), 3);
console.log(classes.classes.length, classes.rationalClassesAt(3).length);
console.log(
  classes
    .springerSeriesAt(3)
    .map((series) => series.localSystems.length)
    .join(', '),
);
console.log(classes.rationalClassCounts(3).join(', '));
```

```text
5 7
5, 2
1, 1, 2, 1, 2
```

Here the five geometric classes give seven rational classes at q=3.
These queries use class metadata independently of Green or ICC construction.
The [class guide](docs/unipotent-data.md) explains component indices,
characteristic branches and Frobenius descent.

## Exact tables

Green functions retain their symbolic coefficients and can be specialized at a
field size. For GL₂, the columns below are the identity and regular unipotent
classes; the first row belongs to the split torus:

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

The last line gives the Steinberg character's values at q=2. These specialized
entries are `bigint` values. The [table guide](docs/green-values.md) explains
column conventions, field branches and exact radical or cyclotomic scalars.
The [ICC guide](docs/icc.md) covers transition and pairing matrices for Springer series.

## Full Deligne–Lusztig class functions

For GLₙ, `deligneLusztigCharacter` computes the signed class function R_T(1)
on every rational Jordan type, including semisimple and mixed classes:

```js
import { rootdatum, deligneLusztigCharacter } from 'tschevie';

const character = deligneLusztigCharacter(rootdatum('gl', 2), [0]);
console.log(character.degree.toString());
console.log(character.value([{ degree: 2, partition: [1] }]).toString());
console.log(character.specialize(3).classTypes.length);
```

```text
-q + 1
2
4
```

Here `[0]` selects the nonsplit torus. The degree-two primary factor describes
an irreducible semisimple class. Class types group actual conjugacy classes
with equal values and retain their exact multiplicities and sizes. See the
[Deligne–Lusztig guide](docs/deligne-lusztig.md) for indexing and scope.

## Levi induction and restriction

Harish–Chandra induction handles Frobenius-stable standard Levis; Lusztig
induction also handles rational Levis specified by an ambient Weyl word.
Both APIs retain the actual Levi lattices and Frobenius, and compose on certified
factor-preserving products. For GL₃, the target partition order is `111, 21, 3`:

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

The first map induces the trivial GL₂×GL₁ character. The second induces from
the (2,1)-torus and has signed coefficients. `harishChandraRestriction` and
`lusztigRestriction` are the respective adjoints. See the
[Levi guide](docs/harish-chandra.md) for classical and triality examples,
root numbering, character order and nonsplit source factors.

Product class, character, Green, value and ICC APIs combine supported factor
data in tensor order. Levi maps compose on certified ordinary products with
factor-preserving Frobenius:

```js
import { rootdatum, harishChandraInduction, lusztigInduction } from 'tschevie';

const G = rootdatum('sl', 2).product(rootdatum('sl', 2));
console.log(harishChandraInduction(G).apply([1]).join(', '));
console.log(lusztigInduction(G, [], [0, 1]).apply([1]).join(', '));
```

```text
1, 1, 1, 1
1, -1, -1, 1
```

The [product guide](docs/products.md) covers factor inputs, tensor indices and
integral product certification. Certified independent factor cycles use the
return provider over q^d; the [cycle example](docs/products.md#frobenius-cycles-and-return-providers)
shows the exact table and geometric-index conventions.

## Coverage and guides

The [coverage inventory](docs/coverage.md#implemented-and-verified) records
supported families, isogenies, characteristics and checked ranks for each API.
The [metadata matrix](docs/unipotent-data.md#coverage-matrix) tracks class,
character and ICC support separately. Detailed conventions and examples are in:

- [Root data](docs/root-data.md): integral lattices, named forms, central tori and Frobenius.
- [Unipotent classes](docs/unipotent-data.md) and [characters](docs/unipotent-characters.md): labels, Springer metadata, degrees, families and series.
- [Products](docs/products.md): factor APIs, tensor order and integral product certification.
- [Green computation](docs/green-algorithm.md) and [oracle methodology](docs/oracles.md): shared algorithms, exact coefficient fixtures and regeneration.

## Development

```sh
git clone https://github.com/darkl/TsChevie.git
cd TsChevie
npm ci --ignore-scripts
npm run check:fast
```

Fast checks build the package, type-check tooling and tests, audit public types
and JSDoc, compare exact fixtures, and verify installed imports and examples. CI runs
on Node 26.14.0. `npm run check:full` runs the exhaustive suite and coverage;
see the [testing guide](docs/testing.md) for focused checks and CI scheduling.
Ordinary tests use committed exact fixtures and run independently of Julia.
The [source-layout guide](docs/source-layout.md) maps the family, Levi, Green
and product modules and explains the implementation boundaries.

## Credits and license

TsChevie is MIT-licensed; see [LICENSE](LICENSE), [NOTICE](NOTICE) and
[provenance](docs/provenance.md). Credit to Elad Zelingher for the original
TypeScript work, Jean Michel and the CHEVIE team for CHEVIE, and Meinolf Geck
for PyCox behavioral comparisons. Chevie.jl adaptations retain their upstream
notices and MIT license.
