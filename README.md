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

| Import               | What to compute                                                     | Examples                                                                                                                                                                                                              |
| -------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tschevie`           | All public APIs, including `mixedClasses`                           | [Mixed classes in PGL₄](docs/mixed-classes.md), [product tables](docs/products.md)                                                                                                                                    |
| `tschevie/coxeter`   | Roots, reduced words and Bruhat order                               | [Group words](docs/hecke.md#group-words-and-written-products)                                                                                                                                                         |
| `tschevie/rootdata`  | Integral root data, Frobenius, rational tori and semisimple classes | [Rational splitting](docs/root-data.md#rational-splitting-of-a-given-semisimple-orbit), [torus intersections](docs/torus-intersection.md)                                                                             |
| `tschevie/hecke`     | Standard and Kazhdan–Lusztig bases, cells and character tables      | [Unequal parameters in B₂](docs/hecke.md#type-b-unequal-parameter-character-tables), [Schur elements](docs/hecke-schur.md)                                                                                            |
| `tschevie/unipotent` | Classes, characters, Green and ICC tables, Levi maps and formulas   | [Class labels](docs/unipotent-data.md), [characters](docs/unipotent-characters.md), [Green values](docs/green-values.md#symbolic-and-numeric-calls), [ICC matrices](docs/icc.md), [Levi maps](docs/harish-chandra.md) |

## From a class profile to a character formula

A class catalog describes profiles and symbolic existence conditions.
The [class-to-formula workflow](docs/symbolic-deligne-lusztig.md#choose-a-class-and-torus)
shows how supported entries become exact sums, including [SL and SU](docs/symbolic-deligne-lusztig.md#determinant-one-class-formulas).

Choose a Jordan profile and a torus word before choosing the field size q.
In U₄ the word `[0]` gives a four-cycle. A period-two eigenvalue orbit
with multiplicity two meets this torus at two points.

```js
import { rootdatum, unitaryClassTypes } from 'tschevie';

const catalog = unitaryClassTypes(rootdatum('u', 4));
const profile = { primary: [{ degree: 2, partition: [1, 1] }] };
const formula = catalog.expression([0], profile);
console.log(formula.terms.map((term) => term.coefficient.toString()).join(', '));
console.log(formula.classExists(2), formula.classExists(3));
```

```text
-q^2 + 1, -q^2 + 1
false true
```

Each coefficient multiplies θ at the point in `term.theta.argument`.
The family first exists at q = 3. [Specialize a unitary formula](docs/symbolic-deligne-lusztig.md#full-unitary-torus-sums)
or [inspect symbolic class and field conditions](docs/symbolic-deligne-lusztig.md#congruences-characteristics-and-zero-values).

- [Select a torus and formal character parameters](docs/symbolic-deligne-lusztig.md#select-a-torus-and-character-parameters)
  for full GL, U, split Sp or GSp, and inspect exact relations, polynomial coefficients and theta argument trees.
- Count Jordan classes in [SLₙ](docs/mixed-classes.md#special-linear-jordan-families)
  and [SUₙ](docs/mixed-classes.md#special-unitary-jordan-families),
  then evaluate a torus sum on each [SL label](docs/symbolic-deligne-lusztig.md#special-linear-torus-sums)
  or [SU label](docs/symbolic-deligne-lusztig.md#special-unitary-torus-sums).
- Retain [scalar symmetries in regular](docs/mixed-classes.md#regular-projective-linear-families)
  and [mixed PGLₙ classes](docs/mixed-classes.md#projective-jordan-families), then form
  [torus sums in the projective lattice](docs/symbolic-deligne-lusztig.md#projective-linear-torus-sums).
- Classify [regular PGUₙ spectra](docs/mixed-classes.md#regular-projective-unitary-families)
  and [mixed Jordan classes](docs/mixed-classes.md#projective-unitary-jordan-families)
  with norm-one scalar symmetries, rational labels and
  [a typed class-to-formula example](docs/symbolic-deligne-lusztig.md#projective-unitary-torus-sums).
- Start with [a connected SO₄ label in SO₅](docs/symbolic-deligne-lusztig.md#from-a-class-label-to-a-formula)
  or [a pair of orientations in SO₈](docs/symbolic-deligne-lusztig.md#even-orthogonal-jordan-families).
- [Supply eigenvalues directly](docs/symbolic-deligne-lusztig.md#start-with-a-supplied-class)
  or [evaluate an individual class over a finite field](docs/deligne-lusztig.md#exact-values-on-a-rational-mixed-class).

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
