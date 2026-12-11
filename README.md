# TsChevie

TsChevie is a TypeScript library for computational Lie theory, inspired by
[CHEVIE](https://github.com/jmichel7/Chevie.jl). It computes with Coxeter groups,
integral root data and Frobenius actions, Hecke algebras, conjugacy classes,
unipotent characters and exact value tables. Deligne–Lusztig formulas and Levi
induction connect these foundations.

Integers, rationals, cyclotomic numbers and polynomial coefficients stay exact.
The dependency-free ESM runtime works in modern browsers with BigInt support.
The [coverage inventory](docs/coverage.md#implemented-and-verified) records the
supported families, isogenies, twists and characteristics for each computation.

## Install and run

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

Installing from source requires Node.js 22.18 or newer for the build tools.
Applications import the compiled ESM package. Save this as `example.mjs` and run
`node example.mjs`, or use the same imports in a browser application:

```js
import { Coxeter, rootdatum, unipotentCharacters } from 'tschevie';

const W = new Coxeter('A', 2);
const G = rootdatum('gl', 3);
const characters = unipotentCharacters(G).characters;
console.log(W.order);
console.log(G.rank, G.semisimpleRank);
console.log(characters.map((character) => character.name).join(', '));
console.log(characters.map((character) => character.degree.toString()).join('; '));
```

```text
6
3 2
111, 21, 3
q^3; q^2 + q; 1
```

GL₃ has ambient rank three and semisimple rank two. Its unipotent characters
are labeled by partitions of three; their degrees are polynomials in q.

## API map

Each namespace includes TypeScript declarations and editor documentation.

| Import               | Computations and principal APIs                                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `tschevie`           | Complete public API, including `mixedClasses`                                                                                                 |
| `tschevie/coxeter`   | `Coxeter`, `allwords`, `bruhat`: roots, reduced words and Bruhat order                                                                        |
| `tschevie/rootdata`  | `rootdatum`, `subspets`, `twistings`, `ss`, `centralizer`, `semisimpleClasses`: integral lattices, tori and Frobenius descent                 |
| `tschevie/hecke`     | `HeckeAlgebra`, `KazhdanLusztigBasis`, `KazhdanLusztigCells`, `heckeCharacterTable`, `schurElements`                                          |
| `tschevie/unipotent` | `unipotentClasses`, `unipotentCharacters`, `greenTable`, `unipotentValues`, `iccTable`, `symplecticClassTypes`; Deligne–Lusztig and Levi maps |

The [symplectic class catalog](docs/symbolic-deligne-lusztig.md#q-free-symplectic-primary-catalogs)
supplies q-free primary profiles in characteristic two and odd characteristic,
exact multiplicities and parameters for symbolic character formulas.

## Exact Hecke calculations

Ordered quadratic roots specify unequal parameters. In B₂, take `(Q,-1)` for
the special generator and `(q,-1)` for the chain generator:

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
console.log(H.T([0, 0]).coefficient([]).toString());
console.log(heckeCharacterTable(H).value(1, 2).toString());
```

```text
Q
-2*Q*q
```

These are the identity coefficient of T₀² and a character trace on a minimal
class word. The [Hecke guide](docs/hecke.md) explains the basis and labels;
[Schur elements](docs/hecke-schur.md) use the standard symmetrizing trace.

## Symbolic character formulas

Construct a Deligne–Lusztig expression before choosing q, eigenvalues or a
torus character. This Sp₆ class has one positive cycle and one negative cycle
with prescribed intermediate norm N\_(4/2)(b)=1:

```js
import { rootdatum, symbolicElement, symbolicConstant, deligneLusztigExpression } from 'tschevie';

const a = symbolicElement('a', { fieldDegree: 1 });
const b = symbolicElement('b', {
  fieldDegree: 4,
  norm: symbolicConstant(1),
  normToDegree: 2,
});
const formula = deligneLusztigExpression(rootdatum('sp', 6), [2, 1, 0, 1], {
  kind: 'symplectic',
  stratum: 'regular-cycles',
  cycles: [
    { length: 1, sign: 1, element: a },
    { length: 2, sign: -1, element: b },
  ],
});
console.log(formula.terms.length, formula.conditions.length);
console.log(formula.terms.every((term) => term.coefficient.toString() === '1'));
```

```text
8 9
true
```

The eight formal θ arguments retain their Frobenius and reciprocal phases.
The nine conditions record regular semisimplicity separately from the field
and norm declarations. The [symbolic guide](docs/symbolic-deligne-lusztig.md#start-with-a-supplied-class)
walks from a torus and class description to formal terms and exact
specialization, then links the finite-field class enumeration workflows.

## Guides

| Topic                      | Examples and conventions                                                                                                                     |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Root data and conjugacy    | [Lattices and semisimple classes](docs/root-data.md), [mixed classes](docs/mixed-classes.md), [torus transports](docs/torus-intersection.md) |
| Unipotent data             | [Classes and Springer series](docs/unipotent-data.md), [character records](docs/unipotent-characters.md)                                     |
| Exact tables               | [Green functions and values](docs/green-values.md), [ICC transition and pairing matrices](docs/icc.md)                                       |
| Products and induction     | [Product tables and Frobenius cycles](docs/products.md), [Harish–Chandra/Lusztig induction and adjoint restriction](docs/harish-chandra.md)  |
| Deligne–Lusztig characters | [Symbolic formulas](docs/symbolic-deligne-lusztig.md), [finite-field class functions and mixed values](docs/deligne-lusztig.md)              |

## Development

Use the Node version pinned in `.node-version`:

```sh
git clone https://github.com/darkl/TsChevie.git
cd TsChevie
npm ci --ignore-scripts
npm run check:fast
```

Fast checks build the package, audit types and public JSDoc, compare exact
fixtures, and run examples against a fresh installation. `npm run test:browser`
checks the packed package in Chromium; `npm run check:full` adds exhaustive
sweeps and coverage. See [testing](docs/testing.md) for prerequisites and CI cadence.
Routine tests use committed exact fixtures; [oracle regeneration](docs/oracles.md)
is a separate explicit Julia step. [Source layout](docs/source-layout.md) and
the [Green algorithm](docs/green-algorithm.md) describe the implementation.

## Credits and license

TsChevie is MIT-licensed; see [LICENSE](LICENSE), [NOTICE](NOTICE) and
[provenance](docs/provenance.md). Credit to Elad Zelingher for the original
TypeScript work, Jean Michel and the CHEVIE team for CHEVIE, and Meinolf Geck
for PyCox behavioral comparisons. Chevie.jl adaptations retain their upstream
notices and MIT license.
