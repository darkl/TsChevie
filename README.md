# TsChevie

TsChevie is a TypeScript library for computational Lie theory inspired by
[CHEVIE](https://github.com/jmichel7/Chevie.jl). Explore roots and Weyl groups,
multiply elements in a Hecke algebra, or evaluate characters of finite groups
of Lie type. Exact arithmetic keeps polynomials in the field size `q`, rational
coefficients and roots of unity available for further calculations.

## Try it

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

Building from source requires Node.js 22.18 or newer. The dependency-free ESM
package runs in Node.js and modern browsers with BigInt support.

Start with GL₃. Its Weyl group is S₃, and the partitions of three label its
unipotent characters. Save the example as `example.mts` and run `node example.mts`.

```ts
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

## Explore the library

| Import               | Start here                                                                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `tschevie`           | The full API, including [mixed classes](docs/mixed-classes.md) and [product tables](docs/products.md)                                        |
| `tschevie/coxeter`   | [Roots, reduced words and Bruhat order](docs/coverage.md#implemented-and-verified)                                                           |
| `tschevie/rootdata`  | [Root data, Frobenius and rational tori](docs/root-data.md), [torus intersections](docs/torus-intersection.md)                               |
| `tschevie/hecke`     | [Hecke bases, cells and character tables](docs/hecke.md), [Schur elements](docs/hecke-schur.md)                                              |
| `tschevie/unipotent` | [Characters](docs/unipotent-characters.md), [Green](docs/green-values.md) and [ICC](docs/icc.md) tables, [Levi maps](docs/harish-chandra.md) |

## Find a character value

Start with the group, the character label and the rational class. The
[coverage guide](docs/coverage.md#implemented-and-verified) lists the
supported isogenies, twists and characteristics. When a restriction splits,
keep the constituent order and the class marks together.

| Family                          | Choose a row and a class                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GL, GU, SL, SU and quotients    | [Supply a type-A label](docs/type-a-character-values.md#what-to-supply) and [order the constituents of an SU or PSU restriction](docs/type-a-character-values.md#an-ordered-supsu-value).                                                                                                                                                                                                                                                                                                                      |
| Symplectic                      | Evaluate on [mixed classes](docs/unipotent-mixed-values.md) or [select a cuspidal row](docs/symplectic-gggr-staircase.md#using-the-selector) by its generalized Gelfand–Graev character.                                                                                                                                                                                                                                                                                                                       |
| SO and O                        | Match [marked Jordan classes](docs/orthogonal-character-values.md#coverage-of-supplied-labels-and-classes), [central quotients](docs/orthogonal-character-values.md#orthogonal-variants-with-a-direct-so-reduction) and [outer traces](docs/outer-orthogonal-traces.md).                                                                                                                                                                                                                                       |
| GSO, GO and PGO                 | [Construct labels over an SO row](docs/orthogonal-similitudes.md#constructing-the-labels-over-an-so-row), [browse class families](docs/orthogonal-similitudes.md#go-and-pgo-class-families) and [evaluate on every component at odd q](docs/orthogonal-similitudes.md#ordinary-rows-on-all-components).                                                                                                                                                                                                        |
| Spin, half-spin and GSpin       | Use the [uniformity test](docs/faithful-spin.md) and [evaluate a mixed class](docs/faithful-spin.md#evaluating-a-supplied-class) on the chosen covering lattice. [Half-spin pairs](docs/half-spin.md) and [matching forks](docs/half-spin.md#matching-orthogonal-forks) retain the dual lift on both rational cosets. [Graph pairs](docs/graph-spin.md), [mixed slots](docs/mixed-spin.md) and [ordered orthogonal returns](docs/orthogonal-spin-return.md#ordinary-values-and-pair-order) use marked classes. |
| Ordered Ω and Spin restrictions | Use [signed induction](docs/signed-spin-induction.md) with a [starting pair](docs/signed-spin-induction.md#starting-pairs-in-dimensions-three-to-six) or [choose a Spin formula by the dual spectrum](docs/paired-spin.md#choose-a-formula-by-the-dual-spectrum).                                                                                                                                                                                                                                              |
| Triality                        | Match a [Jordan series to its class inputs](docs/triality-character-values.md#supported-rows-and-supplied-classes) and choose the marked pairing.                                                                                                                                                                                                                                                                                                                                                              |

For example, take the following dual point of Spin₅(3). The two rational
classes above the same Jordan partition (3, 1, 1) give different values.
The field determines the torus phases, and the Green coefficients remain
polynomials in `q`.

```ts
import { faithfulSpinCharacter, Rational, rootdatum } from 'tschevie';

const row = faithfulSpinCharacter(rootdatum('spin', 5), 3, {
  logarithm: [new Rational(-1, 8), new Rational(-1, 4)],
});
console.log(row.kind);
const { columnNames, values } = row.unipotent;
for (const name of ['311(11)', '311(2)']) {
  console.log(name, values[columnNames.indexOf(name)].toRationalPolynomial().toString());
}
```

```text
individual
311(11) -q - 1
311(2) q - 1
```

Here `individual` means the torus calculation gives one irreducible.
For a split pair, check for `kind === 'sum'` and `constituentCount === 2`.
The [worked Spin₅ example](docs/paired-spin.md#a-faithful-pair-over-the-field-of-three-elements)
combines that sum with the ordered difference on the same lift.
The third outcome, `projection`, gives the uniform part of the sum.

For [exchanged symplectic spaces](docs/quadratic-spin.md), `values` returns
both rows in order. The [Spin₉ example](docs/quadratic-spin.md#an-ordered-difference-in-spin₉)
also shows how changing the spinor mark changes their difference.
To inspect one centralizer factor, [twist its local Green function](docs/spin-local-green.md).

## From a class to a symbolic formula

A Deligne–Lusztig formula can start from a class family and a torus even
before you choose a field. In U₄ the Weyl word `[0]` gives a four-cycle torus.
The period-two eigenvalue orbit has multiplicity two and meets this torus
at two points. Both have Green coefficient 1−q².

```ts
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

Each coefficient multiplies θ at `term.theta.argument`. The family exists
over the field of size 3 and is absent at size 2. Follow the
[Deligne–Lusztig walkthrough](docs/symbolic-deligne-lusztig.md#choose-a-class-and-torus)
to inspect the character parameters and field conditions, or choose another
[class catalog](docs/symbolic-deligne-lusztig.md#supplied-classes-and-class-catalogs).

## Development and credits

Use the Node version in `.node-version`, then run `npm ci --ignore-scripts` and
`npm run check:fast`. See [testing](docs/testing.md), [source layout](docs/source-layout.md)
and [reference computations](docs/oracles.md).

TsChevie is [MIT licensed](LICENSE). Thanks to Elad Zelingher for the original
TypeScript work, Jean Michel and the CHEVIE team for CHEVIE, and Meinolf Geck
for PyCox. [NOTICE](NOTICE) and [provenance](docs/provenance.md) describe
upstream contributions and licenses.
