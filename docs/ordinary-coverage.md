# Ordinary character evaluation by family

Choose a finite group, a field branch, an ordered dual label and a
rational Jordan class. A branch fixes the characteristic or congruences
used by the formula. The field size can still be an indeterminate.
The tables below describe the public exports of `tschevie` and
`tschevie/unipotent`.

**Families** are parameter spaces. A family of multiplicity $m(q)$
contributes that many orbits after specialization. **Supplied labels**
mean that the caller provides some of the spectrum, local labels or
rational comparisons. A value formula can cover every permitted input
even when there is no iterator over those inputs.

## Scope of the symbolic evaluator

**Verdict.** For the named groups below, the public selector has routes
to the ordinary irreducibles and rational classes, including the
nonuniform terms and the cosets outside central images. On the specified
marked domains the family and formula review found no outstanding
ordinary coefficient or missing field branch. This is a conclusion about
the coverage of the constructions. It does not certify every implementation
entry against a second character table.

A pair of family IDs selects a formula with a domain. Free exponents,
rational splittings and the comparisons reported for that pair belong to
the parameters. They need not be determined by a geometric partition.
The [selection guide](ordinary-selection.md) describes how to supply
them. The statements here concern the named presentations and the
central lattices accepted by their constructors. Arbitrary amalgamations
of several simple factors are outside this scope.

### Field branches

Use `ordinarySelectionGroups()` to obtain the group templates. In this
list residues refer to the full prime power $q$. Both graph directions
of triality and both choices of a half-spin kernel are retained.

- **Tori and type A.** An integral torus with finite-order Frobenius,
  GL and GU work in every characteristic. For SL, SU, PSL, PSU, PGL,
  PGU and intermediate central quotients recompute `ordinaryTypeABranches`
  in dimension $n$ with the chosen attachment. The index is
  $\gcd(2n,q-\epsilon)$, with $\epsilon=1$ for the linear and $-1$
  for the unitary form. A forced characteristic uses the finite orbit
  of its powers modulo $2n$, including the initial nonunit residues.
- **Symplectic and vector groups.** Sp in positive rank has even and
  odd branches. GSp, PSp, PGSp and the orthogonal families in dimension
  at least three refine odd fields modulo four. The latter are SO, O,
  GSO, GO, PSO, PGO, PSO-image and PO-image in both even-dimensional
  forms and the single odd-dimensional frame. The `so-odd` shortcut
  uses odd fields. In dimension two, use the separate plane formulas
  for SO, PSO, Spin, GSO, GSpin and GO, and all four residues modulo
  four for O, PGO, PSO-image, PO-image, Ω and PΩ.
- **Spin and central forms.** Spin, GSpin, Ω and PΩ start in dimension
  three. Regular Spin starts in even dimension four. The full half-spin
  groups and their images use split dimensions divisible by four from
  eight onwards. Each has the even branch and all four odd residues
  modulo eight. The odd-dimensional frame is split.
- **Triality, Suzuki and Ree.** Triality admits adjoint, simply connected
  and regular presentations in both parities. For ²B₂, ²G₂ and ²F₄
  use $q=p^{2m+1}$ with $p=2,3,2$ respectively and $m\geq0$. The two
  parities of $m$ are available. The full group ²F₄(2) and its derived
  subgroup (the Tits group) have distinct selectors.
- **G₂ and F₄.** Separate $p=2,3,>3$ for G₂. Away from three choose
  $q\bmod 3$ and in odd characteristic one can refine modulo four.
  The F₄ residues modulo 12 are $1,2,3,4,5,7,8,9,11$.
- **E₆, ²E₆ and E₇.** Adjoint, simply connected, simple image and
  regular forms are available throughout. Both E₆ forms use $q\bmod3$
  in each parity, including zero at three. E₇ uses $1,2\bmod3$ at
  two and all six odd residues modulo 12 otherwise.
- **E₈.** At two use $1,2,4,8\bmod15$. The odd branches modulo 60
  are all units, $3,9,27,21$ at three and $5,25$ at five.

