# TsChevie

TsChevie is a TypeScript library for computational Lie theory inspired by
[CHEVIE](https://github.com/jmichel7/Chevie.jl). Explore roots and Weyl groups,
multiply elements in a Hecke algebra, decompose characters on supplied
finite-group tables or evaluate characters of finite groups of Lie type.
Exact arithmetic keeps polynomials in the field size `q`, rational
coefficients and roots of unity available for further calculations.

## Try it

```sh
npm install git+https://github.com/darkl/TsChevie.git
```

Building from source requires Node.js 22.18 or newer. The dependency-free ESM
package runs in Node.js and modern browsers with BigInt support.
For a [browser group picker](docs/browser.md), import `tschevie/ordinary`
and open one symbolic selector on demand. Run `npm run build:browser`
in a source checkout for a standalone, code-split ESM build.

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

| Import                          | Start here                                                                                                                                                                                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tschevie`                      | The full API, including [mixed classes](docs/mixed-classes.md) and [product tables](docs/products.md)                                                                                                                                                                    |
| `tschevie/coxeter`              | [Roots, reduced words and Bruhat order](docs/coverage.md#implemented-and-verified)                                                                                                                                                                                       |
| `tschevie/rootdata`             | [Root data, Frobenius and rational tori](docs/root-data.md), [diagram twistings](docs/root-data.md#diagram-twistings), [torus intersections](docs/torus-intersection.md), [rational twistings](docs/rational-twistings.md)                                               |
| `tschevie/characters`           | [Tables, class functions and fusions](docs/character-tables.md), [prime power maps](docs/character-tables.md#searching-for-prime-power-maps), [cyclic spectra](docs/cyclic-restriction.md), [Schur functors](docs/schur-functors.md)                                     |
| `tschevie/weyl`                 | [Characters](docs/weyl-characters.md), [fusion](docs/weyl-fusion.md), [word maps](docs/weyl-word-fusion.md), [normalizers](docs/weyl-normalizers.md), [relative groups](docs/weyl-relative.md), [cosets](docs/weyl-cosets.md), [coset fusion](docs/weyl-coset-fusion.md) |
| `tschevie/hecke`                | [Bases, cells and tables](docs/hecke.md), [W-graphs](docs/hecke-wgraphs.md), [products](docs/hecke-products.md), [Schur](docs/hecke-schur.md)                                                                                                                            |
| `tschevie/unipotent`            | [Characters](docs/unipotent-characters.md), [Green](docs/green-values.md) and [ICC](docs/icc.md) tables, [Levi maps](docs/harish-chandra.md)                                                                                                                             |
| `tschevie/ordinary`             | [Load a character selector on demand](docs/browser.md#open-a-family-on-demand)                                                                                                                                                                                           |
| `tschevie/ordinary/groups`      | [Group templates and field conditions](docs/ordinary-selection.md)                                                                                                                                                                                                       |
| `tschevie/green`                | [Green and unipotent value tables](docs/green-values.md)                                                                                                                                                                                                                 |
| `tschevie/hecke/representation` | [Indexed representations and products](docs/hecke-representations.md), [B/C modules](docs/hecke-bipartitions.md), [D constituents](docs/hecke-even-signed.md)                                                                                                            |
| `tschevie/hecke/algebra`        | [Standard-basis arithmetic](docs/hecke.md) and [bounded Laurent-ring inversion](docs/hecke-inversion.md)                                                                                                                                                                 |
| `tschevie/hecke/cosets`         | [Generic coset traces and sparse preferred intertwiners](docs/hecke-cosets.md)                                                                                                                                                                                           |

The [asymptotic entry](docs/hecke-asymptotic.md), `tschevie/hecke/asymptotic`,
provides finite asymptotic rings, a/A invariants and leading-character vectors,
including signed units and certified positive B₂/G₂/F₄ factors. Cell minima
and requested-product caching avoid a full Cartesian multiplication scan;
the guide distinguishes fast parabolic entries from costly global cell queries.
The [Lusztig map](docs/hecke-lusztig-map.md) sends H into the Laurent extension
of J using sparse cell columns, with a separate full-parent order allowance.
[J characters and indexed actions](docs/hecke-asymptotic-modules.md) retain
the signed basis and record each generic row's actual ordinary specialization.
The [F₄ example](docs/hecke-asymptotic-modules.md#full-f₄-models)
uses cyclic left cells to recover rational matrices in the native basis.

## Find a character value

Use the [UI consumer guide](docs/ordinary-ui.md) for compact labels, validated points
and rational representatives. Use [the symbolic selector](docs/ordinary-selection.md) to browse groups,
choose a row and a rational class, and obtain an exact expression before
choosing a field size. The [ordinary character matrix](docs/ordinary-coverage.md)
lists the inputs for each family. The [symbolic workflow](docs/coverage.md#select-a-row-and-class-before-choosing-the-field)
shows how to select a field condition, a row and a marked class while
keeping `q` free. When a restriction splits, keep the class marks that
order the individual values. The [half-spin example](docs/ordinary-selection.md#half-spin-images-and-rational-quotients)
selects a row and a nonlifting class before specializing the result.
For [triality](docs/ordinary-selection.md#triality-and-central-tori) the
selector separates the derived and central parameters. For
[odd E₇](docs/ordinary-selection.md#odd-e₇-and-fused-classes) it
offers fused classes and asks for the comparisons used by the selected pair.

| Family                          | Calculation                                                                                                                                                                                                                                                                       | Data to keep with the class                                                                       |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| GL, GU, SL and SU               | [Full rows](docs/type-a-character-values.md#what-to-supply), [ordered restrictions](docs/type-a-character-values.md#ordered-constituents-of-a-splitting-restriction), [quotient families](docs/central-descent.md#quotient-families-and-representatives)                          | Primary orbits and partitions. For split restrictions, the determinant origin and relative label. |
| Symplectic                      | [Mixed classes](docs/unipotent-mixed-values.md), [cuspidal rows](docs/symplectic-gggr-staircase.md#using-the-selector)                                                                                                                                                            | Rational signs on the fixed spaces.                                                               |
| Orthogonal plane                | [Torus and full group characters](docs/orthogonal-plane.md), similitudes and projective images                                                                                                                                                                                    | Witt form, paired cyclic digits and any extension sign.                                           |
| SO and O                        | [Jordan classes](docs/orthogonal-character-values.md#coverage-of-supplied-labels-and-classes), [outer characters](docs/outer-orthogonal-traces.md), [even-q class families](docs/even-outer-classes.md)                                                                           | Witt form, fixed-space labels and any orientation or summand marks.                               |
| GSO, GO and PGO                 | [Construct a row](docs/orthogonal-similitudes.md#constructing-the-labels-over-an-so-row), [choose a class](docs/orthogonal-similitudes.md#go-and-pgo-class-families), [even-field values](docs/even-outer-classes.md#from-a-family-to-a-value)                                    | Multiplier, component and the lift used for projective descent.                                   |
| Spin, half-spin and GSpin       | [Vector rows](docs/spin-assembly.md), [faithful GSpin](docs/spin-assembly.md#faithful-gspin-rows-with-type-a-returns), [ordered packets](docs/spin-assembly.md#signed-spin-packets-on-a-residue-class), [half-spin descent](docs/spin-assembly.md#diagonal-orbits-and-extensions) | Covering lift, spinor mark and, for half-spin, the selected volume coset.                         |
| Ordered Ω and Spin restrictions | [Signed induction](docs/signed-spin-induction.md), [starting pairs](docs/signed-spin-induction.md#starting-pairs-in-dimensions-three-to-six)                                                                                                                                      | The determinant cuts and transports used to evaluate the signed difference.                       |
| Triality                        | [Jordan series](docs/triality-character-values.md#supported-rows-and-supplied-classes), [central and torus transport](docs/central-descent.md#triality-with-a-central-torus)                                                                                                      | The square centralizer on the exceptional pair and any known generator anchors.                   |
| Suzuki ²B₂                      | [Ordinary characters, classes and Green coefficients](docs/suzuki.md)                                                                                                                                                                                                             | Inverse regular class or nonzero cyclic digit.                                                    |
| Split G₂                        | [Ordinary character and class families](docs/g2-character-values.md), individual marked values and torus projections                                                                                                                                                              | Field branch, torus residues and the rational mark in the centralizer.                            |
| Ree ²G₂                         | [Ordinary characters and classes](docs/ree-g2.md), Green functions, Fourier and Shintani values                                                                                                                                                                                   | Table label, root mark with parity of m, or regular torus orbit.                                  |
| Split F₄                        | [Ordinary families and marked values](docs/f4-semisimple.md#ordinary-character-values), uniform projections and torus phases                                                                                                                                                      | Field residue modulo 12, lattice coordinates and local Jordan labels.                             |
| Ree ²F₄                         | [Ordinary families and the Tits subgroup](docs/ree-f4.md), uniform projections and marked differences                                                                                                                                                                             | Parity of m, cyclic digits, Suzuki fusion sign or unitary cubic mark.                             |
| E₆ and ²E₆                      | [Odd characteristic](docs/e6-odd.md) and characteristic two ([adjoint](docs/e6-adjoint-even.md), [central forms](docs/e6-cubic-even.md)).                                                                                                                                         | Graph form, characteristic, residue modulo three, torus charts and rational marks.                |
| E₇ in characteristic two        | [Ordinary characters in both lattices](docs/e7-even.md)                                                                                                                                                                                                                           | Field residue modulo three, isogeny, torus coordinates and rational marks.                        |
| E₇ in odd characteristic        | [Ordinary characters in four forms and ordered restrictions](docs/e7-odd.md)                                                                                                                                                                                                      | Residue modulo twelve, scalar lifts and relative marks for split restrictions.                    |
| E₈ in all characteristics       | Ordinary characters and marked Jordan classes for [powers of two](docs/e8-even.md) and [odd characteristic](docs/e8-odd.md)                                                                                                                                                       | Field residue modulo 15 or 60, torus coordinates and component marks.                             |

For G₂, F₄, their Ree forms, the E₆ groups, E₇ and E₈, select a character family
and a class family, then call `row.expression(column)`. For [ordered E₇
restrictions](docs/e7-odd.md#ordering-a-split-restriction) pass the transport
marks for that representative as a second argument. The result keeps the torus phases and
their coefficients symbolic. Use `polynomialValue` to evaluate just
the phases or `specialize` for the exact character value. For split F₄,
[the ordinary catalog](docs/f4-semisimple.md#ordinary-character-values)
includes the signed middle Levi and cuspidal terms on marked Jordan
classes in every characteristic. Use `row.uniformProjection(column)` to
isolate the torus sum.

For a [mixed E₈ class](docs/e8-odd.md#a-mixed-fifth-root-value), take any
odd prime power congruent to 7 modulo 60. The following selects the
regular pair in A₄ × A₄ at its second translate from the real class.
Its ordinary value is $(q^4-1)/5+q^4\zeta^3$, where $\zeta=\exp(2\pi i/5)$.

```ts
import { oddE8Catalog } from 'tschevie';

const catalog = oddE8Catalog({ qMod60: 7 });
const row = catalog.characters.find((r) => r.domain.record === 1 && r.label === 'χ163')!;
const column = catalog.classes.find((c) => c.quintic === 2)!;
const terms = Array.from(row.expression(column).terms);
console.log(column.quintic, terms.length);
```

```text
2 1
```

As a classical example, take the following dual point of Spin₅(3). The two rational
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
For a split pair, `kind === 'sum'` and `constituentCount === 2` give the
sum used in the [worked Spin₅ example](docs/paired-spin.md#a-faithful-pair-over-the-field-of-three-elements).
The third outcome, `projection`, gives its uniform part. See the
[uniformity criterion](docs/faithful-spin.md).

The [Spin character](docs/spin-character-catalog.md) and
[class](docs/spin-class-catalog.md) catalogs take the vector dimension,
$q$ modulo eight and the Witt form. For example, `spinCharacterCatalog(8, 3)`
and `spinClassCatalog(8, 3)` describe split dimension eight on the branch
$q \equiv 3 \pmod 8$. Use `.families('projectiveOmega')` on both for
symbolic degrees, multiplicities, centralizers and parameter conditions.
At $q=3$, `.rows(3, 'projectiveOmega')` and `.classes(3, 'projectiveOmega')`
each give 114 entries.

For split half-spin, `.classes(3, { quotient: 0 })` gives 194 classes
in the finite Spin image. The [full rational group](docs/half-spin-classes.md)
has 250 classes. On the class catalog, `.halfSpinClasses(3, 0)` gives
148 classes after diagonal fusion and 102 nonlifting representatives.
On the [character catalog](docs/spin-character-catalog.md#full-rational-half-spin-rows),
`.halfSpinRows(3, 0)` gives 204 extensions and 46 induced characters.
Use `row.value(column, marks)` on either coset. Both catalogs expose
`.halfSpinFamilies(0)` before choosing the field. For a [quotient torus](docs/spin-character-catalog.md#symbolic-quotient-tori),
`formula.expression(marks)` keeps the row and class starts symbolic.
The second lattice uses index 1.

To compute both rows before choosing a field, give
[`signedSpinPacketExpression`](docs/spin-assembly.md#signed-spin-packets-on-a-residue-class)
a splitting spectrum, a marked class and the residue of `q` modulo eight.
The formula retains the determinant coordinates and Gauss phase.
Supply the [chain marks](docs/mixed-spin.md#later-primitive-signs) at
construction to inspect the sign tests. For two central coordinates use
[`regularSpinExpression`](docs/spin-assembly.md#regular-embeddings).
For
[central quotients](docs/spin-assembly.md#central-quotients-of-marked-packets),
use `signedSpinCentre(label, residue)` to select the PΩ and half-spin
kernels before evaluating a class. On the class side,
[`spinClassFusion(point, residue)`](docs/spin-class-fusion.md) gives the
orbits of marked lifts and their centralizer orders in the finite images.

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
