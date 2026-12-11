# TsChevie

TsChevie is a TypeScript library for computational Lie theory, inspired by
[CHEVIE](https://github.com/jmichel7/Chevie.jl). It combines finite Coxeter groups,
integral root data and Frobenius actions with semisimple and mixed classes,
Hecke algebras, Kazhdan–Lusztig bases, unipotent classes and characters, exact
value tables, Deligne–Lusztig evaluation and Levi induction.

Computations use exact integers, rationals, cyclotomic numbers and polynomials.
The dependency-free ESM runtime works in modern browser apps with BigInt support.

## Public namespaces

Each entry point includes TypeScript declarations and editor documentation.

| Import               | Main APIs                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------- |
| `tschevie`           | Complete public API, including `mixedClasses`                                                |
| `tschevie/coxeter`   | `Coxeter`, `allwords`, `bruhat`: roots, words and Bruhat order                               |
| `tschevie/rootdata`  | `rootdatum`, `ss`, `centralizer`, `semisimpleClasses`: lattices, rational tori and Frobenius |
| `tschevie/hecke`     | Exact `HeckeAlgebra` arithmetic, C′ bases, cells, character tables and Schur elements        |
| `tschevie/unipotent` | Class and character records, Green/value/ICC tables, Deligne–Lusztig formulas and Levi maps  |

## Install and run

Install from GitHub. Source builds require Node.js 22.18 or newer.

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

Save this as `example.mjs` and run `node example.mjs`:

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

The A₂ Coxeter group has order six. GL₃ has ambient rank three and semisimple
rank two; its unipotent characters are labeled by partitions of three.

## Exact computations

[Symbolic Deligne–Lusztig formulas](docs/deligne-lusztig.md#symbolic-formulas-in-eigenvalue-parameters)
retain exact polynomials in q and formal torus-character values in eigenvalue
parameters. Field and norm constraints describe nonsplit parameters directly;
specialization supplies a finite field and character afterward.
[Regular symplectic formulas](docs/deligne-lusztig.md#regular-symplectic-signed-cycles)
use signed Frobenius cycles in arbitrary rank.

Character degrees and table entries retain symbolic coefficients. Rational
mixed-class evaluation combines exact semisimple descent, embedded tori and
Green functions. For the nonsplit projective involution in PGL₄(F₃):

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  deligneLusztigMixedValue,
} from 'tschevie';

const G = rootdatum('pgl', 4);
const s = ss(G, [0, new Rational(1, 2), 0]);
const splitting = rationalSemisimpleClasses(G, s, 3);
const mixed = mixedClasses(splitting, 1);
const T = subspets(G, [], [0, 2]);
const values = mixed.classes.map((cl) => deligneLusztigMixedValue(mixed, T, cl));
console.log(values.map((result) => result.value.toString()).join(', '));
console.log(values[0].intersection.points.length, values[0].terms.length);
```

```text
40, 4
2 4
```

The values are R_T(1) on the semisimple class and its regular mixed class.
The two torus points retain four individual component transports. The
[Deligne–Lusztig guide](docs/deligne-lusztig.md) covers exact torus characters,
symbolic Green terms and full GLₙ class functions grouped by primary type.

Unequal-parameter Hecke calculations use independent exact variables. In B₂,
the special generator has roots `(Q,-1)` and the chain generator `(q,-1)`:

```js
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
} from 'tschevie/hecke';

const H = new HeckeAlgebra(new Coxeter('B', 2), [
  [P.variable('Q'), -1],
  [P.variable('q'), -1],
]);
const table = heckeCharacterTable(H);
console.log(H.T([0, 0]).coefficient([]).toString());
console.log(table.value(1, 2).toString());
console.log(JSON.stringify(table.schurElement(1).toCanonical(['Q', 'q'])));
```

```text
Q
-2*Q*q
[[[-1,0],"1"],[[0,-1],"1"],[[0,1],"1"],[[1,0],"1"]]
```

The outputs are the identity coefficient of T₀², a minimal-class-word trace,
and the Schur element of the `1.1` character in canonical coefficient form.
The [Hecke](docs/hecke.md), [F₄](docs/hecke-f4.md), and
[Schur](docs/hecke-schur.md) guides explain labels, ordered roots and the
standard trace.

## Capabilities and examples

The [coverage inventory](docs/coverage.md#implemented-and-verified) records the
supported families, isogenies, twists, characteristics and checked ranks for
each API. Focused guides give runnable examples and conventions:

| Computation                                                            | Guide                                                 |
| ---------------------------------------------------------------------- | ----------------------------------------------------- |
| Integral lattices, geometric/rational semisimple classes and Frobenius | [Root data](docs/root-data.md)                        |
| Rational torus intersections and connected-centralizer transports      | [Torus matching](docs/torus-intersection.md)          |
| Rational mixed classes and centralizer-component fusion                | [Mixed classes](docs/mixed-classes.md)                |
| Standard-basis arithmetic, weighted C′ cells and character tables      | [Hecke algebras](docs/hecke.md)                       |
| Standard-trace Schur elements                                          | [Schur elements](docs/hecke-schur.md)                 |
| Geometric classes, field-aware rational labels and Springer series     | [Unipotent classes](docs/unipotent-data.md)           |
| Degrees, eigenvalues, Fourier families and Harish–Chandra series       | [Unipotent characters](docs/unipotent-characters.md)  |
| Green functions and actual unipotent character values                  | [Exact value tables](docs/green-values.md)            |
| Intersection-cohomology transition and pairing matrices                | [ICC tables](docs/icc.md)                             |
| Tensor products and certified Frobenius factor cycles                  | [Product tables](docs/products.md)                    |
| Harish–Chandra/Lusztig induction and adjoint restriction               | [Levi maps](docs/harish-chandra.md)                   |
| Full GLₙ class functions and exact R_T(θ) on rational mixed classes    | [Deligne–Lusztig characters](docs/deligne-lusztig.md) |

## Development

```sh
git clone https://github.com/darkl/TsChevie.git
cd TsChevie
npm ci --ignore-scripts
npm run check:fast
```

Repository checks use pinned Node 26.14.0. Fast checks build the library,
validate types and JSDoc, compare exact fixtures, and test a fresh installation
and its documentation examples. `npm run check:full` adds exhaustive sweeps
and coverage; see [testing](docs/testing.md) for focused commands and CI cadence.

Routine tests use committed exact fixtures independently of Julia. The
[oracle guide](docs/oracles.md) records source pins and explicit regeneration;
[source layout](docs/source-layout.md) and the [Green algorithm guide](docs/green-algorithm.md)
explain the implementation boundaries.

## Credits and license

TsChevie is MIT-licensed; see [LICENSE](LICENSE), [NOTICE](NOTICE) and
[provenance](docs/provenance.md). Credit to Elad Zelingher for the original
TypeScript work, Jean Michel and the CHEVIE team for CHEVIE, and Meinolf Geck
for PyCox behavioral comparisons. Chevie.jl adaptations retain their upstream
notices and MIT license.
