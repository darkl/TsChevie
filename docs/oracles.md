# Exact CHEVIE oracle fixtures

## Semisimple elements

`semisimple-elements.json` records 14 complete native `ss`, `orbit` and
`centralizer(W,s)` outputs at the pinned public MIT
[Chevie.jl revision](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
Every coordinate and root phase is serialized as an exact reduced fraction
with positive denominator, normalized to [0,1); zero is `"0"`. Expected and
actual sides use this same schema. Orbit sets are sorted by their canonical
coordinate strings, while connected roots retain native order.

The cases include a pure torus, central SL₂ versus disconnected PGL₂,
SL₃/PGL₃ regular elements, GL₃ with an A₁ centralizer, the PGL₄ A₁-factor
exchange, the distinct Spin₄/SO₄/PSO₄ lattices, a D₄ four-component
centralizer, and the G₂ non-Levi A₂ centralizer. Split and unitary cases
also compare the exact full qF pullback at q=2. These fixtures concern
geometric torus conjugacy and embedded centralizers.

The fixture stores complete ambient paired roots, all Weyl-orbit points,
word actions, connected paired roots and inclusion indices. Native
`ExtendedReflectionGroup.F0s` generate the component complement; the exporter
closes this finite matrix group and stores every full ambient action,
including identity. Thus comparisons retain the action on a connected
centralizer torus even when it has no roots. Neither a generator-list choice
nor a particular transporter word is used as a substitute for the exact
action comparison.

Regenerate explicitly:

```sh
julia --project scripts/oracles/semisimple-elements.jl > semisimple.ndjson
npm run fixtures:semisimple -- --from semisimple.ndjson
```

The importer checks the pin, source-file hashes, schema and full case inventory.
Normal and installed-package tests use the committed fixture without Julia.
Supplemental independent tests compare small Weyl stabilizers, component
closure, a large integral basis shear, and the C₁₀ torus complement inside
PGL₁₀ without enumerating S₁₀. Fraction-order/sign normalization and torus
arithmetic also have direct exact regressions.

## Rational semisimple splitting

`semisimple-rational.json` contains 20 native cases at the same pinned MIT
Chevie.jl revision. Its explicit exporter uses `ss`, `centralizer`,
`spets`, native `Frobenius`, and `generic_order`. It closes twisted classes
by b⁻¹aF(b) in the finite component complement. The TypeScript algorithm
uses abelian coboundary cosets, giving a separate implementation of that step.

The cases include split PGL₃ over F₄/F₂, PGL₄, unitary PSU₃, GL₃/SL₃,
Spin₄/SO₄/PSO₄, split D₄ and both triality orientations, split/swapped tori,
and identity/pseudo-Levi controls. Fixtures retain complete ambient paired
simple roots, the original and transported Frobenius matrices, component
actions, every labeled twisted class and its connected Frobenius. Exact
connected/full order polynomials use the shared sorted [exponent,a,b]
coefficient schema. Both the supplied native transporter and the computed
alcove transporter are checked, allowing the corresponding affine change
of component labels.

`semisimple-rational-pgl3.json` is an independent finite-field calculation.
Companion matrices of X³−c label the projective classes. For each nonzero
lambda, the generator solves X S=lambda S X over F₂ or
F₄=F₂[alpha]/(alpha²+alpha+1). Each solution space has dimension three;
its q³ vectors are checked for nonzero determinant. Dividing the total by
q−1 gives the full projective centralizers 3 and 27,63,63. The Galois
permutation of eigenvalues supplies the exact connected torus matrices
and order polynomials, including the two distinct classes of order 63.
This fixture has its own generator provenance, separate from the native
Julia source pin.

Regenerate explicitly:

```sh
julia --project scripts/oracles/semisimple-rational.jl > rational-ss.ndjson
npm run fixtures:semisimple-rational -- --from rational-ss.ndjson
npm run fixtures:semisimple-pgl3
```

Routine and installed-package tests read both committed fixtures without
Julia. Additional controls check u w F(u)⁻¹ transport, full integral basis
shears, input validation and the PGL₁₁ case with enumeration methods disabled.

## Finite-field semisimple enumeration

`semisimple-enumeration.json` contains 13 independent finite-field cases,
with all 88 rational semisimple classes. Small GL/SL/PGL and U/SU/adjoint
unitary groups are enumerated as actual matrices over the recorded finite
fields. Conjugation orbits determine full centralizers; prime-to-p element
orders select the semisimple classes. Projective unitary fixtures take U₂(q)
modulo its full rational scalar center, matching the adjoint datum's F-points.

GL₄(2) and PGL₃(4) use the independent characteristic-polynomial classification.
A monic nonzero-constant polynomial determines one semisimple GL class;
its irreducible degree/multiplicity factors give the centralizer products
GLₘ(qᵈ). Projective scalar-polynomial orbits give rational PGL classes, with
the scalar stabilizer included in the full centralizer. Thus the three
X³−c cases in PGL₃(4) retain distinct identities even when orders agree.

Primitive polynomial bases and splitting-field generators are recorded.
Factoring each characteristic polynomial there gives exact eigenvalue
phases and the full inverse Frobenius permutation on characters. Unitary
records use negative-q eigenvalue Frobenius. Tests identify classes by
these phases and Frobenius matrices before comparing orders, then require
a bijection with the entire returned list. The exchanged SL₂ control
transports the exact SL₂(9) matrix classes to q=3 with factor-swapping Frobenius.

Generate explicitly, independently of the runtime:

```sh
npm run fixtures:semisimple-enumeration
```

Normal and installed-package tests read the committed fixture. Supplemental
checks use the odd-order cycle types of Sp₄(2)≅S₆ and the five SL₄(3) torus
Smith structures in the public
[CHEVIE semisimple guide](https://jmichel7.github.io/Chevie.jl/stable/semisimple/#Chevie.Semisimple.structure_rational_points_connected_centre).
Four selected pinned native splitting fixtures also compare every centralizer
order coefficient after orbit identification: PGL₄(3), SO₄(3), D₄(3), and the
identity orbit in triality D₄(2). Native and independent fixture provenance
remain separate.

## Mixed Jordan classes

`mixed-classes.json` contains 20 independent exact cases, with all 110
connected rational unipotent labels and their 70 mixed fusion orbits.
The schema records field size, constructor, torus phases, rational semisimple
cocycle index, embedded root blocks, full semisimple centralizer order and
rational component order. Each connected key is a complete ordered partition
tuple plus its rational unipotent component index. Each mixed orbit stores
all member keys and its component stabilizer order.

Small GL₂, SL₂ and U₂ controls enumerate actual rational matrices and their
unipotent conjugation orbits, including the two regular SL₂(3) classes.
The split PGL₄(3) control enumerates GL₂(3)×GL₂(3), its block-swap normalizer
and all 81 block-diagonal unipotents. The scalar quotient gives centralizer
order 2304 and the three full orbits have sizes 1,16,64. This independently
checks the component fusion as well as the connected rational labels.

Higher block controls use Jordan classification in GL_m(q^d). A cyclic
projective scalar stabilizer rotates the embedded equal-eigenspace blocks;
Frobenius cocycles constrain the rational partition tuples to their cycles.
Necklace orbits give the component fusion, and
GL_m(q^d)^(k/d)/(q−1) times the fixed component order gives the full
semisimple centralizer order. The C₄ case distinguishes cyclic rotations
from arbitrary permutations; two-block cases distinguish equal flattened
partitions with different factor supports. Reordered paired-root tests keep
these supports in the actual ambient lattice.

Generate explicitly, without importing the runtime or starting Julia:

```sh
npm run fixtures:mixed-classes
```

Source and installed-package tests compare every connected key, orbit member
and exact order. They preserve original semisimple/connected datum identities
and verify that all rational labels occur once after fusion. The public
[API guide](mixed-classes.md) records the certification boundary and the
orthogonal multiple-rational-label certificates described below.

## Rational torus intersections

`torus-semisimple-intersection.json` contains 30 independent exact cases,
31 matching torus points and 47 individual component transports. Each case
records the field, isogeny lattice, exact eigenvalue phases, torus word, chosen
semisimple Frobenius transporter and rational component word. Each point stores
its exact coordinates, a rational GL/U torus lift and every separate component
transport, labeled by its scalar shift and full signed Frobenius permutation.

The generator enumerates natural eigenvalue cycles using alpha=epsilon\*q:
a cycle of length d has |alpha^d−1| possible phases. Determinant one selects
SL/SU points; quotienting rational central scalars gives PGL/PSU points.
This construction uses exact fractions independently of Smith reduction.
It then enumerates natural permutations, tests the selected rational Frobenius
against the ordinary connected eigenvalue stabilizer, and quotients by that
stabilizer. Distinct scalar shifts retain distinct component transports.
Expected torus actions are canonical under conjugation by this connected
stabilizer; both sides compare these same full signed actions.

The PGL₄(3) involution matrix has all five torus cycle types checked for both
rational classes. The (2,1,1) torus has order 16 and meets the split class in
one point, with scalar-shift 0 and 1/2 transports reflecting different A₁
factors; it meets the nonsplit class in no points. PGL₃(4) retains three
separate component transports even on a root-free centralizer where all three
torus matrices agree. PGL₃(2) checks nontrivial component Frobenius descent.
GL through dimension five, central SL₂, U₁ and U₂ supply connected, isogeny
and twisted controls. Supplemental regressions transport complete matrices
through reordered roots and a large integral basis shear.

Regenerate explicitly without the runtime or Julia:

```sh
npm run fixtures:torus-intersection
```

Source and installed-package tests compare every exact point, component
label and full torus action. They also verify the original datum/Frobenius
identities and the connected relative words. See the
[API guide](torus-intersection.md) for completeness bounds and Green-assembly scope.

## Reflection subcosets

`subspets.json` records 13 complete native reflection-subcoset constructions at
the pinned MIT [Chevie.jl revision](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
Cases include nonsplit GL₃ and U₄ tori, non-torus Levis, exchanged A₁/A₂
components, SL₄ and its intermediate quotient, reordered simple roots,
chamber normalization, a nonparabolic G₂ subsystem and an embedded D₄ in F₄.
Each case stores the complete ambient and subsystem root/coroot arrays,
simple and full inclusion maps, the original wF matrix and its normalized
representative. Every integer entry and root index is compared directly,
through both source and installed public APIs. The fixture records zero-based
conventions and source-file hashes; normal tests run without Julia.

Generate explicitly with `julia --project scripts/oracles/subspets.jl > subspets.ndjson`,
then import with `npm run fixtures:subspets -- --from subspets.ndjson`. The importer
requires the recorded pin, source hashes and full case inventory. Independent
tests also cover nested inclusions, negative/redundant generators, immutable
snapshots, central inversion and a component exchange with nontrivial return action.

## Diagram automorphism checks

`test/diagram-twistings.test.ts` translates the [pinned diagram examples](provenance.md#diagram-twistings)
for D₄, SO₈ and A₃ × A₃ to ordered simple images. These are source
examples. Independent checks use the three index-two D₄ quotients,
diagonal centers in A₃² and D₄², and an interleaved, sheared lattice basis.
For A₁⁷ with binary coweight generators whose columns are all nonzero
vectors in dimension three, the test constructs the 168 column
permutations directly from ordered binary bases. Further checks address
a rank-19 factorial index and a permutation of order 2,310 with a fixed
central direction. The installed test uses the triality action in
`weylCosetCharacters` and checks both overloads of `twistings`.

## Rational-form enumeration

`twistings.json` records 21 pinned native examples with 53 rational forms:
split and unitary tori and Levis; SL₄ and its intermediate quotient;
long/short and nonparabolic B₂ embeddings; triality; exchanged SL₂ factors;
the D₄ subgroup in F₄; and the split/twisted E₆ D₄ examples. Complete integer
root/coroot matrices, inclusions and full Frobenius matrices are compared
through source and installed public APIs. Triality changes the root-normalizer
quotient's eight split classes to two twisted classes, and moves an A₃ type
to a Weyl-conjugacy class with no rational form.

The exporter calls native `twistings`, conjugates each native representative
under the native positive-base stabilizer, and chooses its ambient shortlex
minimum. The fixture records that common convention alongside CHEVIE's
original words and matrices. Tests compare both choices through the public
subcoset API. Quotient orders, class sizes and centralizers provide independent
inventory checks. Full source hashes and zero-based conventions are recorded.

Run `julia --project scripts/oracles/twistings.jl > twistings.ndjson` explicitly,
then `npm run fixtures:twistings -- --from twistings.ndjson` to import the
complete matching export. Routine tests and CI use the committed fixture.
Independent controls preserve pure-torus Frobenius and central inversion,
validate paired embeddings, and check the enumeration budget.

The indexed [rational-twistings catalog](rational-twistings.md) replays all
21 cases and 53 forms with quotient class sizes and centralizers. Nonempty
subsystems match every ambient-shortlex word and full paired matrix; tori
translate the saved words to native coset labels. Independent raw
H-left/N-conjugacy orbits check split, unitary, nonparabolic and triality
cases and component cycles without using positive-base projection.
High-rank structural controls use a repeated GL20 Levi, an E7 Levi in E8,
and an SL29 torus of order 2520. No new table data or live Julia run is
needed for these checks.

## Green and unipotent tables

The files under `test/fixtures/oracles/` record exact Green and unipotent tables generated by
[Chevie.jl revision 00aacd4d90da277a3ea1567802c254d94c052cc9](https://github.com/jmichel7/Chevie.jl/tree/00aacd4d90da277a3ea1567802c254d94c052cc9).
Chevie.jl is MIT licensed; its copyright and license are preserved in
[LICENSES/Chevie.jl.txt](../LICENSES/Chevie.jl.txt). B/C source retains
Jean Michel & Goetz Pfeiffer (C) 1994-2012; the G₂ data credit Meinolf Geck
and Jean Michel. Type D retains (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer
1994-2001. All 269 original value cases are retained across seven files.
The separate `classical-bc-higher.json` adds ten cases from the public MIT
[Chevie.jl fork at a0a6890387c924be4e12cf6857c9ede87456be10](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10),
whose license and B/C source notices are unchanged. Together the eight files
contain 279 cases, including 47 symbolic cases.
Each file records source revision, case parameters, coefficient
domain, and row/column and Frobenius conventions.

A polynomial is an ascending array of `[exponent, a, b]` triples for
`(a + b*zeta3)*q^exponent`, in the basis `(1,zeta3)` with
`zeta3^2+zeta3+1=0`. Rational coordinates are strings with coprime numerator
and positive denominator. Zero coefficients are omitted. The zero polynomial
is `[]`. Negative Laurent exponents are retained. The same canonical serializer
normalizes actual and expected coefficients before exact comparison; equivalent
term orders, padding, fractions and cyclotomic representations are regressions.

`npm test`, `npm run coverage` and `npm run test:fixtures` use committed data
without Julia or network access. The last command tests a separately installed
npm tarball. Complete symbolic coefficient comparisons are the primary parity
check; numeric cases additionally check evaluation and specialization.

Regenerate explicitly with an instantiated checkout at the pinned revision:

```sh
CHEVIE_JULIA_PROJECT=/path/to/Chevie.jl npm run fixtures:generate
```

This loads Julia once and runs `scripts/oracles/fixtures.jl`. The Julia exporter
checks its source revision and emits the canonical exact schema directly.
A saved exporter result can be imported with
`npm run fixtures:generate -- --from /path/to/output`; its provenance header
must identify the pinned revision. `--only classical-bc.json` selects that file.
Generation fails if any expected cases are missing. Review regenerated files
and run the ordinary fixture tests before committing. The fixture JSON uses
one case per line for deterministic diffs and is excluded from prose formatting.

The separate `CHEVIE parity` workflow is manually dispatched. It runs full live
reference checks. Ordinary push and pull-request CI use the committed fixtures
and do not install or launch Julia. Test fixtures are not part of the runtime
npm package.

`classical-d.json` contains complete D4–D8 and CSO8/CSO10 tables: seven symbolic
cases and q=3,5,27,49,125 for each group. The q=125 specialization is outside
the interpolation sample range. Periodic symbol indices, split Weyl class
indices, very-even +/− classes, component labels and full Springer correspondence
are explicit metadata. The D8 case exercises a nonprincipal Springer series.

`classical-bc-higher.json` contains complete PSO₁₃ (B₆) and PSp₁₄ (C₇)
tables: two symbolic cases and q=3,5,27,125 for each group. The q=125 cases
are held out from interpolation. Generate only this file using an instantiated
checkout of the separately pinned fork:

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:generate -- --only classical-bc-higher.json
```

This runs `scripts/oracles/classical-bc-higher.jl`. To reuse a warm Julia process,
include that fixed script and save its output, then import it with
`npm run fixtures:generate -- --from /path/to/output --only classical-bc-higher.json`.
The importer validates the recorded source pin and never relabels the original
upstream fixtures as fork outputs. The two references use the same canonical
coefficient schema and exact comparison code.

`unipotent-classes.json` records 102 geometric-class cases from the same pinned
public fork: GL/PGL/SL in degrees 2,4,6,9,10 and three intermediate isogenies in
p=0,2,3, plus Sp/PSp/CSp in ranks 1–8 and p=0,3. It compares complete public
class records, including isogeny- and characteristic-dependent component orders.
These integer records use `chevie-geometric-classes-v1`; they contain no symbolic
polynomial coefficients. Regenerate explicitly with
`CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:classes`, or include
`scripts/oracles/unipotent-classes.jl` in a warm reference and import the saved
output with `npm run fixtures:classes -- --from /path/to/output`. Routine fixture
tests check both class and value data through the installed package.

`classical-class-metadata.json` records 58 cases from that same fork: 38
characteristic-two cases across B₂/B₃/B₆, C₂/C₃/C₆, D₄/D₅/D₈ and their
isogenies, plus 20 generic odd-characteristic cases. It compares 1,476 class
records, 2,235 local systems and 2,358 closure covers through source and installed
APIs. The schema `chevie-classical-class-metadata-v1` retains CHEVIE class and
relative Weyl-character order, zero-based indices, epsilon-zero multiplicities,
and exact central roots of unity as minimal `(order,exponent)` pairs.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:classical-metadata
```

For a warm reference, include `scripts/oracles/classical-class-metadata.jl`, save
its output and import it with `npm run fixtures:classical-metadata -- --from
/path/to/output`. Ordinary tests never execute this exporter.

`twisted-spin-classes.json` is explicitly **reference-only**. It preserves all
class, Springer and rational-class labels for Spin⁻₁₀ in characteristic 3 at
q=3 and q=9. The effective component groups and retained central characters
differ; TypeScript exposes their geometric records and closures, while rational
labels and Springer series await verified Frobenius and quotient algorithms.
This fixture is checked for its recorded contrast,
not counted as public API parity. Regenerate by including
`scripts/oracles/twisted-spin-classes.jl` in the pinned reference and running
`node scripts/generate-spin-contrast-fixtures.ts --from /path/to/output`.
The generator also accepts `CHEVIE_JULIA_PROJECT` for a separate explicit Julia
run. Its exact phase encoding is the same as the split metadata exporter.

`odd-orthogonal-classes.json` adds 55 parity cases in the exact integer schema
`chevie-odd-orthogonal-classes-v1`: SO and order-two SO/PSO twists at ranks
4,5,6,8 and p=0,3,5, SO-minus10 at q=3,9, gpin-minus at ranks 4,5, plus B/C
controls. Complete paired simple-root matrices and full ambient Frobenius
matrices distinguish the isogenies. Springer indices, central phases, relative
Frobenius permutations, closure covers, component invariant factors and rational
class labels are compared through source and installed APIs. Component character
tables and element-order distributions are retained as additional exact oracle
evidence; character-table entries are integer strings in these cases. The public
API exposes invariant factors and labels, not those character-table matrices.

The same exporter produces `odd-isogeny-inventory.json`, containing ten
**reference-only** Spin B3/B4/B6/D4/D5/D6/D8 and half-spin D4/D6/D8 cases.
These are not counted as implementation parity. In particular the regular
Spin10 component is independently C4, whereas the source uses A1 x A1.
The full reasoning and the Spin-minus q=3/9 distinction are documented in
[unipotent data](unipotent-data.md#independent-spin-component-check).

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:orthogonal
```

To reuse one warm process, include `scripts/oracles/odd-orthogonal-classes.jl`
once, save its output, then run `npm run fixtures:orthogonal -- --from
/path/to/output`. The importer checks the source pin and complete case counts.
It neither rewrites source discrepancies nor runs Julia in routine tests.

`spin-class-records.json` contains 51 **field-parity** cases in
`chevie-spin-class-records-v1`: semisimple Spin B₃/B₄/B₆/B₇, Spin D₄–D₈,
half-spin D₄/D₆/D₈, and order-two Spin D₄–D₈ twists, all in p=0,3,5.
The whitelist in `parityFields` covers exact input lattices and Frobenius,
partitions, names, dimensions, geometric component orders and closure covers.
Full source Springer series and component labels are retained as reference-only
fields. `untwistedComponents` records the underlying geometric datum;
`sourceComponents` records the actual result after Frobenius filtering.

`spin-field-contrast.json` contains twelve **reference-only** split/twisted
Spin₁₀/Spin₁₂/Spin₁₄ cases at q=3,9 in p=3. The accompanying tests derive
regular geometric components and rational counts independently from Clifford
relations and the integral Frobenius. The raw oracle's odd-rank C₂ × C₂ model
is never relabelled C₄. Literal exceptional supports in `verify-spin.ts`
check the corrected public invariant factors through the installed API.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:spin
```

With a warm reference, include `scripts/oracles/spin-class-records.jl`, save
its output and run `npm run fixtures:spin -- --from /path/to/output`. The source
pin is the same public MIT fork as the classical metadata fixtures. Existing
Spin inventory and contrast fixtures remain unchanged.

`spin-descent.json` adds 64 **field-parity** cases in `chevie-spin-descent-v1`:
split Spin₇/Spin₉/Spin₁₀/Spin₁₂/Spin₁₄/Spin₁₆/Spin₁₈, half-spin₈/half-spin₁₂/
half-spin₁₆, and order-two Spin₈–Spin₁₈ twists, at q=3,9,5,25. Exact integer
histograms store sorted `[element order, multiplicity]` pairs. Geometric
component groups are taken from the underlying split datum before Frobenius
filtering; the field-selected groups and rational labels are retained separately.

`verify-spin-descent.ts` compares full input matrices, partitions, names,
geometric component orders, center histograms and rational counts through the
installed API. Its literal exception list identifies the cyclic centers that
the source models as C₂ × C₂, including the nonabelian Spin₁₈ support (9,5,3,1).
The 200 center contrasts and 25 split q=3 count contrasts have independent
Clifford expectations; all other values in the comparison fields must match.
The raw source labels and whole-group element-order histograms are reference
fields. Matching centers and counts does not validate a group isomorphism or
rational-label correspondence.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:spin-descent
```

To reuse a warm process, include `scripts/oracles/spin-descent.jl`, save its
output and run `npm run fixtures:spin-descent -- --from /path/to/output`.
The importer verifies the revision, schema and complete 64-case matrix size.
The ordinary tests and CI consume the committed JSON.

`unipotent-characters-a.json` contains 30 **parity** cases in
`chevie-unipotent-characters-a-v1`, from the same pinned public MIT fork.
GL/SL/PGL dimensions 2,3,4,6,9,10,12 are checked independently, alongside GL₁,
SL-mod parameters (4,2), (6,2), (6,3), (12,3), tgl parameters (5,2), (6,5), and
tori of ranks zero and three. Full paired input matrices are retained.

Characters use `charnames(UnipotentCharacters(W))` and CHEVIE order. Generic
and fake degree polynomials use the existing `chevie-exact-laurent-v1` sparse
coefficient schema: sorted exponents, reduced signed rational coordinates in
(1,ζ₃), and no zero terms. Type A coefficients are integral with zero ζ₃
coordinate. Both expected and actual polynomials pass through the canonical
serializer before comparison. The same fixture checks a/A-values, exact
Frobenius phases, Harish–Chandra series and Fourier blocks; all indices are
zero based, with special/cospecial characters indexed globally. Evaluation at
q=2 supplements the 1,270 direct polynomial comparisons.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:characters
```

For a warm process, include `scripts/oracles/unipotent-characters-a.jl`, save
its output and run `npm run fixtures:characters -- --from /path/to/output`.
The importer verifies the revision, schema and complete case inventory. Routine
unit and installed-package tests consume the committed JSON without Julia.

## Fixture status and independent checks

A `parity` fixture checks the public fields described by its schema. A
`field-parity` fixture checks only its explicit field whitelist; the remaining
source output is reference material. A `reference-only` fixture records an
oracle observation without asserting implemented behavior. Independent
regressions can disagree with an oracle; preserve the raw output and document
the disagreement instead of silently rewriting its values.

## Full live parity

Live comparison is separate from routine tests and uses the original pinned
reference unless a driver explicitly requires the fork:

```sh
git clone https://github.com/jmichel7/Chevie.jl.git .upstream-chevie
git -C .upstream-chevie checkout --detach 00aacd4d90da277a3ea1567802c254d94c052cc9
julia --project=.upstream-chevie -e 'using Pkg; Pkg.instantiate()'
CHEVIE_JULIA_PROJECT=.upstream-chevie npm run test:parity
```

The recorded runs used Julia 1.11.7; `JULIA` selects the executable.
`scripts/oracles/all.jl` batches the root datum, classical and G₂ table drivers
and exact cyclotomic arithmetic in one loaded process. Each `compare-*-parity.ts`
script accepts saved output and verifies an isolated installed package.

For a warm process, include the required fixed driver once and save its output.
For example, `scripts/oracles/chevie.jl` exports root data, checked by
`node scripts/compare-parity.ts /path/to/output`. The G₂ drivers and consumers
are `g2.jl` / `compare-g2-parity.ts`, `g2-characteristic2.jl` /
`compare-g2-characteristic2-parity.ts`, and `g2-characteristic3.jl` /
`compare-g2-characteristic3-parity.ts`, under `scripts/oracles/` and `scripts/`
respectively. They retain complete values, class sizes, labels and the stated
Frobenius normalization. `cyclotomic3.jl` and `compare-cyclotomic3-parity.ts`
check exact scalar and Laurent arithmetic, including conjugation, norms,
inverses and division. The family drivers follow the same saved-output workflow.

The coverage inventory distinguishes implemented API parity, reference-only
oracle observations and unresolved discrepancies. See [coverage](coverage.md) and the
[class metadata matrix](unipotent-data.md#coverage-matrix).

## Symplectic half-power values

`classical-sp.json` uses the same pinned public MIT fork and records 15 cases:
Sp₄, Sp₆, Sp₈ and Sp₁₂ with PSp/CSp controls, plus defining-characteristic
records Sp₄ in p=3,5 and Sp₆ in p=3. Complete Green and unipotent matrices,
class sizes, paired integral lattices, Springer series and axis labels are
stored for each case. Rational-class and local-system column modes are both
exported. Raw CHEVIE row names are retained alongside canonical signed-cycle
and symbol labels.

The schema is `chevie-exact-half-laurent-v1`: sorted `[exponent,a,b]` triples
now use **v=√q**, so a term means `(a+b*zeta3)*v^exponent`. The b coordinate is
zero in these cases. Integer q polynomials are lifted by doubling exponents;
fractions, signs, zero terms and term order use the same canonical normalization
on both sides. The public rational-class table is also transformed back to local
systems with the exact inverse component-character matrix for comparison with
the second oracle mode.

Direct Julia numeric tables at q=3,5,9,25,27,125 are checked against the symbolic
specialization during export; q=125 is held out from the interpolation nodes
for these ranks. Numeric coefficients use exact `{a,b,radicand}`
coordinates in `(1,sqrt(d))`, with squarefree d and the positive real square
root; rational results have b=0,d=1. The Sp₄ regression asserts nonzero odd v
coefficients in the nonprincipal Green block, none in any of the six unipotent
rows in either column mode, and the seven-to-five Sp₄/CSp₄ class fusion.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:sp
npm run fixtures:sp -- --from /path/to/saved-output
```

The explicit exporter is `scripts/oracles/classical-sp.jl`; it can be included
once in a warm Julia session. Ordinary unit and installed-package tests use the
committed fixture without Julia. The test-first checkpoint rejected all 14 Sp
API cases at the connected-center guard while all 20 control and convention
tests passed. The implementation then passed the complete symbolic matrix.

## Rank-one isogeny controls

`rank-one-values.json` contains 18 records from the same pinned public MIT fork:
Sp₂/SL₂, PSp₂/PGL₂ and CSp₂/GL₂ in characteristics 0, 3 and 5. It uses the
half-Laurent schema above, full tables in both column modes, direct exact
specializations at q=3,5,9,25,27,125, and each form's actual paired integral
lattice. In particular, the CSp₂ and GL₂ ambient bases differ.

Principal Green and unipotent row names retain CHEVIE's type-A partitions
`11,2`. The empty Weyl class name of the nonprincipal rank-zero series is
normalized to `cuspidal`, with empty `rowPartitions`; raw names are also saved.
The three Sp₂/SL₂ columns are `11,2(11),2(2)`. Tests check their regular-class
fusion, the nonzero odd v coefficients of the cuspidal Green row, and integral
q exponents in every unipotent row in both column modes. All 12 Sp₂/SL₂ API
cases failed at the connected-center guard before implementation; all 27
control and convention tests passed at that checkpoint.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:rank-one
npm run fixtures:rank-one -- --from /path/to/saved-output
```

The exporter `scripts/oracles/rank-one-values.jl` reuses the canonical and
numeric serializers from the symplectic fixture job. Routine tests consume
the committed output and never start Julia.

## Unitary branch fixtures

`unitary-values.json` contains 68 complete records from the pinned public MIT
fork, using `scripts/oracles/unitary-values.jl`. It covers U/SU/PSU in dimensions
2,3,4,5,6,8,10 and intermediate quotients in dimensions 6 and 8. The branch
fields include q=2,3,4,5,7,9, with their defining characteristics. Both column
modes, actual paired lattices, Frobenius matrices, relative Springer data and
literal source labels are retained. The complete SU₆ branch contrast and
order-two/order-six half-powers are explicit regressions.

The schema `chevie-cyclotomic-half-laurent-v1` stores sorted sparse terms
`[vExponent, rationalCoordinates]`, with v=√q. Each case declares N and the
monic polynomial Φ_N; coordinates use `(1,ζ_N,…,ζ_N^(φ(N)−1))`. The Julia
exporter reduces its internal representation into that power basis. Tests
reduce actual coefficients to the same basis, normalize rational signs and
denominators, combine duplicate exponents, and omit zero terms. This supports
SU₄ and SU₈ coefficients beyond Q(ζ₃).

The public rational-class tables are checked coefficient by coefficient. The
inverse complex component-character transform also checks every local-system
column. Direct numeric Julia tables are compared with symbolic specialization
using arbitrary-precision square roots; installed TypeScript tests supplement
the coefficient comparisons with exact specialization of every record.

Before production changes, the public tests had 132 intended missing-behavior
failures and eight passing control/convention tests. Fixture generation remains
an explicit Julia step; ordinary tests and CI read the committed file.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:unitary
npm run fixtures:unitary -- --from /path/to/saved-output
```

## Split type A cyclic-center values

`split-a-center-values.json` uses the same exact power-basis schema and the
same rational/local-system comparison helper as the unitary fixtures. Its
pinned MIT source and exact-X overlay digest are recorded in the fixture.
`scripts/oracles/split-a-values.jl` reuses the common exporter definitions and
ICC blocks; re-exporting the earlier complete SU₆(q=5) record is a required
unchanged control. The [coverage table](coverage.md) lists the checked ranks.

The inventory includes SL₃(F₇), SL₄/μ₂ at q=5, SL₆ field branches q=2,3,4,5,7,
SL₈ and SL₁₀, degree-six intermediate coweight indices, and GL/PGL controls.
Every record retains complete labeled Green and unipotent matrices in both
column conventions, full root/coroot/Frobenius matrices, cyclic component
characters, class sizes and primitive-character Springer-series parameters.
The source component orders are Frobenius-effective; public geometric component
orders separately retain the full prime-to-p center. Numeric specializations
supplement the coefficient comparisons.

Before production changes, the full public-API regression had 61 intended
failures at the disconnected-center guard and 25 passing controls. The focused
SL₃(F₇) regular-splitting test was also run and failed before implementation.
Fixture generation is explicit; routine tests and CI read committed JSON.
Live export expects a disposable pinned checkout with the recorded exact-X/ICC
overlay applied. Importing a saved stream requires no Julia process.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:split-a
npm run fixtures:split-a -- --from /path/to/saved-output
```

## Classical values in characteristic two

`classical-characteristic-two.json` records 41 split B/C/D and rank-one control
cases from the pinned public MIT fork. It covers B₂/B₃/B₄/B₆, C₂/C₃/C₄/C₆,
D₄/D₅/D₆ and the Sp₂/SL₂ boundary across the named central isogenies. The
schema is `chevie-classical-p2-values-v1`. Both complete column modes use the
existing canonical `[v exponent, a, b]` format with q=v² and basis `(1,ζ₃)`;
every exponent is even and every b coordinate is zero. All polynomials,
class sizes, literal source labels, paired integral lattices, epsilon parameters,
Springer local systems, Levi indices and almost-character row indices are retained.

The exporter checks direct q=2,4,8 values against symbolic specialization in
both column modes, then stores exact decimal integers for the rational-class
samples. Ordinary tests compare coefficients first, and also verify the field
selection and specialization paths through a separately installed package.
The independent Sp₄(2) regression constructs the six-form permutation action
and derives S₆ characters from Young permutation characters, with no oracle
table as input. Its cuspidal row, in cycle order (1⁶),(2,1⁴),(2³),(2²,1²),
(4,1²),(4,2), is `[1,-1,-1,1,-1,1]`.

A separate D₈ q=2 probe finds that the reference narrows `XTable` entries to
`Int64` before the Weyl-character row transform. The PSO₁₆ identity entry is
reported as `-5794825296738953491`; the independent flag-count product gives
`12651918776970598125`, a difference of 2⁶⁴. This observation is recorded in
`oracleLimitations` as an observation about the unpatched pin. An earlier full
symbolic export terminated with exit code 137. The separate patched profile
below now supplies complete D₈ coefficient checks, while preserving all 41
original records and the historical overflow observation. The independent
TypeScript bigint regression also checks the q=2 flag count and total unipotent
class size for PSO, Spin and half-spin.

```sh
CHEVIE_JULIA_PROJECT=/path/to/patched-reference npm run fixtures:classical-p2
npm run fixtures:classical-p2 -- --from /path/to/saved-output
```

To reuse a warm reference, include `scripts/oracles/classical-characteristic-two.jl`
and save its output before importing. The exporter collects garbage between
cases; generation remains an explicit Julia step, separate from ordinary CI.

## Split D₈ characteristic-two oracle repair

`classical-d-eight-p2.json` records complete 120×120 Green and unipotent
matrices for PSO₁₆, SO₁₆, Spin₁₆, CSO₁₆, the named gpin datum and the
canonical half-spin datum. Both rational-class and local-system columns retain
literal labels, paired integral roots, Springer metadata and exact coefficients.
Direct q=2,4,8 tables supplement every symbolic case. The full D₆ PSO₁₂ record,
including all four symbolic matrices, labels and finite-field samples, must
match the original fixture exactly before import.

The patch `scripts/oracles/patches/chevie-jl-exact-x-table.patch` applies to the
pinned MIT Chevie.jl revision recorded above. In an isolated source copy it
keeps numeric X scalars in arbitrary-precision integer, rational or cyclotomic
arithmetic before the Green and Fourier row multiplications. The PSO₁₆ q=2
identity entry then agrees with the independent reflection-degree flag product
`12651918776970598125`. The recorded legacy regression explicitly reenacts the
old narrowed-X row transform and gives `−5794825296738953491`; the difference
is exactly 2⁶⁴. Live before/after controls also preserve exact radical and
cyclotomic X entries for Sp₄ in characteristic three and G₂ in characteristic
three, including a rational q input.

The same patch accepts optional `icc` blocks from the supplied class record,
in series order. The explicit exporter computes its two ICC blocks once per
group, rather than repeating each factorization for four outputs at symbolic
q and three finite fields. `reused-classical-p2.jl` obtains Green and unipotent
values by their source row transforms of the same X tables in both column
modes. It preserves the source Fourier orientation, Springer comparison
scalars and cuspidal-Levi powers. These are row and column transforms of the
original ICC output; the shared TypeScript Green solver is unchanged.

Use Julia 1.11.7 with a separate copy of the pinned source and an environment
that loads that copy. Apply the patch to the copy; retain the upstream checkout
unchanged. For example, from a TsChevie checkout:

```sh
git -C /path/to/reference-copy checkout a0a6890387c924be4e12cf6857c9ede87456be10
git -C /path/to/reference-copy apply /path/to/TsChevie/scripts/oracles/patches/chevie-jl-exact-x-table.patch
CHEVIE_JULIA_SOURCE=/path/to/reference-copy CHEVIE_JULIA_PROJECT=/path/to/oracle-env npm run fixtures:d-eight-p2
```

The default profile exports PSO₁₆. Set `CHEVIE_D8_FORM` to `so`, `spin`,
`cso`, `gpin` or `halfspin` for a separate group. A warm process can set
`p2_d8_definitions_only=true`, include `scripts/oracles/split-d-eight-p2.jl`,
and call `p2_d8_export(io; family=:spin, data=cachedGroup, control=cachedD6)`
on an isolated stream. Cached groups contain `family`, `n`, `W`, `uc` and
`pieces=[ICCTable(uc,i) for i in eachindex(uc.springerseries)]`. Release each
group's working data after its export. Saved streams can be combined with:

```sh
npm run fixtures:d-eight-p2 -- --from pso16.ndjson spin16.ndjson
```

The importer checks the pinned revision, patch digest, patched source digest,
complete D₆ equality, canonical coefficient schema and independent flag count.
Routine tests and installed-package sweeps read committed fixtures without
starting Julia. Large D₈ comparisons run in the exhaustive suite; fast tests
check their provenance, canonical data and overflow regression. The original
`fixtures:classical-p2` exporter also uses the ICC cache patch and records its
provenance for newly generated streams.

## Order-two orthogonal twists

`twisted-d-values.json` records complete ²D tables with literal row and column
labels in both Julia column modes. The exporter uses the pinned MIT source and
canonical sparse coefficients in `v`, where `q=v²`. Odd-characteristic records
cover PSO, SO, CSO with an integral graph action, and `gpin-`. Characteristic-two
records probe `GreenTable` and `UnipotentValues` separately: the latter raises
`unipotent values for 2D require odd characteristic` in both column modes and
at each sampled field size. Those errors describe an oracle gap, not parity
with split D values.

The principal relative group is the nontrivial D coset in the signed permutation
group. Preferred extensions, odd signed-cycle classes, and actual versus almost
unipotent symbols are retained explicitly. Nonprincipal Green blocks keep their
cuspidal-Levi normalization. In odd characteristic their unipotent restriction
vanishes before the Fourier transform.

[Shoji, _Generalized Green functions II_, Theorem 4.3 and Corollary 4.4](https://arxiv.org/abs/math/0611415)
provide an independent normalization check for nonsplit SO, including
characteristic two: the principal block uses preferred extensions and the
local-system comparison scalar is one. Tests also derive the identity Green
entry from the twisted flag-count product and check the total number of
unipotent elements. The complete characteristic-two unipotent tables at ranks four and five use
independent reconstruction as described below. Higher ranks retain a separate
nonuniform normalization gap.

### Independent characteristic-two unipotent values

`even-twisted-d-values.json` contains full labeled ²D₄ and ²D₅ unipotent tables
in both column conventions. The inputs are the pinned MIT ordinary Green values
and `dlCharTable` decompositions, together with the mathematical formulas in
[Geck, §3.8(b) and Proposition 3.9; Hetz, Appendix §7.1(b), §7.2, §7.6 and Table 3](https://arxiv.org/abs/2403.02434v2).
The generator appends the published nonuniform character combinations to the
ordinary Deligne–Lusztig decomposition matrix and solves the resulting exact
square system. Every ordinary Green row and every published nonuniform row
recomposes exactly in each column convention. The source's rejected
`UnipotentValues` call remains recorded in `twisted-d-values.json` as an oracle
gap; it supplies no expected unipotent coefficients.

For ²D₄, the extra function f₀ is +q² on `62(11)`, −q² on `62(2)` and zero
elsewhere. For ²D₅, f₁ takes ±q² on `82` and ±q³ on `6211`; f₂ takes ±q⁴
on `6211` and vanishes elsewhere. Positive signs define the canonical
representatives in the cited propositions, labeled `(11)`; `(2)` denotes the
other component class. Both character and class labels are literal, including
the nontrivial local systems. For C₂, `(11)` is the identity component class,
whereas the local-system label `^(11)` denotes its nontrivial character;
`^(2)` is the trivial character. The provider maps XSP defect d to almost-symbol
defect 2d and restores B₁ character order from the exported A₁ convention.
The common assembly supplies the cuspidal-Levi shift and Fourier transform.

A separate exact comparison with F. Lübeck's
[OSCAR `uni2D4.0` at revision 8723173](https://github.com/oscar-system/GenericCharacterTables.jl/blob/87231738271ed548f62e7f1c98ff2bbfc1ed30d3/data/Tables/2D4/uni2D4.0.jl)
matches all 100 unipotent entries by character symbol. Its unipotent column order
becomes `11111111`, `(22)1111`, `221111`, `2222`, `3311(2)`, `3311(11)`,
`4211`, `44`, `62(2)`, `62(11)`, so both split pairs require explicit alignment.
That GPL-licensed table is used for comparison; its data and code are excluded
from the MIT fixtures, which are generated solely from the cited formulas and
MIT CHEVIE inputs.

PSO⁻, SO⁻, Spin⁻, CSO with an integral graph action and gpin⁻ are checked
separately using their full integral root data. The exporter verifies that their
Green matrices agree in both column modes. Tests compare all unipotent
coefficients and labels, independently recompose the Green and nonuniform rows,
and supplement them with q=2,4,8,16 specializations through the public API.
Rank-six/seven values use the [shared symbolic normalization certificate](even-twisted-d-normalization.md).
Its fixture `even-twisted-d-higher.json` contains the full ordinary reductions,
five or ten nonuniform combinations, both complete expected tables, and the
real principal B₅/B₆ Hecke characters. The same exporter checks all 30 or 1,022
mixed-sign exclusions as exact negative-polynomial witnesses; a canonical
regular root-product cell fixes the global sign. The verifier caches affine
trace forms shared by many witnesses. Rank-seven Green inputs and its complete
preferred-symbol/Fourier record accompany the certificate. Expected coefficients
are generated independently in Julia without calling its unsupported unipotent
API. Higher ranks use the comparison described below.
Use `npm run fixtures:even-twisted-d-higher` for these records, or its `--from`
option to import saved output from the warm reference.

The separate `even-twisted-d-rank-eight.json` profile uses the same affine inputs
and a compact certificate: twenty sign variables, ten opposite trace pairs and
nineteen polynomial upper bounds. Each bound is stored in t=q−2 using the same
canonical sparse format with doubled exponents. Global sign reversal exchanges
the checked inequalities in each pair. With a positive anchor, each fresh
negative sign contradicts an upper bound whose coefficients are nonpositive and
whose constant is negative. The regular cell fixes the final global orientation.
No per-vector witness table is generated. The verifier recomputes all bound
coefficients and has an independent forty-sign regression. Complete matrices,
labels, root data and recomposition remain exact in both column conventions.
Generate this profile with `npm run fixtures:even-twisted-d-rank-eight`, or use
`--from` to import its saved warm-reference output. Routine tests never start
Julia.

The comparison at every cuspidal source is proved in the
[normalization guide](even-twisted-d-normalization.md#all-cuspidal-sources).
`even-twisted-d-local-normalization.test.ts` compares the public D₉
table with every source affine frame, including each of its 36
nonuniform coordinate polynomials and the regular sign anchor. The
expected coefficients remain those of the pinned independent elliptic
fixture. The test also evaluates both regular fixed-space marks through
the mixed SO₂₀ public API. The Fourier/one-hook identity is checked
coefficientwise at ranks five, six, nine, ten and seventeen.
`twisted-d-cuspidal-sign.test.ts` constructs the rational flag for the
nonsplit D₁₆ source and sums the principal Hecke traces in its ordered
Fourier row. The resulting $-q^{20}$ checks the sign independently of
the Green solver. `even-twisted-d-higher.test.ts` evaluates the source
block on every rational column, including the eight marks on $(14,10,6,2)$.

Generate explicitly with `npm run fixtures:even-twisted-d`. For a warm process,
set `etd_definitions_only=true`, include
`scripts/oracles/even-twisted-d-values.jl`, and call `etd_export(io)` on a dedicated
stream. Import the saved output with
`npm run fixtures:even-twisted-d -- --from output.ndjson`. The generator and
ordinary tests validate the canonical coefficient schema and full recomposition;
ordinary tests and CI never start Julia.

Odd-characteristic Spin D has separate center-corrected value fixtures,
[described below](#spin-value-reconstruction), alongside the raw component/count
inventory. In Spin⁻₁₀ at q=3 the reference uses C₂ × C₂ labels for the regular
component, whose geometric group is C₄; at q=9 two rational classes remain.
A spin-node interchange on a half-spin datum also has to preserve the integral
character lattice. A rational diagram action alone is insufficient.

To regenerate explicitly, set `CHEVIE_JULIA_PROJECT` to the pinned checkout and
run `npm run fixtures:twisted-d`. To reuse a warm process, set
`td_values_definitions_only=true`, include `scripts/oracles/twisted-d-values.jl`,
and call `td_export_values(io)` with a dedicated output stream. Import the saved
output with `npm run fixtures:twisted-d -- --from output.ndjson`. Ordinary tests
and CI read the committed fixtures without starting Julia.

## Spin value reconstruction

`spin-values.json` pins the public MIT
[Chevie.jl fork at a0a6890](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
Its status is `center-corrected-reconstruction`: local Green kernels and
Springer supports come from the pinned source, while the component character
tables are independently reconstructed from the Clifford extension above SO.
The raw source regular-component order, element-order histogram and class
count remain separate reference fields. They are never used as the corrected
component expectation.

[Springer, Theorem 4.11](https://www.numdam.org/article/PMIHES_1966__30__115_0.pdf)
identifies the regular component with the center.
[Lusztig, §§14.1–14.5](https://arxiv.org/abs/math/0307268) supplies the faithful
Spin correspondence and partition algorithm. With distinct odd Jordan blocks,
the covering kernel survives; linear characters inflate from SO and faithful
characters vanish off the center. The volume relation omega²=(-1)ⁿ distinguishes
C₄ from C₂ × C₂. Frobenius selects stable characters using q times the full
integral diagram action, without changing the geometric component group.

The exporter uses an explicit identity coset for split inputs. At this pin,
that path applies q-power central-character filtering; a direct split group
input omits this filtering for type D. This corrects the split q=3/9 series
selection separately from the source’s C₄ component-model discrepancy.

The schema `chevie-spin-values-v1` stores all labeled matrices in both column
conventions. Its `chevie-cyclotomic-half-laurent-v1` coefficients are sorted
sparse `[vExponent, [rational1, rationalI]]` terms, with v²=q and Φ₄=X²+1.
Rationals have reduced positive denominators; zeros are omitted. Degenerate
unipotent symbols retain their constituent index. This is the same canonical
format used to serialize actual TypeScript polynomials before comparison.

Thirteen complete cases check split D₄–D₈ and twisted D₄–D₇, including both
rank-five and rank-seven field branches. Nine cases also match the literal
source Green and unipotent matrices after their entire component character
table aligns. Four cases require the independent C₄ correction. Every case
checks weighted component orthogonality, the regular Green central character
and Levi shift, SO descent, ordinary Deligne–Lusztig recomposition and adjoint
fusion. Public API tests invert the component transform to check local-system
columns and compare full coefficient arrays, labels and class-size polynomials.
Field evaluations supplement these comparisons with flag/count and regular
class-size identities. Four nonabelian component-only controls distinguish
the Spin₁₆ and Spin₁₈ centers; they do not constitute a full Spin₁₈ table check.

Generate explicitly with `npm run fixtures:spin-values`. To reuse a warm
process, set `spin_values_definitions_only=true`, include
`scripts/oracles/spin-values.jl`, and call `spin_values_export(io)` on an
isolated stream. Import saved output with
`npm run fixtures:spin-values -- --from output.ndjson`. Ordinary tests and CI
read the committed fixtures without starting Julia. Public class-record
Springer/rational-label getters have their separate [metadata inventory](#spin-d-and-half-spin-class-metadata).

## Published degree multiplicities

Frank Lübeck's [degree and multiplicity lists](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en)
give pairs of polynomials in $q$. In `classical-degree-multiplicities.test.ts`
the key is the entire rational degree polynomial. Sum multiplicities at
this key before specializing $q$. Distinct polynomials can take the same
value in small fields. This comparison tests the character catalogs and
leaves individual class values and label order independent.

### Split half-spin and special orthogonal groups

The [HS lists](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en#D6HS)
refer to the full group of rational points of the algebraic half-spin
group. Count the extensions and inductions returned by
`spinCharacterCatalog(12, residue).halfSpinFamilies(quotient)`.
The diagram symmetry exchanges the two volume kernels. For each residue
modulo four, the tests use the two refinements modulo eight, one per kernel.

Write $\Phi_i=\Phi_i(q)$ for the cyclotomic polynomials and put

$$
d=\Phi_1^2\Phi_3\Phi_5\Phi_6,\qquad
e=q^2\Phi_1^2\Phi_2^2\Phi_3\Phi_4\Phi_5\Phi_6^2\Phi_8\Phi_{10}.
$$

| Polynomial list and line numbers                                                                                                      | Multiplicity at $d$ | Multiplicity at $e$ |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------- |
| [D6HS, 1 mod 4](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/tables/DegreesAndMultiplicitiesD6HS_1mod4.txt), 4 and 219 | $(q-1)/2$           | $(q-1)/4$           |
| [D6HS, 3 mod 4](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/tables/DegreesAndMultiplicitiesD6HS_3mod4.txt), 4 and 220 | $(q-1)/2$           | $(q+1)/4$           |

In [D6SO, odd $q$](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/tables/DegreesAndMultiplicitiesD6SO_1mod2.txt)
lines 4 and 6 give four characters of degree $d/2$ and $q-1$ of degree $d$.
For this comparison recover the SO rows by Clifford theory for
$\Omega\triangleleft\mathrm{SO}$ of index two. Each stable member extends
twice with its original degree. Each exchanged pair induces once with
twice the member degree.

### Intermediate groups of type A

Lübeck's `f2` and `f3` specify the index of the coroot lattice in the
cocharacter lattice. This is the order of the algebraic kernel used by
[the central presentation](central-descent.md). With $\epsilon=1$ for
the split and $-1$ for the unitary form, the lists for
$q\equiv\epsilon\pmod{6}$ each cover two catalog branches
$\gcd(12,q-\epsilon)=6,12$.

- Split, $q\equiv1\pmod{6}$ — [A5f2](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/tables/DegreesAndMultiplicitiesA5f2_1mod6.txt) and [A5f3](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/tables/DegreesAndMultiplicitiesA5f3_1mod6.txt).
- Unitary, $q\equiv5\pmod{6}$ — [2A5f2](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/tables/DegreesAndMultiplicities2A5f2_5mod6.txt) and [2A5f3](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/tables/DegreesAndMultiplicities2A5f3_5mod6.txt).

`test/fixtures/IntermediateA5Degrees.ts` stores all 112 and 125 pairs
for the two kernels in each form. Factor a degree as $q^a\prod_i\Phi_i^{b_i}/c$.
Record $a,c$ and the six exponents in order $1,2,3,4,5,6$ for the split
form and $2,1,6,4,10,3$ for the unitary form. The four indices point
to coefficient vectors of 720 times the corresponding multiplicity in
ascending powers of $q$. Index zero denotes an absent degree. Each of
the four lists is compared in full on both of its branches.

## Spin D and half-spin class metadata

`spin-d-class-metadata.json` uses `chevie-spin-d-class-metadata-v1` at the same
public MIT source pin. Its 32 inputs compare 1,002 geometric records, 94 formal
series and 104 field branches. Complete cases cover split/order-two Spin D₄–D₉,
both half-spin orientations at D₄/D₆/D₈, and both kernel-preserving D₄
involutions, with generic odd characteristic and p=3/5 controls. Fields
q=3,5,9,25 select both C₄ descent branches. Source and installed tests compare
all labels, Cartan matrices, relative Frobenius, Levi indices, symbol defects,
central phases, local systems, closure covers and rational representatives.

The exporter reuses the ICC quotient pullback and Clifford normalization.
Component character coordinates are exact integer strings in the basis `(1,i)`;
all field-selected character rows satisfy exact weighted Hermitian
orthogonality. Full geometric indices remain unchanged when Frobenius removes
faithful series or identifies component lifts. The formal catalog uses q=1.
`referenceDiagnostics` preserves native element orders and labels separately:
the C₄ and nonabelian-center corrections are justified by the independent
Clifford controls described in [unipotent data](unipotent-data.md#independent-spin-component-check).
The two half-spin twists use the same paired-root/ambient-Frobenius transport
and central-generator transport as the [ICC fixtures](#kernel-preserving-half-spin-icc).
Their faithful series retains the source SO symbol defect two.

Independent mathematical regressions cite
[Graham–Precup–Russell, Example 5.38 and Table 3](https://arxiv.org/html/2611.05629v2).
They verify the (7,3) singleton faithful series at split q=9/nonsplit q=3,
and use fundamental-weight pairings and the eight half-spin weights to align
the two very-even quotient orientations. The tests derive their expected data from these mathematical constructions.

Generate explicitly with `npm run fixtures:spin-d-class-metadata`. In a warm
pinned process, set `spin_d_class_definitions_only=true`, include
`scripts/oracles/spin-d-class-metadata.jl`, and call `spin_d_class_export(io)`
into an isolated stream. Import with
`npm run fixtures:spin-d-class-metadata -- --from output.ndjson`.
Metadata export suppresses the optional native value diagnostics in the
half-spin helper; its default behavior for existing value exporters is preserved.
Ordinary tests and CI use committed metadata without starting Julia.

The existing 24-case `icc-triality.json` inventory also supplies exact metadata
checks for field getters on all three triality forms, both graph orientations
and p=0,2,3,5. Component descent records fix full geometric indices. Odd fields
act trivially on component 2-groups; the chosen characteristic-two branch has
its separately recorded catalog. These checks retain the triality basis when
Spin supplies geometric component invariants, including its empty trivial label.

## Spin B class metadata

`spin-b-class-metadata.json` pins complete odd-characteristic Spin B metadata in
`chevie-spin-b-class-metadata-v1`: ranks 2–7,9–11 in generic odd characteristic,
B₄ in p=3, B₇ in p=5, a paired ambient shear and two reordered root frames.
Its 14 inputs contain 897 geometric records and 46 formal Springer series;
48 field branches check q=3,5,9,25 as allowed by the defining characteristic.
B₇ and B₁₀ exercise faithful cuspidal series. Every recorded class, closure,
relative Cartan matrix, cuspidal Levi, central phase, series/local-system index
and rational label is compared through the source and installed public API.

The exporter uses native Spin class order and SO component-character inflation.
For a surviving Clifford cover it normalizes classes to `1,z,lift(...)` and
appends the faithful character `z=-1`. Every source component-column permutation
is matched by all exact character values and checked to be bijective. Integer
character entries are decimal strings; ordinary orthogonality is verified
exactly. The preferred relative A₁ order is sign, trivial. Missing faithful
symbol defect is represented by zero and absent Harish–Chandra correspondence
by null. Metadata generation constructs no Green or ICC matrices.

`referenceDiagnostics` retains native element-order histograms separately.
For example Spin₁₅ partition (9,5,1) has Q₈ by Clifford multiplication while
the source uses D₈; these groups share the same ordinary character table.
The native order-32 B₁₂ failure is recorded in `oracleGaps`. Independent Clifford
center and twisted-class enumeration, plus faithful local-system completeness,
check that boundary without counting it as complete native metadata parity.

Generate explicitly with `npm run fixtures:spin-b-class-metadata`. To reuse a
warm pinned Julia process, set `spin_b_class_definitions_only=true`, include
`scripts/oracles/spin-b-class-metadata.jl`, then call `spin_b_class_export(io)`
into an isolated output stream. Import with
`npm run fixtures:spin-b-class-metadata -- --from output.ndjson`.
Routine tests and CI read committed fixtures without starting Julia.

## Odd-dimensional Spin values

`spin-b-values.json` pins the same public MIT fork and uses the canonical
`chevie-cyclotomic-half-laurent-v1` format with coefficients in `(1,i)` and v²=q.
Its imaginary coordinates vanish. Eight records contain complete Green and
unipotent matrices in rational-class and local-system conventions: Spin₅,
Spin₇, Spin₉, Spin₁₁, Spin₁₃ and Spin₁₅ in generic odd characteristic, plus
Spin₇ in p=3 and Spin₉ in p=5. Literal source tables match coefficient by
coefficient after aligning their entire component-character columns. Extra q=9
exports check the same symbolic branch at B₂, B₄ and B₇.

The component involution z survives exactly when odd Jordan parts are distinct.
For k odd blocks there are 2^(k−1) SO-linear characters and one faithful
character of degree 2^((k−1)/2), with values ±degree on 1,z and zero elsewhere.
Every other component class is a size-two lift of an SO point. Frobenius fixes
z; its determinant-sign action is inner on the even Clifford words. The
normalized basis therefore has the same columns over every odd field.
Independent tests enumerate all Clifford sign actions and identify their full
twisted-class partitions with ordinary conjugacy after untwisting.

[Lusztig, §§14.1–14.5](https://arxiv.org/abs/math/0307268) supplies the faithful
partition correspondence. The cuspidal charge d gives rank 4d²−3d, relative
rank (r−4d²+3d)/2, and the common Green normalization q^(Levi rank/2). B₇
exercises its first faithful rank-zero series. Every unipotent value and every
kernel-trivial Green block descends from SO; exact ordinary Green recomposition,
weighted component orthogonality, regular center values and class-size fusion
are checked before export. Public API tests invert the component character
transform and compare the full local-system matrices as well as the rational
class matrices. Field specialization is supplemental.

Raw element-order histograms are retained independently from value parity.
The component on Spin₁₅ partition (9,5,1) is Q₈ by natural Clifford multiplication;
the source uses D₈. These groups have the same ordinary character table but
different element-order histograms, so this geometric discrepancy does not
invalidate the full value comparison. The first order-32 component occurs at
Spin₂₅ partition (9,7,5,3,1). The pinned source rejects it with
`Au non-commutative of order 32 not implemented`. That exact oracle gap is
recorded separately; independent component and faithful-Springer completeness
checks reach rank 12 without claiming complete higher-rank table parity.

Generate explicitly with `npm run fixtures:spin-b-values`. For an existing warm
process, set `spin_b_values_definitions_only=true`, include
`scripts/oracles/spin-b-values.jl`, and call `spin_b_values_export(io)` with an
isolated stream. Import saved output with
`npm run fixtures:spin-b-values -- --from output.ndjson`. Ordinary tests and CI
consume the committed fixtures without starting Julia.

## Split SO values

`split-so-values.json` contains six complete odd-characteristic split SO
records from the public MIT [Chevie.jl fork at a0a6890](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The generic cases are SO₈/SO₁₀/SO₁₂/SO₁₆; SO₈ also has characteristic-3/5
records. All Green and unipotent coefficients, both Julia column modes, labels,
class sizes, Springer supports, root/coroot matrices and identity Frobenius are
retained. The rank-eight case exercises both center-trivial and nontrivial
nonprincipal series. The scalar schema is `chevie-cyclotomic-half-laurent-v1`,
with sorted integer v=√q exponents and reduced rational coordinates in `(1,i)`.
Every exponent is even and every imaginary coordinate is zero.

The public API returns rational-class columns. Tests invert the full exact
component-character transform to compare every local-system column. Adjoint
fusion matches complete component-character columns; every center-trivial
Green block and every unipotent row is compared after inflation. The exporter
also verifies ordinary Green recomposition and direct q=3,5,9,25 specializations
as applicable to the recorded characteristic.

Independent regressions derive all 18 SO₈ sizes from [Gonshaw–Liebeck–O’Brien,
Table 5](https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf#page=18).
The 3311 centralizers are `2q⁸(q−1)²` and `2q⁸(q+1)²`; both columns stay distinct,
while the 311111, 3221, 5111, 53 and 71 pairs fuse in the adjoint group.
[Malle–Rotilio §2.1 equation (1)](https://arxiv.org/abs/2003.14231) independently
checks every ordinary identity-column value using signed-cycle torus orders.
The trivial and Steinberg rows provide further representative values.
[Lübeck §2.2 equation (3)](https://arxiv.org/abs/2004.01686) supplies an independent
norm and orthogonality check for all five nonprincipal relative-B₂ rows. In the
CHEVIE normalization, the factor q from the rank-two derived Levi cancels q⁻²
in the geometric squared norm. Tests cross-multiply by the torus order and
compare complete polynomial coefficients, using the independent Table 5 class
sizes. Regular entries +q/−q fix the block's central-character normalization.
These independent identities supplement complete entrywise Julia parity.

Generate explicitly with `npm run fixtures:split-so-values`. For a warm Julia
session, set `split_so_definitions_only=true`, include
`scripts/oracles/split-so-values.jl`, and call `split_so_export(io)` with an
isolated stream. Import saved output with
`npm run fixtures:split-so-values -- --from output.ndjson`.
Routine tests and CI use the committed fixtures without Julia or network access.

## Half-spin values

`half-spin-values.json` uses `chevie-half-spin-values-v1`, pinned to the public
MIT [Chevie.jl fork at a0a6890](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
Twelve complete records cover both split half-spin orientations at ranks
4, 6 and 8, explicit p=3/5 cases, and kernel-preserving D₄ involutions. Both
Julia column conventions, all axes and symbols, class sizes, actual root/coroot
matrices and Frobenius are retained. Coefficients use the same canonical
`chevie-cyclotomic-half-laurent-v1` schema: sorted sparse integer exponents
in v=√q and reduced rational coordinates in `(1,i)`, omitting zero terms.
The public API returns rational-class columns. Tests invert their exact
component-character transform to compare the complete local-system fixtures.

The integral image of X in the simply connected weight lattice annihilates
exactly one of omega or z\*omega, where omega is the second spin coweight and z
the vector coweight. This selects the unique faithful central character of the
quotient. All PSO characters inflate. On a covered support the additional
character has values `degree,-degree,0,...` on `1,z` and the noncentral lifts,
with degree² equal to the adjoint component order. The exporter compares full
literal source tables after matching entire character columns, then checks PSO
fusion, class sizes and ordinary Green recomposition. Generic split ranks 4/6
also have q=9 branch controls.

For each preserving D₄ involution, a simultaneous relabeling of roots and
coroots gives canonical SO⁻₈ with the **identical ambient F matrix**. This is an
exact root-datum isomorphism. Weighted Dynkin diagrams pull its classes back to
the original half-spin labels, including stable very-even classes. The direct
noncanonical oracle path fails with missing Springer supports in both APIs and
both column modes; all four errors are retained as reference observations.
Six additional controls show that the usual spin-node swap is nonintegral on
both half-spin lattices at ranks 4/6/8, even after scaling by q=3,5,9.

Two rank-14 component/Springer controls are distinct from complete table parity.
Natural Clifford multiplication identifies the component on (13,9,5,1) as Q₈,
where the source encodes D₈. Their ordinary character tables agree, and the
faithful cuspidal support agrees. The fixture preserves the raw element-order
histogram as a discrepancy. Independent tests enumerate both central quotients,
check inner Frobenius descent on full twisted-class partitions, and reject
sign actions exchanging the killed volume lifts. A synthetic six-odd-block
control checks order 32, center C₂ and faithful degree 4 without computing a
full higher-rank value table.

Generate explicitly with `npm run fixtures:half-spin-values`. In a warm Julia
session set `half_spin_values_definitions_only=true`, include
`scripts/oracles/half-spin-values.jl`, and call `half_spin_values_export(io)`.
Import saved output with `npm run fixtures:half-spin-values -- --from output.ndjson`.
Ordinary tests and CI use the committed fixtures and do not start Julia.

## Triality

`triality-values.json` records 19 complete ³D₄ cases from the public MIT
[Chevie.jl fork at a0a6890](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The schema `chevie-triality-values-v1` uses the same canonical sparse
`chevie-exact-half-laurent-v1` coefficients as the classical fixtures: exponents
are in v=√q, with reduced rational coordinates in `(1,ζ₃)`. Every exponent in
these tables is even and every ζ₃ coordinate is zero. Both Julia column modes,
full labels, root/coroot matrices, ambient Frobenius, class sizes and Springer
metadata are retained. Direct finite-field calls also agree with symbolic
specialization in both modes. Characteristic-two records cover both triality
orientations for the adjoint, simply connected and named `3gpin8` forms. The
value and ICC exporters share the inverse construction `spets(Group(W),
Int.(W.F)^2)`, preserving the full ambient pullback and central torus.

Principal Green labels are literal CHEVIE Weyl-coset names. The extra rank-zero
row is named `cuspidal`; `sourceGreenClassNames` also preserves the source's
empty relative label. Unipotent labels remain literal source character names.
The fixture contains preferred Weyl characters, fake degrees, graded regular
values and the Fourier matrix separately. The exporter verifies
`gradedRegular[c] * det(q*I-wF) = genericOrder/q^12` exactly, including the
preferred sign-character factor when reconstructing the graded values.

Independent tests use [Spaltenstein, _Caractères unipotents de ³D₄(Fq)_,
§1 and Table 2](https://www.e-periodica.ch/cntmng?pid=com-001%3A1982%3A57%3A%3A42).
His ρ₁ and ρ₂ are `phi2,1` and `phi2,2`, identified by the degrees
`q³(q³+1)²/2` and `q³(q+1)²(q⁴−q²+1)/2`. In characteristic two his split and
twisted regular columns are `62(11)` and `62(2)`. The seven ordinary Green rows
are one on both. The additional cuspidal row is +q² and −q². The differences
between those columns in `phi2,1`, `phi2,2`, `^3D4[-1]`, `^3D4[1]` are
+q², −q², +q², −q², respectively; all other row differences vanish.
Consequently the combination ρ₁−ρ₂+³D₄[−1]−³D₄[1] is +2q² and −2q² on
the regular columns and zero elsewhere. The regression checks the whole
combination, together with the degree alignment, flag counts, total unipotent
counts and torus orders. These mathematical checks supplement the source
fixtures; the article's scans and text are not distributed.

For explicit regeneration set `CHEVIE_JULIA_PROJECT` to the pinned checkout
and run `npm run fixtures:triality`. With a warm process, set
`triality_definitions_only=true`, include `scripts/oracles/triality-values.jl`,
and call `triality_export(io)` with a dedicated stream. Import the result with
`npm run fixtures:triality -- --from output.ndjson`. Routine tests and CI use
the committed fixtures without Julia.

For the six added odd-characteristic `3D4sc` records, `componentDescent`
contains the full split-geometric component character tables and their induced
Frobenius action. `geometricClasses` keeps the source's effective quotient used
by value columns; `effectiveCharacterLifts` maps its characters back to geometric
indices. The public API compares against the full geometric records and lifted
Springer indices. In particular `3221`, `71` and `53` have geometric C₂×C₂,
character action `(0,1,2)` and fixed trivial character 3 in the forward orientation;
the inverse orientation reverses that cycle. The effective quotient is trivial.
Independent F-twisted conjugacy enumeration checks the class counts directly.

On the actual simply connected character lattice, the root lattice together
with `(F-I)X` spans X. Thus the center has trivial fixed group and trivial
F-coinvariants in odd characteristic. This also explains the finite-group
isomorphism in Spaltenstein §0.6 and the exact agreement with adjoint values
after aligning labels. The two full lattices, ambient Frobenius matrix and
geometric component groups remain distinct in the public record. The reference
was restored with its dependencies in a separate owner environment; all eleven
original records were reproduced exactly before extending the fixture.

## Twisted D normalization reduction

`twisted-d-reduction.json` records the exact ordinary and nonuniform
character-decomposition matrices for the rank-nine characteristic-two regression,
with all actual and almost Harish–Chandra row inventories. Its first extra actual
series is cuspidal: 185 rows enter the Hecke trace and all 186 enter Fourier
reconstruction. Rational coefficients use reduced fraction strings. The q⁷⁰
arithmetic regression uses the common exact half-Laurent schema and checks
promotion before evaluation and polynomial substitution. The same pinned source
and notices apply. `npm run fixtures:twisted-d-reduction` generates
this checkpoint explicitly; `--from output.ndjson` imports a saved stream from
`etd_reduction_export`. The recorded incomplete sign search is diagnostic data,
not expected unipotent values. The
[normalization guide](even-twisted-d-normalization.md#automatic-search-and-its-current-boundary)
states the unresolved implication and separates certificate soundness from
search completeness.

`twisted-d-elliptic.json` supplements that reduction with automatically selected
absolute elliptic minima, rational centralizers and all affine trace coefficients.
Its 1,966 equations have an exact rank-35 minor on 36 comparison signs. The
independent verifier recomputes ordinary Q[q] remainders by a companion
recurrence, checks every row, and verifies the minor inverse and row span. The
regular-cell anchor separates the two common signs symbolically. The producer
`npm run fixtures:elliptic-comparison` uses the same pinned MIT source and
canonical half-Laurent format; `--from output.ndjson` imports a saved
`etd_elliptic_export` stream. This certifies the supplied input and keeps the
all-rank success question and public value-table coverage separate. The
[elliptic construction](even-twisted-d-normalization.md#automatically-generated-elliptic-constraints)
gives the geometric hypotheses and the dimension-subset rules.

## Even GSpin and connected central quotients

`gspin-values.json` contains nine complete labeled records from the pinned
MIT Chevie.jl fork, using the dual CSO paired matrices for standard GSpin.
It covers split and order-two ranks 4,5,6 in generic odd characteristic,
rank-four characteristic-two Green functions in both forms, split
characteristic-two unipotent values, and the rank-four central-inversion control.
Every symbolic coefficient and label is retained in rational-class and
local-system column order, using sparse exact triples in v=√q. Numeric
q=3,5,9 or q=2,4 values supplement the coefficient comparisons.

All records agree coefficient by coefficient with the corresponding existing
SO fixtures. The central-inversion record has identical full matrices and
class-size polynomials to split GSpin₈. At q=3 the source regular centralizers
are 324 and 648, respectively; an independent integral center coinvariant
calculation checks these orders. Paired ambient shears test the quotient and
Frobenius basis changes. The existing 13 corrected Spin fixtures separately
check Spin × Gm, including both odd-rank q=3/9 branches and the independently
reconstructed component-coset labels.

The pinned oracle rejects characteristic-two twisted-D `UnipotentValues`.
Its rejection is retained in the GSpin fixture. The implemented rank-four
GSpin values are instead checked against the existing independent Geck/Lübeck/Hetz
reconstruction, including ordinary and nonuniform recomposition in both
column modes. Higher-rank characteristic-two twisted values inherit the
quotient's verified range and its remaining normalization gap.

Generation is an explicit Julia step through `scripts/oracles/gspin-values.jl`,
using the same exact-X/ICC-cache overlay recorded for the D₈ repair. Symbolic
Green/value row transforms and both column modes reuse each ICC block. Numeric
specializations that reselect their class record construct compatible blocks.
A saved complete stream is imported with:

```sh
npm run fixtures:gspin -- --from gspin-values.ndjson
```

The importer verifies all complete SO controls and both centralizer orders
before writing the fixture. Routine tests and CI load the committed result.

## Standalone unitary character metadata

`unipotent-characters-unitary.json` is generated explicitly by
`scripts/oracles/unipotent-characters-unitary.jl` from the pinned public MIT
fork. It preserves exact generic/fake Laurent coefficients in the common
`chevie-exact-laurent-v1` schema, partition symbols, literal character names,
a/A-values, eigenvalues, actual and almost Harish–Chandra series, and signed
Fourier families. Relative Cartan matrices, original paired root matrices and
full Frobenius matrices are also checked. Nonidentity `relativeFrobenius`
permutations use zero-based simple-root indices; omission means identity.

The [coverage inventory](coverage.md#unipotent-character-records) lists the
reference dimensions and quotient forms. The fixtures distinguish U₁₀'s
36/5/1 actual series from its single twisted A₉ almost series, and the cuspidal
partition `(4,3,2,1)` generic/fake signs. Before production changes, the new
public tests had 31 failures and one passing inventory test. Routine tests
and CI consume the committed records without Julia.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:unitary-characters
npm run fixtures:unitary-characters -- --from /path/to/saved-output
```

## Standalone split B/C characters

`unipotent-characters-bc.json` records 42 complete cases from the pinned public
MIT fork: ranks 1,2,3,4,6,7,8 for each of PSO/SO/Spin in dimension 2r+1 and
Sp/PSp/CSp in dimension 2r. Each retains the full integral root/coroot matrices.
There are 3,204 characters and 6,408 generic/fake polynomials in the canonical
`chevie-exact-laurent-v1` schema, with 105,948 nonzero exact coefficients.
The metadata schema is `chevie-unipotent-characters-bc-v1`.

The exporter calls `UnipotentCharacters`, `degrees`, `fakedegrees`, `charnames`
and `eigen` directly. It records normalized two-row symbols, a/A-values,
actual/almost Harish–Chandra series, relative Cartan matrices and complete
Fourier blocks. The accidental rank-one A₁ boundary uses partition parameters.
Series and family member indices are zero based; special/cospecial indices
are global. A family keeps its literal member order, labels and Fourier axes.
Blocks are ordered by first global character index; `sourceFamilyOrder`
separately records Julia's incidental dictionary order. Degree evaluation at
q=2 is checked against the symbolic source before export and supplements the
coefficient comparisons.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:bc-characters
```

To reuse a warm reference, include `scripts/oracles/unipotent-characters-bc.jl`,
save its output and import it with
`npm run fixtures:bc-characters -- --from /path/to/output`. The importer checks
the source pin, schema and complete case inventory. The exporter shares the
canonical coefficient and series serializers with the unitary-character job.
Ordinary tests and both installed-fixture entry points read committed data
without Julia.

## Standalone split D characters

`unipotent-characters-d.json` records 50 complete cases from the same public
MIT fork: ranks 4–9 for PSO/SO/Spin, CSO, CHEVIE gpin, standard GSpin and
Spin × Gm; both half-spin orientations at ranks 4,6,8; and central-inversion
controls on standard GSpin at ranks 4,6. Full paired root matrices and ambient
Frobenius matrices distinguish the inputs. Standard GSpin is dual CSO; the
direct product appends a paired central coordinate.

The schema `chevie-unipotent-characters-d-v1` retains character labels,
normalized symbol rows, an explicit `degeneracy` index for periodic pairs,
a/A-values, eigenvalues, actual/almost Harish–Chandra series and complete
Fourier blocks. The source's constituent number is copied literally: 0 gives
`+`, and 1 gives `-`. The public API stores it at `parameter.symbol.degeneracy`.
Family blocks use the same canonical first-character ordering as B/C;
`sourceFamilyOrder` preserves the literal source grouping. Periodic pairs have
distinct singleton blocks even when the display names coincide.

All 7,074 generic/fake polynomials use the common `chevie-exact-laurent-v1`
coefficient schema, with 148,210 nonzero exact coefficients. q=2 degree checks
are supplemental. The exporter calls the character metadata and degree APIs
directly, sharing the canonical coefficient and series serializers with the
unitary job. It constructs no Green tables.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:d-characters
```

For a warm process, include `scripts/oracles/unipotent-characters-d.jl`, save
its output and import it with
`npm run fixtures:d-characters -- --from /path/to/output`. The importer checks
the source pin, schema and all 50 cases. Unit tests and both installed fixture
runners compare the committed records without Julia.

## Standalone order-two D characters

`unipotent-characters-twisted-d.json` contains 50 complete cases from the same
pinned public MIT fork. Ranks 4–9 cover SO⁻, PSO⁻, Spin⁻, CSO with a diagram
involution, CHEVIE gpin-minus, standard GSpin-minus and Spin × Gm. Additional
controls check central inversion on standard GSpin at ranks 4,6, both other
D₄ arm involutions on PSO/Spin, and both kernel-preserving half-spin D₄
orientations. Full paired integral root matrices, ambient Frobenius and the
forward simple-root permutation identify every input.

The schema `chevie-unipotent-characters-twisted-d-v1` preserves literal names,
actual symbols, exact generic/fake polynomials, a/A, eigenvalues, actual and
almost Harish–Chandra series, and complete family Fourier blocks. The
`sourceAlmostSymbols` field retains the oriented beta sets that are indexed
in the actual-character order. Family-block order is canonical by first global
index; `sourceFamilyOrder` preserves the source dictionary order. Local labels,
member order, special/cospecial indices and the nonsymmetric rank-nine block
remain literal source outputs.

All 6,190 polynomials use `chevie-exact-laurent-v1`: sorted Laurent exponents,
normalized exact rationals in the basis `(1,zeta3)`, omitted zero terms.
The 132,736 nonzero coefficients are compared directly. Supplemental degree
specializations at q=3,5,9 are checked against source numeric degrees before
export. Actual cuspidal phases are +1; actual series at rank nine have sizes
185/1 while almost series have sizes 150/36. The exporter uses character
metadata and degrees directly, without Green-table construction.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:twisted-d-characters
```

To reuse a warm Julia process, include
`scripts/oracles/unipotent-characters-twisted-d.jl`, save its output, then run
`npm run fixtures:twisted-d-characters -- --from /path/to/output`. The importer
checks the source pin, schema and all 50 cases. Routine tests and installed
fixture runners read committed data without starting Julia.

## Standalone triality characters

`unipotent-characters-triality.json` has six complete records from the same
pinned public MIT fork: adjoint ³D₄, simply connected ³D₄sc and ³gpin₈, each
with both graph orientations. Orientation one squares the complete named
Frobenius matrix. Integral root/coroot matrices, ambient Frobenius and forward
simple-root action identify the forms, including ³gpin₈'s two central directions.

The schema `chevie-unipotent-characters-triality-v1` preserves exact generic
and fake polynomials, names, a/A, eigenvalues, actual/almost Harish–Chandra
series and complete Fourier families. The `harishChandra` parameter copies
the source relative Weyl-character vector and inducing cuspidal name,
normalizing the empty principal name to `Id`. `sourceCharacterParameters`
retains the literal source pairs; the rank-zero relative character is `[1]`.
Family blocks are ordered by their least global index, preserving each
block's source member order. In particular C₂ keeps `[6,3,2,7]`, its literal
local labels and special/cospecial index 6. `sourceFamilyOrder` records the
unmodified source grouping.

All 96 generic/fake polynomials use the common canonical exact Laurent schema
and compare 234 nonzero coefficients. Numeric controls q=2,3,4,5,8,9 explicitly
cover characteristic two and odd fields; source symbolic and numeric degrees
must agree before export. Metadata itself has no defining-prime argument.
The exporter calls the character API directly and builds no Green table.
Separate earlier triality value fixtures check the exact identity degrees in
p=0,2,3,5. The first standalone construction runs with Weyl, Springer and
Green-table access blocked, before the metadata cache is populated.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned-fork npm run fixtures:triality-characters
```

For a warm reference process, include
`scripts/oracles/unipotent-characters-triality.jl`, save its output and import
with `npm run fixtures:triality-characters -- --from /path/to/output`. The
importer checks the pin, schema and all six cases. Normal tests and both
installed-fixture runners consume the committed coefficients without Julia.

## Split type-A ICC matrices

`test/fixtures/oracles/icc-a.json` stores full exact transition P, local-system
pairing L and X-pairing omega matrices from the public MIT
[Chevie.jl pin](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The fixture retains the stored `ICCTable.scalar` orientation, with `P[y][x]`
the coefficient of Y_y in X_x. L is unnormalized. The exporter independently
computes omega from determinant-twisted Weyl-character fake degrees and checks
`transpose(P)*L*P == omega` before serialization. It calls ICCTable once per
case; numeric controls substitute in those same matrices. No GreenTable or
UnipotentValues transform participates in this oracle.

The 30 cases include GL/PGL in degrees 2,3,4,5,6,8,9, p=2/3 degree-four
controls, two intertwined central lattices, the adjoint `slmod(4,1)` datum,
products with tori, central inversions, a paired GL₄ shear, GL₁ and rank-zero/two
tori. Full root/coroot matrices and ambient F preserve the actual isogeny and
central action. Both axes, all local-system pairs and dimension blocks are
recorded; indices are converted to zero based. The source's formatted ICC
display uses a transposed/sorted view and is not the serialized matrix.

All 10,473 polynomial entries and 86,413 coefficients use the common
`chevie-exact-laurent-v1` schema: sorted Laurent exponents, normalized rational
coordinates in the basis (1,ζ₃), and zero terms omitted. The type-A coefficients
have zero ζ₃ coordinate. Tests compare canonical coefficients directly and keep
finite-field substitutions as supplemental controls. GL₄ additionally pins the
regular-class pairing q³(q²−1)(q³−1)(q⁴−1), and a coefficient identity checks
P^T L P in a degree with repeated Springer dimensions.

Regenerate explicitly from the pinned Julia checkout, or import the matching
bounded warm-worker export:

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:icc-a
npm run fixtures:icc-a -- --from /path/to/icc-a.ndjson
npm test -- test/icc-a.test.ts
```

The live source pin and MIT notices are checked before import. The ordinary and
installed tests use the committed file without starting Julia. Fast CI includes
this bounded full ICC inventory; the exhaustive installed runner retains its
own isolated ICC process as well.

## Split type-A cyclic-center ICC

`test/fixtures/oracles/icc-split-a-center.json` contains 50 inputs and 157 complete
source Springer-series records. The MIT source pin is the same public
[Chevie.jl revision](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
There are 35,226 exact P/L/omega polynomial entries and 275,950 nonzero canonical
coefficients. Every series is included for the small/intermediate inputs;
explicit higher-degree controls select all nonprincipal series. SL₁₀/SL₁₂ and
three degree-twelve quotients therefore exercise their reduced blocks without
requiring an additional large principal source solve.

The inventory includes SL₂/SL₃/SL₄/SL₅/SL₆/SL₈/SL₉, characteristic-two/three
center branches, the defining characteristic 5 control for SL₅, intermediate
quotients at degrees 4,6,8,9,12, and GL/PGL controls. Paired shears, central tori,
a central inversion and reordered simple roots retain their full integral
matrices and ambient F. `slmod` uses the coweight-index parameter. Literal
component-character names and local-system labels pin quotient reindexing,
including the sign/trivial reversal for order two.

The source's raw Levi order is retained in the fixture; comparison to the public
Levi subset sorts its input-root indices. Other matrix labels, local systems and
support blocks retain source order with indices converted to zero based.
Series follow prime-power divisors: center 12 has orders 1,2,4,3,6,12 before
primitive phases are expanded. The library preserves the existing Green-row
ordering separately.

The exporter caches literal Julia ICC matrices only when ambient N/rank,
relative Cartan/character order and support dimensions coincide. All input and
series metadata is read from the current source record. An independent
Weyl-character sum with rational BigInt weights verifies P^T L P and rejects
floating coefficient types. Stored L and omega include the source factor
q^(N+relativeRank−semisimpleRank); the [ICC guide](icc.md#indexing-and-normalization)
explains the nonprincipal normalization and the full-group pairing recovery
factor. A separate class-size regression checks that distinction.

`sourceCharacteristic` records Julia's normalization of an ordinary good prime
to zero. The requested prime stays in `characteristic`, and numeric samples
respect that request as well as central-character Frobenius stability. Numeric
substitutions are supplemental; full canonical coefficients are the primary
assertions. The higher-order monomial cuspidal pairings also have independent
specialization regressions at cyclic orders 5,9,10.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:icc-split-a-center
npm run fixtures:icc-split-a-center -- --from /path/to/icc-split-a-center.ndjson
npm test -- test/icc-split-a-center.test.ts test/icc-a.test.ts
```

The importer validates the pin, exact schema and complete case/series inventory.
Ordinary and installed tests read the committed coefficients without Julia.
Both installed runners give the full central-series inventory its own process;
fast CI also keeps all of these bounded ICC comparisons.

## Unitary type-A ICC matrices

`test/fixtures/oracles/icc-unitary-a.json` contains 67 inputs and 172 complete
Springer-series records from the same public MIT
[Chevie.jl pin](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
There are 35,316 exact P/L/omega polynomial entries and 252,595 nonzero
canonical coefficients. The exporter reads the active ICC implementation and independently reconstructs omega by the
preferred determinant-twisted Weyl-character sum. P^T L P must agree before
serialization, and floating-point coefficients are rejected.

Full catalogs cover U/SU/PSU in degrees 2,3,4,6,8 and SU₉, including the
SU₆ q=2,3,4,5 branches and SU₉ q=8 order-nine cuspidal characters. Nonprincipal
controls continue through degrees 10 and 12. Defining primes 2,3,5,7,
intermediate quotients at degrees 4,6,8,9,12, integral shears, two reordered-root
inputs and central-torus
actions preserve their actual lattices and full ambient F. The four rank-zero/one
aliases are boundary controls; the other 63 inputs have a genuine graph twist.

The reference filters Springer series by quotienting each component group by
its qF−1 image. The fixture records its literal effective orders, character
names, local systems and row labels alongside the original geometric classes.
A generator-preserving pullback, computed from literal source character tables,
gives the public geometric local-system indices and labels. SU₆ at q=3 pins the
distinction: the regular geometric C₆ character −1 is index 3, while the
effective C₂ source calls it sign character 0. The class record retains C₆.
Specifying p=3 first removes the prime part and instead gives geometric C₂.

The source's relative root basis is transported to canonical A-chain order;
raw Cartan matrices, Frobenius permutations and the basis permutation remain in
the fixture. Levi subsets compare after sorting in input-root indices. The
constructor field 1 records the formal default; explicit field branches select
gcd(c,q+1), with c the prime-to-p geometric center. All Laurent coefficients use
the shared canonical exact schema; finite-field substitutions supplement full
coefficient comparisons. The stored nonprincipal pairing and its unitary
full-group recovery factor are explained in the [ICC guide](icc.md).

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:icc-unitary
npm run fixtures:icc-unitary -- --from /path/to/icc-unitary-a.ndjson
npm test -- test/icc-unitary.test.ts
```

A warm process can include `scripts/oracles/icc-unitary-a.jl` and capture its
output for the explicit importer. Normal tests, fast CI and both installed
fixture runners use the committed file, in an isolated default-heap process,
without starting Julia.

## Split B/C ICC matrices

`test/fixtures/oracles/icc-bc.json` records literal `ICCTable` output from the
pinned public MIT Chevie.jl revision for PSO/SO/Spin and Sp/PSp/CSp. All three
matrices P, L and omega are compared coefficient by coefficient in the shared
canonical Laurent schema. Each record retains the integral roots/coroots,
characteristic, support dimensions, local systems, relative Cartan matrix,
Levi subset, equal-dimension blocks and literal row/column labels.
The exporter independently recomputes the determinant-twisted fake-degree sum
and checks `transpose(P)*L*P == omega` over exact polynomials.

The [coverage inventory](coverage.md#intersection-cohomology-matrices) gives
the checked ranks and matrix totals. Higher-rank selections explicitly include
every nonprincipal series. Both odd and even characteristic are represented,
including a defining-prime control, a central-torus product, a paired integral
shear and reordered simple roots. Finite-field specializations supplement the
full coefficient assertions.

For odd Spin B, nonfaithful local systems pull back from SO; the unique faithful
Clifford row is appended on covered supports. Both those geometric indices and
the source's original indices and labels are stored. The `(9,5,1)` Spin₁₅ control
has geometric Q₈ while the source gives D₈ element orders. These ordinary
character tables agree; the [ICC guide](icc.md#split-bc-series) states the
verified coefficient and component conventions separately.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:icc-bc
npm run fixtures:icc-bc -- --from /path/to/icc-bc.ndjson
npm test -- test/icc-bc.test.ts
```

The exporter reuses identical source ICC blocks across isogenies. A warm Julia
process can include `scripts/oracles/icc-bc.jl` and capture its output for the
explicit importer. Routine tests and CI read the committed fixture without Julia.

## B/C central extensions and identity cosets

`classical-bc-extensions.json` adds twelve complete inputs and twenty-five ICC
blocks at the same pinned Chevie.jl revision and exact-X overlay as the B/C
inventories. It checks Spin₇×Gm with plain/identity Frobenius and central inversion,
a sheared/reordered Spin₉ extension, Spin₁₁×Gm, identity Sp₆/Sp₈, and PSp/CSp
controls. Sp₆ and inverted CSp₆ include characteristic-two records.

Each case stores full Green and actual-unipotent matrices in rational-class and
component-local-system column order, class sizes, geometric and Springer labels,
and every P, L and omega block. Value exponents are integers in v=√q; ICC exponents
are integers in q. Both use the canonical exact rational `(exponent,a,b)` schema
with b=0 here. Spin component labels use the independently checked Clifford
normalization. Numeric group/centralizer orders supplement the coefficient tests.
Class-only regressions block the Green solver; character and Levi regressions
retain the actual input lattice and full Frobenius.

Julia identity cosets can give a dual or reordered relative B/C Cartan matrix.
The importer retains it as `sourceRelativeCartan` and records the chain ordering
in `sourceRelativeFrame`. The certificate compares that ordered matrix with the
preferred quotient-C or faithful-Spin-B frame or its transpose. It changes no
character labels, local-system indices or coefficients. Routine tests verify
the certificate and every matrix against the stored exact values. Existing
bare-group oracle records establish the same public relative-root convention.

Generate explicitly with the pinned patched project, or import its saved stream:

```sh
CHEVIE_JULIA_PROJECT=/path/to/patched-reference npm run fixtures:bc-extensions
npm run fixtures:bc-extensions -- --from /path/to/saved-export.txt
```

The Julia exporter reuses each record's ICC blocks across all four table transforms.
The fast and exhaustive installed-fixture stages both run the same complete
extension comparisons; ordinary tests and CI use the committed JSON without Julia.

## Split D ICC matrices

`test/fixtures/oracles/icc-d.json` records complete P/L/omega coefficients and
indexing from the pinned public MIT Chevie.jl source. Its 89 inputs/175 series
cover PSO/SO/Spin, CSO, gpin, standard GSpin, both half-spin orientations and
central-torus products. Complete tables cover ranks 4–6; higher-rank records
explicitly retain all nonprincipal series at ranks 7–8. The independent exact
fake-degree sum verifies Pᵀ L P=omega in the source normalization.

Both odd characteristic and p=2 retain their actual support dimensions,
local-system indices, central characters, cuspidal Levi and equal-dimension
blocks. Degenerate D characters keep their distinct `+`/`−` labels. Spin₁₀
q=3/5/9 catalogs and Spin₁₄ q=3/5 nonprincipal controls test C₄ descent:
q≡3 exchanges faithful phases ±i, while the geometric component stays C₄.
Independent center actions and Clifford characters provide the geometric
pullback; raw effective component orders, element orders and source indices
remain diagnostic fields. Odd-rank cuspidal and relative A₁ blocks pin shifts
independently of Green half-powers. Finite-field samples supplement every
symbolic coefficient comparison.

The reordered SO₈ datum involves D₄ triality in its declared canonical root
frame. A recorded paired simple-root permutation and an integral unimodular
ambient basis change align a canonical half-spin source with that frame.
Both roots and coroots, the integer inverse and input-root Levi indices are
checked. Native differently framed Julia labels remain reference-only metadata.
No production table or mathematical comparison is derived from those diagnostics.
Central-torus and central-inversion controls keep the original lattices and
ambient F while sharing the actual SO, PSO, Spin or half-spin quotient factors.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:icc-d
npm run fixtures:icc-d -- --from /path/to/icc-d.ndjson
npm test -- test/icc-d.test.ts test/icc-d-controls.test.ts
```

A warm process can capture the exporter output for the explicit importer.
Ordinary tests and CI use committed fixtures without Julia. The full installed
entry point retains every exact comparison; fast CI uses bounded complete
matrices and the same verifier in a separate default-heap process.

## Order-two D ICC matrices

`test/fixtures/oracles/icc-twisted-d.json` pins literal odd-characteristic
Chevie.jl ICC transitions and pairings at the same public MIT revision
`a0a6890387c924be4e12cf6857c9ede87456be10`. Its 44 inputs/78 series cover
SO⁻, PSO⁻, Spin⁻, CSO, standard GSpin, CHEVIE gpin and Spin × Gm:
complete matrices at ranks 4–6 and every nonprincipal block at ranks 7–8.
Additional records select Spin⁻₁₀ and its direct central-torus extension at
q=3/9, fixed p=3 branches, a p=5 SO control, and central inversion on GSpin
at ranks 4/6. Every one of 114,654 polynomials and 487,939 Laurent coefficients
is compared exactly; 437,994 numerical entries are supplemental.

The source axes use preferred extensions for the principal D coset and source
A₁ order for rank-one relative groups. Fixtures retain relative Cartan and
Frobenius data, actual Levi subsets, support dimensions, equal-dimension blocks,
central characters, geometric local systems and full ambient lattices/Frobenius.
`icc_center_matrices!` caches literal ICC blocks and independently reconstructs
omega from determinant-twisted fake degrees, asserting PᵀLP before export.

Spin indices use SO pullback and the Clifford component model described in
[the ICC guide](icc.md#order-two-d-series). Raw source indices, names and
component element orders remain separate diagnostics. In particular the regular
Spin⁻₁₀ component is geometric C₄; source V₄/effective-C₂ models do not replace
it. The graph inverts the volume, so q=3 fixes ±i and q=9 exchanges them.
Independent regressions check this action, even-rank C₂×C₂ descent, the relative
A₁ pairing and cuspidal q¹³ normalization without a Green half-power.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:icc-twisted-d
npm run fixtures:icc-twisted-d -- --from /path/to/icc-twisted-d.ndjson
npm test -- test/icc-twisted-d.test.ts test/icc-twisted-d-controls.test.ts
```

The explicit exporter reuses the warm reference and cached ICC blocks; normal
tests require Node.js. Fast CI selects complete rank-four forms and all rank-five
Spin branches. The full targeted test and installed-fixture entry point retain
all higher-rank assertions, in an isolated default-heap process. Characteristic-two order-two D, including kernel-preserving half-spin
involutions, has separate pending coverage.

## Triality ICC matrices

`test/fixtures/oracles/icc-triality.json` records literal `ICCTable` output from
MIT Chevie.jl at the same public pin `a0a6890387c924be4e12cf6857c9ede87456be10`.
All three forms (adjoint, simply connected, ³gpin₈), both graph orientations
and p=0,2,3,5 are checked separately: 24 inputs, 30 series, 3,546 polynomials,
5,826 canonical Laurent coefficients and 8,856 supplemental numeric entries.
Every transition, L and omega coefficient, preferred label, local-system index,
Levi, block, Cartan and relative Frobenius is retained. A fresh source cache
per input ensures that each orientation calls ICCTable independently; an exact
determinant-twisted fake-degree sum reconstructs omega and checks PᵀLP.

The exporter reuses the existing triality component-descent calculation:
full split-geometric character tables and the center action certify the
Frobenius-fixed characters and effective-to-geometric lifts. In odd simply
connected triality, the three geometric V₄ groups retain trivial character
index 3. `sourceLocalSystems`, `sourceRowNames` and source effective component
orders remain separate diagnostics. The shared Green solver and ICC
normalization are unchanged. Tests independently check the odd
trivial/reflection Ω polynomials and the even cuspidal P=1,L=omega=q⁸,
separately from the Green q² shift. The [ICC guide](icc.md#triality-series)
explains the indexing and field selection.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:icc-triality
npm run fixtures:icc-triality -- --from /path/to/icc-triality.ndjson
npm test -- test/icc-triality.test.ts
```

The complete inventory is small enough for fast CI and both installed-fixture
entry points. Ordinary tests use the checked-in exact fixtures with Node.js;
Julia is used only for explicit fixture generation. Cache/laziness controls
block Green and value transforms during ICC requests, then verify that both
request orders reuse the same factors.

## Kernel-preserving half-spin ICC

`test/fixtures/oracles/icc-half-spin-twisted.json` records ten complete inputs
and twenty ICC series for both half-spin D₄ orientations, p=0,3,5, and q=3/9
constructor controls. The same public MIT pin
`a0a6890387c924be4e12cf6857c9ede87456be10` supplies literal P/L matrices;
an exact determinant-twisted fake-degree sum independently reconstructs omega
and checks PᵀLP. All 3,180 polynomials and 4,270 canonical Laurent coefficients
are compared directly; 10,176 numerical entries are supplemental.

The pinned native ICC enumeration fails with an invalid local-system index.
The existing Green/value root transport supplies the reference path: relabel
paired roots and coroots into the canonical order-two D₄ frame, with identical
ambient Frobenius. Weighted Dynkin diagrams align geometric supports and their
original labels. Coweight coordinates modulo the coroot lattice express input
omega,z in the source center basis; input central characters are transported
exactly, while `sourceCentralCharacter` retains raw source values. The native
failure remains a reference-only diagnostic. The complete paired lattices and
transport certificates are committed with the fixture.

The faithful relative group is B₂ in that transported SO frame; split half-spin
paired-A₁ series keep C₂. PSO local systems inflate before the faithful Clifford
character, preserving the caller's geometric indices. Tests also compare the
complete factors with the normalized SO datum, distinguish the killed central
kernels, and check integral ambient basis changes and a direct central torus.
The shared Green solver and ICC normalization remain unchanged.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:icc-half-spin-twisted
npm run fixtures:icc-half-spin-twisted -- --from /path/to/icc-half-spin-twisted.ndjson
npm test -- test/icc-half-spin-twisted.test.ts
```

All cases run in fast CI and in both installed-fixture entry points through
isolated default-heap processes. Ordinary tests are Julia-free; the explicit
exporter reuses a warm reference process and a fresh ICC cache per input.
See the [ICC guide](icc.md#kernel-preserving-half-spin-involutions) for relative
frames, caller indices and field selection.

## Split type-A class metadata

`split-a-class-metadata.json` records 92 inputs through degree 12: GL/PGL/SL,
eight intermediate quotients, a coupled central extension, direct central tori,
central inversion, integral basis changes and reordered simple roots. The
pinned MIT Chevie.jl revision is
`a0a6890387c924be4e12cf6857c9ede87456be10`. Its 1,815 geometric records, 230
formal Springer series and 314 finite-field branches retain literal class and
component names, closure covers, relative Cartan matrices, cuspidal Levis,
central phases and local-system indices. The defining prime is removed from
the geometric center before the correspondence is selected.

The explicit exporter requests `UnipotentClasses` and component character
tables, independently of Green and ICC matrices. Field-specific component
characters are inflated to the geometric group by comparing their exact values
on a generator. Rational representatives are generator powers in
C_a/(q−1)C_a, rather than character exponents. Effective quotient labels are
retained. SL₄(F₃) distinguishes the stable geometric character at exponent 2
from the nonidentity rational coset represented by power 1; SL₃(F₇) and
SL₄/μ₂ at q=5 pin the regular splitting and surviving nonprincipal A₁ series.
The type-A symbol defect is represented by zero and a missing almost
Harish–Chandra correspondence by null. All indices are zero based.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:a-class-metadata
npm run fixtures:a-class-metadata -- --from /path/to/classes.ndjson
npm test -- test/a-class-metadata.test.ts
```

Routine tests and both installed-fixture runners replay the complete inventory
without Julia. The field-aware class API retains the original root datum and
ambient Frobenius. The coverage matrix tracks unitary and torus metadata
separately.

## Unitary type-A class metadata

`unitary-class-metadata.json` records 94 inputs through degree 12 at the public
MIT Chevie.jl pin `a0a6890387c924be4e12cf6857c9ede87456be10`: U/SU/PSU,
eight intermediate quotients, central tori with both central actions, integral
basis changes and reordered simple roots. The full inventory contains 1,841
geometric records, 129 formal graph-fixed Springer series and 420 finite-field
branches. Geometry comes from the underlying split datum, while native unitary
records provide the formal and finite-field catalogs and closure covers.

The exporter inflates effective component characters by their exact generator
values. Rational representatives are powers in C_a/(q+1)C_a, with effective
quotient labels and full geometric component indices. SU₄ at q=5 keeps the
stable character at geometric exponent 2 and uses power 1 for the nonidentity
rational class. SU₆ has 20 rational columns and six series at q=5, versus 14
columns and two series at q=25, with its full regular C₆ retained. Defining-prime
factors are removed before descent.

`relativeRootFrames` certifies each preferred relative A-chain frame against
the literal source Cartan matrix, root permutation and Frobenius. Metadata
uses that preferred frame and sorted caller-frame Levi indices; local systems
index the original geometric component characters. Identity relative actions
are omitted. PSU₂'s ordinary A₁ datum is exported with the identity coset.
The explicit job requests class/component data without constructing Green or
ICC matrices; it reuses the existing input builders and metadata serializers.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:unitary-class-metadata
npm run fixtures:unitary-class-metadata -- --from /path/to/unitary-classes.ndjson
npm test -- test/unitary-class-metadata.test.ts
```

The complete inventory runs in fast CI and in both installed-fixture entry
points without Julia. The [class guide](unipotent-data.md#unitary-type-a-class-metadata)
explains formal catalogs, field selection and class/character coordinates.

## E₆ and ²E₆ in characteristic two

The [adjoint](e6-adjoint-even.md#method-and-checks) and
[central-form](e6-cubic-even.md#ordering-and-checks) guides specify the
parameter conventions. The following checks have different scopes.

- `e6-green.test.ts` compares both complete principal Green matrices
  with the Malle data in GenericCharacterTables.jl.
- `e6-jordan.test.ts` and `e6-cubic-catalog.test.ts` compare the polynomial
  degree distributions with [Lübeck's lists](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en).
  Combine terms with the same degree over the rational polynomial ring
  before hashing the sorted coefficient pairs. The tests give the two
  integer scales for each digest. Specialization can make distinct
  polynomial degrees coincide.
- `e6-values.test.ts` and `e6-cubic-values.test.ts` compare selected
  entries with CTblLib 1.3.11. The latter records the two entries of
  each ordered pure block and mixed differences for the two D series.
  Its projective column comparison uses a specified central section.
- `e6-cubic-phases.test.ts` checks the Green inner products and
  rank-seven torus exponents as polynomial identities. Its line-action
  comparisons evaluate the phases at specified fields and retain the
  complete Green coefficient polynomials.

## Split F₄ class metadata

`f4-class-metadata.json` uses the public MIT Chevie.jl revision
`a0a6890387c924be4e12cf6857c9ede87456be10`. Nine complete inputs cover
p=0,5,7,11, reordered paired roots, the simply connected lattice, a central torus
and an integral ambient shear. Each record has 16 geometric classes, 26 rational
columns and Springer blocks of sizes 25 and 1. The full inventory has 144 class
records and 20 field branches. The exporter requests class/component data and
Weyl reflection traces independently of Green, ICC and value matrices.

The schema retains full component class/character labels, exact integer character
values, class sizes, weighted Dynkin diagrams, closure covers, relative Cartan
matrices, caller-frame Levi roots, almost Harish–Chandra indices and local systems.
`characterNames` pin the Alvis–Carter/Kondo row order. Component and reflection
coefficients use canonical decimal integer strings. Zero symbol defect records
that these exceptional series have no attached classical symbol. Rational labels
leave the identity component class unsuffixed and append `_(...)` to the others.
Good split fields fix the component basis; the native finite-field metadata are
compared in full to the formal record.

Independent tests enumerate S₄ to derive its five character rows, derive the
Springer-fiber dimensions from weighted roots, and construct both two-dimensional
S₃-quotient representations of W(F₄). These distinguish `2_1` and `2_3` by long/short
traces and match their nontrivial C₂ systems on F₄(a₂) and F₄(a₁), respectively.
All 24 paired-root reorderings preserve these conventions. The source matching
is discussed in [Geck–Hetz, Example 5.1](https://link.springer.com/article/10.1007/s13366-024-00738-x).

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:f4-class-metadata
npm run fixtures:f4-class-metadata -- --from /path/to/f4-classes.ndjson
npm test -- test/f4-class-metadata.test.ts
```

Fast CI and both installed-fixture runners use the complete committed inventory
without Julia. Bad-characteristic F₄ metadata is recorded below.
[Green and ICC data](#split-f₄-green-and-icc-tables), character APIs and twists
have separate entries in the [class metadata matrix](unipotent-data.md#coverage-matrix).

## Split F₄ class metadata in bad characteristic

`f4-bad-class-metadata.json` adds twelve exact inputs at p=2,3 under the same
public MIT Chevie.jl pin. The 216 geometric records and 36 field branches cover
adjoint and simply connected lattices, reordered paired roots, a central torus
and an integral ambient shear. Characteristic three has 16 geometric classes,
28 rational columns and blocks 25+1+1+1. Characteristic two has 20 geometric
classes, 35 rational columns and native blocks 25+1+5+1+1+1+1. Every geometric
component character occurs in exactly one Springer local system.

The schema declares a two-dimensional power basis (1,ζ_N), N=3 or 4, with its
cyclotomic modulus in ascending powers. Every component character is serialized
as two reduced rational strings. The Julia exporter derives those coordinates
algebraically using complex conjugation; test comparisons normalize into the
same exact basis. Ordinary tests check Hermitian orthogonality coefficient by
coefficient and independently reconstruct both regular cyclic character tables.
Element-order counts distinguish D₈ from a quaternion component. Explicit bad
Springer-fiber dimensions are retained where the source omits a weighted diagram.

The S₃ sign singleton on F₄(a₃) is retained in characteristic two. The resulting
35 rational classes agree with [Geck, §4.1](https://link.springer.com/article/10.1007/s00013-023-01879-6),
which cites Shinoda's classification. Source-order row/column indices and all
finite-field labels are compared in full. Both characteristic branches retain
their distinct regular C₃/C₄ components. Good-characteristic fixtures remain
byte-identical after sharing the exporter helpers.

```sh
CHEVIE_JULIA_PROJECT=/path/to/pinned/Chevie.jl npm run fixtures:f4-bad-class-metadata
npm run fixtures:f4-bad-class-metadata -- --from /path/to/f4-bad-classes.ndjson
npm test -- test/f4-bad-class-metadata.test.ts test/f4-class-metadata.test.ts
```

Fast CI and both installed-fixture entry points compare all committed metadata
without Julia. Fixture generation remains a separate explicit step.

## Split F₄ Green and ICC tables

`f4-green-icc.json` pins public MIT Chevie.jl revision
`a0a6890387c924be4e12cf6857c9ede87456be10`. Its nine good-characteristic inputs
cover p=0,5,7,11, two reordered paired frames, the simply connected lattice,
a split central torus and an integral ambient shear. Each input has both full
26-by-26 Green column conventions and complete ICC P/L/omega for the 25+1
Springer blocks: 29,304 polynomials and 110,286 exact coefficients. Numeric
q=5,7,11,25,49,121 checks supplement these coefficient comparisons.

The sparse schema `chevie-exact-laurent-v1` stores sorted
`[exponent, rational 1-coordinate, rational zeta3-coordinate]` terms, omits zeros
and normalizes fractions; every zeta3 coordinate here is zero. ICC P[y,x]
expands X_x in the Y basis. Its `phi` column labels and the metadata's Kondo
labels use the same Alvis–Carter row order. Local-system columns retain full
geometric component-character indices. Class columns are aligned by component
cycle type; S₄ weights are `1,6,3,8,6`, and its sign singleton has P=1,
L=omega=q¹². Its Green shift gives q⁶ times the sign character.

Regenerate explicitly with `npm run fixtures:f4-green-icc -- --from export.ndjson`
after running `scripts/oracles/f4-green-icc.jl` in the pinned Julia environment.
Apply `scripts/oracles/patches/chevie-jl-exact-x-table.patch` to that separate
reference checkout first. The fixture records its SHA256
`c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678` and
the patched `Ucl.jl` SHA256 in `sourceOverlay`. This overlay supplies exact
numeric widening and reuse of the literal ICC blocks.
Both Green transforms reuse the source ICC blocks, while the production APIs
reuse the shared exact Green kernel and interpolation certificate. Routine
tests and CI read the committed fixture without Julia.

An independent coefficient comparison uses
[Lübeck's GreenF4good.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenF4good.g),
whose declared convention is good characteristic and `1 mod 6`. The checked
file has SHA256 `53a6dc0bf36357f6892bc50f31849bf2fd222ba99294067dc06805ccd9323794`.
All 650 ordinary entries, 26 cuspidal entries and 26 class-size polynomials
agree after Bala–Carter and component cycle-type alignment. In particular,
S₄ transpositions and 4-cycles are distinguished by their cycle labels, even
though their conjugacy-class sizes both equal 6. This comparison is confined
to the matching split-element convention. The raw file is retained outside
the repository; its coefficients are not republished as fixtures.

Download that file separately, build, then run:

```sh
npm run build
node scripts/check-f4-green-reference.ts path/to/GreenF4good.g
```

The script parses only inert nested lists and exact rational literals and
checks the built API's complete output. The committed mathematical fixtures
come from the licensed Julia source. Actual F₄ character values remain separate coverage;
characteristic-specific Green/ICC fixtures are recorded below.

## Split F₄ Green and ICC in bad characteristic

`f4-bad-green-icc.json` records twelve complete inputs at p=3 and p=2 from the
same public MIT pin and exact-XTable overlay as the good-characteristic fixture.
It covers both reordered paired frames, the simply connected lattice, central
torus and ambient shear: 66 ICC series, 47,580 polynomials and155,940 exact
coefficients. Both full Green column conventions are primary comparisons;
q=2,3,4,8,9,27 specialization checks are supplemental. Both installed-fixture
entry points replay every case without Julia.

Each case declares N=`coefficientOrder` and the ascending cyclotomic polynomial
`coefficientModulus`. Sparse `[q exponent,a,b]` terms encode a+bζ_N with normalized
rational coordinates in the same canonical basis on both sides, sorted exponents
and zero terms omitted. N=3 uses Φ₃=1+x+x², and N=4 uses Φ₄=1+x². Equivalent
dense and sparse cyclotomic presentations with negative Laurent exponents have
a canonicalization regression. All F₄ Green q exponents in these fixtures are integral.

Characteristic three has blocks `25,1,1,1` and28 rational columns. Characteristic
two has native blocks `25,1,5,1,1,1,1` and35 columns. Its S₃ sign singleton on
F₄(a₃) stays at index1, with Green q⁶ times sign and ICC P=1,L=omega=q¹². The
relative B₂ series is index2. Additional C₃/C₄ generalized phases use the pinned
Julia oracle; full local-system indices and caller-frame Levi roots are retained.

Independent comparisons use Lübeck's
[GreenF4char3.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenF4char3.g)
and [GreenF4char2.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenF4char2.g).
All 700/875 ordinary entries and28/35 class-size polynomials agree coefficientwise
under one shared column permutation per table. The checked SHA256 values are
`78b670178639dfc865a2926cbdeb04b433dea1610d73143953a959088aebbd2b` (p=3) and
`a3a2d19ede6652e1ea67cea53590a34f3607e03da7c9c379d2e3a2b35d3d8177` (p=2).

For F₄(a₂) at p=2, Lübeck's five D₈ counters correspond to signed-cycle labels
`11.,2.,1.1,.2,.11`, while the class provider uses `11.,1.1,.11,2.,.2`. The
q^dimBu coefficients on the identity, long-reflection and short-reflection Weyl
classes are `(13,5,5),(9,1,5),(9,5,1),(5,1,1),(13,5,5)` in published counter
order. These are the top Springer traces Σφ_i(w)η_i(a), fixing the three
noncentral columns independently of the lower coefficients being compared.
Identity and the central involution have equal ordinary restrictions; that swap,
and cyclic generator phases invisible to ordinary rows, retain the declared
pinned-Julia basis. The independent comparison certifies the ordinary rows;
all generalized rows are checked against the exact Julia fixture.

Regenerate explicitly with `scripts/oracles/f4-bad-green-icc.jl`, then
`npm run fixtures:f4-bad-green-icc -- --from export.ndjson`. The shared exporter
uses one set of source ICC blocks for both Green column conventions. Download
the external files separately and compare the built API with:

```sh
node scripts/check-f4-green-reference.ts path/to/GreenF4char3.g 3
node scripts/check-f4-green-reference.ts path/to/GreenF4char2.g 2
```

The external data remain separate from the repository; committed fixtures come
from the licensed Julia source. The production solver and interpolation kernel
are shared with all existing families.

## Split F₄ character records and actual values

`test/fixtures/oracles/f4-unipotent.json` uses the public MIT Chevie.jl pin
`a0a6890387c924be4e12cf6857c9ede87456be10` and the recorded exact-XTable overlay.
The generator reads `Uch.jl`, `Families.jl`, `Ucl.jl` and `tbl/weylf4.jl` through
active source APIs. It exports six complete character inputs and nine
complete good-characteristic actual-value inputs. Paired-root permutations,
the simply connected frame, a split central torus and an ambient integral
shear exercise transport independently of display labels.

Each character input records all 37 names, typed relative parameters, exact
generic and fake degrees, a/A-values, minimal root-of-unity phases, both
Harish–Chandra series structures and complete Fourier families. The B₂
relative parameters retain two partitions. Actual induction has blocks
25+5+seven singletons; almost series retain the same members with different
Hecke parameter metadata. Family blocks are sorted by their least global
member, preserving the literal internal matrix and label order.

Each value input retains all 37×26 entries in both rational-class and
local-system conventions, labels, component characters, class sizes and
Springer/almost-character row indices. The source computes the two ICC blocks
once and supplies them to both transforms and numeric controls. Fields 5,7,11,
25,49,121 provide supplemental exact specializations; local-system evaluations
are rational strings, since that basis need not give integral values.

All polynomial comparisons serialize expected and actual values to the same
sorted sparse `[q exponent,a,b]` schema in `(1,ζ₃)`, with reduced rational
coordinates, positive denominators, zero terms omitted and no floating-point
values. These particular polynomials have b=0. The fixture includes 444
character polynomials with 2,724 coefficients and 17,550 value/class-size
polynomials with 33,714 coefficients. Ordinary tests and both installed-package
fixture runners use the committed data without starting Julia.

[Geck §§7.8–7.9 and Table 7.1](https://arxiv.org/pdf/2105.00722#page=40)
independently normalize the nonuniform contribution: the almost-character
slot 36 restricts to +q⁶ times S₄ sign on F₄(a₃); the other eleven nonprincipal
almost restrictions vanish. Tests reconstruct all 312 corresponding entries
from actual values and Fourier blocks, and compare the five F₄[i] values
by component cycle type `1111,211,22,31,4`. The conjugate F₄[−i] has the same
unipotent restriction. This normalization uses the existing principal and
sign ICC factors, preserving the separate q² Levi shift.

Generate the fixture explicitly with the pinned, patched project:

```sh
npm run fixtures:f4-unipotent
```

Set `CHEVIE_JULIA_PROJECT` as in the earlier oracle instructions. A serialized
batch from an existing worker can instead be imported with
`npm run fixtures:f4-unipotent -- --from f4-unipotent.ndjson`.
The exporter checks both the source pin and overlay digests. Character records
apply in every characteristic; actual-value fixtures in this section use
generic good characteristic 0 or p=5,7,11. The following section records
actual restrictions in characteristics 2 and 3. The Ree twist's [actual restrictions](#ree-f4-actual-values) have their own exact fixture and phase checks.

## Split F₄ actual values in bad characteristic

`test/fixtures/oracles/f4-bad-unipotent-values.json` uses the same public MIT
Chevie.jl revision `a0a6890387c924be4e12cf6857c9ede87456be10` and exact-XTable
overlay as the preceding fixtures. It records twelve full inputs: six paired
root/lattice/central-torus/ambient frames in each of characteristics 3 and 2.
Every case retains all 37 literal actual-character labels and all 28 or 35
rational columns, component characters, class sizes and characteristic-specific
Springer/almost-character indices. Each export computes its ICC blocks once
and reuses them for Fourier reconstruction, both column conventions and the
supplemental fields p,p²,p³. The generalized common exporter also reproduces
all six character inputs and nine good-characteristic value inputs unchanged.

The 28,350 value/class-size polynomials have 52,374 nonzero coefficients.
Expected and actual values use the same canonical
`chevie-exact-cyclotomic-laurent-v1` triples `[q exponent,a,b]`, with exact reduced
rational coordinates in `(1,ζ_N)`. The declared modulus is Φ₃=1+x+x² for p=3
and Φ₄=1+x² for p=2; exponents are sorted and zero terms omitted. The inverse
component-character transform includes complex conjugation and conjugacy-class
size weights. Tests compare every coefficient in both conventions and assert
the concrete symbolic/numeric scalar types through the public API. Ordinary
tests and both installed-package runners read these committed fixtures without
starting Julia.

Independent checks refer to [Marcelo–Shinoda, Tables 6.A and 6.B](https://doi.org/10.3836/tjm/1270043466).
The characteristic-two comparison uses the
[electronic `uniuniF4p2` table](https://github.com/oscar-system/GenericCharacterTables.jl/blob/87231738271ed548f62e7f1c98ff2bbfc1ed30d3/data/Tables/F4/uniuniF4p2.jl)
at revision `87231738271ed548f62e7f1c98ff2bbfc1ed30d3`, SHA-256
`3a96d42518987e023ee1e99d933446d3c102eceef992b9e5197016c51d676198`.
All 1,295 entries and 35 class sizes agree as exact polynomials under one
shared column permutation. With zero-based indices, Shinoda x0,…,x34 map to
CHEVIE columns
`[0,30,1,2,3,6,7,4,5,31,32,8,33,10,34,9,11,12,13,14,17,18,15,16,19,20,21,22,23,24,25,26,27,28,29]`.
Electronic B₂ bipartition labels `11.` and `.2` correspond respectively to
CHEVIE `.2` and `11.`; other actual rows align by literal Alvis–Carter/cuspidal
labels. In particular x31,x32,x33,x34 correspond to regular phases 1,i,−1,−i.
The external table is read as inert polynomial data, with no evaluation of
its source program, and is neither copied nor regenerated into this repository.

Independent regular-column regressions fix both phase conventions:
F₄[i]−F₄[−i] is `(0,2iq²,0,−2iq²)` on C₄ phases 1,i,−1,−i; and
F₄[θ]−F₄[θ²] is `(0,q²(1+2θ),−q²(1+2θ))` on C₃ phases 1,θ,θ².
They distinguish characters and class phases even though the identity degrees
coincide. Direct inspection of Table 6.A, pp.324–328, also checks the regular
phase labels and the surviving nonuniform q and iq² terms.

Table 6.B, pp.329–333, supplies an independent exact regression for all 111
regular entries in characteristic three. Besides the trivial character, its
only nonzero regular rows are `[6_1]`, `[6_2]`, `[12_1]`, F₄ᴵᴵ[1], F₄[θ]
and F₄[θ²]. The two `[6_j]` rows restrict to
q²·`(−2,1,1)/3`; the `[12_1]` row and F₄ᴵᴵ[1] have its negative.
The θ row is q²·`(1/3,1/3+θ,1/3+θ²)` and the θ² row is its conjugate.
Literal CHEVIE labels are `phi6,6'`, `phi6,6''`, `phi12,4`, `F4^2[1]`,
`F4[E3]` and `F4[E3^2]`. Remark 4.5 identifies the other 25 columns with the
good-characteristic table: tests align those labels and check all 925 entries
coefficientwise, independently of the complete Julia fixture. These checks run
in all six paired frames and through the installed package. The
paper and its page images remain outside the repository; the committed oracle
table continues to be generated solely from the licensed Julia source.
[Geck §7.12](https://arxiv.org/pdf/2105.00722#page=45) discusses the
Marcelo–Shinoda normalization in both bad characteristics.

Generate the fixture explicitly with the pinned, patched project:

```sh
npm run fixtures:f4-bad-values
```

Set `CHEVIE_JULIA_PROJECT` as in the preceding section, or import an isolated
completed export with
`npm run fixtures:f4-bad-values -- --from f4-bad-values.ndjson`.

## Ree F4 isogeny and class metadata

`test/fixtures/oracles/ree-f4-class-metadata.json` uses public MIT Chevie.jl
revision `a0a6890387c924be4e12cf6857c9ede87456be10`, `src/Cosets.jl`,
`src/Ucl.jl`, `tbl/weylf4.jl` and `tbl/weyl2f4.jl`. The explicit exporter
constructs no Green, ICC or actual-value matrix. It converts the symmetric
source Frobenius to the crystallographic long,long,short,short frame using
D=diag(1,1,√2,√2), giving J=D⁻¹(√2 F)D. Every basis inverse is computed over
BigInt rationals; exact integer strings serialize full tJ pullbacks and group
orders. Numeric source order controls use sqrt(BigInt(Q)) to retain precision.

Five inputs cover the canonical and two reordered adjoint frames, the simply
connected frame and an integral ambient shear. They contain 50 stable class
records, 95 rational columns and 20 field queries at Q=2,8,32,128. All 35 full
pullback matrices, through m=100 and Q=2²⁰¹, are compared entrywise. Tests
also verify their squares, all reflection reversals, paired root/coroot
multipliers, normalized root permutations and immutability.

The source retains ten stable geometric classes at split indices
`[0,2,3,7,9,10,13,14,15,17]`, with rational counts
`[1,1,1,1,1,3,3,2,4,2]`. D₈ on F₄(a₂) is preserved geometrically. Its class
permutation is `[0,3,2,1,4]` and character permutation `[4,1,2,3,0]`;
preferred fixed-character indices are `[3,2,1]`. The F-coset classes have
labels `'',1,121` and sizes 4,2,2. Tests independently enumerate the twisted
orbits of D₈ under the reflection-swapping automorphism.

[Brunat §3.6](https://arxiv.org/abs/math/0610476) independently identifies
exactly ten stable geometric classes, with Shinoda labels x₀,x₃,x₄,x₉,x₁₅,
x₁₆,x₁₇,x₂₄,x₂₉,x₃₁. Its component action is trivial on C₂,S₃,C₄ and
nontrivial on D₈, giving nineteen rational classes for nonnegative m.
The component sizes and Springer-fiber dimensions are independent regressions.

[Himstedt–Huang, Tables A.3 and A.7](https://doi.org/10.1112/S1461157008000478)
provide independent rational-fusion controls at Q≥8. Their parameter q² is
our Q. In Table A.7 the three parabolic types c₁,₂₅,c₁,₂₆,c₁,₂₇ fuse into
three distinct ambient types c₁,₁₀,c₁,₁₁,c₁,₁₂, with centralizers 2Q⁴,4Q⁴,4Q⁴.
The four regular types c₁,₄₆,…,c₁,₄₉ fuse into c₁,₁₅,c₁,₁₇,c₁,₁₆,c₁,₁₈,
with centralizer 4Q². The tests compare these packets and centralizer factors;
individual equal-size phase names retain CHEVIE's preferred convention.
Paper text, page images and the parabolic tables are kept outside Git.

Q=2 retains the full group of order 35,942,400, compared with the
[GAP table library](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/ctbltoc/data/2F4%282%29%27.2.html).
Its index-two Tits subgroup has order 17,971,200. The Julia class fixture
retains 19 rational unipotent columns at this boundary; this count is separate
from the ordinary table's total 29 conjugacy classes.
The [CTblLib1.3.11 ordinary table](https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctotwis1.tbl/#L3074)
adds a small-field mass control: the nineteen 2-power-order centralizers are
`16,16,16,16,16,16,32,64,64,128,128,192,256,384,1280,1280,3072,20480,35942400`.
Using the public full-group order, the sum of their class sizes is exactly2²⁴.
This independently checks the class count and normalization; the class API
retains its metadata scope and does not expose these as computed centralizer
orders. The raw ordinary character table is kept out of the repository.

This class-only fixture verifies class/closure/component descent. The following
Springer and ordinary Green fixture records integral relative frames with a
separate exceptional pullback; generalized ICC, character and actual-value
APIs retain separate coverage entries.
Class-only tests block Green factorization, and ordinary/installed tests read
the committed exact fixture without starting Julia. The test-first checkpoint
passed fixture integrity and strict ordinary coset validation and failed 12
checks for the missing Ree constructor/provider before production changes.

Generate explicitly with the pinned project or import a completed warm export:

```sh
npm run fixtures:ree-f4-classes -- --from ree-f4-class-metadata.ndjson
```

Set `CHEVIE_JULIA_PROJECT` as for the other metadata exporters to run the
pinned Julia generation step directly.

## Ree F4 Springer and ordinary Green

`test/fixtures/oracles/ree-f4-green.json` uses public MIT Chevie.jl revision
`a0a6890387c924be4e12cf6857c9ede87456be10`, `src/Ucl.jl` and
[`tbl/weyl2f4.jl`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2f4.jl).
The explicit exporter reuses all seven source ICC blocks across both column
conventions and records the eleven ordinary principal rows. Five paired frames
contain 2,185 complete Green/local/class-size polynomials with
7,960 exact nonzero coefficients, 35 stable Springer records and twenty
numeric field controls at Q=2,8,32,128. The coefficient matrix is invariant under
the declared paired-frame transport; generator words and Levi roots are mapped
to the caller's simple-root indices.

The canonical schema is `chevie-cyclotomic-half-laurent-v1`: sparse terms
`[e,[c0,c1,c2,c3]]` use integer exponents of v=√Q and rational coordinates in
(1,ζ₈,ζ₈²,ζ₈³), modulo Φ₈=X⁴+1. Julia obtains these coordinates by exact Galois
traces; TypeScript uses the existing canonical serializer. Both sides normalize
rational signs/denominators, sort exponents and omit zeros. Equivalent-expression
regressions include negative Laurent exponents and reordered/split terms.
Class sizes use the existing rational Q-Laurent schema.

The principal coset has eleven distinct class words but a repeated printed
`8a` name. Every Green comparison aligns rows by words. Its character rows
retain CHEVIE's preferred extensions; `greenSigns` is
`1,1,1,1,-1,1,-1,1,1,1,-1`. The seven stable Springer blocks have sizes
11+1+3+1+1+1+1, with full geometric local-system indices and exact comparison
phases. On F₄(a₂), fixed geometric characters 1,2,3 have preferred coset row
order 3,2,1; the inverse transform uses twisted class sizes 4,2,2.

Integral relative Cartan matrices use the coroot-first convention. The
symmetric source frame is transported as C=D·C_sym·D⁻¹ and
J=D⁻¹(√2·F_root)D. For principal F₄, D=diag(1,1,√2,√2); for the existing
short,long B₂ frame, D=diag(√2,1). Each relative J squares to 2I and reverses
its paired reflections. Group cardinalities use `length(coset)` in Julia;
`order(coset)` instead denotes its Frobenius order. The source XTable overlay
and its digests remain the same as in the split F₄ sections.

Independent checks expand all 55 paired-frame determinants det(I−t·wJ)
coefficientwise, and verify the empty-word identity value
(1+Q)(1+Q²)(1+Q³+Q⁶+Q⁹). At Q=2, the public class sizes reproduce all nineteen
[GAP full-group centralizers](https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctotwis1.tbl/#L3074)
and sum to 2²⁴. All ordinary Green specializations are exact integers.

The [GAP parabolic tables and fusion maps](https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctomisc1.tbl/)
provide independent signed-row checks at Q=2. Aligning columns by centralizer
order 35,942,400, 20,480 and 3,072 gives
`(G_empty,G_[1],mean(G_[2],G_[2,3,2]))` equal to
(8775,−2925,−5265), (135,−45,47) and (87,35,−33), respectively; these words use
CHEVIE's one-based source indices. Exact parabolic induction gives values
(1755,91,27) for the order-20,480 parabolic and (2925,45,61) for the
order-12,288 parabolic. They satisfy `G_empty+mean=2·Ind_P1(1)` and
`G_empty+G_[1]=2·Ind_P2(1)`. The induction calculation uses
`|C_G(u)|·sum(1/|C_P(x)|)` over parabolic classes fused to u. Tests retain the
nine signed Green values and these mathematical controls; raw tables stay
outside Git. The class catalog, ordinary Green block, generalized ICC and
actual-value capabilities remain separately tracked.

Generate explicitly with the pinned project, or import a completed warm batch:

```sh
npm run fixtures:ree-f4-green -- --from ree-f4-green.ndjson
```

Normal tests and CI consume committed coefficients and never start Julia.

## Ree F4 generalized Green and ICC

`test/fixtures/oracles/ree-f4-icc.json` uses the same public MIT Chevie.jl
revision `a0a6890387c924be4e12cf6857c9ede87456be10` and exact-XTable overlay
as the ordinary Ree fixture above, together with the relative Suzuki data in
[`src/tbl/cox2i.jl`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/cox2i.jl).
The fixture records all three source-file digests and their notices. Its five paired frames contain all seven
stable blocks in native order 11+1+3+1+1+1+1: 35 ICC records and 5,730 complete
symbolic polynomials with 13,780 nonzero coefficients. Every P, L, Ω and Green
coefficient is compared in the same canonical Phi₈ half-Laurent schema.
The earlier ordinary fixture remains byte-identical, and the new inventory
compares all of its Green/local values and class sizes before testing the new API.

The explicit Julia exporter computes each ICC factorization once and reuses it
for both rational-class and local-system Green conventions. Ω is independently
formed from the preferred relative fake degrees and tensor multiplicities,
then checked against transpose(P)*L*P inside Julia. Tests independently convolve
the returned exact TypeScript coefficients to verify that identity again.
Numeric controls at Q=2,8,32,128 use exact coordinates in (1,ζ₈,ζ₈²,ζ₈³),
including genuine √Q values and nonreal regular C₄ phases.

ICC axes retain relative Weyl-character order; `localSystems` keeps full
geometric component-character indices. In particular, the Suzuki block has
supports F₄ with character −1, (B₂)₂ with character11, and F₄(a₂) with its
2-dimensional character1.1. The entry P[Y_(F₄(a₂),1.1),X_(F₄,−1)]=−v
pins the exact half-power normalization. Its P and Ω have odd v exponents,
while principal ICC matrices have even exponents. The sign singleton on
F₄(a₃) has P=1 and L=Ω=Q⁶; the remaining singleton pairings are Q¹⁰,Q¹⁰,Q⁹,Q⁸.

Green rows concatenate all nineteen relative coset classes. `rowSeries` selects
the stable block, and `rowWords` identifies its class; principal words are
transported to the caller's simple roots and other words index relative generators.
The first eleven ordinary rows keep their exact determinant, flag-count and GAP
parabolic controls. Class-only queries stay lazy, ICC-first tests block all Green
transforms, and Green construction reuses the same cached factors.

Generate explicitly from the pinned project with the documented overlay, or
import a serialized batch from the warm pinned reference:

```sh
npm run fixtures:ree-f4-icc -- --from ree-f4-icc.ndjson
```

Routine tests and both CI entry points read the committed fixture; they never
start Julia. Standalone Ree characters and actual unipotent values retain
separate capability entries in the coverage matrix.

## Ree F4 character catalog

`test/fixtures/oracles/ree-f4-characters.json` contains five complete paired-root
catalogs of all 21 Ree characters. The public MIT source is Chevie.jl revision
`a0a6890387c924be4e12cf6857c9ede87456be10`, specifically
[`src/tbl/weyl2f4.jl`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyl2f4.jl),
`Uch.jl` and `Families.jl`; each source digest and its formal notice is recorded.
This character-only exporter constructs no classes, Green tables or ICC blocks.

Generic and fake degrees are compared coefficientwise in the canonical
`chevie-cyclotomic-half-laurent-v1` schema: sorted nonzero integer v=√Q
exponents and exact rational coordinates in (1,ζ₁₆,…,ζ₁₆⁷), with Φ₁₆=X⁸+1.
Fourier and relative Cartan entries use the same basis. Source a/A v-exponents
are divided by two to give the public Q-exponent convention. Hecke parameter
exponents retain their native v units, separately documented in the exact
series type. Literal character/family order, eigenvalues, actual and almost
series, and transported cuspidal Levis are compared as well. Tests independently
reconstruct `D=Sᵀf` and block class, Weyl-table and Green dependencies.

The actual induction sizes are 7+2+2+ten singletons, while almost induction
has 11+3+seven singletons. Neither is identified with the seven stable Springer
blocks. Numeric degree checks at Q=2,8,32,128 supplement the symbolic checks.
The complete 21-degree Q=2 multiset is contained, with its multiplicities, in
GAP CTblLib1.3.11's 29 ordinary degrees for the full group
[`2F4(2)'.2`](https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctotwis1.tbl/).
Both degree-one characters are retained. The full ordinary degree list passes
the sum-of-squares group-order check 35,942,400; degrees alone do not identify
characters of equal degree. Raw GAP table data stays outside Git; the fixture
retains its public URL, SHA256 and the mathematical degree control.

Explicit regeneration uses the pinned project and a separately downloaded
public CTblLib file, or imports a completed warm batch:

```sh
npm run fixtures:ree-f4-characters -- --from ree-f4-characters.ndjson --gap-from ctotwis1.tbl
```

Normal tests and both installed-fixture runners consume the committed exact
catalog; no Julia process or network access is required.

## Ree F4 actual values

`test/fixtures/oracles/ree-f4-values.json` pins the same public MIT Chevie.jl
revision `a0a6890387c924be4e12cf6857c9ede87456be10` and exact-XTable overlay.
It records `Ucl.jl`, `Uch.jl`, `Families.jl` and `weyl2f4.jl` digests and their
formal source notices. Five paired-root inputs retain all 21 character labels,
nineteen rational classes, full geometric local-system indices and both complete
column conventions. Every coefficient is compared in the canonical Φ₈
half-Laurent schema, independently of display printers. Q=2,8,32,128 checks
supplement the symbolic comparisons; identity entries agree with the catalog's
generic degrees.

The Julia exporter computes each ICC block once and reuses it for both column
transforms and all numeric controls. Actual restrictions use the recorded
Springer-to-almost indices and row comparison scalars before the literal
transpose Fourier transform. Preferred Green/Y column signs and Levi shifts
are retained separately. Tests block Green row transforms and verify that
ICC matrix objects are reused.

[Himstedt, arXiv:0910.1991v1, Table A.1](https://arxiv.org/abs/0910.1991v1)
independently pins the low/high Suzuki-series phases, using the same ε₄=−i
on the preferred c₁,₁₁/c₁,₃ representatives. In field variable Q and v=√Q,
the formulas are −v/√2±ε₄v² and ±ε₄v⁹/√2. Inverse representatives conjugate
the phases. The paper and raw ordinary table remain outside Git.

The explicit GAP check reads public CTblLib1.3.11's full
[`2F4(2)'.2` table](https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctotwis1.tbl/),
checks weighted orthogonality of all 29 ordinary rows with exact cyclotomic
arithmetic, and aligns all 399 unipotent restrictions with one common column
permutation. It matches centralizers, records the induced square power map and uses an
injective degree-compatible row map. The two degree 300 restrictions agree
on unipotent classes, so that comparison leaves their individual ordinary
labels unordered. The committed certificate retains indices, source SHA256,
power-map facts and the canonical comparison digest. Raw GAP rows are not
copied into Git. Normal tests recompute the exact Q=2 digest and separately
assert the index-two linear sign and the ±16i values of the degree 1728 pair
on the outer order-four classes with centralizer 1280.

Generate or recheck explicitly after building the package:

```sh
npm run fixtures:ree-f4-values -- --from ree-f4-values.ndjson --gap-from ctotwis1.tbl
npm run check:ree-f4-gap -- --from ctotwis1.tbl
```

The first command imports a completed pinned Julia batch; omitting `--from`
uses `CHEVIE_JULIA_PROJECT` for the separate explicit exporter step. Ordinary
tests and CI use committed exact fixtures and require neither Julia nor GAP.

## Ree F4 ordinary families

The [ordinary value guide](ree-f4.md) describes the paired coordinates and
the choices of signs. The field variable in [Himstedt–Huang, Appendix B](https://arxiv.org/abs/1003.1337)
is $q^2=Q$. Tables B.2, B.7 and B.10 supply independent torus orders and
orbit counts. The catalog tests compare all eighteen polynomials on each
side and check the degree-square and class-size sums. The torus tests
check the integral lifts, the complete open parameter sets at $Q=8$ and
the product-coordinate congruences for the three Suzuki differences.

The two [GenericCharacterTables.jl files](https://github.com/oscar-system/GenericCharacterTables.jl/tree/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables/2F4)
use $q_0=t$. Both have 51 class families and 41 character families.
`test/fixtures/ReeF4Generic.ts` stores the common coefficient expansions
of the 21 unipotent rows on all 51 columns and the other 20 rows on all
19 pure columns. The comparison uses the native permutations in Section 2
of the paper. Each branch contributes 1,451 symbolic checks. The type 5
diagonal also tests all six residues in the period of $t$ modulo nine.
The absent character types are 8, 10, 13 and 14. Table B.11 gives the
two nonsplit Suzuki differences up to sign. The regular types 13 and 14
use the 96-element rational Weyl sums. The checks on varying torus phases
cover the specified orbits and generator conversions.

At $Q=2$, `test/ree-f4-boundary.test.ts` compares all 841 full-group
entries and 484 Tits entries to CTblLib 1.3.11 in the order of Section 4.
The certificates hash the exact cyclotomic power-basis coordinates of
each row. The preceding GAP recheck command regenerates the coordinates
from the two source tables and verifies both orthogonality identities.

## Direct products

See the [product guide](products.md) for exact tensor composition, integral-lattice
certification, factor-preserving Frobenius, indices and oracle evidence.

## Levi character maps

The [Levi guide](harish-chandra.md) describes Harish–Chandra maps for Frobenius-stable standard Levis in split A/B/C/D and unitary A
and Lusztig induction and adjoint restriction for rational Levis in split A/B/C/D and unitary A.
It records exact signed coefficients, Frobenius-cycle partition indexing, actual
Levi lattices, source pins and explicit fixture regeneration.

### Rational Levis in split B/C

`test/fixtures/oracles/lusztig-bc.json` records 48 complete exact induction and
adjoint restriction matrices at the pinned public MIT revision. The source
hashes cover `Lusztig.jl`, `Uch.jl`, `Cosets.jl`, `Chars.jl`, `Symbols.jl`,
`tbl/weylbc.jl` and `tbl/weyl2a.jl`. The separate explicit exporter is
`scripts/oracles/lusztig-bc.jl`; import its completed output with
`npm run fixtures:lusztig-bc -- --from lusztig-bc.txt`.

Each case retains paired roots/coroots, actual ambient rank, selected Levi
roots, written Weyl word, normalized Levi Frobenius and a signed coordinate
image independently recovered from paired reflection matrices. Literal
native labels and factor partition/symbol parameters align source tensor
order. Complete a/A and normalized eigenvalue metadata accompany the source and
target characters. Generic/fake/induced degree polynomials and degree indices
use the same canonical exact coefficient schema as the integer map entries.
The exporter checks both native wrapper directions, whole-Levi degrees,
generic orders/signs and symbolic degree recomposition before serializing.

The inventory covers torus classes in ranks two and three, mixed classical
and GL/U Levis through rank seven, negative even block cycles, U₃(q²),
central isogenies, a rank-six classical source with three series, reordered
roots and within-Levi normalization. Native almost-series comparison scalars
are retained separately; defect-three and defect-five controls distinguish
the preferred signed-defect phases. Both package entry points run every
coefficient assertion without Julia. The [Levi guide](harish-chandra.md#rational-bc-levis)
records the formulas and independent controls.

### Split type-D Harish–Chandra maps

`test/fixtures/oracles/harish-chandra-d.json` contains 62 complete exact
induction/adjoint matrices through D₈ at the pinned public MIT revision.
`Lusztig.jl`, `Uch.jl`, `Symbols.jl`, `tbl/weyld.jl`, `Chars.jl` and `Cosets.jl` hashes
record the reference inputs. The explicit exporter is
`scripts/oracles/harish-chandra-d.jl`; import its completed output with
`npm run fixtures:harish-chandra-d -- --from harish-chandra-d.txt`.

The cases include SO, PSO, Spin, both half-spin orientations and CSO/gpin
controls; both end-node Levis, degenerate source/target pairs, D₂/D₃ factors,
nonprincipal D₄ series and higher-rank classical factors. Eight reordered-root
controls include cyclic D₄ diagram frames. Both complete coefficient matrices,
generic/fake/induced degree polynomials, a/A metadata, full paired Levi matrices
and the parabolic flag index are compared without q substitution.

Native HC principal coefficients agree with induction from the actual Weyl
subgroup in every case. Reordered-root fixtures explicitly retain the native
canonical chain, source/target character permutations and literal raw HC
matrix. The public canonical Cartan frame and aligned matrices are recorded
separately. Diagram actions use Julia `on_unipotents` on standalone adjoint
Cartan models with matching native character order; this avoids asking a Levi
diagram automorphism to preserve the parent root system. Full degree and
fake-degree invariance and symbolic induced-degree recomposition are verified
before export. The known HC restriction wrapper dimension error is retained
separately from the exact adjoint matrix.

The shared classical fixture helper keeps all B/C coefficient assertions while
adding recursive D₂ product parameters and periodic-symbol indices. Independent
checks include both D₆ spin ends, split Weyl-class words through rank eight,
full central Frobenius and a D₉ nonprincipal Levi without Green/ICC construction.
See the [D Levi guide](harish-chandra.md#split-type-d) for conventions.

### Rational Levis in split D

`test/fixtures/oracles/lusztig-d.json` contains 53 full exact induction and
adjoint-restriction matrices at the pinned public MIT revision. Source hashes
cover `Lusztig.jl`, `Uch.jl`, `Cosets.jl`, `Chars.jl`, `Symbols.jl`, `tbl/weyld.jl`,
`tbl/weyl2d.jl` and `tbl/weyl2a.jl`. Generate with `scripts/oracles/lusztig-d.jl`
and import with `npm run fixtures:lusztig-d -- --from lusztig-d.txt`.

The exporter retains the literal native matrix, target character transport,
source parameters before and after split-D frame transport, full paired Levi
rows and normalized Frobenius. Signed coordinate images are independently
recovered from paired reflection matrices. Both complete matrix directions,
generic/fake/induced degree polynomials, signed degree indices, labels, a/A
and eigenvalues are compared in the canonical exact coefficient schema.
Native induction wrappers, whole-Levi generic/fake degrees and full symbolic
degree recomposition are checked before serialization.

Cases cover ranks four through eight, SO/PSO/Spin, both half-spin frames,
CSO/gpin controls, split and twisted classical factors, rational GL/U block
cycles, nonprincipal series, D₂/D₃ boundaries, reordered paired roots and
within-Levi normalization. The nonprincipal comparison scalars are retained
as exact signed strings, separately from actual characters. Ordinary tests
and both installed-fixture runners use these committed records without Julia.
The [D rational-Levi guide](harish-chandra.md#rational-type-d-levis) explains
the preferred alphabets and independent torus controls.

### Triality Harish–Chandra maps

`test/fixtures/oracles/harish-chandra-triality.json` records 48 complete exact
induction/adjoint matrices at the pinned MIT Chevie.jl revision. Source hashes
cover `Lusztig.jl`, `Uch.jl`, `Cosets.jl`, `tbl/weyl3d4.jl` and `tbl/weylg2.jl`.
The separate exporter is `scripts/oracles/harish-chandra-triality.jl`;
import its completed output with `npm run fixtures:harish-chandra-triality -- --from hc-triality.txt`.

Cases cover the three supported isogeny/central-torus forms, both graph
orientations, two paired-root orders and every Frobenius-stable standard Levi.
They retain actual input and Levi matrices, full Frobenius, actual principal
series indices, character labels/parameters, generic and fake polynomials,
a/A and eigenvalues, both complete maps and the parabolic flag polynomial.
Whole-Levi model degrees and fakes, native induction wrappers and full symbolic
degree recomposition are checked during export. Coefficients use the canonical
exact Laurent schema; routine tests and installed consumers read these fixtures
without starting Julia. See the [triality Levi guide](harish-chandra.md#triality-d4).

### Triality Lusztig maps

`test/fixtures/oracles/lusztig-triality.json` records 146 complete exact
induction/adjoint maps at the pinned MIT Chevie.jl revision, with hashes for
`Lusztig.jl`, `Uch.jl`, `Cosets.jl`, `tbl/weyl3d4.jl` and `tbl/weylg2.jl`.
All seven native torus classwords, both nonsplit proper Levis, standard and
full-group boundaries, three forms, both graph orientations and two paired-root
orders are retained. Two further records test within-Levi normalization.

The exporter `scripts/oracles/lusztig-triality.jl` independently checks native
induction wrappers, whole-Levi generic/fake polynomials and full signed degree
recomposition. Records contain full integral paired data and Frobenius, actual
character labels and parameters, phases, both matrices and the signed generic-order
index in the canonical exact Laurent schema. Import explicit Julia output with
`npm run fixtures:lusztig-triality -- --from lusztig-triality.txt`.
Routine unit and installed-package tests use these committed records without Julia.
The [rational triality guide](harish-chandra.md#rational-triality-levis) explains
source indexing, the coset algorithm and independent torus-order checks.

`test/fixtures/oracles/lusztig-triality-a2.json` adds 24 complete split/unitary
A₂ records with the same conventions and additional `tbl/weyl2a.jl` source hash.
Both graph orientations and paired-root orders are checked in each form.
Unitary source eigenvalues, the cuspidal partition 21, complete generic/fake
coefficients and full paired Levi/Frobenius matrices are compared directly.
The explicit exporter is `scripts/oracles/lusztig-triality-a2.jl`, imported with
`npm run fixtures:lusztig-triality-a2 -- --from lusztig-triality-a2.txt`.
All 170 records run through the same exact matrix and metadata assertions.

### Order-two D Harish–Chandra maps

`test/fixtures/oracles/harish-chandra-twisted-d.json` contains 116 complete
exact HC/adjoint records from the pinned MIT Chevie.jl revision. Source hashes
cover `Lusztig.jl`, `Uch.jl`, `Cosets.jl`, `Symbols.jl`, `tbl/weyl2d.jl` and
`tbl/weyl2a.jl`. Cases include SO, Spin, PSO, CSO, gpin, GSpin, Spin×Gm and
compatible D₄ half-spin graph actions. Integral Frobenius is checked before
export; nonstandard SO involutions that change its central kernel are excluded.

The separate exporter `scripts/oracles/harish-chandra-twisted-d.jl` checks native
induction wrappers, nonnegative HC coefficients, whole-Levi generic/fake
polynomials and complete symbolic degree recomposition against actual generic
orders. Ranks four, five, six, nine and ten cover exchanged ends, fixed and
mixed Levis, both small source identifications and the first nonprincipal
cuspidal series. Both maps, literal character parameters, actual HC series,
a/A and phases, full paired data/Frobenius and all generic/fake/induced
polynomials use the canonical exact Laurent schema. Routine unit tests and
installed consumers read the committed records without Julia.
Import explicit output with `npm run fixtures:harish-chandra-twisted-d -- --from hc-twisted-d.txt`.
See the [order-two D guide](harish-chandra.md#order-two-type-d).

### Order-two D rational Levi maps

`test/fixtures/oracles/lusztig-twisted-d.json` records 92 complete pinned
CHEVIE induction/adjoint maps in odd characteristic. Source hashes cover
`Lusztig.jl`, `Uch.jl`, `Cosets.jl`, `Chars.jl`, `Symbols.jl`, `tbl/weyld.jl`,
`tbl/weyl2d.jl` and `tbl/weyl2a.jl`. Eight form labels cover SO⁻, Spin⁻,
PSO⁻, compatible central-torus forms and both kernel-preserving half-spin
D₄ involutions. Both alternative D₄ arm actions use compatible PSO/Spin data.

Cases span ranks four through nine: all nine rank-four torus coset classes,
actual split/twisted D₂/D₃ sources, mixed GL/U extension cycles, nonprincipal
D₄/D₅ sources and the rank-nine target. Export checks whole-Levi generic/fake
polynomials, native induction wrappers and complete exact signed generic-order
degree recomposition. Both matrices and all character parameters, labels,
a/A/phases, actual target HC series, paired Levi rows and normalized full F
use the canonical exact schemas in Julia-free unit and installed-package tests.
Tensor phases are checked by multiplying exact roots of unity, including the
negative split-D cuspidal phase.

The explicit exporter is `scripts/oracles/lusztig-twisted-d.jl`, imported with
`npm run fixtures:lusztig-twisted-d -- --from lusztig-twisted-d.txt`.
The [order-two D rational-Levi guide](harish-chandra.md#rational-levis-in-order-two-d)
explains factor order, preferred extensions and independent controls.

## Ordinary classical field metadata

`classical-field-metadata.json` records 43 inputs at formal q=1 and explicit
finite fields, from the pinned MIT Chevie.jl revision. It covers Sp/PSp/CSp,
odd SO/PSO, split even SO/PSO, odd order-two SO/PSO, central-torus and root-fixed
coset controls, reordered roots and an integral ambient shear. Split metadata
reaches B6/C6 and D8 in characteristic two, with Spin/half-spin controls through
the ordinary characteristic-two providers. Odd fields include q=3,5,9; explicit
primes and even fields use their compatible powers.

Each branch preserves the full geometric class records, component labels,
closure covers, rational representatives/counts and complete Springer series.
Native relative Cartans and their frame certificates are retained separately
from the established public B/C convention. Levi subsets are checked as sets
in the caller's root indices; local-system and geometric order are exact.
No Green, value, ICC or Weyl character table is constructed by this exporter.
Routine tests use the committed fixture and block those expensive entry points.
Both installed-fixture runners use the same complete metadata comparisons.

Generate explicitly using the pinned project or import its saved stream:

```sh
CHEVIE_JULIA_PROJECT=/path/to/reference npm run fixtures:classical-fields
npm run fixtures:classical-fields -- --from /path/to/saved-export.txt
```

The source exporter is `scripts/oracles/classical-field-metadata.jl`; the typed
importer retains literal relative-root data while certifying the preferred
frame. Characteristic-two order-two D remains a separate oracle/implementation
scope; its inherited split metadata is not counted as finite-field parity.

## Torus and torus-product tables

`torus-tables.json` contains 24 complete pinned MIT Chevie.jl cases: rank-zero,
split and nonsplit tori through ambient rank five, GL₁/U₁ in generic and defining
characteristics two and three, and explicit torus products with GL₂, U₂ and SL₂.
Finite-order torus matrices include orders two, three, four and six. Products
retain factor order, the actual paired lattices and block Frobenius; whole coset
inputs are constructed from these data to retain every central torus direction.

The fixture stores independent factor and whole-group class/component records,
closures, Springer series, Green/unipotent values in both column modes, and every
ICC P/L/omega block. Coefficients use the existing canonical Phi24 basis with
integer exponents of v=sqrt(q). Routine tests and both installed-fixture runners
compare all coefficients without Julia. Source indices and component tables
certify the whole/tensor basis alignment. The torus Green identity class label
is normalized from the native empty label to `Id`; ICC row labels omit the
trivial component-character superscript. All native component labels and
character indices remain in the fixture.

Generate explicitly with the pinned project, then import the saved stream:

```sh
julia --project=/path/to/reference scripts/oracles/torus-tables.jl > torus-tables.txt
npm run fixtures:torus -- --from torus-tables.txt
```

`generate-torus-fixtures.ts` validates the complete stream with the committed
schema before replacing the fixture. `verify-torus-tables.ts` supplies identical
source and installed comparisons. Metadata tests block Green and ICC entry
points, and direct-torus ICC keeps its established rank-zero normalization.

## Split SO4 coupled quotient

`split-so-four.json` contains 24 complete exact SO₄ inputs and four Spin₄/PSO₄
controls from the pinned public MIT Chevie.jl revision. It records literal paired
roots, coroots, rank and full ambient Frobenius. Cases cover generic 0 and
characteristics 2, 3 and 5; field branches include 2, 3, 4, 5 and 9. Reordered
paired roots, integral ambient shears, a central torus, central inversion and a
sheared central action exercise actual-lattice routing.

The fixture retains every class, component character table, Springer local
system, closure relation, complete standalone character catalog, and both full
Green/unipotent column modes. Every ICC block retains P, L, Ω, dimensions and
labels. Polynomials use the canonical `chevie-cyclotomic-half-laurent-v1` schema:
sorted nonzero Laurent terms in v=√q, with eight reduced rational coordinates
in the Φ₂₄ power basis. Routine Vitest and fresh installed-package checks compare
all coefficients and labels independently of Julia. The first public-API run
had 120 failures at the integral-product guard before provider implementation.

Native geometric labels are `11,11`, `11,2`, `2,11`, `2,2`; Green rows use the
same Weyl-class order followed by `cuspidal` when the regular C₂ sign system
survives. Character labels and parameters use the two root components without
asserting an integral group product. The principal relative character order is
sign⊗sign, sign⊗trivial, trivial⊗sign, trivial⊗trivial. Its local systems end at
regular component-character 1; the nonprincipal singleton uses character 0.
The exporter retains `rootPartitions` literally. It computes the orthogonal
vector-module Jordan partition independently from tensor A₁ Jordan matrices
using exact modular ranks, distinguishing characteristic two. Immediate closure
covers are the transitive reduction of the retained source relations.

Independent regressions verify the three distinct odd rational profiles
SO₄ `[1,1,1,2]`, Spin₄ `[1,2,2,4]`, PSO₄ `[1,1,1,1]`, total mass q⁴,
regular class sizes `(q²−1)²/2`, nonprincipal Green values `+q,-q`, equal
regular unipotent restrictions and the principal transition/pairing formulas.
The actual coupled weight image has index two in Z² and contains `(1,1)`;
coordinate index-two isogenies continue to use their integral product factors.
Factor-permuting twisted D₂ is tracked separately.

The pinned reducible almost-Harish–Chandra constructor reports A₁ instead of
A₁×A₁ by reusing relative root indices. Its literal rank-one Cartan remains in
the oracle fixture. Tests compare every unaffected almost-series field to that
output and independently verify the correct rank-two Cartan `2I` from the two
commuting root reflections. Actual Harish–Chandra fields, degree/fake-degree
coefficients, eigenvalues, families and all table matrices compare directly.

Generate the fixture explicitly:

```sh
julia --project=/path/to/reference scripts/oracles/split-so-four.jl > split-so-four.txt
npm run fixtures:so4 -- --from split-so-four.txt
```

The exporter reuses the common exact serializer and records source hashes and
the reproducible exact-XTable overlay. The importer validates the entire stream
before replacing the fixture. Shared D₂ algorithms supply the production data;
no new Green or ICC solver or fixed value table is introduced.

## Twisted D2 native forms

`twisted-d-two.json` contains 54 complete exact cases from the pinned MIT
Chevie.jl revision. Native forms include SO₄⁻, PSO₄⁻, Spin₄⁻, CSO, gpin,
standard GSpin and a full coordinate interchange of two GL₂ factors. Cases
retain paired roots/coroots and full ambient Frobenius, with reordered roots,
integral shears, central inversion, sheared central action and an order-four
central torus action. Defining characteristics 0, 3 and 5 and field sizes
3, 5, 9 and 25 select only odd-field branches.

Every complete Green matrix is a direct native output. All ICC P, L and Ω
matrices, relative character labels, closure covers and character catalogs
retain source order. Actual and almost HC series remain distinct: relative
A₁ with exponent 2 versus swapping A₁×A₁. Character parameters are read from
the single Frobenius orbit, correcting the exporter assumption that geometric
root components each supply an independent character parameter. Coefficients
use the same canonical Φ₂₄ rational basis and integer exponents of v=√q as
the other exact fixtures. Source and installed comparisons use identical helpers.

The native value routine omits the nonprincipal `hc` field in 27 cases,
reporting `Springer/Harish-Chandra correspondence for series 2 not implemented`.
The fixture retains this literal error in `nativeValuesError`. The exporter
clones the class record and Springer dictionaries and sets `hc=0` precisely
on the nonprincipal nontrivial-central systems, following the documented
meaning of that field in Ucl.jl. It leaves the pinned source and cached native
record unchanged. Every resulting full value matrix is checked symbolically
against pullback of the adjoint routine, which succeeds directly without the
correspondence adjustment. The catalog has just Steinberg and trivial, so this
also checks the exclusion of the generalized sign row from actual values.

The rational oracle quotients Spin's regular C₂×C₂ to C₂ after retaining
Frobenius-fixed characters. `geometricClasses` independently exports the
stable supports from the untwisted actual datum before this filter. Its full
component character table determines multiplication, the permutation, twisted
cosets and the pullback of effective characters. The fixed geometric indices
are 0 and 3, whereas rational representatives are 0 and 1; the latter cosets
have size two. Public metadata and ICC retain the full geometric indices,
while public rational labels preserve the native effective component names.
Local-system coefficient comparisons use the full-character coset weights 2/4.

The initial public-API run had 270 intended provider/product-routing failures
and a passing fixture inventory. Independent regressions check the q² flag
polynomial, ordinary and nonprincipal Green rows, Steinberg/trivial restrictions,
q⁴ total unipotent mass, V4 Frobenius descent and strict lattice validation.
The Green solver itself is unchanged; providers transport the existing
rank-general D data to the native rank-two frame.

Generate the data explicitly:

```sh
julia --project=/path/to/reference scripts/oracles/twisted-d-two.jl > twisted-d-two.txt
npm run fixtures:twisted-d-two -- --from twisted-d-two.txt
```

The exporter pins source hashes and the exact-XTable overlay. Routine tests
and CI consume the committed coefficients and never start Julia.

## Product Levi maps

`test/fixtures/oracles/product-levi.json` contains 39 complete labeled exact
Harish–Chandra and Lusztig induction maps, their adjoints, character degrees,
fake degrees, a/A values, eigenvalues and signed degree indices. It pins the
MIT Chevie.jl revision and the character, coset and Weyl-table source hashes.
Separate factor exports and whole native products provide independent axes and
coefficient controls. The exporter checks the full verified matrix against the
factor tensor before writing a record. Twelve records with `mode: "explicit"`
retain PSO₄⁻, Spin₄⁻ or SO₄⁻ as a supplied rational factor beside SL₂. Each form
has standard/full Harish–Chandra maps and torus/non-torus Lusztig maps, with
both adjoint directions checked through the installed API. Their complete
paired lattices and full Frobenius are retained; factor-local A₁ interchanges
are handled by the existing twisted-D₂ provider. The combined root datum is
also recorded, but does not replace the supplied `factorData` boundaries.

SO₄×SL₂ includes standard/full Levis,
nonsplit tori and a non-torus rational Levi. Source and installed tests check
ordinary and explicit product inputs; the explicit U₃×GL₂ control checks the
full ambient Frobenius. Product table fixtures add complete characteristic-two
and odd-characteristic SO₄×SL₂ data in both column modes. The known SO₄ almost
frame discrepancy is retained literally and its two commuting A₁ axes are
checked using the paired Cartan rows. Exact explicit-product Hecke exponents
are converted from v to the fixture's q convention before comparison.

Cases include GL₃×GL₂, SL₂×SL₂, Sp₆×GL₃, Spin₇×Sp₄, SO₈×SL₃,
U₃×GL₂, SO₈⁻×Sp₄, a three-factor product, SO₄×SL₂, and both triality orientations
with GL₂. Rational cases include non-torus Levis and nonprincipal series.
An integral sheared/reordered semisimple frame and an order-four central-torus
action check full lattice and Frobenius retention. Routine tests and installed
fixture batches compare every symbolic coefficient without starting Julia.

Native whole-product Harish–Chandra names can combine cuspidal prefixes rather
than print each factor label separately. `parameterTuple` stores the literal
exact native character parameters; `sourceTensorOrder` and `targetTensorOrder`
map Cartesian factor order to native axes using those parameters. Public tensor
labels retain the factor names, including their character-model torus slots.
Only those trivial `Id` slots are removed during label alignment.

The raw `induction` and `restriction` matrices remain intact. For split-root
Harish–Chandra cases, `principalWeylInduction` independently computes the
principal block in the actual Weyl subgroup embedding. `verifiedInduction`
uses that block and the unchanged nonprincipal coefficients. This controls the
pinned helper's C₂ source-frame discrepancy in the Sp₆ product without assuming
a display-label permutation or changing its geometric labels.

For the central-action controls, the native `subspets` trivial-root-permutation
shortcut discards the action on the center. `nativeLeviFrobenius` retains that
literal result. An isolated subcoset copy uses the full normalized ambient
pullback; upstream files and cached native subcosets remain unchanged. The
corrected degree ratio agrees exactly with the factor product and full character
recomposition. Both matrices are recorded, so this normalization gap remains
visible independently of the coefficient tests.

The first public run had 49 intended failures at the reducible-group guard and
one passing inventory test. Fixture generation is an explicit separate step:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/product-levi.jl > product-levi.txt
npm run fixtures:product-levi -- --from product-levi.txt
```

## Split SO₄ Levi maps

`test/fixtures/oracles/so-four-levi.json` records 140 complete exact native
SO₄ maps and 24 independent Spin₄/PSO₄ controls at the pinned MIT Chevie.jl
revision. Source hashes cover the induction, character, coset and Weyl data.
The seven SO₄ frames include literal and identity-coset data, reordered roots,
a paired integral shear, a central torus, central inversion and a conjugate
central action. Every frame covers all four standard Levi subsets and all
four ambient Weyl twists for Lusztig induction. The four Harish–Chandra cases
also compare directly with ordinary Weyl induction in the actual embedding.
The native and independently checked matrices agree in this inventory.

Fixtures preserve literal names and root-component partition parameters,
full source/target generic and fake degrees, a/A, eigenvalues, signed degree
indices, exact adjoint matrices and the actual integral Levi roots, coroots
and normalized Frobenius. Only trivial `Id` character-model torus slots are
omitted when aligning public source names. Rational matrices have full
coefficient comparisons in the canonical exact Laurent schema; finite-field
substitutions are unnecessary for this induction parity check.

The native trivial-root-permutation shortcut can drop a central Frobenius
action. `nativeLeviFrobenius` keeps that literal output, while an isolated
subcoset uses the full known pullback for `leviFrobenius`. This preserves the
reference files and existing cached records. No product lattice is used in
place of the coupled SO₄ datum. Independent controls check its C₂ lattice
quotients, primitive GL₂ Levi rows and both rank-one torus signs.

The first source run had 143 intended failures at SO₄ routing, with the
inventory and all 24 isogeny controls passing. After implementation, both
adjoint directions pass through the source and installed public APIs.
Fixture generation remains an explicit separate step:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/so-four-levi.jl > so-four-levi.txt
npm run fixtures:so4-levi -- --from so-four-levi.txt
```

Normal tests and both installed-fixture entry points consume the committed
coefficients without starting Julia. The shared tensor assembler also retains
all existing product-Levi exact comparisons and integral-product guards.

## Twisted D₂ Levi maps

`test/fixtures/oracles/twisted-d-two-levi.json` contains 300 complete exact
native rational-Levi maps and 300 native nonnormalizing rejections, pinned
to the MIT Chevie.jl revision and induction/character/coset/Weyl source hashes.
Thirty actual paired frames cover SO₄⁻, PSO₄⁻, Spin₄⁻, GPin, CSO, GSpin and
the swapped GL₂ pair. Reordered/sheared roots, central inversion, sheared
central action and an order-four central torus keep the root orbit distinct
from the complete Frobenius. Coverage records the odd-characteristic forms.

Every frame includes the Borel and full root orbit, both HC maps and all four
ambient Weyl twists for Lusztig induction. Generic/fake degrees, a/A, phases,
partition labels, signed degree indices, both adjoints and actual Levi matrices
have complete canonical coefficient comparisons. Native HC equals empty-word
Lusztig induction in all 60 HC cases. The full group normalizes inner twists;
both singleton subsets fail for every word, with the literal native error
`w*WF.phi does not normalize subsystem` recorded separately.

The existing full central-pullback correction retains `nativeLeviFrobenius`
as literal reference output and `leviFrobenius` as the normalized actual action.
It leaves reference files and cached native subcosets intact. Public tests
compare all matrices entrywise, check exact degree recomposition and adjunction,
and preserve the original lattice. Independent controls check the orbit-A₁
flag q²+1, order-four torus square −I and exact recomposition of each torus
row from the existing ordinary Green and unipotent-value tables.

The strictly typed red tests had 604 provider/boundary failures and one passing
inventory before production edits. Sharing the native Levi verifier retained
all 168 split-SO₄ tests before the new cases were added. Both installed runners
use those same exact assertions. Regenerate explicitly:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/twisted-d-two-levi.jl > twisted-d-two-levi.txt
npm run fixtures:twisted-d2-levi -- --from twisted-d-two-levi.txt
```

Normal tests and CI consume the checked-in exact coefficients without starting
Julia. The D₂ provider shares the existing D kernels and table axis; no fixed
induction matrix is stored in production code.

## GSpin and gpin Levi maps

`gspin-levi.json` records 39 complete exact Harish–Chandra or Lusztig maps.
It tests the native public constructors for standard GSpin₈/₁₀/₁₂ and CHEVIE
`gpin₈/₁₀/₁₂`, graph-twisted forms in dimensions 8 and 12, odd `gpin₇/₉`,
and four central-inversion controls. The fixtures include both D₄ end-node
Levis, nonsplit tori, genuine rational non-torus Levis and nonprincipal D₄/B₂
sources. Each record retains ambient and embedded Levi roots, coroots, full
Frobenius, character parameters, names, exact degrees, induction, restriction
and symbolic degree recomposition.

The pinned MIT Chevie.jl revision has a named `gpin` datum. For standard
GSpin the exporter constructs the independent integral Clifford-basis datum
from [Asgari–Shahidi, Proposition 2.1](https://math.okstate.edu/people/asgari/Files/gspin.pdf#page=6),
then transports it by the recorded signed reversal. This construction uses
explicit root and coroot matrices. The fixture records the named-constructor
gap as `nativeGSpinConstructor: false`, together with upstream revision and
source-file hashes. Standard odd GSpin has no named public constructor in
the current TsChevie registry; the odd-dimensional controls here use CHEVIE
`gpin`.

Before export, every labeled native map agrees exactly with its connected
central-torus quotient: standard GSpin → SO and CHEVIE `gpin` → PSO.
The [quotient argument and lattice convention](harish-chandra.md#standard-gspin-and-chevie-gpin)
justify that independent control. Split principal Harish–Chandra coefficients
also agree with ordinary Weyl induction in the actual embedding.
The committed coefficients retain native character order; the verifier aligns
public tensor factors by labels and exact component parameters. Julia's `Id:`
prefix on a trivial relative factor is omitted in public tensor labels.

The central-inversion Harish–Chandra control preserves a literal reference
difference: `nativeLeviFrobenius` drops the central action when the root
permutation is trivial. The existing isolated-subcoset correction recovers
`leviFrobenius` from the full ambient pullback without changing upstream
data. Native and Clifford-basis tests check this full matrix explicitly.

Both source and installed-package tests compare every coefficient in the
canonical `chevie-exact-laurent-v1` schema, with exact degree recomposition
and adjunction. They replay the standard-GSpin cases in the original Clifford
basis as well as the native public frame. Regenerate explicitly:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/gspin-levi.jl > gspin-levi.txt
npm run fixtures:gspin-levi -- --from gspin-levi.txt
```

Routine tests read committed fixtures without starting Julia and exercise the
existing Levi algorithms through native paired-lattice inputs.

## Higher-rank principal ICC

`principal-icc-higher.json` contains ten complete principal P/L/Ω records:
GL₁₀, SL₁₀, U₁₀, Sp₁₂, PSp₁₂, SO₁₃, Spin₁₃, SO₁₄, Spin₁₄ and SO₁₄⁻.
Each selected principal block was absent from the earlier ICC inventories.
The bounded comparison found **0 unsupported cases, 0 wrong cases and 10
oracle-coverage gaps**. All ten use the existing rank-general algorithms.
The [ICC coverage table](icc.md#higher-rank-principal-checks) gives matrix sizes
and the characteristic branch.

The explicit Julia exporter checks PᵀLP=Ω against an independent relative-Weyl
character sum before serializing canonical exact Laurent coefficients. Split
and twisted relative actions have separate caches; matching isogenies share
factors while retaining their own geometric metadata. Spin indices use the
existing independent Clifford pullbacks. The four isogeny pairs have equal
principal matrices and distinct component-group orders.

The reference pin and loaded source hashes are recorded in the fixture. Its
`referenceBuild` records the existing
[exact row-transform overlay](https://github.com/darkl/TsChevie/blob/3ca9055ae5619c7f245c60416544089b3889f41b/scripts/oracles/patches/chevie-jl-exact-x-table.patch),
which leaves the ICCTable solver unchanged. Regenerate with that documented
reference build; the importer checks its source-file and patch digests:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/principal-icc-higher.jl > principal-icc-higher.txt
npm run fixtures:principal-icc -- --from principal-icc-higher.txt
```

Tests compare every P/L/Ω coefficient, including Laurent exponents and exact
rational normalization, as well as literal labels and geometric component
indices. One exact field specialization per input is supplemental. The same
bounded ten-case replay runs against a fresh installed package. Existing
fixtures and exhaustive CI coverage remain unchanged.

## Frobenius factor-cycle Levi maps

`test/fixtures/oracles/factor-cycle-levi.json` contains 39 complete labeled
whole-coset Harish–Chandra and Lusztig maps, their adjoints, exact character
and fake degrees, a/A values, phases and signed degree indices. It pins the
MIT Chevie.jl revision and eight relevant source hashes. Every whole matrix
is compared independently in Julia with the tensor of return-factor maps;
source/target orbit permutations are recorded explicitly.

The cases include exchanged SL₂ at q=3, exchanged A₂ at q=2 with and without
a graph return, both order-four orientations, length-three A₁ cycles, mixed
fixed factors, non-torus rational Levis, Sp₄'s rational degree coefficients,
coupled SO₄ blocks and transported paired/root frames. Numeric field degrees
and the flag counts 10, 105 and 65 are supplemental to the full exact
coefficient comparisons. All original product fixtures remain in their own inventory.

Public labels use the existing return-provider character catalog. The literal
whole-coset cuspidal display can repeat that catalog's cuspidal label, so the
fixture retains both whole native labels and independent return labels rather
than equating their pretty-printers. Both public adjoints compare every whole
native coefficient after the recorded label alignment. Actual root/coroot rows,
full ambient/Levi Frobenius and original root indices are checked directly.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/factor-cycle-levi.jl > factor-cycle-levi.txt
npm run fixtures:factor-cycle-levi -- --from factor-cycle-levi.txt
```

Fixture generation is explicit. Source tests and the installed fast/full
consumers read the committed exact data without Julia. Independent regressions
also check a central anisotropic torus, nonstable Levi rejection, uncertified
lattice guards, and character-only construction with the Green solver blocked.

## Frobenius factor-cycle tables

`test/fixtures/oracles/factor-cycle-tables.json` pins eight complete exact
whole-coset cases and independent return-factor controls. It covers exchanged
SL₂ at q=3, SL₃ pairs at q=2,3,4, both orientations of an A₂ return flip,
a length-three SL₂ orbit, and an A₂ pair with a fixed SL₂ factor. Every Green
and actual-value coefficient is compared in rational-class and local-system
columns. P, L and Ω, class sizes, character/fake degrees, a/A and phases have
separate comparisons. Sparse v=√q exponents and Φ₂₄ coordinates use the same
canonical schema in Julia and TypeScript.

The whole-coset constructor compresses stable geometric supports and component
bases. A separate split-product export retains the full geometric catalog,
component orders, closure relation and Springer correspondence. Tests check
those data before coefficient parity; product closure relations are reduced
to immediate covers. The established twisted-D₂ API keeps its stable-support
catalog with full geometric component indices. In the inverse A₂ orientation,
the principal relative root permutation is explicitly conjugated from native
root order to the F-transported copy frame.

The pinned whole-product catalog omits `hc=0` for some nontrivial type-A central
characters. Such Springer functions have zero restriction on unipotent
characters. The exporter annotates these series in its local class record and
records their indices in `zeroCentralSeries`; it leaves the reference source
unchanged. The separate return-provider export already supplies this annotation.
All return and whole exact matrices agree after this normalization. The initial
public regression had 31 intended failures at the factor-preserving boundary
and two passing controls before production changes.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/factor-cycle-tables.jl > factor-cycle-tables.txt
npm run fixtures:factor-cycle-tables -- --from factor-cycle-tables.txt
```

Ordinary tests and the installed-package replay read committed fixtures and
never start Julia. General-rank and other-family return providers share the
same adapter; the recorded whole-coset coverage remains the stated A₁/A₂ cases.

## Full GL Deligne–Lusztig class functions

`deligne-lusztig-gl.json` pins the MIT Chevie.jl revision and five relevant
source hashes. Its 51 torus rows cover dimensions 1,2,3,4,5,6,8. The 84 stored
primary types form complete catalogs through dimension five and selected
semisimple/mixed controls in dimensions six and eight. Every torus partition
is retained in each dimension. Primary factors denote distinct irreducible
polynomials, including repeated identical degree/Jordan pairs. The raw oracle
column order is retained and aligned bijectively by primary parameters. Native
character names are stored literally, including `Id` for the GL₁ torus.

The exporter uses native Lusztig restriction of `dlchar(W,w)` to the rational
centralizer ∏ GL_m(q^d), followed by its tensor unipotent-character values.
This is independent of the runtime's torus-cycle allocation formula. The
stored exact restriction matrices and centralizer values make that descent
reviewable. Centralizer orders come from native class sizes. The independent
primary-polynomial count records the multiplicity of actual classes sharing
a type. All R values, signed degrees, group/centralizer orders, individual
class sizes and multiplicities use the same normalized rational basis and
sorted v=√q exponent schema as the TypeScript verifier.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/deligne-lusztig-gl.jl > deligne-lusztig-gl.txt
npm run fixtures:deligne-lusztig-gl -- --from deligne-lusztig-gl.txt
```

The importer verifies the source revision and every recorded source digest.
Ordinary tests and fresh installed fast/full consumers read these coefficients
without Julia. Before implementation, 52 public API regressions failed on the
missing entry point while the fixture inventory check passed. Supplemental
controls check complete class masses, torus orthogonality, Green restriction,
transported lattices and class/decomposition laziness. The
[class-function guide](deligne-lusztig.md) distinguishes verified coefficients
from the concrete semisimple-class dependencies of broader coverage.

## Standard-basis Hecke algebras

`hecke-standard-basis.json` pins the MIT Chevie.jl revision, the
`HeckeAlgebras.jl` digest, and the version/source digest of its
PuiseuxPolynomials coefficient dependency. It stores 1,479 standard-basis
products and 50 written generator products in ten cases: general A₁; equal,
zero and rational A₂; independent unequal B₂/G₂; four-root and Laurent B₂;
equal A₃; and selected unequal B₃ products. The B₃ subset includes every
product with an identity, simple generator or longest element on either side.

The exporter calls native `Tbasis` directly. It retains the literal Cartan
matrix, generator parameter pairs and native reduced words for `elements(W)`.
Every product coefficient, including every implicit zero, is compared after
identifying basis elements by their group words. A written word is separately
compared as a product of generators, so quadratic reductions are exercised.

Both languages serialize coefficients as sorted integer Laurent exponent
vectors and normalized exact rational strings in the declared variable order.
Independent variables, negative exponents and nonintegral rational coefficients
are all present. The canonical-format regression collects equivalent monomials
in different term/variable orders before comparison. Before implementation,
26 focused regressions failed for the missing public APIs and the pinned
fixture inventory passed.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/hecke-standard-basis.jl > hecke-standard-basis.txt
npm run fixtures:hecke -- --from hecke-standard-basis.txt
```

Generation is an explicit Julia step. Ordinary tests and fresh installed
fast/full consumers read the committed data without Julia. The
[Hecke guide](hecke.md) explains the two-root normalization and public API.

## Kazhdan–Lusztig C-prime and bar

`hecke-kl-basis.json` stores complete native C′ and standard-basis bar vectors
for 30 cases: 15 weight specifications in each of the standard and normalized
generator conventions. It pins the MIT source revision, `KL.jl` and
`HeckeAlgebras.jl` digests, and the PuiseuxPolynomials coefficient dependency.
All comparisons use the canonical exact Laurent format of the standard-basis
fixtures, with the single declared variable v.

| Group      | Explicit generator weights        |
| ---------- | --------------------------------- |
| A₁, A₂, A₃ | All 1                             |
| B₂         | (1,1), (1,2), (2,1), (1,3)        |
| G₂         | (1,1), (1,2), (2,1), (1,3), (3,1) |
| B₃         | (1,1,1), (1,2,2), (2,1,1)         |

Literal Cartan matrices preserve the native generator frame; `basisWords`
retain the native `elements(W)` order with zero-based generator indices.
Each C′ or bar vector is a sparse list of `[basisIndex, coefficient]` pairs.
The source and installed-package verifiers compare all 34,016 coefficients,
including implicit zeros, across 536 group elements. The exporter uses
`Tbasis(H)(Cpbasis(H)(w))` for C′ and `inverse(Tbasis(H)(inverse(w)))` for bar.
It checks native bar invariance, leading coefficient 1 in normalized coordinates
and strictly negative lower powers before serialization.

The TypeScript tests independently check the same intrinsic conditions,
Bruhat support, integer coefficients, bar involutivity and the exact weight
sums. Additional regressions exercise the multiplicative semilinear law,
unequal weight walls, reordered roots, invalid parameters and lazy E₈ support.
Before production code, all 30 public-API oracle cases failed for the missing
constructor while the inventory test passed.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/hecke-kl-basis.jl > hecke-kl-basis.txt
npm run fixtures:hecke-kl -- --from hecke-kl-basis.txt
```

The importer checks source digests and the complete case inventory. Generation
is explicit; routine tests and both installed-fixture entry points use only the
committed coefficients. See the [Hecke guide](hecke.md#bar-involution-and-kazhdanlusztig-basis)
for normalization and runnable examples.

## KL polynomials and basis conversions

`test/hecke-kl-polynomials.test.ts` compares all 6,256 ordinary P(y,w)
entries derived from the pinned equal-weight C′ coefficients in both
ambient normalizations. No field-size substitution is involved. Independent
controls include the $3412$ and $4231$ examples in $S_4$, the original
classical KL recurrence on every comparable pair in A₃ and B₃, common
weight rescaling, transported generators, interleaved products and lazy
queries in E₈. Unequal weights are tested through their normalized
Laurent coefficients.

`test/hecke-kl-conversions.test.ts` uses all 536 native basis elements
across the equal and unequal cases. It compares every C coefficient
with the source's signed-bar formula applied to the committed native C′
coefficients, checks bar invariance and inverts the sparse C and C′
transitions on every standard basis element. Cross-family conversions,
simple C products, zero elements and exact rational and extra-variable
coefficients provide further controls.

`test/hecke-inverses.test.ts` multiplies both sides of generic inverse
identities with four independent roots and a large exact rational
coefficient. It includes scalars, simple and longer words, reversal order,
irrelevant singular generators and the stated unit and support guards.
The [source notes](provenance.md#kl-polynomials-conversions-and-inversion)
record the scalar omission in the pinned native long-word branch.
The existing complete bar, C′, cell and left-cell fixtures also exercise
the shared inversion and conversion routines.

## D/D′ dual bases and trace pairings

`test/hecke-dual-bases.test.ts` compares both native dual bases on all
536 labels of the committed C′ fixture. Its reference applies the
pinned beta and signed-alt formulas to those native coefficients,
separately from the implementation's normalized coefficient transport.
The B₂ source examples for D coordinates of a simple T element and
the cube of a D′ element anchor the native labels and Laurent signs.

The canonical trace form is checked on 6,248 delta entries in both
orders for complete A₂, B₂, G₂, A₃ and B₃ examples with equal or unequal
weights. Direct standard-basis multiplication also checks the rank-two
pairings. A non-involution in A₂ distinguishes the literal native label
from the inverse-word trace-dual label.

All four basis families undergo exact coordinate round trips with
rational coefficients and extra Laurent variables in both ambient
normalizations. Other checks cover upper pivot order, transported frames,
products with independent weights, the unit group and a single-term
longest-index E₈ dual without enumeration.

`test/hecke-trace.test.ts` independently compares all 144 pairings of
the G₂ standard basis under each of three parameter choices, including
independent polynomial roots and degenerate specializations.
Linearity, symmetry and parent identity are checked explicitly.
The [source notes](provenance.md#dd-dual-bases-and-canonical-trace)
and [proof](hecke-kl.md#canonical-trace-and-native-dual-labels)
record the normalization.

## Kazhdan–Lusztig cells and preorders

`hecke-cells.json` pins the same MIT reference revision and coefficient dependency
as the weighted basis fixtures. Source digests cover `KL.jl`, `HeckeAlgebras.jl`,
and the A/G₂ tables used by native equal-parameter cells. Fifteen weight cases
use the same A₁/A₂/A₃/B₂/G₂/B₃ specifications as the C′ inventory. Each case
contains every native left and right simple C′ product, the full three preorder
matrices, their cell partitions and the literal native inversion permutation.

The exporter calls native `Cpbasis(H)` on each product of standard-basis
expansions. Left and right products are computed independently. Their exact
nonzero supports give elementary edges; a separate Floyd–Warshall closure
produces the oracle matrices and mutual-reachability partitions. For each
equal-weight case, the left partition is independently checked against
`left_cells(W)`.
The pinned standalone cell API is equal-parameter; the unequal-weight oracle
uses its exact weighted C′ arithmetic and the defining preorder construction.
This distinction is retained by `nativeLeftCells` in each record.

Native reduced words retain `elements(W)` order in the literal Cartan frame.
Action vectors are sparse `[targetIndex, coefficient]` arrays, grouped first by
source element and then by simple generator. Polynomials use the canonical
single-variable Laurent schema: sorted integer exponent vectors and normalized
rational strings, omitting zeros. Preorders have lower elements as rows and
upper elements as columns, including reflexivity. Members and cells are sorted
by native indices. Runtime comparisons identify words by root permutations,
so their enumeration order can differ from the source.

There are 268 native elements across the cases, 1,404 complete action vectors,
48,984 polynomial coefficient slots including implicit zeros, and 25,512
preorder entries. Source and fresh installed-package tests exercise each case
in both standard and normalized ambient generators: 97,968 coefficient and
51,024 preorder comparisons per run, plus the cell-quotient orders. Inversion
exchanges left/right relations in every case. Independent regressions fix A₂
orientation, A₃ tableau sizes, unequal B₂ changes and common-weight scaling,
reordered roots, exact recomposition, laziness, immutability and a 64-element
Boolean-lattice preorder. Before production, all 30 public oracle tests failed
at the missing constructor while the fixture inventory passed.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/hecke-cells.jl > hecke-cells.txt
npm run fixtures:hecke-cells -- --from hecke-cells.txt
```

Fixture generation is explicit. The importer checks provenance and the complete
inventory; ordinary tests and both installed-fixture entry points run without
Julia. The [Hecke guide](hecke.md#cells-and-preorders) documents the convention
and gives an executable example.

## Left-cell quotient checks

For the 15 cases above, `verify-hecke-cells.ts` removes the affine
generator shift and scale from every public left-cell matrix. It checks
the resulting C′ block against the native action on the same group
elements, using root permutations to align the source order. These are
2,194 coefficients per normalization, including zeros. The reference
data are the pinned C′ products, independent of the public matrix code.

`test/hecke-left-cell-representations.test.ts` checks the A₁ quotient,
both ordered A₂ matrices, the explicit sign dual, written products,
linear combinations, the unit and the parent and enumeration guards.
`test/hecke-left-cell-characters.test.ts` checks unequal B₂ in standard
and normalized coordinates. For every basis word w it sums the cell
traces and compares against the sum over x of the coefficient of Tₓ
in T_w Tₓ. This regular trace is different from the standard symmetrizing
trace, which simply takes the identity coefficient of T_w. The tests
also check quadratic and braid relations, reordered generators, direct
products, the [G₂ source discrepancy](provenance.md#left-cell-matrices-and-characters)
and both available sign choices for an unequal G₂ root product.

A known sum of D₄ × A₁ × A₁ rows tests multiplicities and a first row
of degree three without requiring cell enumeration. Adding v−1 leaves
the ordinary specialization unchanged and must fail the generic check.
After a library build, `npm run test:hecke-cells-package` tests installed
runtime imports and declaration contracts.

## Indexed Hecke models

The [Specht and tensor guide](hecke-representations.md) gives the
normalization and the [source notes](provenance.md#type-a-specht-modules)
give the precise Chevie.jl references. `test/hecke-specht.test.ts`
compares 533 matrix-derived traces coefficient by coefficient with the
existing pinned `CharTable` extraction in `hecke-type-a-characters.json`.
These include all A₁–A₆ rows at $(q,-1)$, all A₂ and A₄ rows at
$(a,b)$ and all 42 class words for shape $(5,5)$ in A₉. The fixture
uses Chevie.jl's table calculation, independent of Murphy straightening.
The two A₂ matrices also fix the source-column convention explicitly.

Independent products of sparse generator columns check the quadratic,
commutation and braid relations on every vector of shapes $(5,5)$ and
$(3,2,1)$, the latter including zero, coincident and nonunit roots.
The A₃₉ test selects columns and tableaux of shape $(20,20)$ without
allocating an array of length 6,564,120,420. A separate count and
unranking check uses $p(400)$ from [OEIS A000041](https://oeis.org/A000041).

`test/hecke-representations.test.ts` covers the empty and transported
diagrams, mixed parameters on interleaved A₂ factors, large product
indices and exceptional graph selection. In E₇ × E₈ it tests an ordered
root-sensitive trace on the 512 × 4096 model with independent signs.
In A₁ × E₈, exactly 16 product columns use only action-derived traces.
One further direct trace checks an entry supplied by the certificate.
After building, run `npm run test:hecke-representations-package` for
installed exports and declaration contracts, or `npm run test:bundle`
for the static and lazy graph dependencies.

## Indexed B and C models

[`bipartitionRepresentation`](hecke-bipartitions.md) and the indexed
dispatcher are checked in `test/hecke-bipartitions.test.ts`.
The [pinned table fixtures](#type-b-hecke-character-tables) give 1,600
independent class-lift entries through rank four, including the general
four-variable, normalized Laurent, rational, nonunit and singular cases.
All these coefficients are compared exactly. Through rank six the test
also compares every generic dimension and every ordered bipartition.
The rank-two check multiplies both [source matrices](provenance.md#type-b-and-c-matrix-models)
through the displayed change of basis with four indeterminates.

Sparse column products test quadratics, commutation and both braid lengths
on all 80 vectors of the B₆ model `21.21`. Ten class traces on this row
are compared to the pinned coefficient arrays in the focused suite.
Other controls include the reversed C₂ frame, a permuted C₄ diagram,
coincident and zero roots, the A₁ convention and an interleaved product.
The B₃₆ case accesses selected columns of a 9,075,135,300-dimensional
module. It exercises indexing beyond the JavaScript array limit without
requesting a dense matrix.

## Indexed D models

`test/hecke-even-signed.test.ts` compares the dimension, label and split
index of every ordered D₄ through D₈ model with the
[pinned native tables](#type-d-hecke-character-tables). It checks all
2,000 D₄ and D₅ class traces across those cases coefficient by coefficient,
including the [generic specialization at zero](#direct-zero-parameter-discrepancy).
The fixture comes from the native character routine. The action uses
[restriction and cyclic generation](hecke-even-signed.md) without that routine.

The two 40-dimensional D₆ models `21+` and `21-` undergo quadratic and
braid checks on every column with two independent roots. All six split
class lifts are compared for each model. At Weyl roots, the direct fold
for these same shapes is checked on every class against the native group
table, exercising the swap of the two internal tableaux.
D₈ covers all ten split lifts
on both `4+` and `4-`, and the two lifts of cycle type $2^4$ on `22-`
of degree 140. The D₄ parabolic averages locate the trivial line at
the specified fork without a character table. A transported D₅ case
compares every generator column with the corresponding B product.

Additional checks cover permuted split diagrams, either zero root,
opposite and coincident roots, products and the low-rank identifications.
The D₃₆ opposite-root case checks sparse columns and the relations at
both ends of a 4,537,567,650-dimensional basis for each sign.

## Indexed G₂ and F₄ formulas

`test/hecke-g2-representations.test.ts` compares every direct G₂ model
with the [pinned character fixture](#g₂-hecke-character-tables).
The 14 parameter cases give 504 class entries and 1,008 traces of all
12 standard basis elements, including both root signs, equal/cubic
preferences, four roots, rational, polynomial, zero and repeated cases.
Sparse products check the quadratics and six-braid. Explicit matrix
entries fix orientation, and a table-value spy proves that action traces
use no character lookup. On all 12 basis elements, the degree-weighted
sum also agrees with the diagonal trace of standard left multiplication.
Other checks include reversed frames and independent root choices in
products.

`test/hecke-f4-representations.test.ts` compares all 625 unequal-parameter
class entries with the [native character fixture](#f₄-hecke-character-tables).
Every basis vector of every model is checked on quadratic and braid
relations with independent normalized parameters. For rows 15 and
20 through 23 the tests also check integral polynomial coefficients,
every generator relation on every column, and all 125 class entries in
four independent variables. The tests specialize all 25 rows at each
zero-root boundary, at all-zero and repeated roots and at polynomial
inputs. They also cover transported frames and equal-ratio direct formulas.
The scaled Weyl specialization matches all 625 independent ordinary
entries and satisfies row orthogonality. Explicit entries of the
four-dimensional source row fix source-column orientation.

The installed representation check uses four independent nonunit roots.
For the word $012321$, outside the 25 class lifts, multiply the
[GAP3 matrices](provenance.md#direct-g₂-and-f₄-matrices) with squared
arguments $u^2=a/(-b)$, $v^2=c/(-d)$ and scale the trace by $(-b)^3(-d)^3$.
With $L=ab(a+b)$ and $S=cd(c+d)$, the traces in row order
$(15,20,21,22,23)$ are

$$
  (2LS,-a^3 S,-b^3 S,-c^3 L,-d^3 L).
$$

The products remove all square roots and denominators. The installed
test evaluates these polynomial identities directly from the action.

The source comparison command
`npm run test:hecke-f4-matrices-source -- /path/to/Chevie.jl`
reproduces all nine normalized coefficient models, including the two
documented basis changes, from the pinned Git revision and source
digests. It requires no Julia process. This is a
source-extraction check. The character fixture uses the separate table
routine, and the [lattice proof](hecke-explicit.md#transporting-the-f₄-lattice)
gives the exponent certificates for the polynomial extensions.

## W-graph checks

The stored F₄, E₆, E₇ and E₈ graphs and the class traces have distinct sources
within the [pinned Chevie.jl revision](provenance.md#w-graph-sources).
The optional source comparison reads the specified Git object directly
and checks every node, edge block and dual reference. It requires no
running Julia session. Append `--write-e7` or `--write-e8` after the
checkout path to regenerate the chosen family's data. The last two
commands below run the separate catalog checks on the compiled package.

```sh
npm run test:hecke-wgraphs-source -- /path/to/Chevie.jl
npm run build
npm run test:hecke-wgraphs-package
npm run test:hecke-e7-wgraph-characters
npm run test:hecke-e8-wgraph-characters
```

`test/hecke-wgraph-f4.test.ts` evaluates all 25 graphs on all 25 native
class words. Each polynomial is compared with the direct `F4-equal`
case of `hecke-f4-characters.json` after doubling the exponents for
q=v². This is independent of graph extraction. It also checks agreement
with the runtime character provider and the ordered irreducible
multiplicities. Character traces alone cannot detect a simultaneous
change of basis. The tests anchor the two directions on the double edge
of source row 17, the negative transpose in row 20, and generator
transport under a permutation of the diagram.

`test/hecke-wgraph-e6.test.ts` compares the 625 E₆ class-lift traces
at q=v² with the unpooled [Geck polynomials](#e₆-hecke-source-coefficients).
It checks all 25 ordered constituents, the generator frame and the
two signs of r on one-way edges of the degree-90 graph. Dense Laurent
multiplication checks 150 quadratic and 375 braid relations separately
from the indexed braid validator, with the diagram bonds specified
independently.

`test/hecke-wgraph-e7.test.ts` checks all E₇ labels, degrees, duals,
formal braids and simple-reflection traces. It tests both signs of r
on the two degree-512 graphs and transports the reflection graph.
On the degree-512 literal, a separate Laurent product of the public
generator columns checks all seven quadratic and 21 braid relations
on every basis vector. The first edge and its dual fix the orientation.
The separate `test:hecke-e7-wgraph-characters` command computes all
3,600 graph traces at (v²,−1) and r=v. It certifies each ordered
constituent, then evaluates the 18 entries that change at r=−v.
The comparison table is independently checked against the
[native character tuples](#e₇-hecke-source-coefficients-and-root-branches).
These comparisons test two constructions in the same pinned source.

For E₈ the source comparison verifies the one-based destination of
every external assignment and checks all 65 decoded literals against
their original arrays. Together they contain 998,894 edges.
`test:hecke-e8-wgraph-characters` resolves every row, checks its
degree, label and dual reference, and validates the formal braids.
Each of the 112 graphs supplies eight exact matrix traces for its
[character certificate](hecke-wgraphs.md#why-eight-columns-suffice)
and a separate direct trace on column 69. The other 104 entries in
each returned character are read from the certified table row.
The [table comparisons](#e₈-hecke-source-coefficients-and-checks) use
the separate native coefficient tuples.

For the four degree-4096 graphs the catalog check repeats the
certificate at the opposite root, traces column 105 directly at
both signs and checks the table permutation on all 96 affected entries.
`test/hecke-wgraph-e8.test.ts` also computes the mixed even and odd
terms of row 61 on column 103 at both signs and traces all 112 words
in the transported reflection representation. Independent Laurent
multiplication checks all quadratic and braid relations on every
basis vector in degrees 35, 84 and 448. In degree 4096 it checks
selected boundary and directed-edge columns of each literal at
both signs. A singular example verifies that two modules with the
same specialized traces can still have different generic constituents.

`test/hecke-wgraph-sparse.test.ts` compares streamed columns and traces
with dense products for asymmetric rational weights and tests an
8,192-dimensional direct sum without materializing its matrices.
`npm run test:bundle` checks that the installed synchronous selector
excludes the E₇ and E₈ graph modules and each lazy entry contains one block.

`test/hecke-wgraph.test.ts` compares all matrices and character values
with the sign-dual quotients in rank zero, A₁, A₃, G₂ and A₁ × A₁.
The tests exercise both normalization conventions, nonunit weights,
rational edges, compact round trips, zero roots and formal rejection
of an invalid graph at a singular parameter. The
[installed example](hecke-wgraphs.md#a-stored-representation)
uses the same root and Hecke package exports.

## Type-A Hecke character tables

`hecke-type-a-characters.json` contains complete native `CharTable(hecke(W,roots))`
outputs and ordinary `CharTable(W)` controls from the pinned MIT Chevie.jl
revision. Recorded source digests cover `HeckeAlgebras.jl`, `tbl/weyla.jl` and
`tbl/cmplximp.jl`; the PuiseuxPolynomials dependency has its own version/digest.
The exporter removes only the single-component wrapper from native partition
parameters, keeping literal row/column order and zero-based native class words.

Thirteen cases cover A₁–A₆ and A₉ with `(q,-1)`, A₂/A₄ with general `(a,b)`,
and A₃ with normalized `(v,-v^(-1))`, rational `(q/2,-1/3)`, zero and group-algebra
parameters. There are 2,355 complete polynomial entries and 6,730 nonzero
canonical terms. Both source tests and a fresh installed package compare every
entry, including zero polynomials, in the shared multivariate Laurent schema.
They compare partitions, class words, exact symmetric-group centralizers/sizes,
and the complete ordinary group table as well. The class representatives are
minimal words, with even then odd zero-based chain offsets within each cycle block.

### Singular native reference path

The direct pinned `CharTable(hecke(A₃,0))` call loses vertical-strip terms: the
native Delta function forms `q` inverses before polynomial cancellation. Its
sign row is `(1,0,0,0,0)`, whereas the generic sign trace is `(1,-1,1,1,-1)` in
partition order `(1⁴),(2,1²),(2²),(3,1),(4)`. The fixture retains the literal
direct table in `directSpecializationValues` as reference-only evidence.
The asserted `values` for that case are obtained by taking the constant
coefficients of the native generic q-polynomial table. The exporter checks
that all exponents are nonnegative; `construction` distinguishes this exact
specialization from direct native calls. The one-dimensional sign representation
and a separate division-free homogeneous recursion independently fix the result.
The runtime evaluates the homogeneous polynomial rule at every specialization.

Before implementation, the inventory passed and all 13 public table tests failed
at the missing constructor. Independent regressions additionally check the S₃
matrix, hook-length dimensions, S₆ ordinary row orthogonality, root homogeneity
and transposition, singular/repeated roots, reordered frames, metadata laziness
and A₁₉ exact order. The routine suites and CI use committed coefficients and
never start Julia.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/hecke-type-a-characters.jl > hecke-characters.txt
npm run fixtures:hecke-characters -- --from hecke-characters.txt
```

See the [Hecke character guide](hecke.md#type-a-character-tables) for the exact
ordered-root normalization and executable public API example.

## Type-A Schur elements

`hecke-type-a-schur.json` records 13 complete native Schur vectors in character
partition order: A₁–A₆/A₉ with default q, A₂/A₄ with general roots, A₃ with
normalized Laurent roots, rational roots and group-algebra parameters, plus A₂
at q=-1. There are 113 elements and 1,699 nonzero exact Laurent terms. Source
and dependency digests pin the same MIT Chevie.jl revision as the character
fixtures. The coefficient schema is the shared canonical multivariate Laurent
format, preserving negative exponents and reduced rational coefficients.

For the generic small-rank cases, the fixture additionally contains all 110
native reduced words and 520 character-trace entries from `char_values(H,w)`.
Tests compare each Schur coefficient and check the denominator-cleared identity
`sum(chi_lambda(T_w)/s_lambda)=delta(w,1)` for the entire standard basis, and
for the public character table's minimal lifts. This uses actual native word
traces rather than identifying arbitrary Hecke traces by Coxeter cycle type.
Each case also records native group-algebra Schur elements and dimensions;
these verify `s_lambda(1)=|W|/dim(lambda)` exactly.

The direct native q=-1 call returns `nothing` at vanishing Schur entries.
`directSpecializationElements` retains these literal null sentinels. The
asserted vector `(0,-1,0)` is the exact specialization of its native generic
Laurent polynomials: odd exponents change coefficient sign, including negative
exponents. `construction` records that separate path. The inverse trace
expansion is tested for nonzero generic elements; the vanishing case is a
coefficient-specialization check.

Before implementation the fixture inventory passed and all 14 new public API
checks failed at the missing Schur operations. Independent regressions pin
the identity-coefficient trace and its dual basis, a polynomial two-dimensional
S₃ representation, all 127 generator words of length at most six, common-root
scaling, transpose/root swapping, normalized generators, exact group-algebra
sums, unit-domain errors and lazy rank-19 single-row computation. Existing
character-table parameter support is tested alongside the new Schur guards.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/hecke-type-a-schur.jl > hecke-schur.txt
npm run fixtures:hecke-schur -- --from hecke-schur.txt
```

Generation is explicit. Routine tests, both installed-fixture entry points and
CI read committed coefficients without Julia. See the
[Schur guide](hecke-schur.md) for the trace and ordered-root convention.

## Type-B Hecke character tables

`hecke-type-b-characters.json` records 15 complete native tables with ordered
bipartition rows and positive/negative cycle columns. The cases are B₂–B₆ at
independent normalized parameters, B₂ equal parameters, B₂/B₃ with four
independent roots, B₃ normalized Laurent, rational and polynomial roots, two
zero-parameter branches, B₄ group algebra and a C₃ root-length control. All
7,121 traces and 15,857 nonzero exact terms are compared in the shared canonical
multivariate Laurent schema. Zero terms are omitted, rational signs and
denominators are normalized, and integer exponent vectors are sorted.

Native row/column names, bipartitions, minimal class words, centralizers, class
sizes and group-algebra character tables accompany every case. The exporter
extracts the single Coxeter component's bipartition from native parameter
records; coefficients and labels are retained literally. All fifteen cases
are direct native outputs. Source and coefficient-dependency digests pin the
MIT reference revision used by the existing Hecke oracles.

Before implementation the fixture inventory passed and all 23 type-B public
API checks failed at the missing provider. Independent checks use a polynomial
B₂ representation with its four-braid relation, signed-permutation B₄
characters and row orthogonality, separate special/chain scaling, singular
root specializations, reordered B/C roots and lazy B₁₅ metadata. Installed
consumers repeat every exact fixture assertion through the published exports.
Type-A fixture and Schur checks retain their existing assertions and narrow
the extended family tag explicitly.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/hecke-type-b-characters.jl > hecke-b-characters.txt
npm run fixtures:hecke-b-characters -- --from hecke-b-characters.txt
```

Fixture generation is explicit; ordinary tests and CI use committed coefficients
without Julia. See the [type-B guide](hecke.md#type-b-unequal-parameter-character-tables)
for ordered roots, bipartition conventions and a runnable example.

## Type-B/C Schur elements

`hecke-type-b-schur.json` contains 14 full vectors in literal native bipartition
order: B₂–B₆ at independent Q/q, B₂/B₃ at four independent roots, B₃ normalized
Laurent/rational/equal parameters and q=1, B₄ group algebra, B₂ at chain q=-1
and a C₃ control. All 226 Schur elements and 10,080 nonzero terms are compared
in the shared canonical Laurent coefficient schema, including negative
exponents and exact reduced rational coefficients.

For B₂ unequal/general roots and B₃ equal/q=1 cases, native `char_values(H,w)`
records every reduced basis word: 112 words and 1,040 character entries. Tests
clear denominators and assert `sum(chi_lambda(T_w)/s_lambda)=delta(w,1)` over
the full basis and the public character table's minimal lifts. A and B/C share
the same exact trace assertion helper. Each case also stores native ordinary
dimensions and group Schur elements, checking `s_lambda(1,1)=|W|/dimension`.

At chain q=-1, the direct native B₂ public API gives null sentinels for four
vanishing elements. `directSpecializationElements` preserves those literally.
The asserted vector uses exact generic Laurent substitution, with signs from
each chain exponent; its nonzero `1.1` entry is `Q+Q^(-1)-2`. The fixture's
`construction` field distinguishes this from the 13 direct vectors. The
nonsemisimple case checks coefficients without invoking an inverse expansion.

The inventory and all existing A Schur oracles passed before production; all
22 new public B/C checks failed at the intended unsupported-family operation.
Independent controls check four linear B₃ Schur elements by weighted Weyl-word
enumeration, separate orbit scaling, special-root/component exchange,
chain-root/transposed-partition exchange, full B₆ ordinary trace expansion,
reordered B/C frames, all four unit-root guards and a lazy B₁₅ exact order.
Existing character and A Schur coefficient assertions are retained.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/hecke-type-b-schur.jl > hecke-b-schur.txt
npm run fixtures:hecke-b-schur -- --from hecke-b-schur.txt
```

Generation is explicit; routine tests and both installed-fixture entry points
use committed coefficients without Julia. See the [Schur guide](hecke-schur.md)
for the normalization and the [provenance record](provenance.md#type-bc-schur-elements)
for the source and formula references.

## Type-D Hecke character tables

`hecke-type-d-characters.json` records 14 complete native tables: default D₄–D₈,
general ordered roots in D₄/D₅/D₆, and normalized Laurent, rational, polynomial,
zero, repeated-root and group-algebra D₄ controls. Tests compare all 17,763
values and 49,260 exact Laurent terms coefficientwise, together with ordinary
group values, row/column parameters and labels, native minimal class words,
centralizers, class sizes and the exact group order.

The source is the pinned MIT Chevie.jl revision recorded in the fixture.
`sourceFiles` pins `HeckeAlgebras.jl`, `tbl/weyld.jl`, `tbl/weylbc.jl`,
`tbl/weyla.jl`, `tbl/cmplximp.jl` and `tbl/util.jl`; the coefficient dependency
has its own version and source digest. The exporter serializes native
`CharTable(H)` and `CharTable(W)` results independently of the TypeScript
provider, using `chevie-exact-multivariate-laurent-v1` throughout.

Each parameter records its bipartition and optional `degeneracy: 0 | 1`.
Equal character components split, as do all-positive classes with even cycle
parts. Native `+` labels mean index 0; `-` labels mean index 1. Split class 0
meets the A parabolic `[0,2,3,...]` in the native zero-based D frame. Both
axes, including every split pair, are compared in literal native order.

### Direct zero-parameter discrepancy

The direct pinned q=0 D₄ call returns `-1/2` on all four entries at rows
`11+`, `11-` and columns `4+`, `4-`. Its generic polynomial table specializes
to `(-1,0;0,-1)` on that submatrix; all other entries agree. The fixture keeps
the complete literal direct output as `nativeDirectValues` and marks
`specializationOf: "D4-equal"`. The explicit importer extracts the constant
coefficient from the native generic polynomials for the checked `values`.
Inventory tests pin all four differences and every remaining direct entry.
This specialization is independent of the TypeScript character calculation.

The generic split difference for `11+` minus `11-` on `4+` is `-(q+1)`,
which specializes to `-1`. The public API preserves that polynomial trace.
The zero case is verified by generic specialization; the four literal direct
values remain reference-only rather than being counted as matching parity.

### Independent checks and regeneration

Before production changes, the fixture inventory passed and all 20 initial
public table/label tests failed at the missing D provider. Independent D₄
checks compare both split-row differences on both split class types and
orient `2+` by the trivial source on the first-end S₄ parabolic. Exchanging
ends exchanges the two multiplicities. Additional checks cover zero second
roots and nonmonomial substitutions of the two-root oracle, reordered D₆
frames, index errors, frozen metadata and lazy D₁₀ construction.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/hecke-type-d-characters.jl > hecke-d-characters.txt
npm run fixtures:hecke-d-characters -- --from hecke-d-characters.txt
```

Fixture generation is explicit. Ordinary unit tests and both installed-fixture
entry points use the committed exact data without Julia. The [D guide](hecke.md#type-d-character-tables)
describes restriction, homogeneous normalization and root-frame conventions;
[provenance](provenance.md#type-d-hecke-character-tables) records attribution.

## Type-D Schur elements

`hecke-type-d-schur.json` stores 11 complete native vectors in D character order:
default q in D₄–D₈, general ordered roots in D₄/D₆, normalized Laurent roots,
rational roots, group algebra and a singular q=-1 D₄ case. All 325 elements
and 6,195 nonzero Laurent terms are compared coefficientwise, including both
labels of every split pair. Ordinary dimensions and group Schur elements are
recorded independently in the same row order.

The source is the pinned MIT Chevie.jl public `schur_elements` API. Its D formula
uses the Poincaré polynomial and symbol generic degrees. `sourceFiles` pins
`HeckeAlgebras.jl`, `Symbols.jl`, `tbl/weyld.jl`, `tbl/weylbc.jl`, `tbl/weyla.jl`,
`tbl/cmplximp.jl` and `tbl/util.jl`; coefficient version and source digest are
recorded separately. The runtime uses the B generalized-hook formula with the
index-two trace factor, providing an independent calculation.

Three D₄ cases retain all 192 standard-basis words and their character traces:
default q, general `(a,b)` and group algebra. These give 576 words and 7,488
exact character values. The verifier combines the public Schur elements with
those native traces and clears a common exact denominator to check
`tau(T_w)=delta(w,1)`. It also checks the identity on the public minimal-class
columns and aligns each column to its stored native basis element. This
retains the split character and class labels through the trace comparisons.

At q=-1 the native API reports null at the twelve vanishing Schur entries and
returns `-8` on `1.21`. The fixture keeps the literal vector as
`directSpecializationElements` and compares the exact generic Laurent
specialization in `schurElements`. No inverse trace identity is asserted at
a vanishing denominator.

Before production changes, the inventory passed and all 20 new public checks
failed at the unsupported-D-Schur operation. Independent controls recover D₄
linear Schur elements by weighted Weyl enumeration, check the group-algebra
trace expansion in D₆, retain both D₁₂ split constituents of dimension 462,
and compute one D₁₅ element without a character matrix or complete Schur vector.
Root scaling, normalized generators, transported frames, unit-root errors,
exact zero caching and all existing A/B/D fixtures remain covered.

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/hecke-type-d-schur.jl > hecke-d-schur.txt
npm run fixtures:hecke-d-schur -- --from hecke-d-schur.txt
```

Generation is explicit. Ordinary tests and both installed-fixture entry points
use the committed coefficients without Julia. The
[Schur guide](hecke-schur.md#type-d-restriction-and-split-constituents) explains
the crossed-product normalization; [provenance](provenance.md#type-d-schur-elements)
records the formal notices and source boundary.

## G₂ Hecke character tables

`hecke-g2-characters.json` stores 14 complete native tables, 504 entries and 696
nonzero rational Laurent terms. It pins Chevie.jl revision
`a0a6890387c924be4e12cf6857c9ede87456be10`, MIT attribution, three source
hashes (`HeckeAlgebras.jl`, `tbl/weylg2.jl`, `tbl/util.jl`) and the exact
PuiseuxPolynomials version/source hash. Each record includes native character
parameters and TeX labels, class names/orders, minimal zero-based class words,
centralizers, class sizes and the ordinary group table.

The common `chevie-exact-multivariate-laurent-v1` schema sorts exponent vectors,
reduces rational signs and denominators and omits zeros on both sides of every
coefficient comparison. `rootProduct` records the actual native choice r with
r²=abcd. `explicitRootProduct` additionally records the supplied hint where
present; the equal-parameter hint case pins native precedence instead of
silently swapping row names. Cases cover equal, cubic and reverse-cubic
parameters, independent squared variables, four ordered roots, normalized and
rational Laurent parameters, opposite/polynomial hints, zero/repeated roots
and the group algebra. All direct native coefficients agree.

Each case also stores 12 native basis words and 72 `char_values` entries,
1,008 entries and 1,566 terms in total. The verifier checks explicit two-dimensional
matrices against every stored trace, proves their quadratic and six-term braid
relations exactly, and aligns the public minimal class words with those basis
traces. Independent tests pin ordinary orthogonality, prime/reflection labels,
root-sign changes, separate-generator scaling and reversed paired-root frames.

Before production changes, the new inventory check passed and all 23 behavior
checks failed at the missing G₂ provider. Ordinary tests and installed consumers
read the committed fixture without Julia. Regenerate only as an explicit step
in the pinned reference environment:

```sh
julia --project=ORACLE_ENV scripts/oracles/hecke-g2-characters.jl > hecke-g2-characters.ndjson
npm run fixtures:hecke-g2-characters -- --from hecke-g2-characters.ndjson
```

The importer validates the exact source header and complete inventory before
writing the fixture. The [G₂ guide](hecke.md#g₂-character-tables) explains the
splitting Laurent basis and preferred root convention.

## G₂ Schur elements

`hecke-g2-schur.json` stores 13 native labeled vectors, 78 elements and 478
nonzero rational Laurent terms at the same pinned MIT revision as the G₂
character fixture. Three source hashes and the exact coefficient dependency
are recorded. Row parameters/labels, actual root choices, ordered quadratic
roots and group dimensions/Schurs are compared without changing their order.
The oracle uses `schur_elements` and independently checks the native G₂
family formula. Public null responses at q=-1 and repeated roots are confirmed
as exact family-formula zeros and retained as `nativeDirectElements`.
The checked vectors contain four zeros followed by -18 and -2 in those cases.

`traceCase` links five unchanged cases in `hecke-g2-characters.json`, reusing
60 complete native basis words and 360 traces (416 terms). Source revision,
parameters, variable basis, row labels and chosen root must agree before a
link is used. Tests clear the common Schur denominator and prove the standard
trace identity coefficientwise on all those words and on actual public
class-word traces. Group specialization gives 12 on the four linear labels
and 6 on the two degree-two labels. Every expected/actual polynomial uses
`chevie-exact-multivariate-laurent-v1`, including negative powers and zeros.

Before production changes the new inventory passed and all 22 behavior checks
failed at the missing G₂ Schur operations. Independent regressions check the
Weyl-length Poincare product, the two label-sensitive equal-parameter Schurs,
normalized generators, opposite root hints, paired-root transport, exact
zeros and lazy selected-row/vector access independent of character matrices.
A missing quadratic extension is reported when a two-dimensional row needs it;
selected linear rows can remain available in the rational Laurent ring.

Ordinary tests and installed consumers use the committed data without Julia.
Regenerate only in the pinned reference environment:

```sh
julia --project=ORACLE_ENV scripts/oracles/hecke-g2-schur.jl > hecke-g2-schur.ndjson
npm run fixtures:hecke-g2-schur -- --from hecke-g2-schur.ndjson
```

The importer validates the source header and complete inventory. The
[Schur guide](hecke-schur.md#g₂-root-choices-and-dihedral-products) documents
the unnormalized root hint r and its Schur normalization r/(bd).

## F₄ Hecke character tables

`hecke-f4-characters.json` stores 14 complete 25-by-25 tables: 8,750 entries
and 13,539 nonzero exact terms. Common metadata records all native labels,
degree/b-invariant/prime parameters, class orders, very-good class words,
centralizers and sizes. Three source hashes, the pinned MIT revision and
PuiseuxPolynomials version/hash bind the output to the same reference used
by the other Hecke fixtures. Every coefficient uses
`chevie-exact-multivariate-laurent-v1`, including negative Laurent exponents.

Eight cases call the native character table directly. Six specialize the
native four-root polynomial: one nonmonomial input, each of the four roots
set to zero, and all roots zero. The exporter verifies separate homogeneity
and nonnegative four-root powers before these substitutions. This preserves
the polynomial trace when the native ratio calculation would divide by zero.
The repeated-root and group cases are direct native outputs.

The runtime compiles the normalized unequal-parameter table into a pool of
356 polynomials with 765 terms and a native row/column index matrix. Other
fixtures check the homogeneous lift at general roots and exact specializations.
Separate polynomial models certify the four linear, four inflated A₂ and
one degree-four character, including every quadratic/braid relation and
class-word trace. Group orthogonality, paired-root transport, scaling and
frozen lazy caches supplement full coefficient comparisons.

Before production edits, the inventory passed and all 21 new behavior checks
failed for the missing F₄ provider. Routine tests and installed consumers use
committed coefficients and never start Julia. Explicit regeneration is:

```sh
julia --project=ORACLE_ENV scripts/oracles/hecke-f4-characters.jl > hecke-f4-characters.ndjson
npm run fixtures:hecke-f4-characters -- --from hecke-f4-characters.ndjson
npm run data:hecke-f4-characters
```

The importer checks source hashes, labels and the complete inventory. The
source compiler validates every exponent against the class word's long/short
degrees and emits formatted, browser-compatible constants. The [F₄ guide](hecke-f4.md)
explains normalization and the coefficient domain.

## F₄ Schur elements

`hecke-f4-schur.json` records 13 complete labeled vectors, containing 325 Schur
elements and 11,772 nonzero exact Laurent terms. Cases cover equal and
independent long/short parameters, their exchange, both one-variable weights,
four independent roots, normalized and rational roots, reversal of one or both
ordered pairs, repeated roots, and the group algebra. Native
degree/b-invariant/prime labels are compared without reordering. The source
revision, four source-file hashes and exact coefficient dependency are pinned
alongside the shared canonical multivariate Laurent schema.

The explicit exporter also records nine native cyclotomic factor models and
their 25 root permutations. The compiler checks that each four-root power is
balanced within both pairs, and that each permutation transports complete
pairs, before reducing to two ratios. Runtime constants preserve the source
notices and need no coefficient extension. The full Schur-vector fixtures
check the resulting products separately from their compact factor form.

For equal parameters, independent unsquared parameters and the group algebra,
the exporter constructs a common denominator D and the cofactors D/s_i.
It reduces each nonempty cyclotomic factor list with binary `lcm` because the
pinned dependency's array helper requests an unavailable `one(CycPol)`.
Reference sources remain unchanged. Tests first verify `s_i*(D/s_i)=D` using
the public Schur results, then clear the character expansion's denominator
and compare exact coefficients. Character traces are independently calculated
and compared to the unchanged `hecke-f4-characters.json` cases at identical
parameters, variable bases and labels. All 25 minimal class-word lifts are
checked against the identity coefficient of `H.T(word)`; these lifts form the
generic Hecke cocenter basis. The unequal certificate has 473 denominator
terms and 4,501 cofactor terms, avoiding the redundant product of 25 full Schurs.

At repeated normalized parameter −1, the native public vector reports null
on 22 rows. The fixture preserves those sentinels alongside the exact zero
values returned by the native F₄ family formula; the remaining three values
are compared normally. Independent controls recover all four linear Schurs
by weighted enumeration of all 1,152 Weyl elements, check every group Schur
against order/dimension, and test root-frame transport and independent caches.
Before production edits, the fixture inventory passed and all 20 computation
checks failed at the missing F₄ Schur operation.

An additional independent root-length control uses the generic degrees in
Geck–Hetz [Example 3.1](https://doi.org/10.1007/s13366-024-00738-x) and
`s_phi=P_W/D_phi`. At long parameter 2
and short parameter 4, native `(2,4,2)` has Schur element 1821771/4 and
long/short traces (4,3); `(2,4,1)` has Schur element 383107725/2 and traces
(1,8). These exact rational specializations supplement the symbolic fixtures.

Ordinary tests and installed-package verifiers use only committed coefficients.
Explicit regeneration is:

```sh
julia --project=ORACLE_ENV scripts/oracles/hecke-f4-schur.jl > hecke-f4-schur.ndjson
npm run fixtures:hecke-f4-schur -- --from hecke-f4-schur.ndjson
npm run data:hecke-f4-schur
```

The importer validates source hashes, labels, model descriptors and complete
case inventory. The [Schur guide](hecke-schur.md#f₄-ordered-root-factor-models)
explains the raw root-ratio signs and provides a tested public API example.

## Split coupled central-torus values

`value-central-torus-green.json` stores complete independent symbolic Green
and actual-value matrices for the split block centralizers (GL₂×GL₂)/Gₘ,
(GL₂×GL₃)/Gₘ and (GL₂×GL₂×GL₂)/Gₘ in the native PGL lattices. The generator
uses the elementary A₁ Green rows `[q+1,1]`, `[1−q,1]` and the S₃ ordinary
Springer character transform for A₂, together with exact convolution and
ordinary unipotent centralizer orders. It imports no production mathematical
code. The fixtures record independent formulas; the [CHEVIE Green conventions](https://jmichel7.github.io/Chevie.jl/stable/ucl/)
fix row interpretation.

Each entry is stored in the existing canonical half-Laurent schema:
`[sqrt(q) exponent, [exact rational coefficient]]`, basis `(1)`, ascending
exponents, reduced fractions and omitted zero terms. Rows and columns use
partition order with the last factor varying fastest. Every geometric
unipotent component is trivial here, so the separately recorded rational
and local-system column matrices coincide. Tests check every coefficient,
both complete label lists, class sizes and component indices, first on the
independent adjoint product control and then on the actual coupled lattice.

The mixed PGL₄(F₃) involution fixture also records the two component transports
to the (2,1,1) torus. On rooted partitions `[(2),(1,1)]` their Green values
are `q+1` and `1−q`, with respective relative words `[0]` and `[1]`. The
nonsplit rational class has no intersection with that torus.

The unchanged production baseline gave seven intended value-provider
rejections and seven passing quotient/class-only controls before implementation.
The shared quotient provider then made all fourteen tests pass. Additional
regressions check ordinary and coset input, paired-root reordering, an integral
basis shear, nontrivial central Frobenius and defining-characteristic selection.
The installed package repeats the complete exact matrices and both transports.

Regenerate explicitly with `npm run fixtures:coupled-green`. Normal tests and
CI read the committed JSON and require no Julia process. The construction
applies in arbitrary rank when the existing quotient family has values; this
fixture set verifies the three stated types. Coupled lattices with torsion in
the root-character quotient and fallback nontrivial diagram actions remain
outside this value normalization. ICC and standalone character capabilities
keep their separate availability checks.

## Rational mixed Deligne–Lusztig values

`value-deligne-lusztig-mixed.json` contains 24 independent finite-field
R_T(theta)(su) cases and every individual symbolic Green term. The generator
uses elementary A₁ flag counts and the connected-centralizer coset formula
[Deligne–Lusztig, Theorem 4.2, recalled in equation (7.1)](https://londmathsoc.onlinelibrary.wiley.com/doi/full/10.1112/blms.12899).
It imports no production mathematical code. Each transport contributes with
weight one after the |C_G(s)^0F| denominator cancels its connected coset.

PGL₄(F₃/F₅) pins the split mixed (J,I) value +2 and −2 for theta(t)=−1,
with its connected representative explicitly selected as `2,11`. Its ordered
terms are q+1 and 1−q. (I,J) is the other connected representative in the
same mixed class and reverses those terms. Equal-term controls give
2(1−q²) at the semisimple class and 2 at (J,J). The nonsplit rational class
has empty (2,1,1)-torus intersection and value zero. PGL₃(F₄) checks six
separate transports despite coincident centralizer torus matrices. GL₂
checks distinct-eigenvalue phase cancellation and central Green values;
GL₁(F₄) and U₁(F₂) use ζ₃ and ζ₃⁻¹ to pin positive character phases.

Green terms use the existing sorted `[sqrt(q) exponent, exact rational basis
coordinates]` schema. Numeric values and theta use the declared exact
cyclotomic power basis. The verifier checks every term, its point/component
label, Green coefficients, phase, weight and contribution, then recomposes
the value. Both public package entry points run the same fixture assertions.
The unchanged baseline failed all 24 cases because the evaluation entry point
was absent; construction of all existing rational/mixed inputs succeeded.

Supplemental regressions check mixed-member independence, equivalent finite
torus character lifts, agreement with the separate GL class-type formula,
disconnected type-A unipotent columns and explicit capability/budget errors.
Regenerate with `npm run fixtures:deligne-lusztig-mixed`. Ordinary tests and
CI use the committed data without starting Julia. This is independent formula
coverage; no new live Julia comparison is claimed.

## Nonempty factor-cycle mixed values

`value-deligne-lusztig-cycles.json` stores 16 complete nonempty evaluations
for the nonsplit PGL₄ involution over F₃ and F₅, both (2,2) and (4) tori,
semisimple and regular-norm mixed labels, and trivial or ratio torus characters.
The independent construction uses the A₁ Green functions over F\_(q²),
quadratic-line counts and the connected-coset formula
[equation (7.1)](https://londmathsoc.onlinelibrary.wiley.com/doi/full/10.1112/blms.12899).
The literal projective phase coordinates and component conventions agree with
the existing independent finite-torus permutation model.

At q=3, the (2,2) torus has two projective matches with two transports each.
Its values are 4(q²+1)=40 on s and 4 on sJ. The ratio row `[1,1,0]` has
values −1,+1 on the two points and cancels both sums. The (4) torus has
one match and two transports with elliptic return, giving 2(1−q²)=−16 and 2.
Every symbolic Green term is compared coefficient by coefficient in the
canonical half-Laurent schema, together with point coordinates, component
indices, character phases and exact weights. The original rank-three lattice
and full centralizer Frobenius remain attached to all transports.

Before implementation, 16 mixed evaluations failed at the split-Frobenius
lookup guard and eight existing-Green coefficient controls passed. The return
word reduction then made all cases pass. Higher-rank controls include length-3
and length-5 A₁ cycles, exchanged A₂ factors with intermediate root reversal,
and a three-cycle in the coupled PGL₆ centralizer. The latter has 3×3 and
1×3 point/component terms for (3,3) and (6) tori; the separate finite-permutation
model verifies those counts. Its Green coefficients are 1±q³ and 1. At q=4
the values are 585,9 and −189,3. Native PSO⁻/SO⁻/Spin⁻ D₂ regressions
retain the original rational-component column indexing. All three U₃ torus
words select exact rows from `unitary-values.json`. For a unitary A₂ return
after two steps, the flag count is 1+q⁶ at identity and 1 on each nonidentity
unipotent class.

The shared ordered word is (wF)^d F⁻ᵈ; character-row conventions transport
its k-th pass by phi⁻ᵏ. Levi and Green adapters use the same routine. Native
D₂ classification compares principal Weyl-coset labels through adjoint return
data, while its integral isogeny, class records and Green coefficients stay
on the existing native provider. Regenerate the independent fixtures with
`npm run fixtures:deligne-lusztig-cycles`. Normal tests and CI require no Julia.

## Symplectic mixed values from isotropic flags

`value-deligne-lusztig-sp.json` contains 42 independently generated expected
values and full symbolic Green polynomials for transvections in Sp₄ and Sp₆
in odd characteristic. Both rational C₂ labels are retained. The semisimple
part is I or −I; selected −I cases use the first natural weight, with character
value −1. Each case pins the literal torus matrix, coordinate point, component
index, exact character phase and individual unit-weight contribution.

The generator uses integer polynomial arithmetic and invariant-subspace counts.
For Sp₂ₙ, stable Lagrangians contain the image line of the transvection and are
counted by `product(i=1..n-1)(q^i+1)`. All complete flags inside such a Lagrangian
are fixed, giving the additional ordinary flag factor
`product(i=1..n)(1+q+...+q^(i-1))`. In Sp₄ this is (q+1)². Fixed lines and
Lagrangians number q²+q+1 and q+1; the rank-one parabolic averaging identity
then gives q²+1 and 1−q² for the two reflection tori.

The [Sp₄ guide](deligne-lusztig.md#symplectic-transvections-and-central-multiples)
aligns these tori with Hogan's Tables 2 and 4. His positive-degree H₂ and H₅
rows have the opposite sign to R_T used here. This sign check is separate from
the derivation of expected values. Corrected Srinivasan/Przygocki ordinary-table
recomposition and a Shinoda CSp₄ comparison remain separate reference gaps.

Regenerate explicitly with:

```sh
npm run fixtures:deligne-lusztig-sp
node scripts/generate-fixture-types.ts
```

Green polynomials use sorted `[sqrt(q) exponent, rational basis-(1) vector]`
terms, omitting zero coefficients. Values and phases use the same basis.
Fixtures include q=3,5 and a held-out q=9 split case, plus split Sp₆ at q=3,5.
The generator imports no production mathematical code. Routine tests and the
installed-package batch read the committed exact data independently of Julia.
Separate Green-block controls compare the same independent coefficient
expectations with the existing table before exercising mixed torus-row lookup.

## Symbolic Deligne–Lusztig formulas

`test/fixtures/deligne-lusztig-symbolic.ts` records the eight complete GL₂
formulas independently of the implementation. Stable-line induction gives
the split-torus row; the signed nonsplit row is the negative of the
positive-degree cuspidal row in
[Etingof et al., §5.25](https://math.mit.edu/~etingof/reprbook.pdf).
These original mathematical regressions use the repository's MIT license.
They are handwritten symbolic expectations, separate from Julia-generated
oracles, and require no reference process or generation step.

The verifier uses the same sparse canonical schema as the Julia coefficient
fixtures: sorted exponents in v=√q, order-one exact rational coordinates,
and omitted zero terms. It then compares the full eigenvalue/Frobenius
argument trees. A regression checks equivalent padded coefficient arrays
and reordered polynomial operations. Thus θ(x)+θ(F(x)) retains
two terms rather than becoming 2θ(x). Only after those comparisons does it
choose q=3,4,5 and exact phases for 48 mixed-evaluator checks. A determinant
norm-pullback regression verifies the norm map independently of display
strings. The installed batch runs the same formula and specialization
assertions through the packed public API.

## Symbolic symplectic orbits and norm strata

`test/fixtures/deligne-lusztig-symplectic.ts` contains ten original exact
Sp₄/GSp₄ expectations. The split formulas list the eight independent signed
permutations of two reciprocal pairs. The mixed involution has distinct
1−q and q+1 coefficients; its GSp chart retains xy=N(z). In the quadratic
chart t(a,μ)=(a,μ/F(a)), a free element gives four distinct Weyl terms.
Imposing N(a)=μ gives an A₁ centralizer, with q+1 on its identity class and
1 on its regular unipotent class. The extra condition a²≠μ is recorded
separately from field membership and the norm assumption.

These typed fixtures are independently stated mathematical formulas under
MIT. They compare sorted sparse coefficients in the existing v=√q canonical
schema, every formal argument, and every class condition before specialization.
The generator-free element declarations and norm rewrites use shared records.
Tests also check that formula construction calls no finite-field selector.

The installed batch runs the same exact expectations, then phase comparisons
with the existing mixed evaluator at q=3,5,7,11 and q=2 on the norm stratum.
The Sp mixed case checks both regular-A₁ rational labels. GSp uses the actual
coupled SO₄ connected-centralizer quotient; its ordinary Green-row lookup
classifies the two commuting simple reflections in the existing native row
order. Full original tables and their coefficient assertions are retained.
Routine tests and the installed batch require no Julia process.

`test/fixtures/deligne-lusztig-quadratic-strata.ts` adds six independent
nonregular formulas, for identity and regular centralizer unipotence. A
base-field a with a²≠μ has two matches and anisotropic A₁ Green factor 1−q.
For GSp₄ with a²=μ outside `F_q`, odd characteristic forces F(a)=−a and
N(a)=−μ. Frobenius exchanges the two symplectic A₁ factors, giving the split
A₁ factor at q², namely 1+q². Its two formal arguments a and −a are checked
separately. The norm branch's 1+q is an explicit coefficientwise control.

These original MIT expectations use the same canonical coefficients and
complete argument/condition assertions. All six failed against the unchanged
provider before implementation: base-field parameters were rejected, the
square-multiplier semisimple branch returned generic terms, and regular
unipotence in that branch was rejected. Supplemental phase comparisons at
q=3,4,5,9 retain both regular rational labels in the exchanged-factor case.
Every comparison is also run against a fresh installed package. No existing
Julia fixtures or exact coefficient assertions are replaced.

The scalar extension reads the existing `classical-sp.json` and
`classical-characteristic-two.json` oracles directly. It selects the complete
ordinary positive-two-cycle row, native word [0,1,0], in both characteristic
branches and both Sp₄/GSp₄ isogeny forms. All 24 rational columns are compared
coefficientwise in the canonical v=√q schema, with the original source revision,
paired lattices and component conventions retained on those fixtures. The two
additional scalar-semisimple controls independently derive the signed degree
1−q⁴ from the group and torus orders. All 26 initially failed because the
baseline returned two unreduced Weyl points instead of the single scalar point.

Every coefficient is reused from the exact Green provider; the ordinary row
capability now has a field-independent lookup. A certified C₂ root-order
transport prevents accidental B₂ classification from changing the rational
labels after root reordering. Phase checks at q=2,3,4,5 use the independent
mixed-class decomposition and every named rational column. Tests also verify
construction without a finite-field selector, the primitive ±1 records, and
rejection of incompatible equations or characteristic branches. Routine tests
and the installed package batch use the committed data without Julia.

## Symbolic quartic symplectic tori

`test/fixtures/deligne-lusztig-quartic.ts` records four independent original
MIT formulas: Sp₄ and GSp₄, each at native words [0,1] and [1,0]. A variable
a in `F_(q⁴)` has the prescribed intermediate norm `N_(4/2)(a)=μ`. Its four
distinct Frobenius conjugates give four unit Green coefficients and formal
arguments a, F(a), μ/a and μ/F(a), with a separate multiplier coordinate in
GSp₄. The verifier compares every exact coefficient and complete argument
tree, all six inequalities, and the source/target degrees of every norm.
Both factory-created elements and shared plain records are exercised.

Before implementation, ten checks failed: the factory rejected the 4→2 norm,
and the existing torus-chart selector rejected the quartic orbit. The free
quartic-variable guard already passed. The arithmetic regressions distinguish
`N_(4/2)` from `N_(4/1)`, retain F(μ) for a genuinely quadratic norm value, and
check positive and negative Frobenius powers. A field-selector spy confirms
that construction stays independent of q.

Later exact phase checks at q=2,3,4,5 compare 64 character specializations with
individual torus matches in the mixed evaluator. These supplement the formal
identities. Norm-valid colliding spectra, including the quadratic subfield
case, are rejected before any root of unity is evaluated. Transported paired
roots and integral bases retain the four arguments and original lattice.
The installed-package batch repeats the same exact formula and phase checks;
routine tests require no Julia process.

The shorter-orbit extension adds eight original formulas in
`test/fixtures/deligne-lusztig-quartic-strata.ts`: both torus orientations,
scalar Sp₄/GSp₄, and identity or regular unipotence in the odd outside-field
GSp₄ branch. Its independent polynomial identities derive `(q²−1)²` from
the symplectic prime-to-p order divided by `q²+1`, and `1−q²` from the signed
anisotropic A₁ quotient over q². Exact terms and class guards are asserted
before later field specialization.

For scalar-times-unipotent classes, the verifier reads the complete native
negative-two-cycle row `[[],[2]]` from `classical-sp.json` and
`classical-characteristic-two.json`. Their pinned Julia revision, paired-root
lattices, row order and rational labels remain unchanged. The two chart
orientations compare all 48 selected scalar-column formulas coefficientwise.
The shared fixture reader retains the positive-two-cycle assertions separately.

Against the unchanged regular-quartic baseline, 180 selected behavior tests
failed and both independent degree identities passed. Subsequent checks cover
both regular rational labels of the exchanged factors, invalid JavaScript
selections, field-free construction, immutable selections, and transported
root frames. The packed public API runs the same formal and exact phase checks;
routine tests require no reference process.

## Double-negative symplectic tori

`test/fixtures/deligne-lusztig-double-negative.ts` gives independent original
MIT expectations for the eight signed-Weyl arguments of disjoint quadratic
norm pairs and the four arguments of a repeated nonfixed pair. The latter use
the anisotropic A₁ factor 1−q, with the positive two-cycle's two q+1 terms as
a separate control. Regular unipotence has coefficient one in both cases.
Both Sp₄ and GSp₄ retain exact norm equations and separate class inequalities.

The initial public tests had eight intended failures and five passing controls:
the regular-norm stratum was unrecognized and the double-negative chart was
absent; positive-cycle identities and the independent field-three count passed.
Six further exact zero-formula checks failed at an early chart-compatibility
guard. That guard now applies when a nonempty intersection needs unverified
Green data. Empty formulas retain their class domains and specialize to zero
only at valid assignments.

All 18 formulas compare complete coefficient vectors in the canonical v=√q
schema and every formal θ argument. The same verifiers run against the packed
public API, with 313 later exact comparisons at q=2,3,4,5,7. Independent q=3
norm-fiber enumeration finds no regular multiplier-one pair and eight ordered
regular pairs for a nonsquare multiplier. The cancellation control retains
eight terms while the incompatible torus has none. Paired-root and full-lattice
transport, immutable tuples and invalid-class guards have separate regressions.
Routine tests use the committed mathematical fixtures and require no Julia.

## One fixed pair and one nonfixed norm pair

`test/fixtures/deligne-lusztig-fixed-norm.ts` contains 20 independent original
MIT formulas for Sp₄ and GSp₄. Each includes every θ argument, canonical
v=√q coefficient and class condition. The double-negative torus has four
1−q terms, the mixed torus has two q+1 terms, and regular unipotence replaces
either coefficient by one. The other three C₂ torus types have empty intersections.

Before implementation, 127 new tests failed while the independent field-nine
arithmetic and existing repeated-pair control passed. The baseline reused the
repeated-pair stratum, ignoring the fixed eigenvalue and its class equation.
The new public parameter reuses exact Weyl matching, shared self-dual monomial
normalization and the existing A₁ Green factors.

The packed public API runs all 20 formulas and 510 later phase/character checks
over q=2,3,4,5,7. At q=3, g=1+i generates `F_3[i]` and z=g² has phase 1/4.
For θ(x,y)=χ(x)⁻¹χ(y)² with χ(g)=ζ₈, the four phases 6,2,4,4 modulo eight
give the semisimple value 4 and regular-unipotent value −2. Five rational mixed
labels across Sp₄ and GSp₄ are checked against the existing exact evaluator,
including both Sp₄ regular labels. Equality failures, regularity failures,
empty intersections and nonempty cancellation remain separate regressions.
Paired-root transport, immutable fixed inputs, constants ±1 and construction
without a finite-field selector also have exact checks. Routine tests require no Julia.

## Two distinct self-dual eigenspaces

`test/fixtures/deligne-lusztig-self-dual.ts` states 85 original MIT formulas
for all five C₂ torus types and all 17 rational labels across split Sp₄,
split GSp₄ and Frobenius-exchanged GSp₄. Complete coefficients use the canonical
v=√q schema, with exact θ argument trees and separate class conditions.
The split A₁ factors contribute q+1 or 1−q; a regular factor contributes one.
A length-two exchanged cycle contributes q²+1 or 1−q², with no intermediate
q term. The two regular labels of the exchanged form both remain in the data.

The initial suite had 89 intended failures and one passing legacy q² control.
It exposed both the missing stratum and the coupled SO₄ rooted-partition getter.
That getter now distinguishes the two geometric supports with partition (2,2)
without asserting a decomposition of the integral lattice. A later red selector
test also prevents silently interpreting an ambiguous scalar unipotent choice.

Independent fixed-flag counts give 2(q+1)² on the split semisimple class,
2(q+1) when exactly one factor is regular, and two when both are regular.
The exchanged positive-two-cycle identity uses two copies of the A₁ flag count over q².
Specializations at q=3,5,9 compare every individual coefficient and θ value
against these formal fixtures and the existing exact mixed evaluator. Its
explicit Frobenius transporter fixes the same centralizer roots and label order.
Connected orders q²(q²−1)², (q−1)q²(q²−1)² and (q−1)q²(q⁴−1) give separate
controls on the three forms. The root-lattice torsion distinguishes the Sp₂×Sp₂
lattice from the coupled GSp₄ centralizer. Installed-package checks reuse the
same fixtures, rooted factor metadata and full coefficient assertions.

Other regressions cover transported paired roots and integral bases, immutable
rational selections, default identity, invalid characteristics, nonstable labels,
empty intersections and nonempty cancellation. Construction chooses neither a
field nor a Green factorization; ordinary tests and CI require no Julia.

## Split pairs with norm pairs and fixed planes

`test/fixtures/deligne-lusztig-split-pairs.ts` records 30 original MIT formulas
for Sp₄ and GSp₄ across all five torus classes. Each θ argument tree and each
canonical coefficient in v=√q is compared exactly, together with the separate
class-existence conditions. The regular split/norm pair has four coefficient-one
matches on the mixed torus. A self-dual plane and a split pair have four split
matches of coefficient q+1 and two mixed matches of coefficient 1−q. Regular
unipotence replaces that factor by one; the remaining intersections are empty.
These follow directly from signed Weyl permutations and the split/anisotropic
rank-one Green polynomials. The independent split-flag count is 4(q+1).

All 131 initial tests failed on the pre-feature baseline, exposing the missing
mixed-field stratum and the lost fixed-plane data. Later specializations at
q=4,5,7 compare every character phase and coefficient after the formula exists.
The exact mixed evaluator checks all rational centralizer labels over q=4,5,
including the two regular Sp₂ labels in odd characteristic. Centralizer orders
(q²−1)(q−1)^(r−2) and q(q²−1)(q−1)^(r−1), for ambient lattice rank r,
independently control the regular and fixed/split forms. Root/frame transport,
constants ±1, immutable inputs, invalid norms and field declarations, empty
intersections and nonempty cancellation have separate regressions. Small-field
checks distinguish absent Sp₄ classes from a valid nonsquare-multiplier GSp₄
class at q=3. Fresh installed-package checks reuse the same complete assertions.
Routine tests require no Julia.

## Rank-general regular symplectic cycles

`test/fixtures/deligne-lusztig-signed-cycles.ts` contains six complete original
rank-three formal formulas: positive-one/negative-two and either sign of a
three-cycle, in Sp₆ and GSp₆. Canonical coefficients, all θ argument trees and
n² regularity conditions are compared exactly. C₂ comparisons transport the
coordinate basis explicitly, preserving the established charts. Rank-ten tests
verify the 20 terms of a single cycle and the output budget while finite-field,
Green-factorization and full Weyl-orbit constructors are disabled.

`SymplecticPolynomialOracle.ts` is a separate original MIT reference algorithm.
Writing the characteristic polynomial as xⁿh(x+μ/x) factors it into quadratics
x²−yx+μ over the roots of h. The oracle enumerates monic squarefree h coprime
to y²−4μ and factors h by trial division. A degree-d factor contributes a
positive cycle when its quadratic splits over F\_(q^d), and a negative cycle
otherwise. Euler's criterion handles odd characteristic; the absolute trace
of μ/y² handles characteristic two. This oracle imports no production matching.
Its explicit small-prime size bound limits fixture verification only.

Public specialization on complete torus fibers is compared by every signed
type in ranks one through three at q=2,3,5, with square and nonsquare GSp
multipliers. The independent normalizer count ∏(2d)^m m! fixes the orbit divisor.
Literal controls include the three regular Sp₆(2) classes, and rank-three counts
11/15 at q=3 and 71/95 at q=5 for square/nonsquare multipliers. The initial
baseline had one passing oracle test and 29 intended API failures. Later tests
cover intermediate norms, Frobenius-conjugate inputs, fixed-field absence,
nonempty character cancellation, exact empty intersections, transported integral
bases, the μⁿ determinant and immutable input snapshots. A separate red regression
checks multiplier/coordinate name collisions and exact later specialization.
Ordinary tests and fresh
installed-package checks use these exact fixtures without Julia.

## Repeated symbolic symplectic eigenvalue cycles

`test/fixtures/deligne-lusztig-repeated-cycles.ts` contains original exact
symbolic fixtures from ε*C ε_T |C^F|*(p')/|T^F|, with GL and unitary block orders.
They are mathematical fixtures rather than Julia exports. Literal integer
coefficients are serialized to the same canonical cyclotomic Laurent schema
as the actual results; all theta trees and separate class conditions compare
exactly. Rooted rank-two repeated-pair formulas provide an additional independent
API regression, including both signs on the two torus types.

The source and installed verifiers compare higher-rank positive/negative blocks,
extension degree two and independent block assignments. Further tests check
Frobenius and reciprocal representatives, zero semantics, field/norm validation,
original-lattice transport and multiplicity twelve without full Weyl enumeration
or a Green table. Numerical specialization is supplemental. The baseline
checkpoint had 30 intended public-API failures before production changes.

The [symbolic guide](symbolic-deligne-lusztig.md#repeated-non-self-dual-symplectic-cycles)
records the allocation and rank signs, with public literature references.
Those order-quotient fixtures retain the semisimple default. Mixed blocks use
the separate exact coefficient selections below.

## Mixed symbolic symplectic eigenvalue cycles

`test/fixtures/deligne-lusztig-mixed-cycles.ts` stores compact coefficient
selections from the committed MIT Chevie.jl files `type-a.json` (revision
`00aacd4d90da277a3ea1567802c254d94c052cc9`) and `unitary-values.json`
(revision `a0a6890387c924be4e12cf6857c9ede87456be10`). Their original source
URLs, generators, notices and schemas remain in those JSON files. Each
selection records the block sign, extension degree, unipotent partition and
physical relative torus partition. The verifier checks every literal coefficient
against its source before using it through the public symbolic API.

The selected GL₃/U₃ entries cover both nonidentity partitions and every torus
partition. GL₄/U₄ includes `(2,2)` on all five torus types. Further GL₃/U₃ cases
substitute q², preserving the negative unitary return twist. The regular U₂
column is one on both physical torus types, so its native A₁ row convention
does not affect that regression. Tests use the same canonical exact Laurent
format for actual and expected coefficients, and compare complete formal theta
trees and class conditions. Independent GL/U block products and two-block
allocation examples check multiplication without conflating distinct points.

As an independent low-rank control, the GL₃ split Green polynomial at `(2,1)`
is `1+2q`: its stable full flags consist of q+1 choices over the image line and
one over each of the other q fixed lines. The existing rank-two regular-unipotent
charts give coefficient one in both return twists. The first baseline run had
76 intended API assertion failures; the pinned oracle-selection test already
passed. Routine and fresh installed-package tests require no Julia process.

## Self-dual symbolic symplectic blocks

`test/fixtures/deligne-lusztig-self-dual-cycles.ts` records all ordinary identity
Green entries for Sp₄ and Sp₆ from the existing MIT `classical-sp.json` oracle,
Chevie.jl revision `a0a6890387c924be4e12cf6857c9ede87456be10`. Row bipartitions
give positive and negative torus cycles; the selected column is the exact
identity label `1111` or `111111`. Each of the fifteen compact selections is
checked against its pinned source, using the same canonical Laurent exponents
and exact rational coordinates as the actual expression. Substitution q→q²
checks all five Sp₄(q²) return-torus types in the exchanged GSp₈ stratum.

Independent rank-two fixtures retain the split/exchanged symplectic factors
and both signs `1+q^d` and `1-q^d`. The established named-chart fixtures supply
an additional identity-label comparison; their nonidentity rational labels stay
covered by the existing tests. Mixed Sp/GL/U blocks test point-dependent
allocation and Green products. Asymmetric symplectic eigenspaces have equal
Green degrees but distinct formal theta arguments and exact later values,
so a degree coincidence cannot fuse their class labels.

The first run on unchanged production had 59 intended missing-feature failures
and one passing pinned-oracle check. Later controls distinguish absent classes,
empty torus intersections and character cancellation, including scalar Sp₆(2)
with 2835 stable full flags and an exchanged Sp₄(q²) example. Original lattice
transport, immutable nested conditions, orbit aliases and rank-twelve laziness
are checked. The coefficients come from committed Julia outputs and the signed
symplectic order formula; no Julia process is used by routine tests or CI.

## Mixed self-dual symbolic symplectic blocks

`verify-deligne-lusztig-self-dual-values.ts` selects the complete ordinary
signed-cycle rows and every rational column for Sp₄ and Sp₆ from the committed
MIT `classical-sp.json` and `classical-characteristic-two.json` fixtures,
Chevie.jl revision `a0a6890387c924be4e12cf6857c9ede87456be10`. Row names
`Cr:positive|negative` determine the signed torus partition; column names
retain the full Sp component suffix in the recorded odd/even branch.
The expected and actual coefficients use the same canonical sparse basis:
ascending exponents in v=√q and exact rational coordinates. Return-field
fixtures scale those exponents by two, leaving labels and coefficients exact.
Literal Cartesian phase lists check every distinct theta point, independently
of the production capacity matcher. The test makes 885 complete coefficient
and argument comparisons across the two forms and the exchanged return cases.

The established rank-two coupled-centralizer fixtures give independent controls
for simultaneous GSp descent: four regular Sp₂×Sp₂ tuples form two orbits,
while the two exchanged Sp₂(q²) regular classes stay separate. Characteristic
two has trivial similitude action. A higher-rank `(2,2)` versus `(2,2)`
rational-label contrast retains unequal coefficients; its other Sp₂ factor
still undergoes the one common action. These orbit tests check class identity,
separately from coefficients that can agree. Ordinary tests and installed
fixture checks use these committed sources without running Julia.

All thirteen initial public-API tests failed on unchanged production at the
identity-only rejection. Subsequent checks cover shared characteristic guards,
invalid rational labels, immutable selections, empty intersections and exact
specialization/cancellation. The symplectic solver and original Julia fixtures
are unchanged.

## Disconnected symbolic component contributions

`deligne-lusztig-contributions.ts` gives original exact SO₅ fixtures in odd
characteristic. Native coordinates `(1/2,1/2)` mean −1 on the split four-space;
the ambient torus word `[1]` is the positive two-cycle. One matched point has
two weight-one transports. Their words `[0]` and `[1]` in the connected SO₄
root frame twist the two A₁ factors separately. For label `2,11` the coefficients
are `1+q` and `1-q`; `11,2` reverses them. Identity `11,11` gives `1-q²` twice.
These are the signed A₁ Green degrees, with regular-unipotent value one.
The connected-coset normalization is the same
[character formula (7.1)](https://londmathsoc.onlinelibrary.wiley.com/doi/full/10.1112/blms.12899)
used by the existing numeric evaluator.

Expected and actual coefficients are serialized in the same exact canonical
basis, with exponents in v=√q and rational power-basis coordinates. The sixteen
cases use reference fields 3,5,7,9 but compare the full polynomial in q, the
literal theta argument −1, and both individual component transports. The
nonsplit rational class retains an identity unipotent label and an empty
intersection. Fourteen stored PGL₄ cases from `value-deligne-lusztig-mixed.json`
add exact original Green coefficients, row/column labels and component indices;
the aggregated expression agrees with their exact cyclotomic values.

The initial baseline had sixteen intended missing-adapter failures and one
passing gap characterization. That baseline recorded the separate SO₅
mixed-class fusion gate on multiple connected SO₄ rational labels. The adapter
selects one connected label and preserves every transport. The orthogonal
component certificate below now closes that particular catalog gap. Ordinary and installed tests require no Julia process.

An additional red regression wraps the nonsplit connected datum in a one-factor
explicit product while retaining the same W owner. The ordinary coset slot is
empty in this representation. The adapter now compares the actual exact
pullback with qF; the wrong twist is rejected and the matching product wrapper
agrees with the ordinary class record. This verifies full Frobenius ownership
independently of the input representation.

## Odd orthogonal rational component action

`orthogonal-mixed-classes.ts` contains original exact coefficient fixtures.
The class action follows the finite-field O-to-SO splitting criterion in
[Gonshaw–Liebeck–O’Brien, Proposition 2.4(i)](https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf#page=6):
only a very-even support has two SO orbits exchanged by a reflection. On an
odd nondegenerate Jordan summand, −I is a rational determinant-minus-one
centralizer element, so every rational odd-block label is fixed individually.

SO₅ native coordinates `(1/2,1/2)` and ambient word `[0]` give signed one-cycles;
word `[1]` gives the positive two-cycle. Their equal orders q²−1 do not identify
their rational intersections. The signed torus misses the split four-space and
meets the nonsplit label once, with two separate weight-one component transports.
Each has identity Green coefficient q²+1; either connected regular label has
coefficient one. The complete formal sums are `2(q²+1)θ(-1,-1)` and
`2θ(-1,-1)`. The split fixture retains the unequal coefficients q+1 and 1−q.
The eight cases at reference fields 3,5,9 compare every canonical polynomial
coefficient, formal argument, point and transport before numeric specialization.

Source and installed tests compare full component permutations and fusion
members. Higher SO₁₂ supports exchange exactly the `222222`, `4422` and `66`
very-even pairs. The SO₄×SO₄ case distinguishes one simultaneous component
from independent quotients of the factors: 25 split labels give 17 mixed
orbits, while nine nonsplit labels remain distinct. Reordered paired roots,
class-only laziness and the uncertified diagonal-action boundary are checked.

Before implementation the new tests had 31 intended failures at the missing
rational component-action gates and one passing torus-intersection control.
Fixtures use the established class/Green providers and mathematical proofs;
normal tests neither regenerate fixtures nor start Julia. The
[embedded D₄ regression](mixed-classes.md#embedded-orthogonal-d-frames)
selects the vector action in the integral lattice, including when the
provider uses a half-spin frame.

`verify-simultaneous-transport.ts` calibrates the two SO₄ orientations by
the signed swaps on the actual roots. Rank-one Green factors fix both
pointwise polynomials for the two positive-cycle embeddings in SO₈. In
SO₁₆ over F₃, four primitive eighth roots form two reciprocal Frobenius
orbits of length two. The two signs occupy an ordered pair of cycles,
leaving 4×3×4² = 192 matching points. Each point is checked at both GL₂(F₉)
unipotent labels, with coefficients kept symbolic in q. The SO₁₀, SO₁₂
and SO₁₄ controls retain the seven separate six-space labels on each
rational branch.

`verify-orthogonal-cycle-transport.ts` uses both choices of starting triple
in PSO₁₂ over F₃. A primitive eighth root a gives triples at a and a³,
together with their duals. Negation takes a to (a³)⁻¹. The three positive
two-cycles have 4³ choices of starting eigenvalues, paired by simultaneous
negation in the projective quotient. Each of the 32 points gives a split
torus on the GL₃ return over Q=q². A transvection fixes Q+1 flags through
its image and one through each of Q other lines in its kernel. The SO₅
factor contributes 1 on either regular SO₄ label, giving 4(1+2q²) per
point after the four component transports. Source and installed tests
check every term before specializing at q=3. Separate normalizer checks
distinguish the two regular labels by opposite cuspidal values ±q².

`verify-component-cycle-exchange.ts` derives the SO₅×PGL₈ points from the
two Frobenius pairs of primitive eighth roots over F₃. The projective
four-cycle has four choices of first eigenvalue. The remaining two-cycles
each have two choices in the other pair. Simultaneous negation gives
4×2×2/2 = 8 points. Their simple-root ratios determine the formal character
arguments. The square of each transported torus pullback acts by ±1 on a
GL₂ root, so its identity Green polynomial is 1±q² and its regular value
is 1. The fixture checks all 32 transports for both members of each
[exchanged pair](mixed-classes.md#exchanging-frobenius-cycles), changing
both starting roots independently. A separate three-cycle of GL₃ returns
checks the direction of the pullback, which a transposition alone cannot
distinguish.

## Projective orthogonal lift signs

`verify-projective-orthogonal-lifts.ts` checks the
[PSO₁₆ example](mixed-classes.md#projective-orthogonal-lift-signs) by arithmetic
in F₅[a]/(a²+a+2). Multiplication by a sends (x,y) to (−2y,x−y).
It gives 24 distinct powers and a¹²=−1. For a fixed sign ε the vector
coordinates on every positive torus cycle obey xᵢ₊₁=εxᵢ⁵. The four-cycle
repeats a pair twice and has eight choices of starting eigenvalue.
Each two-cycle has four choices from the remaining pair and its inverses.
All choices invert an even number of coordinates. Simultaneous negation
identifies the 128 tuples in pairs, leaving 64 projective points per sign.

The installed check compares the complete sets in the adjoint simple-root
basis (x₀x₁, x₁/x₀, …, x₇/x₆). The character (x₀x₁)⁻²(x₁/x₀)³=x₁/x₀⁵
therefore recovers ε. For each connected member, the ambient transporter
word identifies which torus slots feed its identity GL₂ factor. The
four-cycle gives a nonsplit torus over F₂₅, with Green polynomial 1−q².
The two two-cycles give the split torus, with polynomial 1+q². The regular
factor contributes one. The check compares both polynomials before adding
the contributions at each point.

### Mixed projective symplectic catalog controls

`ProjectiveSymplecticJordanOracle.ts` independently enumerates two-color trace
assignments over small odd prime fields and the isometry groups of the two
nondegenerate diagonal quadratic forms on F₃². For
`u_B = [[I₂,B],[0,I₂]]` in Sp₄, the centralizer has a free three-dimensional
symmetric upper block and Levi factor O(B). The split and nonsplit orders are
therefore `27*4=108` and `27*8=216`. The projective rank-four regression puts
these two rational classes on the two self-dual eigenspaces. Negation preserves
the geometric partitions but exchanges different rational labels, so its image
in the rational mixed centralizer is trivial.

The tests also compare all centralizer orders for PGSp₂(3)=S₄ and
PGSp₄(2)=S₆, using `product_i i^m_i m_i!` for symmetric-group cycle types.
Class-size sums in ranks two and three and rank-one parity with the separate
PGL catalog supplement those independent controls. Expected colored trace
counts and quadratic isometry orders are computed without production catalog,
Green or component-group data. The GSp classification and labels retain the
[Taylor reference](https://www.maths.usyd.edu.au/u/don/code/Magma/CSpConjugacy.pdf)
and the existing exact symplectic class/Green fixtures. No new Julia output is
claimed for the projective scalar reduction.

### Regular PGSp formula checks

`verify-projective-symplectic-expressions.ts` checks original adjoint theta
arguments and exact integer-polynomial coefficients through source and fresh
installed exports. In rank one the two covering values λ and μ/λ project to
λ²/μ and μ/λ². With symbolic constants λ=1 and μ=−1 the projected point is
−1 and its coefficient is two, equal to the scalar-trivial GSp character with
exponents (2,−1). These formulas are constructed before choosing q. The
rank-two stabilized lift has four distinct projected arguments with coefficient
two, checked separately from specialization and theta cancellation.

Higher-rank tests use both positive and negative cycles, full root-frame and
integral basis transport, and a length-three return. They compare the finite
qF−I character lattice and the GSp pullback, whose natural scalar weight is
zero, in both multiplier square classes and characteristic two. The expected
monomials use an independent product/power normal form. No new Julia table or
numerical approximation is used for these regular projection identities.

## Characteristic-two even SO Jordan and ordinary controls

`test/even-so-characteristic-two.test.ts` compares the field-aware nonsplit
unipotent axes with `even-twisted-d-values.json`. It preserves the split
SO8 labels `2222`, `(2222)+`, `(2222)-` and their paired-block invariants.
The independent connected-group class counts at q=2, ranks 2,3,4 are
9/5, 14/20, 53/39 for the split/nonsplit forms; complete class-size sums
recover their group orders. Low-rank split tensor and nonsplit return-field
identities fix the Green row and column orientations symbolically.

`test/even-so-ordinary-values.test.ts` checks both SO8 unipotent value
bases and the exact q-free SO6 mixed formula. The compact ordinary control
`test/fixtures/oracles/even-so-ordinary.json` comes from
[jmichel7/gap3-jm at 64365f30757f5374c86511b377d7d98eb15c1e02](https://github.com/jmichel7/gap3-jm/tree/64365f30757f5374c86511b377d7d98eb15c1e02).
From that checkout run `bin/gap.linux -r -q -b -l "$PWD/lib/" -h "$PWD/doc/"`
with `scripts/oracles/even-so-ordinary.g` on stdin. This script uses only
public ordinary tables. A8 row 9, column 10 is uniquely selected by degree
35, element order 6 and centralizer order 6. The O10+(2) degree-868/13888
rows retain GAP column order 74,75. The sixth powers have 23 and 39 fixed
singular points, identifying the rational marks 2 and 11, respectively.
See the [independent vector calculation and symbolic signs](orthogonal-character-values.md#ordering-the-two-so10-columns).
The installed browser test selects a connected SO class, inspects typed
coefficients and determinant arguments, and retains its two SO orientations.

## E₆ Hecke source coefficients

The checked source fixture in `test/fixtures/hecke-e6-source.json` retains
all 625 unpooled `Pol` descriptors and 25 expanded Schur polynomials from
Chevie.jl at `a0a6890387c924be4e12cf6857c9ede87456be10`. It records a
literal-source extraction, without Julia execution. The generator verifies
the SHA-256 digests of `weyle6.jl`, `util.jl` and `exceptio.jl`.

The test-side Horner evaluator compares every coefficient with the runtime
pool in normalized, two-root, Laurent, rational and polynomial cases.
The two zero-root boundaries are checked separately. Independent checks
use root matrices for exterior powers, permutation orders and reduced
lengths, Weyl orthogonality, reflection eigenspace multiplicities and the
symbolic standard-trace identity. See the [E₆ guide](hecke-e6.md) for
regeneration and the coefficient domain.

## E₇ Hecke source coefficients and root branches

The checked `test/fixtures/hecke-e7-source.json` fixture preserves the
literal native q,v tuples, 30 explicit rows, 30 sign-dual positions and
60 Schur models at the same Chevie.jl pin as E₆. Generation checks the
SHA-256 digests of `weyle7.jl`, `util.jl` and `exceptio.jl` without running
Julia code.

The test-side evaluator uses native Horner evaluation and the sign-dual
formula. It checks all 3,600 runtime traces in both root branches over
squared, two-root, Laurent and rational parameter cases. Every Schur
polynomial is compared exactly. Independent controls cover all 60 Weyl
rows, reflection multiplicities, exterior powers, reduced class-word
lengths, permutation orders, common-scale homogeneity and the standard
trace on five class words. Tests also identify precisely the 18 formal-q
entries requiring a splitting root and check both zero-root boundaries.

The [E₇ guide](hecke-e7.md) gives regeneration and the focused installed
runtime/declaration check.

## E₈ Hecke source coefficients and checks

The fixture `test/fixtures/hecke-e8-source.json` preserves 7,280 original
tuples in 65 literal rows, the 47 sign-twist positions, the original word
abbreviations and all 112 Schur models. The generator checks the Chevie.jl
revision and the digests of `weyle8.jl`, `util.jl` and `exceptio.jl`.
Extraction reads source arrays without running Julia.

Tests apply Horner evaluation and reciprocal substitution to those tuples
for both signs of r with a=x²/y, b=−y and r=±x. The independent Laurent
variables test every coefficient and the word-length scale. Tests also
check all Schur products, root requirements, both zero-root boundaries
and recovery of the standard trace on all 112 lifts.

The separate Weyl calculation in
`src/unipotent/class-functions/irreducible/e8/Reflection.ts` uses the same
labels and class words. It derives the ordinary characters using the
reflection ring and induction from W(E₇). Tests check the entire ordered
specialization, orthogonality, class orders, reduced lengths and both
[determinant formulas](hecke-e8.md#independent-checks).

## Direct product table checks

The [pinned source](provenance.md#direct-products-of-hecke-and-weyl-tables)
specifies how to combine factors. The product tests use exact identities
and existing connected providers. They do not use a new Julia product fixture.

- `test/hecke-product-invariants.test.ts` gives the full ordinary S₃ × C₂
  table from the elementary characters. It checks both orthogonalities,
  degree sums, class sizes and group-algebra Schur elements on B₂ × G₂.
  For A₂ × A₁, multiplying the characters by the known fake degrees
  x³, x+x², 1 and y, 1 clears the two Poincaré denominators. The sum
  recovers the identity-coefficient trace on every class lift. Independent
  G₂ root signs are also checked against the dihedral Schur formula.
- `test/hecke-products.test.ts` tests transport against the separate
  connected providers for all 900 traces of an interleaved C₂ × A₂ × A₁.
  Mixed F₄ × E₆ × E₇ checks use the two F₄ reflection classes, E₆
  eigenvalue multiplicities and the E₇ central lift. Further controls
  cover D₂, D₄ split signs beside G₂, E₈ × E₈ root choices, the unit
  and exact flat indices for 54 copies of A₁.
- `test/hecke-product-entries.test.ts` checks sparse hook recursion, G₂
  entries over the base ring and signed single-cycle formulas for
  A₁₉ × B₁₂ × D₁₂. Only selected entries of large products are evaluated.
- `npm run test:hecke-products-package` checks both installed imports and
  the public declaration contracts after `npm run build`.

## Supplied ordinary table checks

- `test/ordinary-character-table.test.ts` uses C₃, A₄ and the ordered ATLAS
  A₅ values to check Hermitian coefficients, partial expansions, subgroup
  induction and reciprocity. The [table guide](character-tables.md) gives
  the pinned references and conventions.
- `test/ordinary-fusion-search.test.ts` checks the Klein four embeddings
  in S₄, linear maps on C₂³, the order-three orientations in A₄ and
  coprime actions on cyclic groups. For C₁₆ the supplied odd and fourth
  powers and four quotient characters allow four alignments of the
  order-eight classes. A faithful row reduces these to one. Separate
  cases check interruption by each budget and contradictory partial maps.
- `test/ordinary-power-search.test.ts` recovers the ATLAS A₅ maps with the
  published powers withheld and tests the same four C₁₆ relabelings on
  squaring directly. A nonreal degree-three row on A₄ × C₃ separates two
  squares. An inflated dihedral character on D₈ × C₂ rules out a proposed
  square via an exterior-square multiplicity. The rotation pairs in the
  dihedral group of order 14 admit both orientations of one three-cycle.
  Replaying all six C₅ square maps checks agreement with the constructor,
  which also rejects a permutation of impossible cycle type. On C₁₄ the
  exponent −12 checks signed residues and order drops into three-cycles.
- `test/ordinary-cyclic-restriction.test.ts` checks both ATLAS A₅ rotation
  classes and compares the two diagonal eigenvalues on C₁₂ in C₁₂ ⋊ C₂
  with an independent direct Fourier sum. Separate cases use a third
  root represented in the field of 15th roots, ambiguous C₁₆ labels,
  undetermined and inconsistent squares on D₈ × C₂ and a character of
  degree 2⁸⁴. See [cyclic restriction](cyclic-restriction.md) for conventions.
- `test/ordinary-schur.test.ts` compares all 30 partitions of weights zero
  through six on the degree-four ATLAS A₅ row with the
  [Frobenius sum](schur-functors.md#character-formula) evaluated by
  Murnaghan–Nakayama. Both degree-three rotations have separate checks.
  Direct two-dimensional eigenvalue formulas check complex orientations on
  C₃ and C₁₂ ⋊ C₂. Partial rows on C₆ × C₆ and D₈ × C₂ test cancellation
  of missing powers and replay of the dihedral square map.
- After `npm run build`, `npm run test:characters-package` checks the
  installed C₃ to C₆ branching, the induced spectrum and Schur characters,
  C₆ prime powers and declarations. It checks size limits and module
  isolation for cyclic restriction, Schur functors and both searches
  through the root and `tschevie/characters` imports.

## Ordinary Weyl class-function checks

- `test/weyl-classical-axes.test.ts` compares indexed A, B and D axes with
  native catalogs, including every split label in ranks 4 through 11 and
  exact indexing beyond safe numeric positions in rank 400. No rank-400
  Weyl elements or full catalog are constructed. Interleaved D row/class
  lookups in rank 80 agree with the standalone axes while sharing count data.
- `test/weyl-power-maps.test.ts` computes conjugacy orbits independently
  from simple root permutations for A₃, B₃, C₃, D₄, G₂ and F₄. It checks
  every class size and every power up to twice the representative order.
  These are group calculations rather than character-table lookup oracles.
  All exceptional rows also satisfy exact degree-square, class-size,
  norm and Frobenius–Schur identities. Powers satisfy order and composition
  identities for zero, negative, prime and large bigint exponents.
- `test/weyl-class-functions.test.ts` checks the ordered S₄ tensor square
  in Chevie.jl's `Chars.jl` example, rational delta functions, the unit and
  sparse operations on A₂⁴⁰. It never constructs the 3⁴⁰ Cartesian axes.
- `test/weyl-class-functions-high-rank.test.ts` checks A₂₅ hook dimensions,
  B₁₂ reflection traces from tableau contents and D₁₂ ordered split
  differences, as well as explicit resource bounds and callback laziness.
- `npm run test:weyl-package` exercises root, Hecke and Weyl installed
  entry points and declaration contracts, including an E₈ native row.
- `npm run data:weyl-powers -- --source <checkout> --check` independently
  reruns the hash-checked source extraction. This verifies the generated
  prime maps against the pinned source, not against a second table source.

The [ordinary Weyl guide](weyl-characters.md) states coefficient domains,
native labels, exact factorization and enumeration limits. Exceptional
orthogonality and indicators are consistency checks; they do not constitute
independent validation of every exceptional table entry.

## Embedded Weyl fusion checks

- `test/weyl-word-classes.test.ts` recognizes every native class word and
  its simple conjugates in A, B/C, D, G₂, F₄ and E₆–E₈, with transported
  D frames, products, the unit and invalid-input checks.
- `test/fixtures/WeylConjugacy.ts` independently constructs actual
  conjugacy orbits from simple root permutations, bounded to group order 1152. It uses no cycle signature or character values.
  `test/weyl-fusion-conjugacy.test.ts` compares parabolic and nonparabolic
  D₄, B₄, G₂ and F₄ embeddings with those orbits and checks power
  compatibility, centralizers and class intersections. It separately tests
  the explicitly based standard B₄/D₄ split-class merger.
- The same test fuses E₇ into E₈ without enumerating either group and checks
  that the eight-dimensional reflection character restricts to the
  seven-dimensional reflection character plus the trivial character.
- `test/weyl-branching-source.test.ts` compares all coefficients of four
  native and transported D₄/A₃ matrices in the existing pinned
  `harish-chandra-d.json` fixture's independently exported
  `principalWeylInduction` fields. These are ordinary Weyl matrices.
- `test/weyl-branching.test.ts` checks the ordered A₁×A₁→A₃ induction
  matrix printed in pinned `Chars.jl`, Frobenius reciprocity, the two
  D fork permutation characters, lazy fibers and a 40-factor isomorphism.
  `test/weyl-fusion.test.ts` also checks A₉×A₉ in A₁₉, derived subsystem
  bases, existing root-data subcosets and asynchronous input snapshots.

No large Weyl group is enumerated. Native exceptional signature comparisons
are source comparisons; the small conjugacy orbits and reflection-space
restriction identity provide separate checks.

## Word-fusion and branching checks

`test/weyl-word-fusion-reference.test.ts` reuses the pinned
`hecke-type-a-characters.json` ordinary S₄ values and native row/class metadata.
It compares every restriction entry and adjoint multiplicity for the
double-transposition C₂ and normal Klein-four embeddings. The source
abelian characters are independently specified by their generator eigenvalues.
These are exact ordinary character comparisons; no sampled polynomial fit
or new Julia fusion export is claimed.

A second oracle constructs all 24 natural permutations of four letters,
without the production root action or class-map code. For every target class
representative and source irreducible it computes the defining induced
character conjugation sum directly. This independently checks the complete
induced vectors for both genuinely nonreflection examples.

`test/weyl-word-fusion.test.ts` checks failed Coxeter relations, nontrivial
kernels with faithful generator orders, explicit kernel averaging and exact
Frobenius reciprocity. It includes m=4 and m=6 dihedral branches, native split
D labels, transported frames, products, rank zero and invalid/bounded inputs.
The source S₁₀ diagonal in S₂₀ has image order 10!, and its restricted standard
character is 2 standard + trivial, checked on every native source class by
the independent fixed-point formula. No source or ambient elements are scanned.

A verified inverse-word model on A₁³² computes individual class fibers and
entrywise induction beyond the dense array limit with a zero class-sum
allowance. Wrong inverses and mutable nested inputs are checked explicitly.
Existing root branching and normalizer tests cover the shared implementations.

`npm run test:weyl-word-fusion-package` verifies installed declarations,
both old root and new word contracts, the kernel adjoint and ESM loading.
Its lightweight production-bundle checks follow the actual initial and cold
chunk closures, exclude unrelated providers and retain the existing core
bundle budget. The [guide](weyl-word-fusion.md) has executable installed examples.

## Reflection-subgroup normalizer checks

`test/weyl-normalizers-reference.test.ts` reuses all 21 exact ordinary
normalizer and quotient orders in the pinned `twistings.json` inventory,
including B₂ nonparabolics, D₄, F₄/D₄ and E₆/D₄. For split parents it
compares the actual ordered preferred root actions, independently of the
choice of generators produced by the new algorithm. Twisted fixtures
supply only their underlying ordinary normalizer orders here.

Independent full root-set stabilizers verify small cases in A₃, G₂ and F₄.
F₄ also compares the complete six-element based complement generated by
the returned generators. These checks use actual permutations, without
identifying conjugacy classes by colliding invariants.

`test/weyl-normalizers.test.ts` checks exact split products and quotient
homomorphisms, nonfaithful diagram actions, arbitrary transported positive
systems including negative simple images, original word frames and both
native split D labels under the actual B/D fork involution.
It tests empty/full subgroups, rank zero, products, rejected outside words,
input snapshots and separate object/work bounds.

Large structural tests use an A₁₉ pair of A₉ blocks, an A₁₉ parabolic
complement of order 10!, and the B₁₂ short-root A₁¹² subgroup with quotient
S₁₂. Its returned transposition graph is connected, independently proving
the full symmetric action. An affine-diagram D₈ in E₈ gives a normalizer
through 135 conjugate subsystems; no E₈ elements are enumerated.
These exact structural checks are distinguished from the pinned source
normalizer fixtures, without increasing default computation budgets.

`npm run test:weyl-normalizers-package` checks installed root, Hecke and
Weyl exports, public declarations and quotient actions. A separate ESM
load-hook consumer verifies lazy construction without loading character
providers, matrix catalogs, Green functions or ordinary selectors.
The [guide](weyl-normalizers.md) contains executable installed examples.

## Preferred Weyl extension checks

- `test/weyl-coset-preferred.test.ts` checks all ordinary A rows in ranks
  2, 3 and 5, all preferred 2D rows and coset classes in ranks 4–6,
  both exchanged D split constituents, and a degree-23760 D12 trace.
  The 2D data reuse the pinned-source signed-character recursion;
  this comparison is not an independent character algorithm.
- `test/weyl-coset-triality.test.ts` compares all 49 ordered preferred
  3D4 values and native ordinary restriction indices from the pinned source.
  Every value is independently traced from the constructed F4 matrix
  model as well. Weighted orthogonality is a consistency check.
  The actual four-dimensional root action anchors the orientation;
  inverse triality is checked on inverse words.
- `test/weyl-coset-models.test.ts` checks every stable row of A3 and
  three based D4 actions: generator involutions, braids, Phi order,
  the exact intertwining equation, ordinary ordered character certification
  and matrix-derived coset traces.
- `test/weyl-coset-geometry.test.ts` compares all exterior powers of the
  actual D4/D5 reflection matrices, using Newton identities instead of
  signed-character recursions or source tables. It also checks all three
  D4 involutions with the actual reflection action.
- `test/weyl-coset-products.test.ts` checks descent of scalars with
  nontrivial return action, rank zero, D2/D3, transported D4 frames,
  central-lattice action and all 25 E6 native a-value signs.
  The E6 reflection trace is anchored to the actual root action.
- `test/package-weyl.ts` exercises the installed root, Hecke and Weyl
  entries and the sparse triality model. The lightweight installed ESM
  budget check retains ordinary family isolation.

The [guide](weyl-cosets.md) gives exact action and normalization conventions.
The preferred-extension tests concern ordinary representations; generic
Hecke coset traces remain separate.

## Finite-sum Hecke inversion

`test/hecke-sum-inverse.test.ts` checks exact Laurent inverses and nonunits.
`HeckeInverseReference.ts` reads the unchanged pinned
`hecke-standard-basis.json` data, verifies its source inventory and multiplies
coefficient vectors using its literal full product tables. It calls neither
production Hecke multiplication nor the new inverse.

Eight complete cases cover A₂ equal/zero/rational roots, unequal B₂/G₂,
four-root and Laurent B₂, and A₃. Their noncommuting elements
`N=(T_s−a_s) X (T_s−b_s)` satisfy N²=0 by the quadratic relation.
The tests verify that equality against the literal source products and compare
the algorithm's output with the exact inverse `(1+uN)^(-1)=1−uN`.
Both product orders are checked through the independent tables.
A₂ and four-root B₂ also test products with a nontrivial monomial norm.
These are symbolic coefficient equalities, not polynomial fits at sampled q.

Further cases check repeated nonunit roots, nilpotent zero roots, rational
units, zero divisors and a nonzero nonunit determinant. The explicit
`(T+2)(q+1−T)=q+2` identity distinguishes generic rational-function inversion
from the Laurent-ring contract. A constant exact specialization provides a
separate rational-unit example.

An unequal B₃ quadratic-derived inverse checks full support at order 48;
it is not presented as a new complete upstream B₃ inverse fixture.
An A₂ edge inside E₈ exercises support reduction at allowance six, while
full E₈ support is rejected before enumeration. Reordered B₂ generators,
interleaved products, rank zero, zero allowances on the existing single-term
path, and finite-work exhaustion exercise public contracts. None requires a
large ambient-group scan or new Julia execution.

`npm run test:hecke-inverse-package` checks root, Hecke and algebra exports,
public options/types, exact two-sided identities and the retained synchronous
method. Its load-hook consumer proves that single-term use leaves the finite
module unloaded and that sum inversion loads no character or representation data.
Targeted production ESM checks follow initial and finite-call static chunk
closures, preserve the existing named algebra and group-metadata budgets,
and exclude unrelated providers from the actual cold-load responses.
The [guide](hecke-inversion.md) supplies executable installed examples and
the precise mathematical/ring/resource domain.

## Asymptotic Hecke checks

`test/hecke-asymptotic.test.ts` compares all 756 ordered products of
A₂, A₃ and G₂ with an independent application of the pinned Chevie.jl
Alvis formula, including the inverse output labels. Reference a-values
come from literal C′ regular matrices, not from the production maximum
or a cell-character estimate.

The reference adapter reuses the committed exact
`hecke-kl-basis.json`, `hecke-cells.json` and
`hecke-standard-basis.json` fixtures under `test/fixtures/oracles/`.
Their existing pinned revision, source digests and coefficient schemas
are retained. Standard products with two independent parameter variables
are specialized formally to v² for the equal-parameter comparison;
no numeric q samples are used.

The tests also check associativity on every A₂/G₂ basis triple, units
on all three groups, the C/C′ leading-sign difference, a scaled normalized
variable and independently scaled product components. A cell block's
central unit is checked on its members. Invalid parents, nonintegral
scalars, noncertified higher-rank unequal weights and the finite product
budget are rejected.

Native G₂ a/A arrays and both ordered virtual-character vectors at a
simple reflection are literal anchors from `weylg2.jl:18` and
`KL.jl:1040–1100`. Further exact cases cover unequal B₂ Schur endpoints,
both split D₄ labels, Schur tensor endpoints, rank zero and one indexed
coefficient in a product with 2⁶⁰ rows, without enumerating that group.
These are source comparisons and structural checks, not new Julia
execution or independent verification of every supported large group.

`test/hecke-asymptotic-unequal.test.ts` additionally compares all 768
ordered products in the seven committed unequal B₂/G₂ KL/action cases,
plus all 64 equal B₂ products. The independent adapter multiplies literal
C′ expansions in the literal regular generator matrices before extracting
the exact maximum. It does not apply the equal-parameter Alvis algorithm
to unequal weights or call the production KL implementation.

For each strict chamber and generator orientation,
`DihedralAsymptoticReference.ts` uses the closed dihedral C′ formulas
of Lusztig §§7.3–7.6 with separate u=v^small and d=v^(large−small).
Every output support has a dominating exponent pair. The tests verify
that certificate over both indeterminates before any specialization,
establishing all positive weights in the chamber. Additional one-variable
formal substitutions check the public implementation, including weights
100 and 101. These are exact Laurent comparisons, not sampled q values.

The unequal tests check signed full and cell units, central block
projections, every B₂/G₂ basis associativity triple at weights [2,1],
and all products in an unequal B₂/equal A₁ tensor. Independent normalized
character traces use reflection eigenvalues and Cayley–Hamilton; their
Schur elements come from character orthogonality. All native a/A values,
least Schur coefficients and both vectors on every reduced group word
are checked in the eight selected cases, in standard and normalized
realizations. Explicit G₂ checks preserve the cubic determinant-root
preference and its ordered row changes. Interleaved product frames and
the sign-tensor identity A_w(E)=ca_w(E tensor sign) are tested exactly.

`test/hecke-asymptotic-cells.test.ts` verifies the certified cell-minimum
method against the independent exhaustive rank-two maxima. A zero product
allowance still permits a-values and signed units. Tests check P8 zeros
both within and between blocks, the opposite orientations of the two
signed projections, cache reuse and the shared parabolic allowance.
The existing complete A₂/A₃/G₂ and unequal product references remain in place.

`test/hecke-asymptotic-f4.test.ts` compares all 25 native rows with Geck's
corrected Table 1 at (1,1), (1,2), (2,3), (1,3) and reversed weights.
It checks a-values and least Schur coefficients directly; A-values use
sign duality. Diagram-reversal and sign permutations are fixed by full
ordinary character vectors. Selected parabolic leading products use the
independent B₂ chamber formulas and P12. Simple-reflection virtual vectors
use exact ordinary reflection multiplicities.

For each of the four displayed pairs the test computes all three cell
partitions and the signed unit on the 1152-word axis with a zero product
allowance. Its independent reference starts from the pinned
[`F4-unequal` table](#f₄-hecke-character-tables). It substitutes the formal
parameters v^(2a), v^(2b) and uses the [word trace equations](#asymptotic-characters-and-representations)
to extract the signed leading trace for each native character on each
of the 140 involutions. Geck's Lemma 3.7 with Table 1
recovers all distinguished labels and signs without a C′ expansion.

The [signed projection argument](hecke-asymptotic.md#full-f₄-cells)
then predicts all 25 ordinary class values of each of the 388 left-cell
quotients across the four cases. Direct traces of the sign-dual quotient
columns at v=1 agree. Grouping by two-sided index recovers the character
families of Geck's Table 2 with regular multiplicities. The tests check
the a-value of every member, each block unit, and strict inequalities
along the two-sided quotient order. They check both global unit actions
on a vector with every word present and the distinguished coefficients
of two full-support products t\_(w⁻¹) t_w per weight pair by P3/P5/P13.
No full multiplication table or external word numbering is assumed.

`npm run test:hecke-asymptotic-package` checks the installed root, Hecke
and dedicated entries, exact arithmetic, public declarations, a/A rows
and native virtual vectors. A Node ESM load-hook consumer checks that the
narrow entry and type-A/G₂ character requests leave unrelated family data
and matrix providers unloaded. The [guide](hecke-asymptotic.md) supplies
executable package examples and precise parameter/resource domains.

## Lusztig homomorphism checks

`test/hecke-lusztig-homomorphism.test.ts` checks the revised Lusztig
Theorem 18.9 normalization against full independent h-coefficients,
not only against the homomorphism law. The reference adapter uses the
same committed pinned `hecke-kl-basis.json`, `hecke-cells.json` and
`hecke-standard-basis.json` data described above. Their revision,
digests and exact coefficient schemas are unchanged.

The adapter multiplies literal C′ expansions in the literal regular
generator actions. It scans all those products to derive a-values and
uses the literal identity coordinates for the signed distinguished
involutions. It then applies the published n_d/a-filtered formula.
Production images instead use distinguished columns in sign-dual cell
quotients, with a-values and units from cell minima. Thus the image
comparison does not reuse the production projection or its a-value algorithm.

Every dagger-basis image is checked in A₂, unequal B₂ at (1,2) and (2,1),
and unequal G₂ at (1,2) and (1,3): 46 ordered images in total.
All 452 ordered products in these cases compare the multiplication of
target images with the independent full source h-coefficients.
All 24 A₃ dagger images and four nontrivial standard-basis products
add rank-three checks. These are exact Laurent coefficient equalities,
without new Julia execution or sampled numerical parameters.

The ordered rank-one anchors separately fix the dagger convention in
standard and normalized realizations. Other checks retain negative B₂
unit coefficients, all native C/C′/D/D′ conversions, rational Laurent
linearity, the bar involution, a renamed variable, transported generators,
tensor products with independent component weights and rank zero.
Written T-products are distinguished from reduced group labels.
The tests reject a foreign parent or coefficient variable and check
the full-parent order allowance independently of J's leading-product budget.
An A₂ simple-generator image has a nonzero full-support coefficient,
so a proper-parabolic map cannot replace it.

The cell representation checks retain the existing matrix and character
comparisons while testing the additive sparse column API. The installed
`test:hecke-asymptotic-package` consumer checks public types and images
through root, Hecke and narrow entries; its load-hook consumer verifies
that importing the new factory does not load cell engines or catalogs.
The installed F₄ consumer checks the negative (2,1,2) term, the
length-four braid, a quadratic relation and the longest dagger image.
The [guide](hecke-lusztig-map.md) gives the certified domain and the separate
computational bounds.

The [F₄ cell comparisons](#asymptotic-hecke-checks) and the full map tests
share each ambient cell index. `test/fixtures/F4LusztigReference.ts`
computes leading traces from the pinned two-variable table using the
published a-values. To trace an image, it keeps words whose left cell
also contains the inverse word. All other words lie between distinct
orthogonal distinguished idempotents and have trace zero by cyclicity.
Applying these linear forms to all 25 ordered class images recovers the
entire generic character table, checked coefficient by coefficient at
each of (1,1), (1,2), (2,3) and (1,3). These 2500 comparisons use the
same generic source for leading traces and expected values. The map and
its J product code use no character data.

Additional tests multiply the Laurent target images to check each
quadratic and braid relation. P15 compares generator multiplication
at a chosen column of each left cell against the simple action projected
from the parent. Other checks cover the full-support (0,2,1,2,3) product,
the two longest symmetrizers and the change to a reversed, normalized
F₄ frame on the (1,2) wall. The rank-two tests also check every projected
C′ column against pinned regular products in A₂ and unequal B₂ and G₂.
No dense F₄ rational J solve enters these tests.

## Asymptotic characters and representations

`test/hecke-asymptotic-modules.test.ts` anchors the complete four-row,
ten-word nontrivial G₂ block printed in pinned `KL.jl:1130–1175`.
It retains the exact ordered rows and word labels. Rank-one weight-two
checks fix the signed dagger normalization without relying on a parity
coincidence between Coxeter length and character a-value.

Four further cases use unequal B₂ at (2,1), G₂ at (1,2) and (1,3),
and the normalized G₂ (1,2) realization. The independent adapter transforms
the literal pinned C′ expansions by dagger and pairs them with the
reflection-eigenvalue/Cayley–Hamilton character reference. All 256 based
character entries are checked independently of the production leading
T-trace extraction. Across all rows these cases make 2,912 matrix-product
comparisons against independently computed full leading coefficients.
Signed units, character orthogonality and least Schur coefficients are
checked exactly. Generic pullbacks along phi are compared as formal Laurent
polynomials with the actual indexed source model traces.

Two degree-three A₃ rows are checked on every based element and all
ordinary values, with eight selected products against independent leading
coefficients. A nontrivial B₃ row checks every based trace and ordinary
value with J's product allowance set to zero. These tests check the
left-ideal factorization and the orientation of the action.

For F₄, `test/fixtures/F4LusztigReference.ts` anchors each minimum-length
lift in its ordinary class at the pinned generic entry. It propagates
the trace equations for `T_s T_y` and `T_y T_s` on the whole word axis.
Neighbours sy and ys of equal length have equal traces. If x is the
longer neighbour and z the shorter, the quadratic relation gives
`tr(T_x) = (q_s−1) tr(T_y) + q_s tr(T_z)`. Each strict recurrence lowers
length. The test checks that propagation reaches every word. It shifts
each row by Geck's a-value and extracts the coefficient at L(w) with
the ordinary length sign. This calculation shares the group labels
and literal source data with the table. It uses no production cocenter
reduction, KL coefficients or indexed matrices.

`test/fixtures/F4JReference.ts` compares those integers with both
`table.value` and the diagonal sum of public model columns, as well as
the trace from the rank-one factors. There are 115,200 comparisons per
path across 25 rows, 1152 labels and (1,1), (1,2), (2,3), (1,3).
All models are built with zero J product allowance. Each one is checked
on the signed unit and on all four specialized generator images in the
native basis. For every x and s, with B_x the matrix of t_x, the test
checks the matrix equation

`M_s B_x = B_x − sum_z h'_(s,x,z)(1) B_z`

using the original C′ columns restricted to the left cell of x. These
460,800 equations and the signed unit imply multiplicativity because
phi_1 is onto. A separate J parent checks selected products of a
non-projection with its inverse label. There is no global pair scan.
The degree-16 row tests repeated constituents at equal weights and
a native entry 1/3 on the (1,2) wall. Reversing the frame and using
normalized generators preserves the transported entry and the signed
trace −1 on the indicated degree-two row.

Native G₂ degree-two specialization permutations are checked in both
normalizations and the two cubic orientations. The source root is retained
before specialization, rather than inferred after the determinants become
equal. Rank zero, independent tensor weights, interleaved generators and a
renamed Laurent variable are covered. Laurent scalar inputs and wrong-parent,
word and source-index errors exercise the public entry points. The separate
linear-system allowance is tested on both native degree and cell size
while character access remains available. The default F₄ parent-order
rejection occurs before global cells are requested.

Installed tests use root, Hecke and narrow exports with the declared public
types, including the F₄ degree-16 model and the negative projection sign.
A load-hook consumer verifies that J character access leaves the cyclic
solver and model adapter unloaded until a representation is selected. The guide's
examples run against an installed package. Reference source digests are
unchanged; no new Julia execution, q fitting or exhaustive higher-rank scan
is involved.

## Generic Hecke coset checks

`test/hecke-coset-source.test.ts` compares every one of the 625
ordered ²E₆ values with the literal v-polynomials from pinned Chevie.jl
`a0a6890387c924be4e12cf6857c9ede87456be10`. It checks class words,
row labels and all preferred a-signs as well. The negative root is
checked on a selected column for every row. These are exact symbolic
coefficient comparisons with independently stored source expressions,
not fresh Julia execution or a claim of a second literature oracle.

Regenerate or check this fixture with:

```sh
npm run data:hecke-cosets -- --source <pinned-checkout> --check
```

The extractor verifies the revision and SHA-256 digests of both
`weyl2e6.jl` and `weyle6.jl`; it accepts only literal polynomial
vectors and reuses the ordinary E₆ source parser.
The runtime table does not import this fixture.

The same test compares all native ²D₄ values with the existing separately
exported Julia B4 oracle at the exact required special-node parameter
Q=1, leaving the chain parameter q symbolic. All ²D₄/²D₅ entries
are also compared with the B restriction recursion; those latter checks
verify plumbing and ordering rather than supply an independent oracle.

`test/hecke-coset-classical.test.ts` checks the three literal ordered
²A₂ rows on both roots, a nonmonomial common factor, independent
physical roots in different cycles, the even full-twist normalization
at Q=−1, and polynomial ²D specializations with zero or repeated roots.
`test/hecke-coset-models.test.ts` checks every stable A3 row and every
native D4 row for the standard and an alternate fork transposition:
quadratic and braid relations, the diagram intertwining relation,
Phi's finite order, all native matrix-derived coset traces, ordinary
specialization and underlying character certificates. It also covers
a transported D₄ frame, unequal B2 parameters in a swapped cycle,
opposition returns, rank zero, bigint axes and a high-rank degree
outside the safe matrix-dimension range.

The ²E₆ source test separately compares actual sparse matrices of
degrees 6 and 20 on selected columns and checks all generator/Phi
relations in degree 6. These are matrix-derived diagonal sums, not
table-backed `traceCoset` shortcuts. A B2 example distinguishes
generic T-word traces on ordinary-conjugate group words and checks
the reduction budget.

`npm run test:hecke-cosets-package` exercises the installed root,
Hecke and dedicated coset entries, declaration contracts, a source
²E₆ value and sparse intertwiners. A separate Node ESM load-hook
consumer proves that importing the factory and evaluating classical
²A/²D traces do not load representation dispatchers, graph catalogs
or exceptional polynomial payloads. This is an import-isolation check;
it does not remeasure browser bundle sizes.

### Generic triality checks

`test/hecke-coset-triality.test.ts` compares all 49 ordered generic
triality values with the pinned source trace polynomials, then derives
every native trace from the seven actual sparse matrix models. It
checks quadratic and braid relations, the diagram intertwining relation,
Phi³=1, the underlying ordinary character labels, both directions
of triality and a reordered frame. Ordinary specialization is compared
with the separately constructed preferred rational Weyl extensions.

The exact two-root homogeneity check leaves a,b independent. The
matrix-root checks use both signs of r with a=(u+1)², b=−w² and
r=±(u+1)w, so nonmonomial roots remain symbolic. Zero-parameter
specializations (0,0), (0,−1) and (1,0) retain polynomial matrices
without an irreducibility assertion. A two-component cycle with
triality return checks a sparse 64-dimensional tensor action and
its order-six intertwiner, without allocating dense matrices.
Written nonminimal T-products are checked separately against sparse
matrix traces.

Reproduce or compare the source data with:

```sh
npm run data:hecke-triality -- /path/to/pinned/Chevie.jl
```

The optional `--write` regenerates the two lazy source-data modules and
`test/fixtures/hecke-coset-triality-source.json`. The extractor verifies
the revision and `weyl3d4.jl` digest first. These comparisons distinguish
a source-derived table from matrix-derived traces and algebra relations;
they are not new Julia execution or an additional published oracle.

The installed ESM test also evaluates a generic triality entry and
asserts that its matrix payload, representation dispatcher, W-graphs
and unrelated E₆–E₈ providers remain unloaded. Constructing the native
ordinary triality axes still reuses the existing ordinary F₄ data.
Requesting `model()` explicitly loads the actual triality matrices.

## Native Weyl coset table checks

- `test/weyl-coset-axes.test.ts` compares every preferred and odd-cycle D
  parameter through rank eight with the literal native filters. Rank-24
  endpoint and middle lookups exercise counting/unranking without a catalog.
- `test/weyl-coset-table.test.ts` checks native 2A words and values, all
  preferred 2D values in ranks 4–6, triality's seven restriction indices
  and ordered values, native parameter round trips, conjugate recognition,
  class mass and exact rational coset orthogonality, including 2E6.
- `test/fixtures/CosetConjugacy.ts` constructs actual W-conjugacy orbits
  in a coset from complete root permutations. It uses neither native
  signatures nor character values and is bounded to Weyl order 1152.
  `test/weyl-coset-powers.test.ts` compares every element in the selected
  A2, A3 and D4 cosets, including both triality directions. Direct integral
  reflection matrices independently check actual element orders and class
  powers, including negative and 31-digit exponents.
- The same power tests retain extra central action, rank zero and a
  fork-transported component cycle whose square has opposite split D
  labels in its two factors. They distinguish the target coset from an
  endomap of the source classes.
- `test/weyl-coset-transport.test.ts` transports native character and
  class labels simultaneously. It checks every native E6 column against
  the independent reflection action, 60-factor indices above 2^53,
  rank-24 D entries and the identified D2/D3 presentations.

`npm run data:weyl-cosets -- --source <checkout> --check` verifies the
pinned revision, both exact source hashes and generated native E6/triality
metadata. Extraction from the pinned source is a source comparison,
not an independent table oracle. Matrix and conjugacy-orbit comparisons
provide separate controls. No large Weyl group is enumerated.
