# TsChevie

Exact Green functions, unipotent character values, and integral root data for
[CHEVIE](https://github.com/jmichel7/Chevie.jl), in TypeScript. Requires Node.js
22.18 or newer and has no runtime dependencies.

## Install and compute

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

Compute the Green function of the split torus on the identity class of GL₂,
then specialize the same symbolic table over the field with two elements:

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

The columns are the identity and regular unipotent classes. Green rows label
Weyl conjugacy classes (and additional generalized Springer series when present);
unipotent-value rows label characters. In this example the first character is
Steinberg. Omitting the field size returns exact Laurent polynomials; numeric
calls return `bigint` values. Characteristic-3 G₂ has separate exact Q(ζ₃)
entry points. See [table conventions and examples](docs/green-values.md).

## Coverage

| Value family | Implemented domain                                   | Complete symbolic tables checked against Chevie.jl |
| ------------ | ---------------------------------------------------- | -------------------------------------------------- |
| Split A      | Arbitrary rank, connected center                     | GL₂–GL₉, PGL₂–PGL₈ and PGL₁₀                       |
| Split B/C    | Arbitrary rank, odd characteristic, connected center | B₂–B₆, C₂–C₇, CSP₄/CSP₆                            |
| Split D      | Arbitrary rank, odd characteristic, connected center | D₄–D₈, CSO₈/CSO₁₀                                  |
| Split G₂     | Characteristics 2, 3 and p > 3                       | All supported characteristic and q-mod-3 branches  |

Classical families have no fixed rank cap; larger full tables cost more and
ranks beyond the measured range remain unverified. Committed oracle fixtures
cover 279 cases, including 47 symbolic cases. Tests compare exact coefficients,
Laurent exponents, class sizes and labels; numeric evaluations are supplemental.
B₆/C₇ fixtures use a separately pinned public Chevie.jl fork; the original
upstream fixtures are retained.
Twisted value tables, disconnected centers, other exceptional families and
products with several semisimple factors remain outside this API.

Geometric class records additionally distinguish all split type A isogenies and
Sp/PSp/CSp in odd characteristic, independently of value-table availability.
Split B/C/D expose generalized Springer series and closure covers; characteristic-two
metadata includes all isogenies, checked through B₆/C₆/D₈ in 58 exact cases.
Odd-characteristic SO and order-two D twists additionally expose rational-class
labels and component invariants, checked in 55 cases through rank eight.
Odd-characteristic Spin and half-spin now expose geometric records and closures,
checked in 51 cases. Their Springer series and rational labels remain gaps.
The [unipotent data coverage matrix](docs/unipotent-data.md) records the remaining
class, character and ICC dependencies, including GSpin and disconnected Pin gaps.

Root data support finite crystallographic types, full character and cocharacter
lattices, isogeny forms, central tori and finite-order Frobenius actions. This
broader root-datum support does not imply corresponding Green-table support.
See [root-data conventions](docs/root-data.md) and the full
[coverage inventory and remaining gaps](docs/coverage.md).

## Package structure

| Import               | Implementation   | Purpose                                                          |
| -------------------- | ---------------- | ---------------------------------------------------------------- |
| `tschevie`           | `src/index.ts`   | All public exports                                               |
| `tschevie/coxeter`   | `src/coxeter/`   | Finite Coxeter groups, words, root permutations, Bruhat order    |
| `tschevie/rootdata`  | `src/rootdata/`  | Paired integral lattices, named forms, isogenies and Frobenius   |
| `tschevie/unipotent` | `src/unipotent/` | Class records, Green/unipotent tables and exact polynomial types |

`src/algebra/` supplies exact scalars, Laurent polynomials and integer lattices.
Implementation modules use descriptive names such as `RootDatum.ts`,
`GreenKernel.ts` and `TypeDProvider.ts`; `index.ts` files define the stable
package boundaries. Every public callable is documented in the emitted
TypeScript declarations. The [shared Green algorithm](docs/green-algorithm.md)
explains the provider boundary, normalization and certified interpolation.

## Develop and verify

```sh
git clone https://github.com/darkl/TsChevie.git
cd TsChevie
npm ci --ignore-scripts
npm run check        # clean build, units, installed API, fixtures and documentation
npm run coverage     # every implementation module; committed oracle data
npm run format:check
```

CI checks Node 22 and 24. `test/` contains regressions and exact oracle fixtures;
`scripts/` contains package-consumer and verification tools. `npm run test:docs`
checks exported JSDoc in source and installed declarations, type-checks the
examples, and verifies their output through an installed package. Ordinary tests
need no Julia. [Fixture regeneration](test/fixtures/README.md) is a separate,
explicit step using pinned Chevie.jl.

## Credits and license

MIT; see [LICENSE](LICENSE), [NOTICE](NOTICE) and [provenance](docs/provenance.md).
Credit to Elad Zelingher for the original TypeScript work, Jean Michel and the
CHEVIE team for CHEVIE, and Meinolf Geck for PyCox behavioral comparisons.
Chevie.jl adaptations retain their source notices and MIT license. GPL-covered
PyCox code and material of unverified provenance are not included.
