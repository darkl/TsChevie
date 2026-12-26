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
unipotent characters. Save this as `example.mjs` and run `node example.mjs`.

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

## Explore the library

| Import               | Start here                                                                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `tschevie`           | The full API, including [mixed classes](docs/mixed-classes.md) and [product tables](docs/products.md)                                        |
| `tschevie/coxeter`   | [Roots, reduced words and Bruhat order](docs/coverage.md#implemented-and-verified)                                                           |
| `tschevie/rootdata`  | [Root data, Frobenius and rational tori](docs/root-data.md), [torus intersections](docs/torus-intersection.md)                               |
| `tschevie/hecke`     | [Hecke bases, cells and character tables](docs/hecke.md), [Schur elements](docs/hecke-schur.md)                                              |
| `tschevie/unipotent` | [Characters](docs/unipotent-characters.md), [Green](docs/green-values.md) and [ICC](docs/icc.md) tables, [Levi maps](docs/harish-chandra.md) |

Check [family coverage](docs/coverage.md#implemented-and-verified) by operation,
isogeny, twist and characteristic. For ordinary irreducible values on a supplied
Jordan class, see the [type-A](docs/type-a-character-values.md),
[symplectic](docs/unipotent-mixed-values.md) and [orthogonal](docs/orthogonal-character-values.md#coverage-of-supplied-labels-and-classes)
guides. The [marked symplectic selector](docs/symplectic-gggr-staircase.md#using-the-selector)
chooses a pure cuspidal row from its staircase GGGR at every square rank.
The [triality route map](docs/triality-character-values.md#supported-rows-and-supplied-classes)
connects each ordinary series to its accepted class inputs and marked pairing.
These evaluators take a supplied character row and rational class.
For splitting SL/SU restrictions, also supply the self-twist action, constituent
index and class-origin mark. The [Type A input guide](docs/type-a-character-values.md#what-to-supply)
and [ordered SU/PSU example](docs/type-a-character-values.md#an-ordered-supsu-value)
show the complete workflow. Class catalogs provide profiles and existence
conditions, while ordinary irreducible rows are supplied by the caller.
Orthogonal values include [scalar and isogeny variants](docs/orthogonal-character-values.md#orthogonal-variants-with-a-direct-so-reduction),
[traces on the outer component of even O](docs/outer-orthogonal-traces.md),
and [connected GSO and full GO/PGO routes](docs/orthogonal-similitudes.md#route-map).
For odd q, [GO and full rational PGO](docs/orthogonal-similitudes.md#ordinary-rows-on-all-components)
accept an ordinary GSO label and an extension or induction choice on every
component. Starting with an SO character, [construct its GO and PGO labels](docs/orthogonal-similitudes.md#constructing-the-labels-over-an-so-row)
before choosing a class. [Browse GO and PGO class families](docs/orthogonal-similitudes.md#go-and-pgo-class-families)
with exact field conditions and scalar fibres, or [construct a GO class](docs/orthogonal-similitudes.md#constructing-a-go-class)
from marked Jordan data. The [row guide](docs/orthogonal-similitudes.md#choosing-a-nonsquare-outer-go-row)
also covers native unipotent indices, weighted quotient fibres and projective
scalar conditions. See the [transport proof](docs/orthogonal-outer-ordinary.md)
for the extension order and the treatment of rational marks.

For [faithful Spin, half-spin and GSpin values](docs/faithful-spin.md),
a rational dual point and the covering lattice determine the torus phases.
The result distinguishes an individual irreducible, a sum of constituents
and a uniform projection. [Mixed-class examples](docs/faithful-spin.md#evaluating-a-supplied-class)
include rational half-spin points without rational Spin lifts. For
irreducible rational parabolic products with a quadratic self-twist on
each factor, [signed induction](docs/signed-spin-induction.md) orders the
two constituents on Ω or Spin using a marked class and a smaller trace.
[Starting pairs in dimensions three to six](docs/signed-spin-induction.md#starting-pairs-in-dimensions-three-to-six)
give both central signs and can be used recursively in arbitrary rank.
[Exchanged eigenvalue pairs](docs/paired-spin.md) allow arbitrary
common partitions on free four-sets, including repeated unitary staircases.

## From a class to a symbolic formula

For a Deligne–Lusztig formula, choose a class family and a torus before choosing a field. In U₄ the Weyl
word `[0]` gives a four-cycle torus. The period-two eigenvalue orbit
has multiplicity two and meets this torus at two points. Both have Green
coefficient 1−q².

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
