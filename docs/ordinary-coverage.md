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

## Choosing the group and the inputs

| Group                                                                                | Route before choosing the field                                                                                                      | Families and remaining inputs                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Rational tori](symbolic-deligne-lusztig.md#select-a-torus-and-character-parameters) | Integral character and point lattices with Frobenius relations                                                                       | Use the paired coordinates in the given basis. At a fixed field, Smith factors give the finite moduli.                                                                                                                                               |
| [GL and GU](type-a-character-values.md)                                              | `generalLinearCharacterExpression`, `unitaryCharacterExpression`                                                                     | Primary orbits and partitions. Use the split or unitary class types and supply the dual spectrum.                                                                                                                                                    |
| [SL, SU and their projective images](type-a-character-values.md)                     | `specialLinearCharacterExpression`, `specialUnitaryCharacterExpression`                                                              | Retain the determinant or Hermitian reference, self-twist order and constituent. Apply central descent for PSL or PSU.                                                                                                                               |
| PGL, PGU and [intermediate central quotients](central-descent.md)                    | Projective linear and unitary expressions, or `intermediateTypeAPresentation(datum).catalog`                                         | The latter constructs both sides from a branch and decorated orbit shapes. It includes the determinant fibre, twist orbits and nonlifting classes.                                                                                                   |
| [Sp, GSp, PSp, PGSp](symplectic-character-formulas.md)                               | `symplecticCharacterExpression` and the involution-series selector                                                                   | [Generated spectra and scalar descent](ordinary-selection.md#symplectic-similitudes-and-central-quotients) with ordered symbols. PSp retains Sp marks modulo negation. PGSp uses both odd multiplier cosets and simultaneous similitude fusion.      |
| [Orthogonal plane](orthogonal-plane.md)                                              | `orthogonalPlaneCatalog`                                                                                                             | Choose split or nonsplit, the group and the residue modulo four where required. Pair torus digits and retain the extension sign. Distinguish PSO and PGO from the finite images of SO and O.                                                         |
| [SO and O](orthogonal-character-values.md), both forms                               | `orthogonalCharacterExpression`, [outer traces](outer-orthogonal-traces.md) and image descent                                        | [Select a vector frame](ordinary-selection.md#orthogonal-frames-and-scalar-descent) from dimension three on. Choose symbols, discriminants, orientations and graph signs. Odd dimension at two uses the polar map from Sp.                           |
| [GO, GSO, PSO and PGO](orthogonal-similitudes.md)                                    | `gsoCharacterExpression`, `goCharacterExpression`, `projectiveOrthogonalCharacterExpression`, `pgoCharacterExpression`               | In even dimension the selector generates both odd-field multiplier cosets. PSO and PGO use rational similitude lifts and solve the scalar congruence. At two the scalar root is unique.                                                              |
| [Full even-dimensional isometries in characteristic two](even-outer-classes.md)      | `evenOrthogonalFullClassTypes` and `evenOrthogonalSimilitudeCharacterExpression`                                                     | Both Dickson components, full isometries and scalar variants. Keep the native rational labels on a twisted D return.                                                                                                                                 |
| [Spin, GSpin, Ω and PΩ](spin-assembly.md)                                            | `vectorSpinCharacterExpression`, `faithfulGSpinCharacterExpression`, `faithfulSpinPacketExpression` and `signedSpinPacketExpression` | Odd-field [row](spin-character-catalog.md) and [class](spin-class-catalog.md) families for Spin and its images. Supply the lift, ordered spectrum and local comparisons. GSpin uses the supplied norm and twist. At two use the compatible SO frame. |
| [Regular Spin embedding](spin-assembly.md#regular-embeddings)                        | `regularSpinExpression`                                                                                                              | Choose the vector, individual uniform or induced route. Supply full torus data on the uniform route and keep both central generators for induction.                                                                                                  |
| [Both half-spin quotients](half-spin-classes.md)                                     | `halfSpinFamilies`, image expressions and the [quotient-torus formula](spin-character-catalog.md#symbolic-quotient-tori)             | Separate the finite Spin image from both cosets of the rational quotient. Supply the volume kernel, diagonal comparison and independent Levi obstruction. At two use the induced SO identification.                                                  |
| [Triality](triality-character-values.md)                                             | Series expressions on `trialityJordanClass` and owned tori, `trialityCentralTransport(group).expression(row)`                        | Both graph orientations and regular embeddings. The selector generates the dual series and rational labels. The centralizer of the square separates the exceptional pair.                                                                            |

The [classical API reference](coverage.md#remaining-classical-ordinary-character-scope)
lists individual constructors and the [intermediate type A example](coverage.md#select-a-row-and-class-before-choosing-the-field)
builds an ordered value with $q$ free. Even at a fixed root type, the
integral lattice and the embedding of the centre affect which rows exist.

## Exceptional groups

For the catalog routes below choose a row and a compatible column, then
call `row.expression(column, options)` where options are supported, or
`row.expression(column)`. Keep the domain and its conditions with the
expression. A uniform projection alone can omit whole character differences.

| Group                                            | Ordinary row and class families               | Branch or comparison                                                                                                                                                                                            |
| ------------------------------------------------ | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [G₂](g2-character-values.md)                     | `splitG2Catalog`                              | Characteristic case and residue modulo three. Include the mixed quadratic and cubic marks.                                                                                                                      |
| [²G₂](ree-g2.md)                                 | `reeG2Catalog`                                | Parity and torus starts, with the full fixed group at 3.                                                                                                                                                        |
| [²B₂](suzuki.md)                                 | `suzukiCatalog`                               | Both exponent parities, including the full fixed group at 2. Use the two inverse regular marks and paired cyclic digits on the three tori.                                                                      |
| [F₄](f4-semisimple.md#ordinary-character-values) | `splitF4OrdinaryCatalog`                      | Retain the signed Levi comparisons, flag, component generators and spin lifts. `splitF4Catalog` gives the underlying semisimple domains.                                                                        |
| [²F₄](ree-f4.md)                                 | `reeF4Catalog`                                | Both parity branches. `reeF4Boundary()` gives fixed-field values for the full group at 2 and for its Tits subgroup separately.                                                                                  |
| [E₆ and ²E₆](e6-odd.md)                          | `adjointE6JordanCatalog`, `cubicE6Catalog`    | Graph form, characteristic and residue modulo three. The [central forms](e6-cubic-even.md) include the simple image, algebraic cover and regular embedding.                                                     |
| [E₇](e7-even.md)                                 | `evenE7Catalog`, [`oddE7Catalog`](e7-odd.md)  | At two both isogenies have the same finite points. In odd characteristic choose one of four forms. A fused class provides `family.column()` and a separate lift. An ordered split can require comparison marks. |
| [E₈](e8-odd.md)                                  | [`evenE8Catalog`](e8-even.md), `oddE8Catalog` | Powers of two use the residue modulo 15. Odd fields use the residue modulo 60. Keep the actual embedded returns and component exponents.                                                                        |

## What a caller can share

Start with [the symbolic selector](ordinary-selection.md). Call
`ordinarySelectionGroups()` for the menu and
`ordinaryCharacterSelector(group)` for the pages of rows, classes and
formula terms. It covers split and unitary type A, including finite projective images,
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
  pass the marked subgroup at construction. The packet records the
  ordinary and signed comparison polynomials. Evaluate divisibility
  or algebraic integrality at the selected field. Keep each chain in its
  original position, including chains of equal length.

## Bounded gaps

- **Central presentations.** The [native routes](ordinary-selection.md#remaining-inputs)
  take the GSpin norm and twist or the two-centre regular Spin lattice
  directly. A client that also needs a menu for these inputs must
  supply a presentation and coordinate choices. Triality includes
  based lattices and additional central tori in the selector.
- **Recognition.** A raw matrix needs a primary decomposition and a
  comparison of its rational forms, flags or component cocycles with
  the chosen references. External numbering also needs generator
  anchors. A simultaneous permutation can preserve degrees, lengths
  and orthogonality.

The mathematical scope review in `papers/exceptional/e8-good/scope.md`
in the source tree identifies no unknown ordinary coefficient on its
specified marked domains. The gaps above concern software and input
conversion. The tests compare symbolic polynomials, published entries
and selected finite tables. A degree or mass check alone does not verify
the individual ordinary entries.
