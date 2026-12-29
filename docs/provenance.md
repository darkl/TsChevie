# Provenance and transplant decisions

The target MIT license and Elad Zelingher's copyright notice are preserved.
Only original code and attributed MIT adaptations are included. GPL-covered
translations and material without established per-file provenance are excluded.

| Material                                                                                  | Evidence                                                                                                                                                                                                                                               | Decision                                                                                                          |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Original package, tests, CI, and integer algorithms in this repository                    | Written for this milestone from mathematical definitions                                                                                                                                                                                               | MIT under the target license                                                                                      |
| Root datum constructions and Green/unipotent conventions                                  | [Chevie.jl](https://github.com/jmichel7/Chevie.jl/tree/00aacd4d90da277a3ea1567802c254d94c052cc9), root MIT license, source notices                                                                                                                     | Adapt with upstream MIT license and individual credits retained                                                   |
| G2 character-sheaf table, Weyl characters, Springer correspondence, and S3 Fourier matrix | Chevie.jl `src/Ucl.jl`, `src/tbl/weylg2.jl`, and `src/Families.jl` at the pinned MIT revision; G2 source credits Meinolf Geck and Jean Michel                                                                                                          | Adapt small source tables with the MIT license and source credits preserved                                       |
| Type A intersection-cohomology factorization                                              | [GenLinearAlgebra.jl](https://github.com/jmichel7/GenLinearAlgebra.jl), version 0.1.5, MIT license                                                                                                                                                     | Preserve the upstream notice in `LICENSES/GenLinearAlgebra.jl.txt`                                                |
| Classical symbol, Springer and Fourier algorithms                                         | Chevie.jl `src/Symbols.jl`, `src/Families.jl`, `src/tbl/weylbc.jl` and `src/tbl/weyld.jl`, pinned MIT revision; B/C source notice Jean Michel & Goetz Pfeiffer (C) 1994-2012; D source notice (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001 | Adapt with source notices preserved                                                                               |
| Partition-tuple ordering                                                                  | [Combinat.jl](https://github.com/jmichel7/Combinat.jl), version 0.1.6, verified MIT license                                                                                                                                                            | Adapt the rank-generic enumeration; preserve `LICENSES/Combinat.jl.txt`                                           |
| PyCox translations                                                                        | [Upstream PyCox](https://github.com/geckmf/PyCox/blob/main/chv1r6180.py) carries GPL-3.0-or-later                                                                                                                                                      | No transplant into this MIT package                                                                               |
| Legacy extensions, generated tables, and fixture collections                              | Mixed upstream origins without established per-file licensing                                                                                                                                                                                          | Deferred pending per-file provenance; none bundled                                                                |
| GAP3/CHEVIE                                                                               | [gap3-jm](https://github.com/jmichel7/gap3-jm/tree/64365f30757f5374c86511b377d7d98eb15c1e02)                                                                                                                                                           | Run externally for comparison; selected exact ordinary entries stored as regression fixtures                      |
| New regression expectations                                                               | Small mathematical identities and hand-specified examples; G2 formulas attributed to the MIT upstream Ucl tables                                                                                                                                       | Original test harnesses and attributed MIT expectations; no existing fixture collections copied                   |
| Live oracle outputs                                                                       | Generated by explicit pinned Julia reference jobs                                                                                                                                                                                                      | Exact attributed A, B/C/D and G2 fixtures are committed under `test/`; full revision and conventions are retained |

Chevie.jl's MIT license is reproduced in `LICENSES/Chevie.jl.txt`. The adapted
constructors are based on `src/Cosets.jl`; lattice conventions and formulas on
`src/Rootdata.jl`, `src/Weyl.jl`, and `src/PermRoot.jl`; Green/value conventions
on `src/Ucl.jl`, `src/tbl/weyla.jl`, `src/tbl/weylg2.jl`, and `src/Families.jl`.
The G2 implementation derives complete Green and unipotent matrices from the
small attributed character-sheaf and Fourier tables. Separate attributed oracle
fixtures validate the implementation and are excluded from the runtime npm package. Upstream code remains
outside this repository except the attributed adaptations. See [coverage.md](coverage.md)
for what was verified and what remains unimplemented.

Semisimple torus and centralizer conventions follow `src/Semisimple.jl`,
with fundamental-group and lattice actions from `src/Rootdata.jl` and
`src/PermRoot.jl`, at the public MIT
[Chevie.jl pin](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The implementation adapts the affine-alcove/fundamental-group reduction and
reuses the embedded paired-root subsystem construction. Original Smith
quotient code supplies generators in the actual cocharacter lattice, including
coupled central quotients. Complete exact outputs are attributed in
`semisimple-elements.json`, with per-file hashes and explicit regeneration in
the [oracle guide](oracles.md#semisimple-elements). The native component
complement is compared by its full ambient matrix action.

Rational semisimple splitting follows native semisimple centralizers,
`Frobenius` and `generic_order` at the same public MIT pin. Component
cocycles are classified by the standard b⁻¹aF(b) action; the runtime uses
the abelian coboundary quotient. Connected orders combine invariant degrees
with the full character-lattice determinant. The independent PGL₃ fixtures
are generated by original finite-field commutation-space calculations,
with explicit companion matrices, Galois actions and unit counts. See
[oracle methodology](oracles.md#rational-semisimple-splitting) for both
provenance records and exact regeneration commands.

Finite-field semisimple enumeration reuses the rational maximal-torus
forms, integral Smith transformations and given-orbit descent. Its separate
oracles are original finite-field matrix-conjugacy and characteristic-polynomial
calculations, with recorded primitive field bases and exact spectral identities.
They include full scalar stabilizers in projective centralizers. See the
[enumeration oracle guide](oracles.md#finite-field-semisimple-enumeration)
for the independent construction and public CHEVIE torus-structure control.

Mixed Jordan classes use original component-orbit and connected central-torus
quotient code, composed with the existing attributed semisimple and unipotent
providers. The independent fixtures are generated from original finite-matrix
conjugacy and cyclic block-normalizer calculations under this repository's MIT
license. They reuse finite-field arithmetic from the independent enumeration
fixtures and contain no copied character table or external fixture collection.
See the [mixed-class oracle guide](oracles.md#mixed-jordan-classes).

Rational torus matching composes the existing Smith lattice, point-orbit and
attributed positive-base component descent with an original connected-cocycle
membership test. Its independent fixtures enumerate finite-field eigenvalue
cycles and symmetric-group transports modulo the connected eigenvalue stabilizer.
They retain each scalar-shift component label and exact full torus action;
see the [torus-intersection oracle guide](oracles.md#rational-torus-intersections).

Split coupled central-torus values reuse the existing attributed quotient
providers. The additional exact fixtures are original rank-one flag counts,
S₃ ordinary Springer transforms and tensor products under this repository’s
MIT license. They include no external table transcription; see the
[coupled-centralizer oracle guide](oracles.md#split-coupled-central-torus-values).

Embedded reflection subcosets follow `src/Cosets.jl` and the positive-subsystem
conventions of `src/Weyl.jl` at the public MIT
[Chevie.jl pin](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The root closure is computed from the paired reflection formula; canonical
simple roots are extracted by positive-root subtraction. The attributed
`subspets.json` oracle stores complete integral matrices and inclusion maps,
with its source-file hashes and regeneration procedure in the
[oracle guide](oracles.md#reflection-subcosets).

Rational-form enumeration follows `twisting_elements` and `twistings` in
the same pinned `src/Cosets.jl`. The implementation uses the positive-base
stabilizer as the normalizer quotient and computes its twisted conjugacy
orbits on ambient root permutations. Native fixture generation supplies the
independent quotient classes and preserves their original representatives;
both sides use the documented shortlex choice for exact matrix comparison.

The indexed `rationalTwistings` catalog shares the normalizer's parabolic
category and root-set Schreier traversal for exact transport. It enumerates
the based quotient rather than the ambient Weyl group. Empty-subsystem
catalogs reuse native Weyl coset axes and preserve their original column
labels instead of reordering them by shortlex. The
[guide](rational-twistings.md) proves the quotient equivalence, transporter
independence and full-lattice order formula and states each computation bound.

The G2 negative-residue Frobenius trace follows the GreenTable documentation in
MIT Chevie.jl `src/Ucl.jl` at the pinned revision. The live oracle identifies the
cuspidal Springer row through upstream metadata and applies its documented sign
before the upstream Fourier contribution. Both residues retain upstream rational
class labels; exact reference outputs are preserved in attributed test fixtures.

The characteristic-2 G2 provider reuses the attributed character-sheaf data and
adds the regular C₂ class expansion and cuspidal row from the pinned MIT source.
Its Springer series select the source Fourier rows for G2[1] and G2[-1]. The
subregular negative-residue trace follows `src/Ucl.jl`; the live comparison applies
that trace before the upstream Fourier contribution and retains the regular C₂
normalization. Complete small q=2,4 regression tables are attributed to the same
MIT source. Exact symbolic and numeric outputs are retained as attributed test fixtures.

The characteristic-3 G2 provider adapts the small sparse character-sheaf data,
class data, and Springer conventions of the same pinned MIT Chevie.jl. It derives
the full Green and unipotent tables with the shared Weyl characters and Fourier
matrix. The source C₃ generator and Harish-Chandra ordering are preserved. Its
notice and complete upstream MIT license are retained. The small q=3 regression
matrices follow `src/Ucl.jl` and `src/tbl/weylg2.jl`. Exact live reference outputs are retained as attributed test fixtures, with
canonical Q(ζ₃) coefficients and full source metadata.

The Q(ζ₃) scalar and Laurent arithmetic is an original implementation of the
relation ζ₃²+ζ₃+1=0, using the existing exact rational type. Its live oracle runs
[CyclotomicNumbers.jl](https://github.com/jmichel7/CyclotomicNumbers.jl) and
[LaurentPolynomials.jl](https://github.com/jmichel7/LaurentPolynomials.jl) through the pinned public
Chevie.jl environment; no implementation source from those libraries is
transplanted. The characteristic-3 reference coordinates verify the coefficient
representation and all checked specializations.

The shared Green kernel implements exact finite-field interpolation, CRT,
rational reconstruction and a coefficient-height identity certificate from
mathematical definitions. It uses the MIT upstream block-factorization and
normalization conventions; no GPL implementation is transplanted. B/C source
notices and the Combinat.jl MIT license are preserved. Committed A, B/C/D and G2 oracle
fixtures are generated from the pinned MIT Chevie.jl, retain its attribution,
and are test data rather than implementation tables. The provider computes
arbitrary ranks from symbols and partitions.

The type D provider adapts the even signed-character restriction formulas,
even-defect Springer symbols, periodic symbol indices and very-even class
conventions from the same pinned MIT Chevie.jl. Its source notices are retained.
It supplies data to the existing shared Green factorization and classical table
assembly. The complete D4–D8 and conformal orthogonal oracle fixtures are generated
by the explicit `scripts/oracles/classical-d.jl` job; they are excluded from
the runtime package. No fixed-rank character or value tables are implementation inputs.

The higher B₆/C₇ fixtures are generated separately by
`scripts/oracles/classical-bc-higher.jl` from the public
[darkl/Chevie.jl fork at a0a6890387c924be4e12cf6857c9ede87456be10](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The fork retains the upstream MIT license and B/C source notices. Its revision,
public source URL, exact coefficient basis and conventions are recorded in
`classical-bc-higher.json`. The 269 original upstream cases retain their source
pin and contents. No fork implementation code is transplanted in this increment.

Geometric type A/C isogeny data follow the fork's attributed MIT `src/Ucl.jl`,
`src/tbl/weyla.jl` and `src/tbl/weylbc.jl`. The class fixtures preserve the same
source pin and notices. Type A uses the prime-to-characteristic center formula;
type C retains or quotients central characters in the existing rank-general
Springer algorithm. No form-specific value table is inferred from these records.

Classical characteristic-two metadata follows the same public fork's MIT
`src/Symbols.jl`, `src/tbl/weylbc.jl`, `src/tbl/weyld.jl` and `src/Ucl.jl`.
The rank-general implementation uses Lusztig–Spaltenstein symbols, partition
inversion and Spaltenstein's closure criterion; both B/C and D source notices
are retained. The 58-case exporter records exact component labels, central
phases, Levi indices, Springer correspondence and closure covers. A separate
two-case Spin⁻₁₀ reference fixture documents pending Frobenius-dependent
descent without asserting implementation parity or component-group structure.
Both fixtures retain the fork revision, license, parameters and conventions,
and neither is an implementation input or part of the runtime package.

Odd-characteristic SO and order-two D metadata use the same MIT symbol and
component-quotient conventions, plus `src/tbl/weyl2d.jl` preferred extensions,
retaining (C) Frank Luebeck 1994-2001. The finite component-character permutation
comes from the A1 x B2 central quotient; it is independent of ambient rank.
The 55-case parity fixture and separate ten-case Spin/half-spin inventory are
generated by `scripts/oracles/odd-orthogonal-classes.jl` at the same public fork
revision. Both retain exact integral inputs, source notices and conventions.
The independent Spin regular-component tests use the root lattice, Clifford
relations and the published regular-centralizer theorem cited in
[unipotent data](unipotent-data.md#independent-spin-component-check). No text or
tables from that paper are reproduced, and its mathematical statement does
not license or validate the discrepant source component model.

Odd-characteristic Spin and half-spin geometric records reuse those MIT
partition and closure algorithms. Their central-cover computation is implemented
from the Clifford relations and the mathematical support criterion in Lusztig,
_Character sheaves on disconnected groups, II_, §14.1, cited in
[unipotent data](unipotent-data.md#independent-spin-component-check).
No text or code from that paper is reproduced. The 51 field-parity records and
12 reference-only field contrasts are generated explicitly from the same pinned
public MIT fork by `scripts/oracles/spin-class-records.jl`. Raw component models
remain unchanged, including their documented disagreement with independent
cyclic-order-four calculations; unverified Springer and rational labels are not
published as implemented API data.

The component-center and rational-count extension is independently implemented
from the same Clifford relations and the F-twisted conjugacy definition. Its
64 exact field cases are generated from the pinned public MIT fork by
`scripts/oracles/spin-descent.jl`. The source center and count discrepancies
remain intact. Natural Clifford multiplication and full integral center
quotients provide separate regression expectations; reference labels and
unverified character tables remain outside the public class metadata.

Odd-characteristic Spin D values combine the existing MIT SO algorithms with
faithful Springer inputs following Chevie.jl `tbl/weyld.jl` (`LuSpin`) and
`Ucl.jl`; their notices are retained in the new modules and exporter. Component
character tables are implemented from Clifford relations and Lusztig §§14.1–14.5.
The regular component and Frobenius checks use the published theorem and the
actual integral center. No text, scans or tables from those papers are copied.
The exact value fixture records the pinned MIT local kernels, independently
corrected component characters and reference-only raw diagnostics separately;
see [Spin reconstruction](oracles.md#spin-value-reconstruction). Its labels and
coefficients are generated explicitly by the committed exporter.

Odd-dimensional Spin B uses the same shared Green computation, with faithful
Springer inputs following MIT `tbl/weylbc.jl` and the same Lusztig partition map.
The B/C Fourier inputs are shared with the existing SO provider. New fixtures
retain the full literal source value comparison after component-character
alignment, while raw component element orders remain separate diagnostics.
Independent Clifford regressions check Q₈ versus D₈ and inner Frobenius descent;
see [odd-dimensional Spin values](oracles.md#odd-dimensional-spin-values).

Split type A character degrees use an independent exact implementation of the
partition hook formula. Character labels, a/A-values, Harish–Chandra conventions
and singleton Fourier-family metadata follow the MIT Chevie.jl `Uch.jl`,
`Families.jl` and `tbl/weyla.jl` modules at the pinned public fork revision.
Their notices are retained in the provider and exporter. The thirty exact
fixtures are generated by `scripts/oracles/unipotent-characters-a.jl`, with
canonical coefficient serialization and separate input lattices for each form.

The odd-characteristic Sp value extension uses the same MIT classical Springer
and Green algorithms. Its half-integral normalization follows `XTable` in
Chevie.jl `src/Ucl.jl`; the rational Fourier assembly retains the source's zero
contribution for series with `hc=0`. The separate `classical-sp.json` oracle
records complete outputs from the public fork at
[a0a6890387c924be4e12cf6857c9ede87456be10](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10),
with its original license and notices. Exact real-quadratic arithmetic uses
rational field operations and square-factor normalization.

The Sp₂/SL₂ boundary reuses the attributed C₁ Springer kernel and type-A value
computation. Its class and row conventions are checked against the same pinned
MIT fork in `rank-one-values.json`, with full Sp₂/SL₂, PSp₂/PGL₂ and CSp₂/GL₂
controls in both column modes. No rank-one value table is stored in production.

Unitary value conventions follow the same pinned MIT fork's `src/Ucl.jl`,
`src/tbl/weyla.jl`, `src/tbl/weyl2a.jl` and `src/tbl/util.jl`. The latter data
retain Frank Luebeck & Jean Michel (C) 1992–2001 attribution. The implementation
reuses the existing type-A kernel, computes 2-core/2-quotient labels, and expands
cyclic component characters. General cyclotomic coefficients use the defining
identity x^n−1=∏\_{d|n}Φ_d(x) and exact polynomial reduction. Full source outputs
are recorded in `unitary-values.json`; production contains no unitary value tables.

Characteristic-two classical value assembly follows the same MIT fork's
`src/Ucl.jl`, `src/tbl/weylbc.jl` and `src/tbl/weyld.jl`. The existing common
Green kernel computes each Springer block; the providers supply the
almost-character association and the common assembly applies its Levi shift
before Fourier transformation. The 41-case exact fixture is generated by
`scripts/oracles/classical-characteristic-two.jl`, retaining the source pin,
notices, labels and conventions. Independent Sp₄(2) checks use binary linear
algebra, the action on odd quadratic forms, and Young permutation characters;
they reproduce no third-party table.

The triality provider adapts preferred Weyl-coset characters, fake degrees,
Fourier families and Springer restrictions from the public MIT fork's
`src/tbl/weyl3d4.jl` and `src/Ucl.jl`. It retains the Chevie Team, Frank Luebeck
and Jean Michel notices and uses the existing shared Green solver. Full
triality value fixtures are generated by `scripts/oracles/triality-values.jl`;
they are verification inputs, excluded from the runtime package. Independent
normalization regressions cite [Spaltenstein's §1 and Table 2](https://www.e-periodica.ch/cntmng?pid=com-001%3A1982%3A57%3A%3A42)
without distributing the article's text or scans.

Characteristic-two ²D₄/²D₅ unipotent fixtures are independent mathematical
reconstructions from the pinned MIT Chevie.jl ordinary Green/decomposition data
and [Geck's Proposition 3.9 / Hetz's Appendix Table 3](https://arxiv.org/abs/2403.02434v2).
The explicit exporter solves the full exact decomposition system and retains
literal symbols and rational/local-system labels. Lübeck's GPL-licensed OSCAR
`uni2D4.0` is a separate rank-four comparison source; none of its table data or
code is incorporated in the fixtures or runtime. See the
[reconstruction methodology](oracles.md#independent-characteristic-two-unipotent-values).

Half-spin value inputs adapt the same MIT `tbl/weyld.jl` and `Ucl.jl`
correspondence, with independent integral-lattice kernel selection and natural
Clifford quotient checks. Kernel-preserving D₄ twists use a paired-root
isomorphism to canonical SO⁻₈ with identical ambient Frobenius. Full fixtures
are generated by `scripts/oracles/half-spin-values.jl`; source element-order
discrepancies and direct noncanonical-path errors remain separate observations.
No runtime value tables are stored. The [half-spin methodology](oracles.md#half-spin-values)
records exact coefficient conventions, source alignment and verified scope.

The characteristic-two ²D₆/²D₇ and ²D₈ certificate fixtures use independent symbolic
normalization constructions using only the pinned MIT Green, Fourier and real Hecke inputs.
Their rank-parameterized exporter `scripts/oracles/even-twisted-d-higher.jl` uses the comparison-up-to-unit
result and the Hecke/Bruhat identity, with exact polynomial exclusion witnesses
and a canonical regular-class condition. It never uses unsupported Julia
unipotent values and contains no external ordinary-character-table data.
The [normalization guide](even-twisted-d-normalization.md) gives the proof,
conventions and rank boundary.

The rank-eight forcing chain is generated by `scripts/oracles/affine-sign-chain.jl`
from those exact inputs. Polynomial coefficient bounds and opposite trace pairs
supply the compact proof; no finite ordinary-character table or per-vector data
was transplanted. The existing rank-six/seven oracle records remain unchanged.

The elliptic comparison construction uses the same MIT Green, Fourier and
Hecke inputs. The closure and stabilizer arguments are mathematical
implementations of Lusztig–Xue, arXiv:1103.5172, Theorem 1.3, and Lusztig,
arXiv:1007.5040, Theorem 0.2, and arXiv:1003.0412, Sections 2.3, 4.4(b), 5.2.
No text or implementation from those papers is transplanted. The fixture
records the citations and exact input pin; its coefficient and rank verifier
uses independent BigInt arithmetic.

The split D₈ characteristic-two oracle profile applies the attributed
`chevie-jl-exact-x-table.patch` to a separate copy of the pinned MIT source.
The fixture records the patch and patched-source digests. Its row-transform
helper adapts `Ucl.jl` with the source notices retained. The regenerated D₆
record must match the earlier unpatched fixture in full; no existing oracle
record is replaced. The numeric flag product and machine-word wrap are
independent integer checks. See the
[D₈ oracle methodology](oracles.md#split-d₈-characteristic-two-oracle-repair).

Split type-A disconnected-center values reuse the same attributed MIT
`Ucl.jl`/`tbl/weyla.jl` conventions and common cyclic-component computation
as unitary A. The production code contains rank-general partition and character
formulas; the complete exact oracle matrices remain under `test/fixtures`.
The fixture records the public fork pin, exact-X overlay digest, notices and
literal label conventions; its shared exporter preserves the earlier SU₆ control.

Standalone unitary character metadata follows the pinned MIT fork's
`Uch.jl`, `tbl/weyl2a.jl`, `tbl/util.jl`, `Families.jl` and `Symbols.jl`, retaining
Frank Luebeck, Jean Michel and Goetz Pfeiffer notices. Generic/fake degrees
reuse the existing exact hook polynomials under Ennola substitution; 2-core
and 2-quotient algorithms determine series and labels. Complete attributed
oracle data remain test fixtures; production stores no fixed-rank tables.

Standalone split B/C character metadata follows the same pinned MIT
`Uch.jl`, `Symbols.jl`, `Families.jl` and `tbl/weylbc.jl` conventions, retaining
Jean Michel & Goetz Pfeiffer (C) 1994-2012. Its bipartition hook fake degrees
and exact family Fourier transform use rank-general formulas. The explicit
exporter retains the source labels and indices, with a documented canonical
family-block order. Complete exact generated records remain under `test/`.

Standalone split D character metadata follows MIT `Uch.jl`, `Symbols.jl`,
`Families.jl` and `tbl/weyld.jl` at the same pinned revision, retaining
(C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001. Signed-bipartition
fake degrees restrict through the exact `(1+q^rank)` coinvariant factor;
symbol Fourier blocks and the M-sharp family data are shared with B/C.
The committed test profile records periodic constituent indices, central
isogenies and full ambient Frobenius explicitly.

Standalone order-two D character metadata follows MIT `Uch.jl`, `Symbols.jl`,
`Families.jl` and `tbl/weyl2d.jl` at the same pinned revision, retaining
(C) Frank Luebeck 1994-2001. It reuses the established actual/almost symbols
and Fourier signs as sparse family blocks. Preferred fake degrees use exact
signed-bipartition subtraction through the `(1-q^rank)` coinvariant factor;
generic degrees use the common transposed family transform. Complete exact
oracle records, including oriented almost symbols and all integral inputs,
remain attributed test fixtures. Production code contains rank-general
constructions rather than fixed-rank character tables.

Standalone triality character metadata follows MIT `Uch.jl`, `Families.jl`
and `tbl/weyl3d4.jl` at the same pinned revision, retaining Copyright (C)
1994-2001 The Chevie Team; Frank Luebeck and Jean Michel. It reuses the
existing triality preferred fake degrees, character labels and Fourier matrix,
then applies the shared exact family transform. Actual G₂ induction parameters
and both cuspidal labels follow the source metadata. Exact generated records,
raw source parameters and complete integral inputs remain attributed fixtures
under `test/`; normal tests read these files without running Julia.

Split type-A ICC normalization follows MIT `Ucl.jl` at the same public
[Chevie.jl pin](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The TypeScript provider derives its transition and pairings from the existing
shared Green factors; it adds no stored production tables. Exact fixtures retain
the source's raw matrix orientation and notices, and an independent Weyl-character
sum checks the source pairing. The [ICC guide](icc.md) and
[oracle inventory](oracles.md#split-type-a-icc-matrices) record indexing,
normalization and explicit fixture regeneration.

Disconnected-center split-A ICC data follow MIT `Ucl.jl` and `tbl/weyla.jl` at
the same source pin. Primitive central phases, component-character indices and
Levi supports retain those conventions. The provider uses exact diagonal shifts
of cached relative Green factors, and the cyclic value assembly shares their
center and partition enumeration. Fixtures retain the source series ordering
and raw nonprincipal L normalization; the [ICC guide](icc.md) states the
full-group recovery factor explicitly. No fixed-rank production tables are
introduced.

Unitary ICC conventions follow MIT `Ucl.jl` and `tbl/weyl2a.jl` at the same
public pin, retaining Frank Luebeck and Jean Michel's 1992–2001 notices. The
provider applies preferred-extension Ennola signs to cached reduced Green
factors before support shifts. It selects stable central characters and pulls
back their component indices to the original geometric groups; it stores no
production tables. The explicit Julia exporter records both effective source
indices and geometric pullbacks through literal character tables, plus raw and
transported relative Frobenius. The [unitary ICC inventory](oracles.md#unitary-type-a-icc-matrices)
records the exact fixture scope and regeneration command.

Split B/C ICC conventions follow MIT `src/Ucl.jl` and `tbl/weylbc.jl` at the
same pinned public Chevie.jl revision. `SpringerICC.ts` derives normalized
matrices from the existing cached Springer Green factors; production contains
no fixed-rank tables. Spin B reuses the existing Lusztig partition correspondence
and Clifford component character model. Literal source indices and element-order
diagnostics remain distinct from the geometric pullback. The independent
Spin₁₅ Q₈ control checks the anticommuting-volume formula, while exact source
ICC matrices check the shared ordinary-character normalization. Notices and
MIT license text remain in `LICENSES/Chevie.jl.txt`; the
[B/C ICC oracle inventory](oracles.md#split-bc-icc-matrices) documents regeneration.

Split-D ICC metadata follows MIT `src/Ucl.jl` and `tbl/weyld.jl` at the same
pinned public Chevie.jl revision. `TypeDICC.ts` supplies character labels,
relative Cartan conventions and central phases to the common cached Springer
normalization and `SpinICC.ts` assembly. The existing Lusztig/Clifford component
models provide geometric Spin and half-spin indices; source-effective groups
and native differently framed D₄ labels remain reference diagnostics. The
paired-root and integral-basis certificate is included with the fixture.
Production algorithms remain rank-general. The
[split-D ICC inventory](oracles.md#split-d-icc-matrices) documents exact scope,
normalization and explicit fixture regeneration; required notices are preserved.

Order-two D ICC metadata follows MIT `src/Ucl.jl` and `src/tbl/weyl2d.jl` at
the same pinned public Chevie.jl revision, retaining Frank Luebeck's 1994–2001
notice. `TypeDICC.ts` supplies preferred-extension labels and graph metadata;
the shared factorization, normalization and Spin assembly remain unchanged.
Exact fixtures retain literal matrices and raw source component diagnostics,
while the existing Lusztig/Clifford model and independent central-action checks
supply geometric Spin pullbacks. See the [order-two ICC inventory](oracles.md#order-two-d-icc-matrices)
for source scope, canonical coefficients and regeneration.

Triality ICC data follow MIT `src/Ucl.jl` and `src/tbl/weyl3d4.jl` at the same
public pin, retaining The Chevie Team, Frank Luebeck and Jean Michel's
1994–2001 notice. The provider reads the existing shared Green factors;
preferred relative-character names come from the existing bipartition data.
Full geometric component tables supply lifted Y-function labels, with the
previously checked center action fixing their indices. The
[triality ICC inventory](oracles.md#triality-icc-matrices) records independent
orientation exports, canonical exact coefficients and numerical controls.

Kernel-preserving half-spin ICC follows the existing MIT `Ucl.jl`, `weyld.jl`
and `weyl2d.jl` conventions at the same public pin. Exact paired-root and
coroot transport preserves ambient Frobenius; weighted Dynkin diagrams and
coweight classes certify support and central-character transport. The provider
reuses the supported twisted half-spin Green inputs and generic Spin ICC
normalization. Jean Michel, Frank Luebeck and Goetz Pfeiffer's 1994–2001 notice
is preserved. The [oracle inventory](oracles.md#kernel-preserving-half-spin-icc)
records the normalized source path and its native diagnostic separately.

Split type-A class metadata follows MIT `Ucl.jl` and `tbl/weyla.jl` at public
revision `a0a6890387c924be4e12cf6857c9ede87456be10`, retaining Frank Luebeck and
Jean Michel's 1992–2001 notice and the 2025 contributor notice. Partition
dominance uses the shared classical closure routine. Springer supports and
Levi transport share the pure cyclic type-A correspondence used by ICC;
field descent uses the cyclic quotient C_a/(q−1)C_a. The
[exact metadata inventory](oracles.md#split-type-a-class-metadata) records
literal source labels and exact generator-value character pullbacks.

Unitary class metadata extends those pure type-A routines using MIT `Ucl.jl`
and `tbl/weyl2a.jl` at the same public pin, retaining Frank Luebeck and Jean
Michel's 1992–2001 notice and the 2025 contributor notice. Exact component
characters inflate from the native field-selected quotient, and literal
relative-root frames certify preferred Frobenius indexing. Class and ICC data
share the relative graph-action helper; no value solver is added. The
[unitary metadata inventory](oracles.md#unitary-type-a-class-metadata) records
all geometric and finite-field evidence and the explicit regeneration step.

Odd-characteristic Spin B class metadata shares the existing MIT `weylbc.jl`
and `Ucl.jl` conventions at the same public pin, retaining Jean Michel and
Goetz Pfeiffer's 1994–2012 notice and the 2025 contributor notice. The pure
Springer catalog and Clifford component basis are shared with ICC and values.
The faithful correspondence follows Lusztig, _Character sheaves on disconnected
groups, II_, §§14.1–14.5. The [metadata inventory](oracles.md#spin-b-class-metadata)
records exact character-column alignment, native group diagnostics and the
order-32 oracle gap separately from independent Clifford controls.

Spin D/half-spin class metadata reuses the MIT `Ucl.jl`, `weyld.jl` and
`weyl2d.jl` source conventions, retaining the 1994–2001 Michel/Luebeck/Pfeiffer
notice and the 2025 contributor notice. Clifford component corrections share
the existing independently verified value/ICC basis. Tests derive the Spin₁₀
singleton and Spin₈ very-even orientation controls mathematically, with a
citation to [Graham–Precup–Russell](https://arxiv.org/abs/2611.05629v2);
no paper text, images or raw table is transplanted. The
[metadata inventory](oracles.md#spin-d-and-half-spin-class-metadata) records
reliable source fields, normalized coordinates and raw diagnostics separately.

Split good-characteristic F₄ class and Springer metadata follows MIT
[`src/tbl/weylf4.jl`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl)
and `src/Ucl.jl` at the same public pin. The adaptation retains Meinolf Geck and
Jean Michel's attribution, The Chevie Team's 1994–2012 notice and the 2025
contributor notice. Weighted Dynkin diagrams supply dimensions and the paired
Cartan frame fixes the Alvis–Carter Springer row convention. `F4ClassData.ts`
retains the class, component and Springer definitions; `F4Provider.ts` transports
them into the caller's paired root frame. Independent tests
derive S₄ characters and the two S₃-quotient reflection traces; the
[Geck–Hetz article](https://link.springer.com/article/10.1007/s13366-024-00738-x)
is cited for the convention, with no paper text or table transplanted. The
[exact fixture inventory](oracles.md#split-f₄-class-metadata) records the complete
metadata and its explicit generation step.

The characteristic-two and characteristic-three F₄ metadata use those same MIT
`weylf4.jl`/`Ucl.jl` sources and notices. Shared exporter helpers retain geometric
indices and derive cyclic centers from exact source class sizes and element
orders. Component coefficients are serialized algebraically in the declared
Q(ζ₃) or Q(i) power basis. The characteristic-two rational count 35 is also
verified by [Geck, §4.1](https://link.springer.com/article/10.1007/s00013-023-01879-6),
citing Shinoda's Theorem 2.1. No paper table or code is transplanted. The
[bad-characteristic inventory](oracles.md#split-f₄-class-metadata-in-bad-characteristic)
tracks exact native output and independent cyclic/component controls.

Split good-characteristic F₄ Green and ICC use the same MIT `weylf4.jl`/`Ucl.jl`
notices. `exceptional/F4WeylTable.ts` retains the exact Weyl characters;
`exceptional/F4Characters.ts` contains their labels and sparse fake-degree
inputs; tables are computed through the existing shared Green kernel.
Ordinary C₂/S₄ characters supply component expansion with their conjugacy-class
weights. `scripts/oracles/f4-green-icc.jl` explicitly exports the licensed
source's two Green conventions and both stored ICC blocks. The independent
[Lübeck comparison](oracles.md#split-f₄-green-and-icc-tables) uses a separately
supplied public data file without copying that file or its table into the
repository. This round adds Green and ICC capabilities; actual unipotent
character restrictions retain their separate coverage entry.

Characteristic-two and characteristic-three F₄ Green and ICC extend the same
licensed sources and cached factorization. Ordinary S₃/D₈ component characters
retain the declared native order, while cyclic C₃/C₄ characters are constructed
from exact powers of their specified roots of unity. The shared explicit
exporter records the pinned source and exact-XTable overlay. The
[bad-characteristic inventory](oracles.md#split-f₄-green-and-icc-in-bad-characteristic)
documents the independent ordinary comparisons and the D₈ top-Springer-trace
alignment. The external raw tables are separately supplied comparison inputs;
the complete generalized fixtures are generated from MIT Chevie.jl.

The split F₄ unipotent-character catalog uses the same MIT Chevie.jl pin and
retained notices for `tbl/weylf4.jl`, `Uch.jl` and `Families.jl`. The literal
C₁, C₂ and D(S₄) Fourier inputs compute generic degrees from existing fake
degrees, with no stored actual-value table in production. Good-characteristic
actual restrictions reuse the existing `Ucl.jl` normalization and cached
Springer factors. Exact generated fixtures retain source revision, overlay,
row/column conventions and explicit regeneration instructions. Independent
mathematical checks use Geck, arXiv:2105.00722, §§7.8–7.9 and Table 7.1;
no paper text or complete published character table is transplanted.

Characteristic-two and characteristic-three F₄ actual restrictions extend
the same licensed sources. Production reconstructs all 37 rows from cached
Green factors and existing rational Fourier families over exact Q(i)/Q(ζ₃)
coefficients; it contains no stored actual-value table. Generated oracle
fixtures retain the MIT source notices and canonical coefficient basis.
The [independent comparison inventory](oracles.md#split-f₄-actual-values-in-bad-characteristic)
records the electronic Marcelo–Shinoda source hash, label translations and
regular phase identities and the direct Table 6.B/Remark 4.5 controls. No external paper or electronic character table is transplanted.

Ree F₄ isogeny and class metadata use the same public MIT Chevie.jl pin,
with the 1998–2001 Chevie Team notice from `weyl2f4.jl` and the 2025
contributor notice. The integral isogeny is transported algebraically from
`Cosets.jl`'s symmetric frame. Stable classes and induced closures reuse the
existing split characteristic-two data; D₈ component Frobenius follows
`Ucl.jl`/`weyl2f4.jl`. Generated fixtures retain source revision and exact
integer/basis conventions. Independent checks enumerate the D₈ outer-action
orbits and compare selected mathematical fusion facts from Himstedt–Huang;
no paper or raw parabolic/ordinary character table is transplanted. See the
[Ree oracle inventory](oracles.md#ree-f4-isogeny-and-class-metadata).

Ree F₄ ordinary Green inputs and preferred extensions follow the same public
MIT `weyl2f4.jl`/`Ucl.jl` pin. The source notices accompany the normalized coset
characters and reused component bases. The t-normalization, integral trace
identities and conversion to the exact Phi₈ boundary are implemented from the
stated algebraic identities; all block factorization remains in the existing
shared Green kernel. The Julia exporter records complete source coefficients,
its overlay and exact frame conventions. Independent Q=2 centralizer facts
remain mathematical controls; the raw GAP table is kept outside Git. See the
[ordinary Ree oracle inventory](oracles.md#ree-f4-springer-and-ordinary-green).

Ree F₄ generalized Green and ICC inputs use the same public MIT Chevie.jl pin
and exact source overlay as its ordinary rows. The source notice is retained in
`ReeF4Characters.ts`, `ReeF4Green.ts` and the explicit exporter. Full polynomial
coefficients, local-system labels and independent fake-degree Ω checks are
recorded in the [Ree ICC inventory](oracles.md#ree-f4-generalized-green-and-icc).

The relative Suzuki character profile also follows public MIT
[`src/tbl/cox2i.jl`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/cox2i.jl),
attributed to Meinolf Geck and Jean Michel, Copyright (C) 1992–2001 The Chevie Team.
Its notice is retained in the profile, exporter, fixture metadata and NOTICE.
The three source-file digests are recorded alongside the exact-XTable overlay.

Ree F₄ standalone characters use `Uch.jl`, `Families.jl` and `weyl2f4.jl` at
that same public MIT pin. Source notices accompany the fake-degree inputs,
literal Fourier blocks and explicit character-only exporter. Generic degrees
are reconstructed by the exact Fourier transform. Five paired-frame fixtures
record the source-file digests and compare all21 complete records in a shared
Φ₁₆ half-Laurent schema. Independent GAP checks retain mathematical degree
multiplicities for the full Q=2 group, including both linear characters; the
raw ordinary character table remains outside Git. See the
[character oracle inventory](oracles.md#ree-f4-character-catalog).

Ree F₄ actual restrictions use the same public MIT `Ucl.jl`, `Uch.jl`,
`Families.jl` and `weyl2f4.jl` pin. Source notices accompany the provider,
`ReeF4Values.ts` reconstruction and explicit exporter; all exact coefficients
are generated by that source.
Comparison phases and column signs retain their separate roles. Selected
mathematical Suzuki-series phase identities from Himstedt Table A.1 and
GAP CTblLib's full Q=2 restriction comparison are independent controls. The
GAP certificate stores indices, power-map facts and a canonical digest;
raw character-table rows and the paper remain outside Git. See the
[actual-value oracle inventory](oracles.md#ree-f4-actual-values).

Split type-A Levi character maps follow the public MIT `Lusztig.jl`, `Uch.jl`,
`Cosets.jl` and `tbl/weyla.jl` conventions, retaining Jean Michel & Goetz Pfeiffer
(C) 1994–2001 and the 2025 contributor notice. Littlewood–Richardson tableaux
and the symmetric-function Frobenius characteristic/Adams formulas are implemented
from their mathematical definitions. Exact generated Harish–Chandra and Lusztig
fixtures pin source files, lattice frames, Frobenius and partition indexing;
both map directions and full degree polynomials are checked. See the
[Levi guide](harish-chandra.md) for normalization and regeneration.

Unitary Levi maps extend those same MIT sources with `tbl/weyl2a.jl`, retaining
Frank Luebeck & Jean Michel (C) 1992–2001. The normalized preferred extension
and Fourier signs give (−1)^A in each unitary character slot. Split and
unitary form operations supply order products, split ranks and Frobenius
cycles to the common Adams/Schur kernel. Exact fixtures retain the actual
paired Levi matrices, Frobenius, literal labels and full coefficient records;
Julia's actual generic orders independently normalize the degree index.
See the [unitary Levi guide](harish-chandra.md#unitary-ambient-groups).

Split B/C Harish–Chandra maps use the same MIT `Lusztig.jl`/`Uch.jl` sources
and `tbl/weylbc.jl` conventions, retaining Jean Michel & Goetz Pfeiffer
(C) 1994–2012. The two-alphabet Schur calculation implements the mathematical
wreath-product characteristic map with the existing exact tableau rule.
Fixtures retain raw HC matrices and independent ordinary Weyl principal
coefficients, documenting the pinned C₂ frame discrepancy. The nonprincipal
Sp₆ regression follows [An–Hiss, §6 Case 5](https://www.math.rwth-aachen.de/homes/Gerhard.Hiss/Preprints/restunipotI.pdf#page=27).
See the [B/C Levi guide](harish-chandra.md#split-types-b-and-c).

Rational B/C Levi maps extend those same MIT sources with signed Frobenius
block cycles and the existing exact source/target Fourier families. The
power-sum substitution and signed-defect transport are implemented from their
mathematical definitions; [Wang, §§2.4–2.5](https://arxiv.org/html/2406.17514v1#S2.SS4)
records the signed symbol convention. The pinned Julia exporter retains
complete signed matrices, source comparison scalars and actual lattice/Frobenius
data, checking both native adjoint wrappers and full degree recomposition.
See the [rational B/C oracle inventory](oracles.md#rational-levis-in-split-bc).

Split-D Harish–Chandra maps follow the same MIT `Lusztig.jl`, `Uch.jl`,
`Symbols.jl` and `tbl/weyld.jl` sources, retaining (C) Jean Michel, Frank Luebeck,
Goetz Pfeiffer 1994–2001. Minimal D class words and degenerate-character formulas
retain that notice. Principal induction implements the character inner-product
formula from its mathematical definition; nonprincipal series reuse the exact
signed-Schur kernel. Exact oracle exports preserve raw native tables and
explicit Cartan-frame character transports, with full paired lattice and
coefficient records. See the [D HC oracle inventory](oracles.md#split-type-d-harishchandra-maps).

Rational type-D Levi maps extend the same public MIT sources with
`tbl/weyl2d.jl` (Frank Luebeck (C) 1994–2001) for preferred extensions and
oriented almost symbols. Exact signed coset class inner products implement
the mathematical character formula and share the split-D solver. GL block
cycles reuse the B/C helper; nonprincipal series reuse signed Schur/Adams and
Fourier assembly. Complete fixtures retain raw native matrices, explicit
character transport, paired lattices and normalized Frobenius, and check
whole-Levi degrees and symbolic recomposition during export. See the
[rational-D oracle inventory](oracles.md#rational-levis-in-split-d).

Triality Harish–Chandra maps use the same MIT `Lusztig.jl`, `Uch.jl` and
`Cosets.jl` sources with `tbl/weyl3d4.jl` and `tbl/weylg2.jl`, retaining the
Chevie Team, Frank Luebeck and Jean Michel (C) 1994–2001 notices. Rank-one
multiplicities implement the relative reflection character formula, and flag
indices use the weighted G₂ Poincaré sum. The actual Harish–Chandra series
labels remain distinct from preferred almost-character labels. Complete
fixtures retain native induction matrices, full paired Levi data and both
graph orientations, with independent exact degree recomposition during export.
See the [triality HC oracle inventory](oracles.md#triality-harishchandra-maps).

Triality Lusztig maps extend those same public MIT sources with the seven
root-cycle profiles and preferred coset character values from `tbl/weyl3d4.jl`.
Proper-Levi coefficients implement exact coset inner products from their
mathematical definition and reuse the existing family Fourier conversion.
Fake-degree traces determine signed torus degrees; actual root determinants
and generic orders provide independent checks. Generated fixtures preserve
native complete maps and full paired lattices/Frobenius. See the
[triality rational-Levi inventory](oracles.md#triality-lusztig-maps).

Split/unitary A₂ rational sources also use `tbl/weyl2a.jl` under its existing
Frank Luebeck & Jean Michel (C) 1992–2001 notice. The symmetric Weyl-coset
class helper is shared with split-D induction. Its unitary values already
combine the preferred-extension and source Fourier signs, while target
Fourier assembly runs once. Additional exact fixtures retain the actual
unitary cuspidal source eigenvalue and native generic-order normalization.

Order-two D Harish–Chandra maps use actual symbols of defect 2 modulo 4 from
MIT `Uch.jl`, `Symbols.jl` and `tbl/weyl2d.jl`, retaining Frank Luebeck
(C) 1994–2001. Relative B induction reuses the existing signed Schur algorithm.
The ²D₂/²D₃ partition identifications follow the exact A₁(q²)/unitary-A₃
generic degrees, with the existing `tbl/weyl2a.jl` notice retained. Complete
native fixtures verify actual-series indexing, paired lattices, full Frobenius
and generic-order normalization. See the [HC oracle inventory](oracles.md#order-two-d-harishchandra-maps).

Order-two D rational-Levi induction reuses the split-D Weyl-coset inner
product, signed Schur/Adams rule and family Fourier assembly. Preferred
extensions on the odd signed coset follow MIT `tbl/weyl2d.jl`; normalized
Levi actions and comparison phases follow `Cosets.jl` and `Lusztig.jl`.
The same Jean Michel, Frank Luebeck and Goetz Pfeiffer notices apply. The
separate exact exporter checks native maps and generic-order normalization
across compatible isogeny lattices. See the
[rational-Levi oracle inventory](oracles.md#order-two-d-rational-levi-maps).

## Standard-basis Hecke algebra foundation

The standard-basis kernel implements the quadratic and braid definitions in
[Chevie.jl's Hecke conventions](https://jmichel7.github.io/Chevie.jl/stable/hecke/),
using the existing Coxeter root operations and an independently implemented
rational multivariate Laurent ring. `StandardBasis.ts` retains the upstream
normalization credit. Exact oracle products come from the pinned MIT
`HeckeAlgebras.jl` implementation; the fixture records its digest and the
PuiseuxPolynomials coefficient dependency version/source digest. See
[the oracle inventory](oracles.md#standard-basis-hecke-algebras) and
[LICENSES/Chevie.jl.txt](../LICENSES/Chevie.jl.txt).

## Weighted bar and Kazhdan–Lusztig basis

The weighted bar uses the generator inverse and quadratic definitions. The C′
construction implements the bar-invariant triangular characterization by
symmetric Laurent corrections. The [normalized recurrence](hecke.md#triangular-construction)
specializes simple multiplication to the two terms of the quadratic rule.
It shares canonical words with the standard basis and records the action
coefficients while constructing the columns.
[Chevie.jl's basis conventions](https://jmichel7.github.io/Chevie.jl/stable/kl/)
pin the choice of C′, positive square roots and one-variable weights.

Exact fixtures call native `Cpbasis`, `Tbasis` and generator inversion at the
same pinned MIT revision. They record the digests of `src/KL.jl` and
`src/HeckeAlgebras.jl` and the coefficient dependency. The source credits
Andrew Mathas for the original basis work and François Digne and Jean Michel
for unequal-parameter algorithms. Formal upstream notices accompany the
exporter and [MIT notice](../LICENSES/Chevie.jl.txt). See the
[exact inventory](oracles.md#kazhdanlusztig-c-prime-and-bar).

## KL polynomials, conversions and inversion

The ordinary polynomials and recursion are from D. A. Kazhdan and
G. Lusztig, “Representations of Coxeter groups and Hecke algebras,”
Inventiones Mathematicae 53 (1979), 165–184. The C/C′ convention follows
G. Lusztig, Characters of Reductive Groups over a Finite Field,
Annals of Mathematics Studies 107, Princeton University Press (1985),
§5.1, as cited by the pinned CHEVIE source.

The ordinary normalization follows [KLPol and Cpbasis](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L225-L348).
The implementation extracts the polynomial from the existing C′
coefficients. The source's ordinary recursion is used as an independent
identity in the tests.

The [C basis and triangular transitions](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L352-L485)
fix the signed coefficient involution and the common Laurent-unit diagonal.
The [alternating involution](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L1134-L1155)
and [single-term inverse](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L1111-L1128)
use the same quadratic convention. The pinned long-word inverse branch
does not carry the input scalar into its recursive factors. TsChevie
inverts that scalar explicitly before reversing the word, and validates
both inverse identities with independent generic parameters.

The [guide](hecke-kl.md) gives the formulas, proofs and domains. The
[validation inventory](oracles.md#kl-polynomials-and-basis-conversions)
distinguishes native C′ coefficients, their exact polynomial extraction,
the C normalization and the independent recurrence and product checks.
MIT Chevie.jl and the original credits remain in [NOTICE](../NOTICE).

## Finite-sum Hecke inversion

The [finite-sum facade](hecke-inversion.md) extends the pinned source:
[HeckeAlgebras.jl, lines 1111–1128](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L1111-L1128)
rejects nonsingleton T-support. Its existing single-term formula is retained,
with the scalar correction described above. No general upstream inverse or
rational-function coefficient field is claimed.

The extension uses the classical Cayley–Hamilton/Faddeev–LeVerrier identities
for left multiplication on a finite free algebra over the rational Laurent
ring. The guide gives the recurrence, determinant-unit criterion and
support-parabolic projection proof. These are algebraic arguments, independent
of generic character tables, splitting choices or semisimplicity.
All T-products still use the attributed standard-basis kernel. Its optional
coefficient-operation adapter permits term-work checks before convolution;
the default polynomial operations are unchanged.

The independent reference reads the existing literal pinned standard-basis
products and their unchanged source digests. It checks candidates in both
orders without calling the production multiplication or inverse. Elementary
`1+uN` units with N²=0 supply exact expected polynomial inverses, including
zero-root and unequal-parameter cases. The
[oracle inventory](oracles.md#finite-sum-hecke-inversion) records the supported
comparison cases and distinguishes them from structural high-rank checks.

## D/D′ dual bases and canonical trace

The [native D and D′ definitions](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L486-L582)
use the longest-element beta transport of C′ and C respectively.
The [standard-coordinate beta formula](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L1158-L1170)
inverts coefficients and complements the word on the left, with factor
$v^{-L(w_0)}$ in standard normalization. The implementation preserves
these literal labels and the prime/sign convention.

For the bilinear trace form $\tau(hk)$ the partner of native $C_x$
is $D_{x^{-1}}$, and the partner of $C'_x$ is $D'_{x^{-1}}$.
The [normalization proof](hecke-kl.md#why-these-are-the-trace-dual-bases)
derives this from standard trace orthogonality, the longest transport
and the positive/negative triangular coefficient conditions.
`dualBasis` makes the inverse-word correction explicit while `basis`
retains native word labels. The source's C/C′/D/D′ terminology follows
Lusztig's 1985 book, §5.1, cited above.

The [tests](oracles.md#dd-dual-bases-and-trace-pairings) use the committed
native C′ coefficients and separately anchor both documented B₂ dual
examples, exact trace deltas and the upper triangular inversions.
No new direct native D export or full-group enumeration is implied.

## Kazhdan–Lusztig cells

The cell implementation uses the C′ simple action, the inversion
anti-involution, strongly connected components and reachability.
For descent it uses Lusztig, [_Hecke algebras with unequal parameters_](https://arxiv.org/abs/math/0208154v2),
§6. Ascents reuse the corrections of the weighted C′ basis. Exact native
C′ generator products and equal-parameter `left_cells` controls come from the
same pinned MIT Chevie.jl source; file digests and the coefficient dependency
are recorded in `hecke-cells.json`. The direct equal-parameter controls also
use `src/tbl/weyla.jl` (Jean Michel & Goetz Pfeiffer, 1994–2001) and
`src/tbl/weylg2.jl` (Meinolf Geck and Jean Michel). Their notices remain in
[NOTICE](../NOTICE) under [the Chevie.jl MIT license](../LICENSES/Chevie.jl.txt).
See the [oracle methodology](oracles.md#kazhdanlusztig-cells-and-preorders) for
the separate equal and unequal reference paths.

## Left-cell matrices and characters

The [quotient calculation](hecke-cells.md#why-the-projected-matrices-act)
uses the C′ multiplication coefficients above. The comparison below uses
MIT Chevie.jl at `a0a6890387c924be4e12cf6857c9ede87456be10`.

1. [Representation dispatch](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L729-L751)
   calls the graph converter. [Graph construction](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L988-L1018)
   sorts vertices by left descent sets. TsChevie keeps the original
   left-cell order, so matrix comparison requires the same permutation
   of both axes.
2. The [Hecke conversion](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L827-L834)
   applies the scalar −b and passes r/b to the
   [matrix rule](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1581-L1600).
   Here r²=−ab. With the positive parameter root the result has
   diagonal b on a descent and a otherwise, and entries −r μ for edges
   into a descent. This agrees with the explicit `'sign-dual'` matrices.
   The converter rejects unequal parameters. Weighted matrices here
   come directly from the quotient, including nonconstant edge terms.
3. [Character computation](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L625-L635)
   can decompose matrix traces or use a character already set by
   [the representative loader](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L775-L807).
   The two sources of labels need separate checks.

In G₂, the [stored representatives](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylg2.jl#L211-L215)
give rows 3,5,6 for the one-based root images (5,8), the second
simple reflection t in the pinned frame. The [example in KL.jl](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L609-L623)
prints the same list. The cell (t,st,tst,stst,tstst) has three
t-descents and two ascents. At q=v² the descent rule therefore gives
trace 2q−3 on t. The [ordered G₂ table](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylg2.jl#L67-L82)
has trace 3q−2 on t for rows 3,5,6 and 2q−3 for rows 4,5,6. The
[class words](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylg2.jl#L42-L48)
put t in the second column. Thus the first list matches the C′ quotient
for this cell and the second matches the descent matrices. The discrepancy
is already visible at q=1. These are source and coefficient comparisons,
with no inference that a cached list is a fresh matrix decomposition.
TsChevie returns zero-based indices and checks the full expansion on
the original generic class lifts.

## Type-A Specht modules

The [indexed models](hecke-representations.md) follow the component
and tensor convention of [Chevie.jl, HeckeAlgebras.jl, lines 622–658](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L622-L658).
TsChevie uses zero-based positions. For type A the
[ordered-root normalization](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyla.jl#L110-L119)
is the Specht model at $Q=-a/b$ with generators multiplied by $-b$.

The reference for the basis is G. E. Murphy, “The representations of
Hecke algebras of type A”, _Journal of Algebra_ **173** (1995), 97–121.
[Murphy.jl](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Murphy.jl#L1-L20)
credits Andrew Mathas's July 1998 implementation. In particular see the
[tableau permutation](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Murphy.jl#L54-L78),
[simple right action](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Murphy.jl#L326-L351),
[Garnir sum and transport](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Murphy.jl#L357-L461)
and [Specht quotient and matrix assembly](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Murphy.jl#L511-L543).
Chevie.jl places the source tableau in a row. TsChevie uses source
columns, ranks tableaux by removable corners and rescales each vector
by a power of $-b$. The [derivation](hecke-representations.md#the-polynomial-specht-action)
explains the polynomial extension through zero roots. The implementation
works directly in the Specht quotient. It does not construct the full
Murphy basis of the algebra.

## Type B and C matrix models

The [B/C dispatcher in Chevie.jl](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylbc.jl#L203-L204)
uses the imprimitive group $G(2,1,n)$. Its
[general representation formula](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/cmplximp.jl#L1991-L2025)
uses standard bitableaux, the two special-node roots and the chain
ratio $-a/b$. The source credits [Ariki](https://doi.org/10.1006/jabr.1994.1280)
and [Halverson and Ram](https://doi.org/10.4153/CJM-1998-009-x).
At rank two the source gives [separate polynomial matrices](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/cmplximp.jl#L1424-L1436).
For row order and signed class lifts see the
[type-B table sources](#type-b-hecke-character-tables).

TsChevie retains these labels and ordered parameters. Its
[integral construction](hecke-bipartitions.md#why-the-special-generator-works)
induces two type-A modules and returns a cyclically displaced letter
through the shuffle. The guide proves the generator identities, explains
the generic identification by group specialization and gives the exact
rank-two intertwiner. No specialization of a fraction with a vanishing
content difference is required.

## Type D matrix models

The [D dispatcher](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyld.jl#L145-L151)
exchanges adjacent split indices before calling the imprimitive
$G(2,2,n)$ routine. The [restriction and orbit projection](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/cmplximp.jl#L2026-L2085)
use special roots $(1,-1)$, a conjugate first generator and the cyclic
permutation of equal diagrams. The native
[class lifts](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyld.jl#L35-L57)
and [difference formula](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyld.jl#L82-L128)
fix the row and column signs. The MIT credits for these sources are
recorded with the [D character table](#type-d-hecke-character-tables).

TsChevie uses the polynomial B model above. The
[split construction](hecke-even-signed.md#restriction-and-the-sign)
identifies the sign by a group trace, deforms a parabolic line and
closes it under the generators with shifted polynomial degrees.
It gives an alternative to projecting the source's content-ratio
matrices and avoids divisions by specialized parameters. The
[validation](oracles.md#indexed-d-models) compares characters in
their native order. Matrix bases can differ from Chevie.jl.

## Direct G₂ and F₄ matrices

The [G₂ source](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylg2.jl#L84-L98)
of Meinolf Geck and Jean Michel gives four scalar and two triangular
models. The runtime reuses the table's determinant-product root
convention, including the equal and cubic preferences.

The [F₄ source header](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl#L1-L7)
credits Meinolf Geck's August 1997 two-parameter representations.
The [nine models and substitutions](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl#L305-L400)
give all 25 rows. The checked extractor reads their exact Laurent
coefficients. The [linear-position convention](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/util.jl#L21-L28)
puts the generator index first in the column-major array.
The MIT notices remain in the data, generator and runtime modules.

TsChevie applies [two changes of basis](hecke-explicit.md#two-changes-of-basis)
to the normalized degree-12 and degree-8 models during extraction. These
shears and the [diagonal scalings](hecke-explicit.md#clearing-all-four-exponents)
are local derivations. They give polynomial generator matrices for all four
ordered roots. The [validation](oracles.md#indexed-g₂-and-f₄-formulas)
separates source reproduction, character-table values, generator identities
and a word trace obtained from the distinct GAP3 matrices in
[degree 12](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/pkg/chevie/tbl/weylf4.g#L470-L517)
and [degree 8](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/pkg/chevie/tbl/weylf4.g#L538-L602).
The GAP3 matrices are used only for comparison.

## W-graph sources

The [catalog and converter](hecke-wgraphs.md) follow MIT Chevie.jl
at `a0a6890387c924be4e12cf6857c9ede87456be10`. The
[F₄ source header](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl#L1-L7) credits Hiroshi Naruse
for the equal-parameter W-graphs (January 1998) and Meinolf Geck for
the separate two-parameter representations. The
[ordered list and row resolver](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl#L266-L293)
contain 15 literal graphs and 10 integer references to Curtis duals.
These references are one-based in the source. Public row indices and
ambient generator indices are zero-based.

The [E₆ list and converter](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle6.jl#L326-L356)
credit Hiroshi Naruse for the July 1998 calculation, version 1.0 of
December 2002. The 15 literal graphs and 10 dual references include
asymmetric edge pairs with a zero in one direction. The
[E₇ list](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle7.jl#L734-L737)
was sent by Bob Howlett in December 2003. Its source cites R. B. Howlett
and Y. Yin, [Computational construction of irreducible W-graphs for types
E₆ and E₇](https://doi.org/10.1016/j.jalgebra.2008.12.018), J. Algebra
321 (2009), 2055–2067. The [E₇ row resolver and converter](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle7.jl#L2854-L2870)
resolve 30 literals and 30 dual references. In E₆ each dual follows
its source. In E₇ a reference can point forward, as in one-based row
59 referring to row 60. The table converters for both families take
v=r/(−b) and scale the result by −b.

Jean Michel's [E₈ source list](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl#L2857-L2950)
contains seven literal graphs, 58 names referring to
[external assignments](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/e8wgraph)
and 47 occurrences of `nothing`. The [resolver and converter](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl#L2952-L2974)
take the Curtis dual of the preceding row for each `nothing` and
use the same scaling as E₆ and E₇. The external
[4096b](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/e8wgraph/rep4096b.jl#L1-L3)
and [4096a](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/e8wgraph/rep4096a.jl#L1-L3)
files assign one-based rows 62 and 105, respectively. These are
distinct source graphs. The choice of splitting root changes the
corresponding ordered trace values.

TsChevie packs the E₈ literals into lazily loaded modules. Descent
sets are bit masks and consecutive vertex indices in each ordered
list are stored as differences. The source check round-trips the
entire compact representation, including repetition counts, ordered
edge blocks and one-sided weights. The
[character certificate](hecke-wgraphs.md#why-eight-columns-suffice)
uses an independent ordinary Weyl character calculation to prove
separation on eight classes. No character values are encoded in the
graph data.

The sparse action implements the same matrix rule by propagating
columns with integer polynomial coefficients after clearing edge
denominators. The [homogeneous substitution](hecke-wgraphs.md#catalogs-and-sparse-actions)
also handles zero parameters. The ordered trace controls come from
separately tabulated character polynomials.

Jean Michel's [compact matrix rule and duality](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1514-L1609)
give the repetition count and the two ordered entries of each edge.
The [F₄ table branch](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl#L295-L306) uses
v=r/(−b) and multiplies the result by −b. The
[Hecke overload](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L827-L834) passes v=r/b
before the same scaling. This accounts for the two exposed conversion
conventions. The underlying root choice satisfies
[r²=−ab](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L450-L462).

For [left-cell graphs](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L989-L1021) the reference constructs
the [symmetrized highest coefficients](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L706-L726)
and sorts vertices by descent set. Here the coefficient is extracted
from the existing C′ basis in the original cell order, using the
[definition of μ](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L205-L223). See the
[verification notes](oracles.md#w-graph-checks) for the independent
character-table comparison and the limits of that check.

## Type-A Hecke characters

The implementation expresses the broken-border-strip Murnaghan–Nakayama rule
in the actual ordered roots `(a,b)`, with polynomial weight
`a^h b^v (a+b)^(c-1)`. It independently enumerates skew partition diagrams and
reuses the existing partition and exact arithmetic helpers. The general rule
is described by [Halverson–Ram](https://doi.org/10.4153/CJM-1998-009-x).

Complete coefficient fixtures use the same pinned MIT Chevie.jl source.
`src/tbl/weyla.jl` retains Jean Michel & Goetz Pfeiffer (C) 1994–2001;
`src/tbl/cmplximp.jl` retains (C) 1998- Gunter Malle and Jean Michel.
Their formal notices are preserved in the exporter and [NOTICE](../NOTICE)
under [the Chevie.jl MIT license](../LICENSES/Chevie.jl.txt). The
[oracle inventory](oracles.md#type-a-hecke-character-tables) records file digests,
coefficient serialization and the separately retained direct q=0 discrepancy.

## Type-A Schur elements

The standard-trace normalization and native exact fixtures follow the pinned
MIT Chevie.jl `schur_elements` API and `src/tbl/weyla.jl` Schur-element formula.
The A-table notice remains Jean Michel & Goetz Pfeiffer (C) 1994–2001;
small-rank character traces also use `src/tbl/cmplximp.jl`, (C) 1998- Gunter Malle
and Jean Michel. Existing formal notices and [the MIT license](../LICENSES/Chevie.jl.txt)
are preserved. The exporter records source and coefficient-dependency digests.

The runtime independently applies the quantum-hook formula, reusing the existing
exact type-A hook product and partition statistic. Formal cancellation precedes
substitution into the ordered-root ratio. The [oracle inventory](oracles.md#type-a-schur-elements)
records direct native vectors, full small-rank traces, group-algebra controls
and the separate specialization of vanishing Schur entries.

## Type-B Hecke character tables

The type-B character recursion, bipartition order and native class lifts follow
MIT Chevie.jl `src/tbl/weylbc.jl`, retaining Jean Michel & Goetz Pfeiffer
(C) 1994–2012. Parameter-tuple metadata also uses `src/tbl/cmplximp.jl`,
(C) 1998- Gunter Malle and Jean Michel. The exact native exporter records these
file digests alongside `src/HeckeAlgebras.jl`, `src/tbl/util.jl` and its
coefficient dependency. The [MIT license](../LICENSES/Chevie.jl.txt) and
[formal notices](../NOTICE) are retained.

The runtime shares the existing partition, broken-strip and connected-hook
helpers and applies the recursion in homogeneous ordered roots. Symbolic
cancellation gives a polynomial formula before parameters are substituted.
The [oracle inventory](oracles.md#type-b-hecke-character-tables) records full
coefficient checks and independent representation/group-algebra controls.

## Type-B/C Schur elements

Type-B/C Schur elements use the cancellation-free generalized-hook formula of
[Chlouveraki–Jacon, Theorem 3.2](https://arxiv.org/abs/1105.5910), in the two
ordered-root ratios. The runtime shares the formal quantum-hook product with
A and applies the cross-hook factors and sorted-union shift. Exact native
oracles follow MIT Chevie.jl `src/tbl/weylbc.jl` and `src/tbl/cmplximp.jl`'s
Schur model, retaining Jean Michel & Goetz Pfeiffer (C) 1994–2012 and
(C) 1998- Gunter Malle and Jean Michel. The exporter records source/dependency
digests. The [B/C oracle inventory](oracles.md#type-bc-schur-elements) includes
the separately retained direct zero sentinels and their exact specialization.

## Type-D Hecke character tables

The B-restriction rule, split type-A correction and native D class lifts follow
MIT Chevie.jl `src/tbl/weyld.jl`, retaining (C) Jean Michel, Frank Luebeck and
Goetz Pfeiffer 1994–2001. Its A/B and imprimitive dependencies retain the
notices described above. The exporter records exact hashes of all six source
files and its coefficient dependency; [the MIT license](../LICENSES/Chevie.jl.txt)
and [formal notices](../NOTICE) are preserved.

The runtime shares existing pure even-signed metadata and A/B trace recursions.
It homogenizes the split difference in the actual ordered roots before
specialization. The [D oracle inventory](oracles.md#type-d-hecke-character-tables)
records the native split indices and independently pins their two end-parabolic
orientations. Four direct q=0 entries are preserved as literal reference data;
the checked trace is the exact specialization of the native generic polynomial.

## Type-D Schur elements

Exact Schur vectors use the pinned MIT Chevie.jl public `schur_elements` API,
including the Poincaré/generic-degree formula in `src/tbl/weyld.jl` and the
symbol degree arithmetic in `src/Symbols.jl`. The type-D notice remains
(C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994–2001; the existing A/B and
imprimitive notices and [the MIT license](../LICENSES/Chevie.jl.txt) are retained.
The exporter records seven source hashes and its coefficient dependency.

The runtime shares the B generalized-hook formula at special parameter 1.
The index-two crossed product fixes the standard-trace factor: half a B element
on an unsplit D row, or a full B element on each split constituent. The
[D Schur oracle inventory](oracles.md#type-d-schur-elements) includes full
native D₄ basis traces, split-label checks, group-algebra controls and the
separate generic specialization of native null sentinels at q=-1.

## G₂ Hecke character tables

Native exceptional labels, paired-root class words and the preferred root-product
convention follow MIT Chevie.jl `src/tbl/weylg2.jl`, attributed to Meinolf Geck
and Jean Michel. The [MIT license](../LICENSES/Chevie.jl.txt) and [formal notice](../NOTICE)
are retained in the runtime, exporter and independent matrix verifier.

The runtime computes four linear traces and the two dihedral two-dimensional
traces from their determinant and rotation trace; Cayley–Hamilton gives the
squared/cubed rotation traces. Stored native `CharTable` and `char_values`
coefficients are generated separately from this calculation. The exporter pins
three source hashes and its coefficient dependency at the public reference
revision; the [oracle inventory](oracles.md#g₂-hecke-character-tables) records
all labels, root choices and exact comparison conventions.

## G₂ Schur elements

The exact dihedral Poincare products and two-dimensional Schur formula follow
MIT Chevie.jl `src/tbl/weylg2.jl`, attributed to Meinolf Geck and Jean Michel.
The existing [MIT license](../LICENSES/Chevie.jl.txt) and [formal notice](../NOTICE)
are retained. Character values and Schurs now share one exact root-choice
helper, preserving native preferred extensions and paired-root transport.

The public native Schur vector is checked against the G₂ family formula;
null sentinels are retained separately from their verified exact zeros.
[Trace checks](oracles.md#g₂-schur-elements) reuse unchanged labeled character
oracles at identical parameters and roots. The exporter records all three
source hashes and its exact coefficient dependency; routine tests need no Julia.

## F₄ Hecke character tables

Native character polynomials, degree/b-invariant/prime labels and very-good
class words follow MIT Chevie.jl
[`src/tbl/weylf4.jl`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl),
attributed to Meinolf Geck and Jean Michel, retaining Copyright (C) 1994-2012
The Chevie Team and Copyright (c) 2025 Jean Michel and contributors.
The existing [MIT license](../LICENSES/Chevie.jl.txt) and [notice](../NOTICE) apply.

The source compiler pools the normalized native polynomials; the runtime
homogenizes them using the column adjustment in `src/tbl/util.jl` before
substitution. The separate polynomial matrix controls follow the same file's
two-parameter representation data. Native table fixtures and generalized
polynomial specializations are distinguished in the [oracle inventory](oracles.md#f₄-hecke-character-tables).
Routine tests read committed exact fixtures, and runtime imports use generated
polynomial constants.

## F₄ Schur elements

The nine factor models and 25 ordered-root row descriptors follow MIT Chevie.jl
[`src/tbl/weylf4.jl`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl)
and its `SchurModels`/`SchurData` records. The source credits Meinolf Geck and
Jean Michel, Copyright (C) 1994-2012 The Chevie Team, and Copyright (c) 2025
Jean Michel and contributors. These notices remain in the generated constants,
evaluator, explicit Julia exporter, [NOTICE](../NOTICE), and existing
[MIT license](../LICENSES/Chevie.jl.txt).

The source compiler verifies balanced four-root exponents and complete ordered
pair permutations before reducing the models to two raw ratios. Native exact
Schur vectors remain separate from those compact runtime models. The
[oracle inventory](oracles.md#f₄-schur-elements) records source hashes and
unchanged character-table links for independent canonical-trace checks.

The given-mixed-class Deligne–Lusztig evaluator is original glue between the
attributed torus-matching and Green providers, using Deligne–Lusztig (1976),
Theorem 4.2. Its separate fixtures derive rank-one flag formulas, rational
component cosets and exact character phases independently of the implementation.
They are original MIT data; see the
[mixed-value oracle guide](oracles.md#rational-mixed-delignelusztig-values).

Factor-cycle mixed evaluation reuses the project's ordered Levi return word
and existing exact Green providers over q^d. Its independent nonempty fixtures
use quadratic-line counts and the connected-coset character formula; no raw
external tables are copied. Native D₂ uses adjoint data to classify ordinary
Weyl-coset labels while retaining its original integral class/value data. See
the [factor-cycle oracle guide](oracles.md#nonempty-factor-cycle-mixed-values).

The symplectic mixed-value fixtures are original invariant-flag computations
with MIT-licensed generator and fixture data. Complete and partial isotropic
flag counts determine the exact polynomials; rank-one parabolic averaging
supplies the nonsplit reflection values. Torus labels and positive-degree sign
conventions are checked against [Hogan's Tables 2 and 4](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=kent1489766963453771&disposition=inline).
The reference PDF's SHA-256 is recorded in the fixture; the paper remains an
external reference. The shared signed-word and cycle operations retain the
existing MIT Chevie.jl notices from the B/C Levi and D class-word modules.
See the [symplectic oracle notes](oracles.md#symplectic-mixed-values-from-isotropic-flags).

The q-free GL₂ Deligne–Lusztig expression fixtures are original mathematical
regressions under MIT. Their split row follows from stable-line induction;
the nonsplit sign is checked against the positive-degree cuspidal row in
[Etingof et al., §5.25](https://math.mit.edu/~etingof/reprbook.pdf).
The implementation reuses the existing attributed type-A Green factors and
expands torus-cycle allocations into distinct formal character arguments.
No reference tables or publication files are included.

The constrained Sp₄/GSp₄ symbolic formulas use original MIT code for
multiplicative expressions, field/norm records, lattice-frame certification
and exact Weyl-orbit matching. Their ordinary A₁ Green coefficients reuse
the existing attributed type-A factor. The SO₄ row capability uses the
existing native tensor ordering and preserves its CHEVIE notices. The
formal regression data are original mathematical statements of the Weyl
orbit and rank-one character formula; phase specialization is a later,
independent check through the existing exact evaluator.

The nonregular quadratic-stratum extension uses original exact monomial
reduction under declared class equalities and the existing A₁ Green factors.
Base-field parameters give the anisotropic factor 1−q. The outside-field
relation a²=μ in odd characteristic gives F(a)=−a and N(a)=−μ; the two
exchanged symplectic factors use the split A₁ polynomial at q². Its formal
fixtures are original mathematical statements under MIT, with later exact
phase checks through the existing mixed evaluator.

Scalar symplectic expressions reuse the attributed B/C Green provider and its
existing exact Julia fixtures, preserving their original notices and source
metadata. The original class-relation code reduces a²=μ before Weyl matching;
the independent identity control uses the signed group-order/torus-order
quotient. Named unipotent coefficients are selected from existing table rows,
with a paired-root-order transport preserving the C₂ label convention.

The regular quartic symplectic extension uses the Frobenius orbit of an
element with N\_(2d/d)(a)=a F^d(a)=μ. This elementary norm identity supplies
the exact monomial reduction; the original MIT fixtures list all four orbit
arguments and pairwise regularity conditions independently. The implementation
reuses the existing Weyl matching and torus-centralizer Green coefficient.
Later phase comparisons use the existing exact mixed evaluator as a separate
specialization check; no additional external table is copied.

Shorter quartic orbits use the elementary consequence `F²(a)=a` if and only if
`a²=μ` under the intermediate norm. Original MIT regressions derive the scalar
signed degree from group and torus orders, and the exchanged-factor degree
from the anisotropic A₁ Green polynomial over q². The implementation shares
class-relation reduction and existing exact Green factors. Every named scalar
coefficient is also compared with the existing attributed Julia fixtures in
both defining-characteristic branches, with their original metadata intact.

Double-negative symplectic formulas use original MIT signed-cycle coordinate
construction and regression data. The eight arguments follow the signed Weyl
action on two reciprocal pairs. A repeated pair uses the existing attributed
A₁ Green factors, anisotropic on two negative one-cycles and split on a positive
two-cycle. Independent cyclic norm-fiber counts distinguish the field-three
multiplier branches. Later exact phase comparisons reuse the existing mixed
evaluator, retaining individual arguments and transport weights.

Fixed/nonfixed norm-pair formulas use original MIT mathematical fixtures.
The fixed plane supplies one A₁ factor and the signed torus action selects its
existing exact split or anisotropic Green polynomial. Independent arithmetic
in `F_3[i]`, with i²=−1 and g=1+i, fixes the field-nine generator and character
phases. Those phases are also checked against every rational regular label in
the existing mixed evaluator.

Distinct self-dual eigenspace formulas and their sparse coefficient fixtures
are original MIT work. The two-long-root subsystem preserves the actual integral
quotient, and the existing attributed SO₄ and product providers supply its
rational labels and Springer/class indices. Rooted SO₄ partitions are derived
from its established native A₁ tuples. The shared signed-cycle solver uses one
A₁ Green factor per Frobenius cycle, at q^d. Independent fixed-flag counts and
connected orders provide normalization controls before later phase comparisons
with the exact mixed evaluator.

Split/norm and fixed/split C₂ symbolic fixtures are original MIT work, obtained
by permuting reciprocal pairs, checking their Frobenius membership and applying
the rank-one Green polynomials q+1 and 1−q. The implementation shares field/norm
validation and fixed-plane normalization across the two pair types. It reuses
the existing exact signed-cycle Green solver and caller-lattice torus embedding.
Independent flag counts and centralizer orders control normalization before
later comparisons with the exact mixed evaluator.

The rank-general regular symplectic signed-cycle matcher and its symbolic
fixtures are original MIT work. Matching uses signed Frobenius cycle types and
reciprocal eigenvalue phases; roots and coroots certify the defining-weight
embedding in the caller's lattice. The separate test oracle uses the elementary
identity xⁿh(x+μ/x)=∏(x²−yᵢx+μ), trial polynomial factorization and finite-field
quadratic tests. These identities supply the exact test counts and coefficients.
The existing attributed root-datum and exact-arithmetic code
supplies lattice operations and specialization.

The odd orthogonal rational component rule and its exact mixed-class fixtures
are original MIT work based on
[Gonshaw–Liebeck–O’Brien, Proposition 2.4(i)](https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf#page=6).
The determinant argument uses an odd nondegenerate Jordan summand to fix
individual rational labels, and exchanges the two very-even SO supports.
The implementation reuses the existing attributed class and Green providers;
no upstream character or class table is copied. Product composition applies
one supplied component through the certified factor embeddings.

The odd-characteristic symplectic primary catalog is an original implementation
of the primary-polynomial and signed-partition classification in
[D. E. Taylor, _Conjugacy Classes in Finite Conformal Symplectic Groups_ (2021)](https://www.maths.usyd.edu.au/u/don/code/Magma/CSpConjugacy.pdf).
Its trace-orbit counting formulas use direct character sums and Möbius inversion.
The independent test oracle uses trial polynomial factorization, quotient-field
quadratic tests and signed-partition counts. Rational Sp labels and simultaneous
similitude descent reuse the existing attributed MIT provider. See the
[catalog verification](symbolic-deligne-lusztig.md#trace-pool-calculation-and-verification).

The characteristic-two catalog extension uses the Artin–Schreier trace and
Möbius inversion for primary counts, and reuses the attributed symplectic
rational labels. Its independent class-count oracle extracts coefficients of
the generating function in [Fulman–Guralnick, Theorem 3.13(1)](https://arxiv.org/pdf/0902.2238v1#page=17).
The S₆ fixed-flag control is an original duad/syntheme computation; complete
ordinary Green coefficients reuse the existing MIT Chevie.jl fixtures with
their recorded revision and label conventions. No external implementation is copied.

The mixed PGU catalog is original MIT work on unitary primary orbits under
x ↦ x^(−q), partition decorations and one common norm-one scalar quotient.
The total uses
[Macdonald's class-count formula, recorded in Fulman–Guralnick §3.3](https://arxiv.org/pdf/0902.2238#page=14);
centralizer factors follow the unitary Jordan classification in §6.2.
Independent fixtures enumerate finite cyclic primary orbits and their
decorated scalar translates, checking the full class equation in small fields.
Shared lattice transport and scalar-cycle code are reused from the existing
MIT catalog; no external tables or implementation are copied.

The embedded orthogonal D component action is an original weighted-diagram
transport anchored by the integral vector weight and its parabolic orbit size.
Its rational-label certificate uses the odd-block isometry argument and
[Gonshaw–Liebeck–O'Brien, Proposition 2.4(i)](https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf#page=6).
Independent symbolic degree regressions use Carter §7.5's signed order-quotient
formula. The complete canonical D₄ coefficient replay reuses the attributed MIT
Chevie.jl half-spin fixtures at revision
`a0a6890387c924be4e12cf6857c9ede87456be10`.
Ordinary D row selection reuses the existing MIT signed-cycle conventions and
shared Green factors. Routine tests require no Julia process.

The regular and mixed PGSp class catalogs are original MIT work using the existing GSp
trace-primary classification and exact polynomial arithmetic. It quotients
all multiplier classes by one rational scalar action, with exact
trace-negation fixed-point counts and weight-two multiplier covariance.
The [derivation](projective-symplectic-classes.md#exact-fixed-primary-calculation)
records the Möbius and Burnside steps. Independent tests enumerate finite-field
polynomials and scalar orbits; no external implementation or new reference
worker output is copied.

The mixed extension reuses the existing rational Sp labels and their simultaneous
GSp similitude action. Its scalar cycles preserve full partition colors, and
negation compares entire rooted label tuples modulo that single action. Exact
GL/unitary centralizer formulas and the attributed Sp class-size/Green factors
supply the mixed orders; the common multiplier index is applied once. The new
independent regressions count two-dimensional quadratic isometries and decorated
trace assignments directly, with full S₄/S₆ centralizer controls. No new upstream
code or Julia-generated fixture is introduced by this scalar-orbit reduction.

The regular PGSp formula adapter is original MIT work using the existing GSp
signed-cycle matcher. Original-lattice pullback has scalar weights (1,…,1,2)
and reconstructs the torus coordinates with the full return action. The shared
projective aggregator adds covering contributions at equal projected points;
no separate scalar-lift sum or stabilizer multiplier is introduced. Exact
rank-one and rank-two formulas and scalar-trivial GSp comparisons verify the
normalization. Mixed PGSp formulas remain a separate extension.

### Published symbolic GSp₄ comparisons

`test/fixtures/BreedingTable8.ts` transcribes the mathematical coefficients and
expanded formal character monomials for C1, C3, C4, C5 and C6 from Jeffery
Breeding II, _Irreducible characters of GSp(4,q) and dimensions of spaces of fixed
vectors_, [arXiv:1104.0705v2](https://arxiv.org/pdf/1104.0705v2#page=22)
(24 April 2016), §4.2, Table 8, printed page 22. Table 1 on printed page 9 and
the torus in equation (1) determine the independently documented class and
coordinate alignment. These are mathematical reference values; no source
code or PDF is included. Tests retain q and all three multiplicative
characters formally and use the existing public symbolic provider unchanged.

`test/fixtures/BreedingTable9.ts` derives the positive-two-cycle D2/D5
comparisons from the same paper, §4.3, Table 9, printed p.23. It records
the public PDF's SHA-256 and the generator and class-table locations.
These are literature-derived Deligne–Lusztig expressions: the printed
rows give Siegel induction, and [Oï, Lemma 2.14(4), Exercise 8.9 and
Proposition 11.14](https://masaooi.github.io/DL.pdf) supply the cuspidal
GL₂ character and the negative induction normalization. The
[comparison guide](symbolic-symplectic.md#published-positive-two-cycle-comparisons)
aligns a=γ^kϑ^i, μ=N(a) and the two native theta coordinates.
Literal coefficient and character-monomial fixtures retain both Λ and σ;
the original test adapter performs elementary multiplicative algebra
without constructing its expected values through a Green provider.

### Published even-characteristic Sp₄ comparison

`test/fixtures/EnomotoSp4.ts` records selected mathematical entries from
H. Enomoto, _The characters of the finite symplectic group Sp(4,q), q=2^f_,
Osaka J. Math. 9 (1972), 75–94, [DOI 10.18910/8596](https://doi.org/10.18910/8596),
Table IV-2, printed p.94: χ₅(k) on B₅(i), A₁ and A₂. The
[source notes](symbolic-symplectic.md#published-even-characteristic-quartic-comparison)
align the quartic generator, ordinary row and positive Deligne–Lusztig sign
for even q≥4. A pinned Lübeck-recomputed `Sp4.0` table cross-checks these
selected entries and the corrected R₃ parameter range. The fixture records
both reference hashes; scans and upstream source code stay outside Git.
Original verifiers inspect literal q coefficients, formal θ arguments,
intermediate norms and class guards through the public API. No production
helper constructs the expected expression, and no ordinary-character API is added.

### Literature-derived symbolic SO₅ comparison

`test/fixtures/SO5Literature.ts` records the SO₅ norm-plane images of the
same Breeding D2/D5 entries. The independent bridge is the algebraic matrix
construction in D. Zinoviev, _Relation of orbital integrals on SO(5) and
PGL(2)_, Israel J. Math. 106 (1998), 29–77,
[DOI 10.1007/BF02773460](https://doi.org/10.1007/BF02773460), I.2, equation (3)
and Lemma 1.2; the reviewed [arXiv scan](https://arxiv.org/pdf/0711.3849v1#page=9)
is pinned by SHA-256. Its matrix construction is used over fields of odd
characteristic. The [source notes](symbolic-deligne-lusztig.md#literature-derived-so₅-comparison)
give the precise torus and character pullback, class labels and signed degree.

The original MIT verifier certifies the primitive scalar-annihilating lattice,
paired roots and coroots, total Frobenius, and the regular Jordan label.
The expected q coefficients and theta arguments remain literal reference
data, independent of the Green provider. No upstream implementation or paper
scan enters the package.

### Published symbolic SU₃ comparisons

`test/fixtures/SimpsonFrameSU3.ts` records the mathematical C4/C5/C7 entries
from W. A. Simpson and J. S. Frame, _The Character Tables for SL(3,q),
SU(3,q²), PSL(3,q), PSU(3,q²)_, Canadian Journal of Mathematics 25 (1973),
486–494, [DOI 10.4153/CJM-1973-049-7](https://doi.org/10.4153/CJM-1973-049-7).
Class representatives and centralizers are in Table 1a, printed p.487;
χ_rt^(u) values are in Table 1b, p.488, with δ = −1; the comparisons rename
this character parameter v. Section 7, p.493, identifies the primitive generators. Hoyer–Nebe's
[equations (3)–(4) and Proposition 4.6](https://www.math.rwth-aachen.de/~Gabriele.Nebe/papers/ODSL3SU3.pdf#page=7)
calibrate the rational Borel torus and the real character subfamily, retaining
the genericity qualification explained in the
[SU₃ comparison guide](symbolic-deligne-lusztig.md#published-su₃-borel-comparisons).

The fixture records SHA-256 hashes of both source PDFs. The original MIT
test adapter normalizes exact q coefficients and full formal torus arguments
from typed expression trees, using the original SU lattice. It checks the
primitive character presentation, determinant twists, centralizers and
class conditions before comparing the literal entries. No numerical field
or character values supply the oracle; no paper scan or upstream code is
included. The runtime provider is unchanged.

### Published symbolic SL₃ nonsplit comparisons

`test/fixtures/SimpsonFrameSL3.ts` records the C4/C5/C7 geometry and the
`χ_rt^((q−1)v)` subfamily from [Simpson–Frame](https://doi.org/10.4153/CJM-1973-049-7),
Tables 1a–1b (printed pp.487–488), with δ = +1 and the §7 generator
conventions (p.493). It pins the reviewed public PDF by SHA-256. The
[SL₃ comparison guide](symbolic-deligne-lusztig.md#published-sl₃-nonsplit-comparisons)
records the admissibility, the C7 inverse generator, and the negative
Deligne–Lusztig normalization. [Oï, Corollary 8.5 and Theorem 9.13](https://masaooi.github.io/DL.pdf#page=63)
supply the general regular-character qualification and degree sign.

The original typed verifier checks the full determinant-one torus points,
centralizer orders and class guards before reducing character phases in
this subfamily. Literal exact coefficient fixtures keep q and v formal.
The same verifier runs against the installed package. Committed content
consists of mathematical entries, original test code and source notes;
runtime providers and public imports retain their existing behavior.

The elliptic C8 fixture uses Table 1b's unprimed `χ_(r²s')^(u)` column,
with u = 0,1,2. Each printed C8 entry is δ ωᵏ, independent of u. Table 1a
and §7 align h = τ and γ = γ₁^(q−1), with θ(h) = ω = γ^(N/3).
For q ≡ 1 modulo 3, exact polynomial divisibility proves that all three
Frobenius-related theta terms coincide. The source and installed tests
retain their total multiplicity three, with q and θ symbolic.

### Ordered cubic SL₃ label audit

The selected mathematical entries in `test/fixtures/SL3SplitLabels.ts`
pin Simpson–Frame Table 1b's split exceptional principal series at the
origin and subregular class, with q symbolic. The document hash is the
same one recorded for the other SL₃ comparisons above. Bonnafé's
[(14.2)–(14.3) and Corollary 15.14](https://arxiv.org/pdf/math/0504078)
fix the three Gelfand–Graev labels with inverse diagonal transport.
The [audit note](sl3-split-labels.md) gives the explicit comparison with
the existing Whittaker and determinant conventions. The exact tests also
reproduce the printed C3 representative collapse at q=7. Only the
printed u=0 row is assigned; u=1,2 retain the documented ambiguity.
The scan and rendered pages are not packaged. Runtime formulas are unchanged.

### Ordered cubic SU₃ label audit

The exact entries in `test/fixtures/SU3SplitLabels.ts` record the degree
and subregular value of Simpson–Frame Table 1b's cubic norm-one packet.
They use the same reviewed PDF hash. The [marked audit](su3-split-labels.md)
separately derives the Hermitian frame translation and the elementary
cubic finite-field sum, and applies Bonnafé's finite-group
[(14.2)–(14.3), Corollary 15.14(b)](https://arxiv.org/pdf/math/0504078v1)
to fix the intrinsic Gelfand–Graev labels. The matrix and absolute-trace
tests include a nonprime base field. They assign no unmarked
Simpson–Frame row indices and make no ATLAS correspondence. All three
rows in this packet pass PSU descent; a distinct cubic SU packet with
nontrivial central character supplies a negative control. No source
scan is packaged and the runtime evaluator is unchanged.

### Split SO₄ rational class signs

The [matrix audit](so4-class-signs.md) translates Prasad's Table 2 upper
transvections into Cameron's determinant quadratic space, using the
inverse/transpose appropriate to its tensor action. Shoji (2.9.1)
fixes the two primitive split signs. The literal root-factor order and
the two singular-plane rulings separately pin the very-even labels.
The expectations in `SplitSO4ClassMarks.ts` are derived mathematical
coefficients, not a copied ordinary character table. Exact even-model
sums, with Ladisch's normalized Weil trace as an independent input,
control the ordered values over q=3,5,9,25. Source PDFs and rendered
pages stay outside the package; no evaluator formula or default order
changes.

### Two nonsplit SO₈(3) class columns

`SO8MinusColumns.ts` records only the two selected class entries and
permutation-character information queried with GAP 4.14.0 / CTblLib
1.3.11. The public `ctoorth3.tbl` hash agrees with the decompressed
installed package. `scripts/oracles/nonsplit-so8-columns.g` reproduces
the actual printed `3f` / `3g` names and ATLAS `3F` / `3G` names before
they are used in the [audit](so8-minus-class-columns.md). Independent
Gram matrices fix the primitive marks; singular-line geometry proves
the symbolic polynomials. Rational parabolic induction connects that
action to the supplied-class ordinary evaluator. Only the aggregate
permutation character is compared; no native irreducible is assigned
an external row label. No runtime table or dependency is added.

### G₂ transport and mixed literature controls

`test/fixtures/G2Literature.ts` separates three mathematical references.
[Oï's course notes](https://masaooi.github.io/DL.pdf#page=95), Table 3 and §13.3,
control the Coxeter torus, its rational Weyl order and the degree. Original
integer-lattice calculations in the test harness prove its six formal transports.

The mixed long-root A₂ fixtures follow
[Geck, arXiv:2105.00722v2](https://arxiv.org/pdf/2105.00722v2), Example 2.6 and
Lemmas 2.5, 3.1–3.2, combined with the classical Green identity in
[Thiem–Vinroot (4.3) and Theorem 4.1](https://www.math.wm.edu/~vinroot/charunitary.pdf#page=8).
These are original literature-derived checks of the two coefficients 1−q and
1+q, not transcriptions of an exceptional-group character row. PDF hashes pin
the reviewed public documents; no scans are included.

A separate normalization check records the mathematical `X_3`/`k_{3,1}` entry,
its degree and class centralizer order from the public
[GenericCharacterTables `G2.111` reference](https://github.com/oscar-system/GenericCharacterTables.jl/blob/406ba0d0bc69f8738a03e81a145b96335608d47f/data/Tables/G2/G2.111.jl)
at revision `406ba0d0bc69f8738a03e81a145b96335608d47f`. The fixture records its
file hash, one-based row/column indices, Chang–Ree labels, q-congruence and
character domain. The original typed verifier aligns the primitive torus
coordinate before comparing coefficients and formal arguments. No GPL-covered
implementation, raw generic table or full row is bundled. The
[G₂ guide](symbolic-deligne-lusztig.md#g₂-supplied-class-literature-comparisons)
records the scope and distinguishes these three checks. Runtime code is unchanged.

## Orthogonal singular-line Steinberg induction

The [Steinberg-quotient line formula](orthogonal-line-steinberg.md) combines
standard Alvis–Curtis compatibility with Harish–Chandra induction and the
Digne–Michel canonical disconnected Steinberg formula. Its mixed image-line
support criterion and multiplicities are derived there by elementary quotient
linear algebra. The implementation shares the existing GO Steinberg
centralizer arithmetic and primary normalization. Exact degree checks use
the existing stored Julia split/twisted D fixtures; the quotient-sign control
is a symbolic fixed-flag count. No new external character table is copied.

The [polar quotient line inductions](orthogonal-line-polar.md) reuse the
proved mixed polar traces and the standard connected-centralizer Levi
reduction. Their exact coefficients are finite induced-character sums
over the elementary Jordan height filtration. The shared linear-primary
helper returns the full quotient partitions and Hall counts; the direct
polar evaluator and its quotient fibres share degree and trace functions.
Stored Julia split/twisted D fixtures check the marked quotient rows,
including triality-related equal-degree rows via their symbols.

The [ordered polar dual traces](orthogonal-polar-duality.md) are derived from
Digne–Michel component duality, its localization to a semisimple centralizer
and the classical type-A Green polynomial identities. The guide proves the
unitary sign at every odd characteristic, identifies the connected symbols,
and fixes both extension signs through the actual trivial-line Steinberg
induction. The implementation shares the Steinberg support and singleton
coefficient calculation with weighted-line induction, and obtains the dual
degrees by exact inversion of the existing polar degrees. Tests reuse stored
Julia Green polynomials and split/twisted D symbol-degree fixtures. The norm
rank-two and rank-three controls come from an independent exact Hermitian
flag calculation in the proof. No new live GO character-table oracle is claimed.

The weighted dual polar fibres apply that same proved component-dual trace
to every Jordan line quotient. The implementation recomputes the existing
Steinberg data on each normalized quotient and retains the R/S order and
canonical extension sign. Both Witt forms share the branching calculation.
Exact coefficient regressions are derived from the stated finite induced
action; stored Julia A3 and split/twisted D data check the quotient degrees
and dual symbol labels. No additional table data or mathematical assumption
is introduced.

## Odd-height exchange for orthogonal similitudes

The [ordered exchange proof](orthogonal-outer-exchange.md) derives the
nonsquare outer unipotent formula using Lusztig's disconnected character
sheaves, Shoji's connected comparison, Digne–Michel induction and the
ordered isometry expansion of Waldspurger. The convolution argument,
comparison of the proper signed swap on rational marks and determination
of its sign by a rectangular Schur-function calculation are deductions
given in the guide. The exact checks use the existing Julia odd orthogonal
Green tables and split and twisted D character labels. The higher GO
values follow from the proof.

The general unipotent selector implements this identity by folding the
marked torus point counts into local signed and ordinary partition sums.
It shares the ordered symbol, signed Weyl character, odd SO IC/Green and
GL/U primary providers. Stored Julia degree and rational Green columns
check the height-three coefficients and positive relative ranks through
B6, while the fixed canonical selectors independently check the
Steinberg and polar extension order. The PGO adapter reuses the GO
expression and its scalar condition.

## Ordinary outer orthogonal similitudes

The [ordinary transport proof](orthogonal-outer-ordinary.md) uses the
connected GSO and ordered O expansions, the odd-height exchange theorem,
Bonnafé–Rouquier concentration and Digne–Michel component induction.
The graph stabilizer classification, transfer of the connected fork
difference through genuine parabolic induction and conversion of the
spinor lift to common determinant coordinates are deductions given there.

The [symbolic controls](orthogonal-outer-ordinary.md#exact-regression-values)
use the existing Julia SO₄ torus induction, split D symbol and odd SO
Green fixtures. The fork convention can also be checked at ranks
2, 4 and 6 by grouping native uniform projections over each equal
pair of rows and comparing with the balanced signed Weyl transform.
The 28 individual fork differences on doubled positive partitions
agree with the halved symmetric-group formula. These checks concern
the ingredients of the proof. The displayed GO values are deductions
from it, without an independent ordinary GO table identification.

The ordinary GO and PGO tests check both graph-pair transports, ordered
square-outer restrictions, the doubled-slot coefficients and their
rational return labels, and the coupled unitary residue with and without
a spinor twist. The height-three inverse Fourier check uses the positive
B5 Green row in `classical-bc.json`. A separate comparison uses the
singular-line permutation calculation on repeated mixed primaries.

## E₆ Hecke character table and Schur elements

The E₆ provider adapts the literal trace polynomials, character labels,
class words and Schur factorizations of MIT Chevie.jl
[weyle6.jl](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle6.jl).
The table is credited to Meinolf Geck, April 1992. The library credits
Meinolf Geck and Jean Michel, Copyright (C) 1994–2001 The Chevie Team.
The existing MIT license and notice are retained. The source-array fixture
records the revision, SHA-256 digests and literal extraction method.
The [E₆ guide](hecke-e6.md#reference-and-validation) identifies the source
functions and independent checks.

## E₇ Hecke table, root choice and Schur elements

The E₇ data follow MIT Chevie.jl
[weyle7.jl](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle7.jl).
The table credits Meinolf Geck, July 1992. The library credits Meinolf Geck
and Jean Michel, Copyright (C) 1994– The Chevie Team. The generated files
retain those notices and the existing MIT license.

The fixture stores the 30 original q,v coefficient rows, their 30
sign-dual positions, the original zero-word abbreviations and all 60
Schur models. The test interpreter applies the native sign-dual rule,
while runtime evaluation uses homogeneous polynomials and the explicit
r²=−ab choice. The generator checks the source revision and file digests.
See the [E₇ guide](hecke-e7.md#source-and-checks) for the coefficient domain
and independent structural checks.

## E₈ Hecke table and Schur elements

The E₈ provider follows Jean Michel's March 1995 table in MIT Chevie.jl
[weyle8.jl](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl).
The generated modules retain the notices for The Chevie Team and Jean
Michel and contributors. The package includes `LICENSES/Chevie.jl.txt`.

The [E₈ source guide](hecke-e8.md#source-and-regeneration) identifies
the metadata, trace tuples, sign-twist rule, column scaling and Schur
products. The raw fixture and runtime tables share these sources. The
ordinary specialization has a separate check using Weyl characters
constructed from the reflection representation and root stabilizer.

## Direct products of Hecke and Weyl tables

The [product conventions](hecke-products.md) follow MIT Chevie.jl,
revision `a0a6890387c924be4e12cf6857c9ede87456be10`, copyright
2025 Jean Michel and contributors. The package preserves the license
in `LICENSES/Chevie.jl.txt`.

- [Cartesian indices](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Util.jl#L59-L81)
  place the last component fastest. TsChevie uses zero-based indices.
- [Class-word transport](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L875-L890)
  and [class products](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L933-L955)
  specify the generator embeddings, concatenation and class sizes.
- [Table products](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1180-L1193)
  and [ordinary Weyl tables](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1227-L1233)
  give the Kronecker order, comma-separated names and centralizer products.
  The empty product has value one. TsChevie keeps its existing type-A
  unit labels.
- [Hecke tables](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L518-L536)
  restrict the ordered parameters and roots to each diagram.
  [Schur elements](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L1340-L1345)
  multiply over factors in [character order](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L1377-L1378).

These are source-level comparisons. The TypeScript implementation reuses
the connected providers and selects entries by exact mixed-radix indices.
The [product checks](oracles.md#direct-product-table-checks) distinguish
independent identities from comparisons with those providers.

## Ordinary Weyl class functions

The [ordinary Weyl facade](weyl-characters.md) follows MIT Chevie.jl at
revision `a0a6890387c924be4e12cf6857c9ede87456be10`, copyright 2025
Jean Michel and contributors, with the original Team notices retained
in the generated files and `LICENSES/Chevie.jl.txt`.

- [Scalar products and decompositions](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1250-L1293)
  give the centralizer-weighted exact pairing and ordered Fourier coefficients.
  TsChevie returns Rational scalar products and separates rational coefficients
  from integral virtual-character decomposition.
- [D class powers](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyld.jl#L60-L74)
  retain the split index whenever the powered signed cycle type still splits.
  TsChevie implements the general signed-cycle formula, using its existing
  native minimal words and character formulas.
- Exceptional prime power maps are extracted from
  [G₂](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylg2.jl#L39-L40),
  [F₄](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl#L43-L46),
  [E₆](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle6.jl#L31-L36),
  [E₇](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle7.jl#L53) and
  [E₈](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl#L86).
  `scripts/generate-weyl-power-data.ts` checks the revision and each SHA-256
  before reading literal arrays and identity ranges. It converts one-based
  positions to zero-based indices and supports a deterministic `--check`.

Ordinary exceptional entries reuse the generic providers at ordered roots
(1,−1), with their native root normalization. Classical dimensions use hook
products; values reuse Murnaghan–Nakayama and the established split-D
correction. Indexed partition counts and factorized class-function arithmetic
are TypeScript constructions around these formulas, not new character tables.
The [validation notes](oracles.md#ordinary-weyl-class-function-checks)
separate source comparisons, structural identities and independent group checks.

## Embedded Weyl fusion and branching

The [fusion interface](weyl-fusion.md) uses actual embedded root reflections
and the existing positive subsystem base and reflection-word algorithms.
The paired Cartan matrix and an injective, equivariant map of every source
root certify the embedding. Class images use transported representatives.

The native class recognizers follow MIT Chevie.jl at
`a0a6890387c924be4e12cf6857c9ede87456be10`, copyright 2025 Jean Michel
and contributors, with the original Team notices and
`LICENSES/Chevie.jl.txt` retained:

- [G₂](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylg2.jl#L51-L54)
  separates the two reflection types; TsChevie uses the equivalent two root
  orbits, retaining the paired frame.
- [F₄](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl#L129-L134)
  uses permutation cycles on the long and short root orbits.
- [E₆](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle6.jl#L310-L312)
  and [E₈](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl#L2819-L2821)
  use cycles on all roots.
- [E₇](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle7.jl#L692-L701)
  additionally uses cycles of the central negative-root permutation times w
  to resolve the collisions. TsChevie checks distinct keys for every native
  class before returning a label.

Classical recognition reuses `SignedWords.ts` and `EvenSignedWords.ts`.
The signed-cycle parity retains the two D classes, and actual root images
retain the source fork or triality frame.

[Native induction](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1793-L1879)
has parent-character rows and subgroup-character columns.
TsChevie computes source-class sums entrywise and supplies lazy pullback and
centralizer-weighted induction on rational ordinary functions.
The [guide](weyl-fusion.md#restriction-induction-and-cost) proves the weighting
and Frobenius reciprocity. These operations do not extend the domain to generic
Hecke conjugacy or to preferred coset character extensions.

## Word-defined Weyl fusion

The [word-map facade](weyl-word-fusion.md) generalizes the existing root
embedding interface while retaining its native ordinary Weyl axes.
The pinned
[`induction_table` in Chars.jl, lines 1859–1877](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1859-L1877)
uses a class fusion and centralizer-weighted ordinary scalar products,
with target characters indexing rows and source characters indexing columns.
TsChevie keeps that orientation and computes requested entries lazily.
CHEVIE's generic finite-group infrastructure belongs to its PermGroups
dependency; this implementation does not claim its arbitrary table frontend.

Finite Coxeter relations certify the proposed word homomorphism.
The shared exact Schreier point-stabilizer chain certifies its image order
on the faithful ambient roots. Kernel order then follows from the
homomorphism theorem. A supplied inverse is checked against both finite
presentations and both composite identities; it is not trusted as a mark.
The guide gives these proofs and explains why matching class orders or
power maps alone would be insufficient.

The optional noninjective adjoint is an explicit extension: average over
the kernel, then induce from the image. The class-sum formula and Frobenius
reciprocity are proved in the guide, without assuming that the image has a
reflection presentation or requesting its character table.

Source comparisons use the unchanged pinned ordinary `groupValues` and
native metadata in `hecke-type-a-characters.json`, rather than claiming a
fresh native fusion export. Independent natural-permutation induction and
large structural checks are detailed in the
[validation inventory](oracles.md#word-fusion-and-branching-checks).
The existing root-fusion, labeling and attribution contracts remain intact.

## Reflection-subgroup normalizers

The [normalizer facade](weyl-normalizers.md) follows the actual pinned
[`normalizer` definition in PermRoot.jl, lines 1715–1733](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/PermRoot.jl#L1715-L1733):
stabilize the subgroup's reflections. Its full root subsystem gives the
equivalent set action for finite real reflection groups.

Parabolic generators use the
[standard-parabolic category in CoxGroups.jl, lines 665–691](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/CoxGroups.jl#L665-L691),
with arrows `w_J w_(J∪{s})` in written row-action order and Schreier loops
for its vertex stabilizer. This is the finite parabolic groupoid
construction associated with Howlett's normalizer theorem
(R. B. Howlett, “Normalizers of parabolic subgroups of reflection groups”,
J. London Math. Soc. (2) 21 (1980), 62–80).
The [guide](weyl-normalizers.md#parabolic-algorithm) explains the gallery
argument and the exact point-stabilizer order calculation.
The generic nonparabolic path instead applies ordinary Schreier
orbit–stabilizer directly to root sets. Neither enumerates ambient W.

The [stronger relative_group API in Eigenspaces.jl, lines 394–448](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Eigenspaces.jl#L394-L448)
requires a distinguished subset for its relative Coxeter presentation.
The [relative group and coset guide](weyl-relative.md#scope-and-checks)
records the two pinned definitions, the induced based action and the
independent root-permutation checks. The [fusion guide](weyl-coset-fusion.md#references-and-checks)
documents the common-parent convention and preferred induction comparison.
The chamber-stabilizer complement uses the existing attributed positive-base
descent. It preserves actions invisible on the subgroup roots, and its
normalization is relative to the actual chosen base.

Exact normalizer orders and split preferred root actions reuse the unchanged
21-case pinned `twistings.json` source inventory. Independent small root-set
stabilizers, ordered D fork actions and large structural cases are distinguished
in the [validation inventory](oracles.md#reflection-subgroup-normalizer-checks).
No new Julia output is fitted or assumed.

## Diagram twistings

The one-argument operation follows
[Chevie.jl graph generators and the integral Y-matrix filter](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Cosets.jl#L472-L546).
The [reflection representation](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/PermRoot.jl#L1566-L1635)
fixes the central subspace pointwise. The corresponding
[GAP3 CHEVIE operation](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/pkg/chevie/prg/coset.g#L348-L395)
provides a separate specification check for the lattice test and the
restriction to standalone data.

The element order follows PermGroups.jl v0.2.20, an allowed dependency of
the Chevie.jl revision above. The [stabilizer chain](https://github.com/jmichel7/PermGroups.jl/blob/5330d2d47ff1da8fa6b899953a8e77a4cb6e50c9/src/PermGroups.jl#L245-L319)
uses [breadth-first transversals](https://github.com/jmichel7/PermGroups.jl/blob/5330d2d47ff1da8fa6b899953a8e77a4cb6e50c9/src/Groups.jl#L367-L391).
Its [element list](https://github.com/jmichel7/PermGroups.jl/blob/5330d2d47ff1da8fa6b899953a8e77a4cb6e50c9/src/PermGroups.jl#L820-L830)
sorts the representatives at each level separately. The PermGroups.jl
copyright and MIT terms coincide with those in `LICENSES/Chevie.jl.txt`.
Combinat.jl [groups by a dictionary](https://github.com/jmichel7/Combinat.jl/blob/b69b11cbea6df1891d10d5613c0555c67777a607/src/Combinat.jl#L162-L167).
TsChevie takes distinct types in first-occurrence order. Compare different
frames and implementations by their simple images.

The [guide](root-data.md#diagram-twistings) explains the Hermite orbit and
the simultaneous indexing of the diagram group and lattice stabilizer.
The [validation inventory](oracles.md#diagram-automorphism-checks) separates
the published examples from independent lattice and group calculations.

## Asymptotic algebra and leading characters

The [asymptotic facade](hecke-asymptotic.md) uses the existing weighted
KL basis, cells, sparse generic traces and single-row Schur algorithms.
Its pinned MIT Chevie.jl source is revision
`a0a6890387c924be4e12cf6857c9ede87456be10`, copyright 2025 Jean Michel
and contributors; `LICENSES/Chevie.jl.txt` remains included.

- [KL.jl, lines 1040–1100](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L1040-L1100)
  defines `Lusztigaw` and `LusztigAw` as virtual-character coefficient
  vectors. They use different powers of v and a length sign on `ca_w`.
  The native G₂ examples anchor individual ordered rows.
  The cited definitions are Lusztig, _Characters of reductive groups
  over a finite field_ (1985), §§5.10.2 and 5.11.6.
- [KL.jl, lines 1110–1215](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L1110-L1215)
  supplies the actual `AsymptoticAlgebra` multiplication algorithm and
  distinguished unit. Its Alvis formula labels an output by the inverse
  of the loop element. The facade uses the equivalent positive C′ leading
  constants, with that output convention explicit.
  The cited algorithm is D. Alvis, _Subrings of the asymptotic Hecke
  algebra of type H₄_, Experimental Mathematics **17** (2008), 375–383.
- Lusztig, [_Hecke algebras with unequal parameters_](https://arxiv.org/abs/math/0208154),
  CRM Monograph Series **18** (2003), revised arXiv version (2014),
  §§13–15 and 18.3, gives the a-function, equal-parameter properties
  and associative J-ring with its distinguished unit. The API uses the
  finite crystallographic equal-parameter theorem and certified positive
  dihedral and F₄ extensions.
- Geck, [_On Iwahori–Hecke algebras with unequal parameters and Lusztig's
  isomorphism theorem_](https://arxiv.org/abs/0711.2522), arXiv v4 (2009),
  Proposition 5.1, proves P1–P15 for every positive dihedral weight function.
  This certifies B₂/G₂ in both strict chambers and at equal weights.
  The unit retains n_d=±1 as defined by Lusztig §14.1 and used in §18.3.
  In particular Lusztig §7.5(e) gives the sign (−1)^(m/2−1) at the
  larger-generator word of length m−1; the signs differ for m=4 and m=6.
  The same paper's Proposition 5.2 certifies positive F₄ factors. Its corrected
  Table 1 supplies independent a/f invariants, and Table 2 supplies ordered
  character-family groupings. Their Kondo labels align to the native rows
  by [weylf4.jl, lines 56–72](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl#L56-L72).
  Lemma 3.7 under E1 (verified in the proof of Proposition 5.2) recovers
  each distinguished coefficient from the leading traces and f-values.
  The [F₄ validation argument](hecke-asymptotic.md#full-f₄-cells) combines
  this identity with the signed projection and the specialized Lusztig
  map to test the character of every left cell in the four cases.

The guide proves the C/C′ sign conversion and the extension to tensor
factors with independent positive scales and certified unequal factors.
Character a/A endpoints follow
by taking valuations and degrees of the existing Poincare/Schur ratio.
It does not infer polynomial generic degrees or positivity for arbitrary
unequal weights.

`test/fixtures/AsymptoticReference.ts` reads the previously exported
literal Julia C′ expansions, regular generator actions and standard T
products. Its reference multiplication does not call the production
KL basis or conversion code. It separately applies the pinned Alvis
formula. The implementation uses the equivalent certified cell minima
and only requested C′ leading products. The [validation inventory](oracles.md#asymptotic-hecke-checks)
records these exact comparisons and their scope.

`test/fixtures/DihedralAsymptoticReference.ts` uses Lusztig §§7.3–7.6
and the pinned two-variable standard products to certify every leading
constant over each entire strict B₂/G₂ chamber. It does not run the
production KL recursion. `DihedralCharactersReference.ts` reconstructs
normalized traces by Cayley–Hamilton and Schur elements by the exact
normalized-basis character norm. G₂'s root preference is taken from
[weylg2.jl, lines 60–96](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylg2.jl#L60-L96).
The weighted ca_w/A_w extraction extends the equal-parameter source
definitions; it does not assert a positive almost-character interpretation.

The cell-minimum shortcut is the direct consequence of P1, P4 and P13
proved in the guide: the unique minimum of Delta on each left cell equals
its a-value and supplies its distinguished involution. P5/P6 determine its
signed unit. P8 requires x and y⁻¹ in the same left cell for a nonzero
product t_x t_y. The unique distinguished element in this cell isolates
the signed projection in the product with the unit. P12 and the
inclusion of standard-parabolic C′ bases preserve a-values and every
leading coefficient, so certified smaller parabolics reuse the same engine.
This does not identify their cells or units with ambient cells or units.
No all-pairs multiplication table or full F₄ cell computation is used
to obtain the documented small-support entries.

## Lusztig's homomorphism

The [H→J map](hecke-lusztig-map.md) implements the established definition in
Lusztig, [_Hecke algebras with unequal parameters_, revised 2014 version](https://arxiv.org/abs/math/0208154v2),
§3.5 and Theorem 18.9. The source basis is `c_w=C′_w`; dagger is the
A-linear involution `t_s→−t_s^(-1)`, fixing v. In this normalization
`phi(c_x^dagger)=sum_(d,z:a(d)=a(z)) h_(x,d,z) n_d t_z`.
The signed distinguished coefficient is n_d, including negative values.

Geck, [_On Iwahori–Hecke algebras with unequal parameters and Lusztig's
isomorphism theorem_](https://arxiv.org/abs/0711.2522v4), Theorem 2.9 and
Remark 2.10, gives this normalization and explains its relation to the
earlier output-dependent hat-n convention. Those maps differ by a
diagonal sign involution of J. Geck's `C_w=(C′_w)^dagger` differs from
the existing native `c` label here by `(−1)^length(w)`.
The explicit `cprime-dagger` label preserves that distinction.

P4 and P9 show that the defining a-filter retains precisely the left
cell of d among the possible targets of `c_x c_d`. The implementation
therefore takes the signed distinguished source column of each existing
sign-dual cell quotient. Every such column can be evaluated by
[shortening the multiplier](hecke-cells.md#canonical-basis-columns)
using simple C′ actions. P8 ensures that the same projection retains
all possible leading terms of a J product. P15, with the leading
coefficient taken in the right variable, makes the left cell action
commute with right multiplication in J.
The [guide](hecke-lusztig-map.md#sparse-computation-from-cell-quotients)
gives the projection argument, parameter conversion and rank-one anchor.

The tests independently assemble the full h-coefficients from previously
exported literal pinned Chevie.jl KL expansions and regular generator actions.
They apply the published signed formula with its a-value filter
independently of the quotient implementation. The map implements
Lusztig's theorem directly. The [oracle inventory](oracles.md#lusztig-homomorphism-checks)
states the exact comparisons.

In F₄ the comparison with the ordered class table uses Geck, §3
(Tits deformation, citing Geck and Pfeiffer, _Characters of Finite
Coxeter Groups and Iwahori–Hecke Algebras_, Theorem 8.1.7),
the leading-character formula below, and the [pinned generic
traces](oracles.md#f₄-hecke-character-tables). The comparison does not
require a matrix model for each irreducible J character.

### J characters and rational models

The [J module facade](hecke-asymptotic-modules.md) uses the same revised
Lusztig n_d/dagger normalization. [Geck, Remark 2.11 and the proof
of Theorem 2.12](https://arxiv.org/abs/0711.2522v4) shows that
`phi_1: Q[W]→QJ` is an isomorphism. Its exact rational inverse transports
the existing indexed generic model specialized at v=1 to a J action.
The generic model is selected first, preserving its native determinant-root
branch; actual ordinary specialization labels are checked from full class
vectors. The returned source action is also certified from sparse matrix
traces on every ordinary class.

The [cellwise factorization](hecke-asymptotic-modules.md#factoring-the-inverse-through-left-cells)
uses P8 and P15, together with the elementary identification
`Hom_J(J e,E) ≅ e E` for an idempotent e. Geck's Lemma 3.2,
Proposition 3.6 and Remark 4.2 justify filtering candidate cells by
the Schur a-value on the certified P1–P15 domain. His Proposition 5.2
covers positive F₄ weights. The cyclic elimination and the final
degree-sized basis change are the library's implementation of these facts.

Leading characters use
`chi_E^J(t_w)=[v^(-a_E)]chi_E((C′_w)^dagger)
=(−1)^length(w)[v^(-a_E)]chi_E(u_w)`,
where u_w is the normalized Hecke basis element.
The existing normalized `Lusztigaw` extraction is shared, so the two
interfaces transpose the same coefficients. The guide proves this
normalization from the signed block unit and the positive lower dagger
coefficients. It uses the leading-character theory of Geck §3 on the
already certified P1–P15 domain. No balanced-basis property is assumed of
the supplied generic matrices.

The pinned [KL.jl, lines 1130–1190](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L1130-L1190)
contains the ordered ten-word G₂ J-character example and the equal-parameter
`(-1)^a` extraction on its native C basis. That formula agrees with the
displayed convention on its equal-unit-weight support; it is not copied as
a sign rule for arbitrary rescaled or unequal weights. Existing source
attribution and `LICENSES/Chevie.jl.txt` remain unchanged.
The [oracle inventory](oracles.md#asymptotic-characters-and-representations)
separates source literals, independent full KL coefficients and actual model
trace checks. For F₄ the reference uses the literal generic table,
Geck's Table 1 and independent trace equations on the entire word axis.

## Preferred ordinary Weyl extensions

The [coset interface](weyl-cosets.md) follows MIT Chevie.jl at
`a0a6890387c924be4e12cf6857c9ede87456be10`, copyright 2025 Jean Michel
and contributors, with original Team notices and
`LICENSES/Chevie.jl.txt` retained.

- [Cosets.jl, lines 194–248](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Cosets.jl#L194-L248)
  specifies preferred extensions, descent of scalars and the unique rational
  triality extension.
- [weyl2a.jl, lines 70–97](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2a.jl#L70-L97)
  supplies the partition sign and longest-element intertwiner.
- [weyl2d.jl, lines 46–74](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2d.jl#L46-L74)
  selects the ordered preferred B bipartition. Its
  [matrix construction](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2d.jl#L263-L271)
  restricts B and takes the special generator as Phi.
- [weyl3d4.jl, lines 17–84](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl3d4.jl#L17-L84)
  provides native words, restriction indices and seven preferred traces.
  TsChevie instead constructs triality through a certified F4 root
  embedding and rational existing models; no new table is interpolated.
- [weyl2e6.jl, lines 269–276](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2e6.jl#L269-L276)
  fixes the a-value sign of the longest-element intertwiner.
  Its native a-list is checked against the existing Schur valuations.

The guide proves the sparse component contraction and explains the rational
triality normalization. These implement the cited conventions, with no
claim of new preferred-extension theory. The action is the normalized
forward diagram permutation; additional central action inflates trivially.

## Generic Hecke coset traces

The [generic interface](hecke-cosets.md) follows MIT Chevie.jl at
`a0a6890387c924be4e12cf6857c9ede87456be10`, copyright 2025 Jean Michel
and contributors; the original Chevie Team notices and
`LICENSES/Chevie.jl.txt` are retained.

- [weyl2a.jl, lines 70–95](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2a.jl#L70-L95)
  gives the preferred partition sign, parameter-inverse trace formula and
  normalized longest-element intertwiner.
- [weyl2d.jl, lines 263–271](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2d.jl#L263-L271)
  restricts the preferred B model with special ordered roots (+1,−1),
  taking its special generator as Phi. Native ordered pairs and odd
  cycle words are shared with the ordinary provider.
- [weyl2e6.jl, lines 229–276](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2e6.jl#L229-L276)
  explains the a-sign and inverse-parameter trace construction and gives
  the stored preferred v-polynomial table. The runtime uses the existing
  ordinary E₆ Hecke trace provider, not this stored twisted table.
- [HeckeAlgebras.jl, lines 838–887](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L838-L887)
  documents the central full-twist scalars. For one reflection class
  the guide derives κ=N(d+t)/d from the reflection multiplicities.
- [weyl3d4.jl, lines 48–64](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl3d4.jl#L48-L64)
  supplies all 49 native generic triality traces. Its seven actual
  [matrix models, lines 71–163](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl3d4.jl#L71-L163)
  supply sparse generator columns and the exact constant signed Phi.
  Homogenization sends −1 to b, v² to a and v to r with r²=−ab;
  no inverse parameter is used. The 49 trace polynomials are separate
  from these matrices. Both are compared by actual matrix-derived traces.
- [HeckeAlgebras.jl, lines 1177–1260](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L1177-L1260)
  provides class-polynomial reduction by cyclic shifts and quadratic
  descent. TsChevie caches its sparse coefficients independently of the
  chosen row and uses the inverse diagram generator in twisted descent.

The finite Coxeter Red-Min and strong-conjugacy input is established
literature: Geck–Pfeiffer, _On the irreducible characters of Hecke algebras_,
Adv. Math. **102** (1993), 79–94; Geck–Kim–Pfeiffer,
_Minimal length elements in twisted conjugacy classes of finite Coxeter
groups_, J. Algebra **229** (2000), 570–600,
doi:10.1006/jabr.1999.8253; and He–Nie,
_Minimal length elements of finite Coxeter groups_, Duke Math. J.
**161** (2012), 2945–2967, doi:10.1215/00127094-1902382.
The implementation does not claim new preferred-extension or Red-Min theory.

`scripts/generate-hecke-coset-fixtures.ts` checks the pinned revision and
both ²E₆/E₆ source hashes before reading the 625 literal polynomials,
class words, labels and preferred a-signs. This ²E₆ fixture is test data,
excluded from the package; the ²E₆ runtime uses the existing untwisted
provider rather than shipping the twisted table.
The [validation inventory](oracles.md#generic-hecke-coset-checks)
separates this source comparison from the independent B4 oracle and
actual sparse-matrix tests.

`scripts/generate-hecke-triality-data.ts` checks the same pinned revision
and the exact `weyl3d4.jl` SHA-256 digest before extracting seven sparse
models, the 49 trace polynomials and a test fixture with native axes.
The restricted arithmetic reader is shared with the F₄ matrix extractor;
it never executes Julia code. Matrix literals and trace literals are
separate source definitions, and all native matrix-derived traces are
compared with the trace expressions. This is source extraction plus
independent algebra-relation checking, not a fresh Julia run or a new
preferred-extension theorem. The ordinary F₄ realization is retained
for ordinary axes and checks; it is not assumed to extend to generic
Hecke matrices.

## Native twisted Weyl classes and powers

The [native table interface](weyl-cosets.md#native-coset-tables) uses the same
pinned MIT Chevie.jl revision and preferred extensions:

- [weyl2a.jl, lines 6–49](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2a.jl#L6-L49)
  supplies the longest-in-class cycle construction, native descent words
  and ordinary partition ordering.
- [weyl2d.jl, lines 6–54](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2d.jl#L6-L54)
  filters odd B signed-cycle types, rewrites the representative words and
  selects preferred ordered B character pairs. The implementation extends
  the existing parity-count class selector and uses an exact counting
  automaton for the beta-set preference, rather than filtering a catalog.
- [weyl3d4.jl, lines 17–43](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl3d4.jl#L17-L43)
  fixes the seven ordered words, root-cycle recognition, native class
  names, class sizes, row parameters and ordinary restriction indices.
- [weyl2e6.jl, lines 11–25](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2e6.jl#L11-L25)
  supplies 25 ordered translated class words and the ordinary E6 labels.

`scripts/generate-weyl-coset-data.ts` checks the revision and both source
SHA-256 digests before extracting literal E6/triality metadata.
Trace entries reuse the existing exact preferred providers; no second
character-value table is stored. Classical and opposition class sizes use
ordinary centralizer formulas; triality sizes are pinned metadata.

The guide proves the component-cycle centralizer formula and the actual
semidirect-product power construction. Powers carry their target Wφ^k
explicitly and retain extra central-lattice action. The source's translated
ordinary element orders are not substituted for actual coset element orders.
Independent conjugacy orbits and reflection matrices are documented in
[the validation inventory](oracles.md#native-weyl-coset-table-checks).