There is no field-size cutoff in these symbolic branches. For a fixed
field use `multiplicity` on **each** family and check the chosen digits
against the domain. Zero is a valid count, including in the first field
on a branch. A page boundary carries no mathematical significance.
Integer inputs beyond safe number precision use strings. Actual
expansion still costs time and memory. Classical term budgets can be
raised where the [selector](ordinary-selection.md) exposes
`maximumTerms`. Specialization can also require large cyclotomic fields
and prime-power verification.

## Choosing the group and the inputs

| Group                                                                                | Route before choosing the field                                                                                                      | Families and remaining inputs                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Rational tori](symbolic-deligne-lusztig.md#select-a-torus-and-character-parameters) | Integral character and point lattices with Frobenius relations                                                                       | Use the paired coordinates in the given basis. At a fixed field, Smith factors give the finite moduli.                                                                                                                                                                                                              |
| [GL and GU](type-a-character-values.md)                                              | `generalLinearCharacterExpression`, `unitaryCharacterExpression`                                                                     | Primary orbits and partitions. Use the split or unitary class types and supply the dual spectrum.                                                                                                                                                                                                                   |
| [SL, SU and their projective images](type-a-character-values.md)                     | `specialLinearCharacterExpression`, `specialUnitaryCharacterExpression`                                                              | Retain the determinant or Hermitian reference, self-twist order and constituent. Apply central descent for PSL or PSU.                                                                                                                                                                                              |
| PGL, PGU and [intermediate central quotients](central-descent.md)                    | Projective linear and unitary expressions, or `intermediateTypeAPresentation(datum).catalog`                                         | The latter constructs both sides from a branch and decorated orbit shapes. It includes the determinant fibre, twist orbits and nonlifting classes.                                                                                                                                                                  |
| [Sp, GSp, PSp, PGSp](symplectic-character-formulas.md)                               | `symplecticCharacterExpression` and the involution-series selector                                                                   | [Generated spectra and scalar descent](ordinary-selection.md#symplectic-similitudes-and-central-quotients) with ordered symbols. PSp retains Sp marks modulo negation. PGSp uses both odd multiplier cosets and simultaneous similitude fusion.                                                                     |
| [Orthogonal plane](orthogonal-plane.md)                                              | `orthogonalPlaneCatalog`                                                                                                             | Choose split or nonsplit, the group and the residue modulo four where required. Pair torus digits and retain the extension sign. Distinguish PSO and PGO from the finite images of SO and O.                                                                                                                        |
| [SO and O](orthogonal-character-values.md), both forms                               | `orthogonalCharacterExpression`, [outer traces](outer-orthogonal-traces.md) and image descent                                        | [Select a vector frame](ordinary-selection.md#orthogonal-frames-and-scalar-descent) from dimension three on. Choose symbols, discriminants, orientations and graph signs. Odd dimension at two uses the polar map from Sp.                                                                                          |
| [GO, GSO, PSO and PGO](orthogonal-similitudes.md)                                    | `gsoCharacterExpression`, `goCharacterExpression`, `projectiveOrthogonalCharacterExpression`, `pgoCharacterExpression`               | In even dimension the selector generates both odd-field multiplier cosets. PSO and PGO use rational similitude lifts and solve the scalar congruence. At two the scalar root is unique.                                                                                                                             |
| [Full even-dimensional isometries in characteristic two](even-outer-classes.md)      | `evenOrthogonalFullClassTypes` and `evenOrthogonalSimilitudeCharacterExpression`                                                     | Both Dickson components, full isometries and scalar variants. Keep the native rational labels on a twisted D return.                                                                                                                                                                                                |
| [Spin, GSpin, Ω and PΩ](spin-assembly.md)                                            | `vectorSpinCharacterExpression`, `faithfulGSpinCharacterExpression`, `faithfulSpinPacketExpression` and `signedSpinPacketExpression` | Odd-field [row](spin-character-catalog.md) and [class](spin-class-catalog.md) families for Spin and its images. Supply the lift, ordered spectrum and local comparisons. The [GSpin selector](ordinary-selection.md#general-spin) enumerates norm twists and both spinor norms. At two use the compatible SO frame. |
| [Regular Spin embedding](spin-assembly.md#regular-embeddings)                        | `regularSpinExpression`                                                                                                              | The [regular selector](ordinary-selection.md#two-centre-regular-spin) derives the route, torus multiplicities, induction subgroup and central phases. Use the native expression for an externally marked projection.                                                                                                |
| [Both half-spin quotients](half-spin-classes.md)                                     | `halfSpinFamilies`, image expressions and the [quotient-torus formula](spin-character-catalog.md#symbolic-quotient-tori)             | Separate the finite Spin image from both cosets of the rational quotient. Supply the volume kernel, diagonal comparison and independent Levi obstruction. At two use the induced SO identification.                                                                                                                 |
| [Triality](triality-character-values.md)                                             | Series expressions on `trialityJordanClass` and owned tori, `trialityCentralTransport(group).expression(row)`                        | Both graph orientations and regular embeddings. The selector generates the dual series and rational labels. The centralizer of the square separates the exceptional pair.                                                                                                                                           |

The [classical API reference](coverage.md#remaining-classical-ordinary-character-scope)
lists individual constructors and the [intermediate type A example](coverage.md#select-a-row-and-class-before-choosing-the-field)
builds an ordered value with $q$ free. Even at a fixed root type, the
integral lattice and the embedding of the centre affect which rows exist.

## Exceptional groups

For the catalog routes below choose a row and a compatible column, then
call `row.expression(column, options)` where options are supported, or
`row.expression(column)`. Keep the domain and its conditions with the
expression. A uniform projection alone can omit whole character differences.

| Group                                            | Ordinary row and class families               | Branch or comparison                                                                                                                                                                     |
| ------------------------------------------------ | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [G₂](g2-character-values.md)                     | `splitG2Catalog`                              | Characteristic case and residue modulo three. Include the mixed quadratic and cubic marks.                                                                                               |
| [²G₂](ree-g2.md)                                 | `reeG2Catalog`                                | Parity and torus starts, with the full fixed group at 3.                                                                                                                                 |
| [²B₂](suzuki.md)                                 | `suzukiCatalog`                               | Both exponent parities, including the full fixed group at 2. Use the two inverse regular marks and paired cyclic digits on the three tori.                                               |
| [F₄](f4-semisimple.md#ordinary-character-values) | `splitF4OrdinaryCatalog`                      | Retain the signed Levi comparisons, flag, component generators and spin lifts. `splitF4Catalog` gives the underlying semisimple domains.                                                 |
| [²F₄](ree-f4.md)                                 | `reeF4Catalog`                                | Both parity branches. `reeF4Boundary()` gives fixed-field values for the full group at 2 and for its Tits subgroup separately.                                                           |
| [E₆ and ²E₆](e6-odd.md)                          | `adjointE6JordanCatalog`, `cubicE6Catalog`    | Graph form, characteristic and residue modulo three. The [central forms](e6-cubic-even.md) include the simple image, algebraic cover and regular embedding.                              |
| [E₇](e7-even.md)                                 | `evenE7Catalog`, [`oddE7Catalog`](e7-odd.md)  | The selector covers all four forms in both characteristics. At two the regular group has an independent split scalar. An odd fused class provides `family.column()` and a separate lift. |
| [E₈](e8-odd.md)                                  | [`evenE8Catalog`](e8-even.md), `oddE8Catalog` | Powers of two use the residue modulo 15. Odd fields use the residue modulo 60. Keep the actual embedded returns and component exponents.                                                 |

## What a caller can share

Start with [the symbolic selector](ordinary-selection.md). Call
`ordinarySelectionGroups()` for the menu and
`ordinaryCharacterSelector(group)` for the pages of rows, classes and
formula terms. It covers [rational tori](ordinary-selection.md#rational-tori)
and split and unitary type A, including finite projective images,
rational adjoints and intermediate central presentations. It also covers
Sp, GSp, PSp, PGSp, the orthogonal planes, SO, O, GSO, GO, their finite
projective images and rational quotients in both characteristics,
[Spin, Ω and PΩ](ordinary-selection.md#spin-coordinates-and-comparison-marks),
[both half-spin images and full quotients](ordinary-selection.md#half-spin-images-and-rational-quotients),
[triality with central tori](ordinary-selection.md#triality-and-central-tori),
Suzuki, G₂, ²G₂, F₄, ²F₄, the Tits group, E₆,
²E₆, E₇ in characteristic two, [all four odd E₇ forms](ordinary-selection.md#odd-e₇-and-fused-classes) and E₈.
The routes above give the native constructors, including those
for groups outside this menu. `unipotentCharacterValues` takes symplectic
inputs. The [generic class,
Green and ICC providers](unipotent-data.md#coverage-matrix) have a
different scope. For E₆ through E₈ use the dedicated catalogs and
Green functions. The ²B₂ and ²G₂ catalogs also supply their own local data.

For a browser client, keep the following operations separate.

1. Select a family and retain its field conditions, orbit relations,
   excluded coincidences, multiplicity and choice of chart. A family
   empty at a small field gives no input there.
2. Collect the row and class marks separately, including the reference
   for any transport. A missing comparison may leave two possible
   values. Represent that choice explicitly.
3. Build the ordinary expression. For exceptional catalogs iterate
   `terms` for coefficients and torus phases. `polynomialValue` resolves
   phases at an admitted point and `specialize` evaluates the coefficients
   too. Classical expressions have family-specific conditions and
   specialization signatures.
4. Construct a large catalog in a worker. Keep it there with its
   iterators and evaluators. The selector pages E₈ by chamber and
   delays Green data until evaluation. Iterate large torus sums in
   batches. The selector's messages preserve integers and rational
   coefficients as exact strings where needed for JSON.

## Keeping central phases and signs symbolic

- In a [regular embedding](spin-assembly.md#regular-embeddings) or
  [triality product](central-descent.md#triality-with-a-central-torus),
  retain the chart $N/d=(qF-I)^{-1}$. Supply the integral weight and
  point digits in that chart at specialization. A uniform row carries
  both ambient charts and its root conditions. On a stable half-spin
  extension keep the volume kernel and the sign of the square root.
- For [later exterior lines](mixed-spin.md#later-primitive-signs)
  the selector constructs the marked subgroup. The packet records the
  ordinary and signed comparison polynomials. Evaluate divisibility
  or algebraic integrality at the selected field. Keep each chain in its
  original position, including chains of equal length.

## What the formulas and checks establish

The reviews in `docs/classical-theory/scope.md` and
`papers/exceptional/e8-good/scope.md` treat ordinary values at **specified
rational labels**. They identify no unknown ordinary coefficient on the
marked domains they describe. Three distinct checks apply to the software.

1. **Existence.** In `src/unipotent/class-functions/selection`, `Field.ts`
   fixes the branch and `Multiplicity.ts` evaluates the orbit capacities and
   complete family count. The count is over the whole family. Individual
   digits still have to satisfy the chart exclusions, stabilizer conditions,
   congruences and identifications in the domain. In particular, an empty
   chart and a positive total count are compatible. The small-field cases
   in `ordinary-field-counts.test.ts` check selected boundaries, including
   the smallest Suzuki and Ree groups, PSU₃(2) and G₂(2).
   The same tests compare the complete D₂ count and degree-square
   polynomials with $\mathrm{SL}_2(q)^2$ and $\mathrm{SL}_2(q^2)$
   and their central images. At odd $q$, negation fixes exactly the
   trace-zero class of each factor. Burnside's lemma therefore gives
   $((q+4)^2+1)/2$ classes for the diagonal quotient in the split case.
2. **Selection and evaluation.** `Selection.ts` binds the two families to
   their native expression. For Spin, `spin/Catalog.ts` separates packets,
   covering sectors and quotient cosets. `exceptional/OddE7.ts` keeps the
   fused column and lift separate. A missing relative position can change
   an individual value. `nextComparison` reports the required data for a
   selected pair. Supplying a uniform projection or summing over a packet
   loses the ordered difference.
3. **Independent entries.** The following tests check more than counts,
   degrees or orthogonality. A comparison after choosing generators only
   fixes the labels relative to those generators.

| Family                                                                            | Checks and limits                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [E₆(2)](e6-adjoint-even.md#the-split-coxeter-torus-at-two)                        | `e6-coxeter-periods.test.ts` checks the twelve symbolic matrices, the triality coefficient, all 36 periods of the six order-91 classes against CTblLib 1.3.11 and all eight stored prime power maps. The thirteenth power needs a change of centralizer.                                                                                                                                              |
| [E₈(2)](e8-even.md)                                                               | `e8-green.test.ts` compares a 39 by 39 Fourier block to Chevie.jl and the 146 pure entries of Lübeck's smallest nontrivial character in order. `e8-catalog.test.ts` checks mixed centralizer and value pairs, including multisets for ambiguous labels. `ordinary-selection.test.ts` checks individual anchors and Steinberg polynomials. The available external character comparison covers one row. |
| [E₇ at two](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/E72.html?LANG=en) | `ordinary-exceptional-centres.test.ts` checks the four constituent degrees in the E₆ parabolic permutation character, the generic index, and their sum on the three regular order-91 classes and nine regular classes of the torus of order 171. The 56 weights give independent sums of 2 and 0. The test does not identify four individual rows in an external table.                               |
| [Triality](triality-character-values.md)                                          | `triality-labels.test.ts` and `triality-ordinary-toral.test.ts` combine generic coefficients, marked ATLAS words, power maps and selected CTblLib rows at elements of orders 13 and 28. Arbitrary torus generators still need a pairing convention.                                                                                                                                                   |
| [Central covers](e6-cubic-even.md)                                                | `e6-cubic-values.test.ts` compares ordered pure triples and mixed differences with the projective sectors of ²E₆(2). `ordinary-spin-embeddings.test.ts` checks four graph rows against O₈⁺(3). `ordinary-gspin.test.ts` checks GL₂ and GL₂ product principal series including the mixed order-four column. Degree totals alone do not determine extension signs.                                      |

For the [SO₅ cuspidal row](orthogonal-character-values.md#fixing-the-two-so₅-labels),
`ordinary-spin-selection.test.ts` checks the ordered polynomials
$(q\sigma-\epsilon)/2$ on both spinor norms and in all four odd
residues against the parabolic restriction of Himstedt and Noeske.

In characteristic two, `ordinary-gspin.test.ts` follows the
[ordered mixed D₅ columns](orthogonal-character-values.md#ordering-the-two-so10-columns)
through Spin and both central embeddings. Geck's twisted D₄
normalization fixes the signs of the $q^2/2$ coefficients. The split
singleton disappears at $q=2$. At $q=4$ the scalar and the
two-centre coordinates give different third roots of unity.

For the faithful residual three-space, `ordinary-spin-residual.test.ts`
checks both lifts over $(3),(2,2)$ in each odd residue modulo eight.
At three the eight Spin₇ rows of degrees 560, 1456, 13104 and 15120
match CTblLib 1.3.11, `ctoorth1.tbl`, projective rows 3, 2, 5, 6, 19,
20, 22 and 23 of `O7(3)` on columns 38, 39, 47, 48, 28, 29 and 32.
One choice of generators and lifts serves for the entire block.
Columns 69 and 71 of `2.O7(3)` square to 39 and 41, over 28 and 29.
The same test checks the scaled empty end in D₅ and the unequal
return on both half-spin lattices in D₄ using the symbolic formulas.

For the mixed primitive $(d,k)=(3,1)$ in Ω₁₁, `ordinary-spin-frames.test.ts`
checks the lower signed terms and the ordinary sum on the starting
class, then applies the algebraic integrality test in all four
branches. This checks the construction within the chosen chain
frame. It does not identify externally numbered Ω₁₁ rows.
For marked transports, `ordinary-regular-trace.test.ts` compares the
degree-ten pair of Ω₅(3) with rows 5 and 6 of CTblLib 1.3.11,
`U4(2)`, on the two order-twelve classes with centralizer 12.
`ordinary-half-spin.test.ts` computes the nonlifting degree-40950
extensions from the two-cycle over the quadratic field. The positive
extensions at 3 give the pair $7,-11$ on columns 96 and 97 of
`O8+(3).2_1`. The values swap between the two columns. The checks retain
the external row and column swaps. The test also checks the symbolic
sum $-(q+1)$ and difference $q^2(q-1)$ in the chosen orientation.
On the exchanged fixed spaces the same test compares the two
extensions on $(2,2)$ and $(3,1)$ with columns 94, 95, 98 and 99
of that table, allowing the external pair labels to swap. Their
values are $\pm q(q^2+1)/2$ on $(2,2)$ and $\pm q$ on the nonsquare
branch of $(3,1)$. The square branch vanishes by its stabilizer.
For the two proper ends of the very-even partition $(4,4)$,
`ordinary-spin-embeddings.test.ts` checks the sum $q^2$ and the
difference $q^3$ (second value minus first on each active diagonal
block's first row). At three the four degree-23400 rows agree on all
six order-nine columns of centralizer 2916 with CTblLib 1.3.11,
`ctoorth2.tbl`, `O8+(3)`, rows 30, 31, 33 and 34 and columns 58–63,
up to simultaneous choices of the triality and spinor labels.
The same row ordering gives the order-twelve entries on columns
78, 81, 79 and 82. Only the extending end keeps the two spinor
translates separate on the half-spin image. A separate check on the
faithful Spin rows compares the order-four phases and both central
translates symbolically in every odd residue modulo eight.
`graph-spin-green.test.ts` compares both flag polynomials with the
split-cycle entries in both faithful Chevie.jl systems on $(3,2,2,1)$,
$(3,2,2,2,2,1)$ and $(7,5,3,1)$.

## Intrinsic labels, external comparisons and validation limits

1. The [matrix comparisons](ordinary-selection.md#matrix-comparisons)
   compute primitive forms, spinor norms, maximal families, linear and
   Hermitian determinant signs and Clifford translates in specified
   frames. The selector constructs proper transporters from compatible
   Jordan pairs with a unique spinor sign. Returned regular factors,
   diagonal comparisons and [the F₄ involution columns](ordinary-selection.md#exceptional-torus-parameters)
   accept primary data. [Maximal two-plane flags](ordinary-selection.md#maximal-two-plane-flags)
   and completions with a triangular seed use the ordered chain
   frame directly, including on the quadratic return. An external
   maximal frame can instead use one operator, as for the Spin₉
   split marks. [Returning planes](ordinary-selection.md#returning-planes)
   have common cut origins, automatic end signs and regular traces
   in the ordered residual frame. Mixed vector rows
   also use the [chain subgroup](mixed-spin.md#later-primitive-signs).
   Faithful unequal D pairs carry their [native diagonal index](spin-assembly.md#matching-unequal-nonsquare-returns).
   On a nonlifting half-spin class the [staircase comparison](half-spin.md#transporting-a-staircase)
   uses the killed volumes of the class and the calibrated residual
   quotient. The ordered frame leaves the class spinor and lift as
   rational labels modulo their joint stabilizer.
   For [two active E₇ triples](e7-odd.md#two-active-triples) the
   full quadratic mark determines the comparison. The [central action
   on simple-image lifts](e7-odd.md#rational-class-families) is also
   computed. The [fourth-order systems](e7-odd.md#primitive-order-four-differences)
   use a common staircase ordering in each sector. Comparing an
   external frame still requires its sign at the designated reference.
   A choice of primitive root, additive character or external generator
   fixes a convention.
2. The independent entry checks above cover selected small fields,
   nonuniform terms and nonlifting entries. There is no independent
   table comparison for every orbit, field and extension convention.
   Equal row and class totals leave room for missing
   or duplicated labels. A full matrix recognizer and external row
   numbering additionally require reference representatives and anchors.

The [remaining CHEVIE APIs](coverage.md#remaining-gaps) have separate
dependencies. Examples include further generalized and two-variable Green functions,
coupled central products, normalizers beyond bounded enumeration and
general Hecke representations and W-graphs. The [left-cell quotients](hecke-cells.md)
are available on the positive-weight finite enumeration domain.
