# TsChevie

TsChevie is a TypeScript library for computational Lie theory, inspired by
[CHEVIE](https://github.com/jmichel7/Chevie.jl). Work with Coxeter groups,
root data and Hecke algebras, classify conjugacy classes over finite fields,
or compute Green functions and Deligne–Lusztig characters. Coefficients stay
exact, including rational numbers, roots of unity and polynomial parameters.

The dependency-free ESM runtime works in modern browsers with BigInt support.
See [family coverage](docs/coverage.md#implemented-and-verified) for supported
forms, twists and characteristics by operation.

## Install and run

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

Installing from source requires Node.js 22.18 or newer for the build tools.
Applications import the compiled ESM package. Save this as `example.mjs` and run
`node example.mjs`, or use the same imports in a browser application.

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

GL₃ has rank three and Weyl group S₃ of order six. The partitions of three
label its unipotent characters, with degrees expressed in the field size q.

## API map

| Import               | What to compute                                                          | Examples                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tschevie`           | All public APIs, including `mixedClasses`                                | [Mixed classes in PGL₄](docs/mixed-classes.md)                                                                                                                            |
| `tschevie/coxeter`   | Roots, reduced words and Bruhat order                                    | [Group words](docs/hecke.md#group-words-and-written-products)                                                                                                             |
| `tschevie/rootdata`  | Integral root data, Frobenius, rational tori and semisimple classes      | [Rational splitting](docs/root-data.md#rational-splitting-of-a-given-semisimple-orbit), [torus intersections](docs/torus-intersection.md)                                 |
| `tschevie/hecke`     | Standard and Kazhdan–Lusztig bases, cells and character tables           | [Unequal parameters in B₂](docs/hecke.md#type-b-unequal-parameter-character-tables), [Schur elements](docs/hecke-schur.md)                                                |
| `tschevie/unipotent` | Characters, Green tables, ICC matrices, induction and character formulas | [Class labels](docs/unipotent-data.md), [Green values](docs/green-values.md#symbolic-and-numeric-calls), [ICC matrices](docs/icc.md), [Levi maps](docs/harish-chandra.md) |

## Character calculations

- Go [from a class label to a symbolic formula](docs/symbolic-deligne-lusztig.md#from-a-class-label-to-a-formula)
  or [supply eigenvalues and Jordan blocks](docs/symbolic-deligne-lusztig.md#start-with-a-supplied-class).
  [Compare the catalogs](docs/symbolic-deligne-lusztig.md#supplied-classes-and-class-catalogs)
  for Sp, GSp and SO or [count full unitary Jordan families](docs/mixed-classes.md#full-unitary-jordan-families) before choosing a field.
- Follow the [component transports in SO₅](docs/symbolic-deligne-lusztig.md#component-transport-contribution-expressions)
  or evaluate [an exact character on a rational mixed class](docs/deligne-lusztig.md#exact-values-on-a-rational-mixed-class).
- Inspect [unipotent character records](docs/unipotent-characters.md) and
  [product tables with Frobenius cycles](docs/products.md).

## Development

In a checkout, use the Node version pinned in `.node-version` and run
`npm ci --ignore-scripts` followed by `npm run check:fast`. The checks include
exact fixtures and examples run against a fresh installation. See
[testing and CI](docs/testing.md) for browser and exhaustive checks,
[oracle regeneration](docs/oracles.md) for the separate Julia step and
[source layout](docs/source-layout.md) for the implementation.

## Credits and license

TsChevie uses the [MIT license](LICENSE). Credit goes to Elad Zelingher for
the original TypeScript work, Jean Michel and the CHEVIE team for CHEVIE,
and Meinolf Geck for PyCox behavioral comparisons. See [NOTICE](NOTICE) and
[provenance](docs/provenance.md) for upstream attribution and licenses.
