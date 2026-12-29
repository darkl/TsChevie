# Coverage inventory

Use the tables below to select a family, isogeny, characteristic and scalar
domain for a computation. The [class metadata matrix](unipotent-data.md#coverage-matrix)
tracks geometric classes, character records and ICC data separately by form.
See [oracle methodology](oracles.md) for exact coefficient comparisons, pinned
sources and fixture regeneration.

Use the [ordinary value matrix](ordinary-coverage.md) to compare public
entry points and the [classical reference](#remaining-classical-ordinary-character-scope)
to identify the input marks for each group, or start with a
[symbolic row and class](#select-a-row-and-class-before-choosing-the-field).

- [Linear and unitary groups](type-a-character-values.md#coverage) and [intermediate central quotients](central-descent.md#intermediate-type-a-groups)
- [Symplectic mixed classes](unipotent-mixed-values.md) and [orthogonal characters](#ordinary-orthogonal-characters)
- [Orthogonal similitudes](orthogonal-similitudes.md#ordinary-rows-on-all-components) and [characteristic-two outer tori](outer-orthogonal-traces.md#signed-outer-tori-on-mixed-classes)
- [Spin row](spin-character-catalog.md) and [class catalogs](spin-class-catalog.md), [packets and regular embeddings](spin-assembly.md) and [half-spin extensions](half-spin.md)
- [Triality Jordan series](triality-character-values.md) and [central transport](central-descent.md#triality-with-a-central-torus)
- [Split G₂](g2-character-values.md), [Ree ²G₂](ree-g2.md), [split F₄ ordinary families](f4-semisimple.md#ordinary-character-values) and [Ree ²F₄](ree-f4.md)
- E₆ and ²E₆ in [odd characteristic](e6-odd.md) and characteristic two ([adjoint](e6-adjoint-even.md), [central forms](e6-cubic-even.md))
- [E₇ in characteristic two](e7-even.md) on both integral lattices
- [Odd E₇](e7-odd.md) in four forms, including ordered comparisons
- E₈ on intrinsically marked classes in [characteristic two](e8-even.md) and [odd characteristic](e8-odd.md)

The [higher-rank principal ICC check](icc.md#higher-rank-principal-checks) compares
ten complete exact tables across split and unitary A, B/C and split and twisted D.
All ten agree with the reference, including the central-isogeny metadata.

## Hecke arithmetic, C′ basis and cells

`HeckeAlgebra` and `HeckeElement` provide exact standard-basis multiplication
for all finite crystallographic `Coxeter` inputs. Ordered quadratic-root pairs
support independent unequal parameters and rational multivariate Laurent
coefficients. Defining relations, singular specializations, transported root
frames and lazy E₈ calculations have independent regressions. Pinned exact
multiplication oracles cover A₁/A₂/B₂/G₂/A₃ and selected B₃ products. See the
[Hecke guide](hecke.md) for conventions.

`KazhdanLusztigBasis` adds a lazy, rank-general bar involution and C′ basis for
explicit positive integral one-variable weights compatible with the odd braid
edges. Both standard `(v^(2L),-1)` and normalized `(v^L,-v^(-L))` parameter
pairs are supported. Complete C′/bar coefficient oracles cover A₁/A₂/A₃ and
B₂/G₂/B₃, with equal and unequal weights, including weight-wall regressions.
`KazhdanLusztigCells` computes left, right and two-sided cells and their exact
preorders, uniformly across these positive-weight finite Coxeter inputs.
Complete generator-action and preorder oracles cover 15 weight cases across
A₁/A₂/A₃/B₂/G₂/B₃ in both realizations. Equal-parameter partitions additionally
match native `left_cells`; unequal partitions use the pinned native C′ products.
Independent controls include inversion, A₃ tableau sizes and a 64-element
commuting product. The complete enumeration uses the existing configurable
`allwords` budget.

The [KL polynomial and conversion API](hecke-kl.md) gives exact ordinary
P(y,w), normalized unequal-weight coefficients, C/C′/D/D′ bases and sparse
triangular conversions. Single-standard-term inversion retains its
explicit Laurent-unit domain.
The canonical trace and inverse-word dual accessor specify the exact
trace-duality normalization, including non-involution labels.

The [left-cell quotient](hecke-cells.md) provides ordered matrices,
element and written-word traces, and certified generic character
decompositions in either normalization. The sign-dual convention is
explicit. All within-cell matrix blocks are compared against the pinned
simple actions. Independent checks include the unequal B₂ regular trace,
the G₂ reflection labels, interleaved factors and the empty diagram.
The [W-graph interface](hecke-wgraphs.md) supplies all equal-parameter
F₄, E₆, E₇ and E₈ graphs, independent of cell enumeration.

[`heckeRepresentation`](hecke-representations.md) selects these graphs,
arbitrary-rank type-A Specht modules, [B/C bipartition modules](hecke-bipartitions.md),
[D constituents](hecke-even-signed.md), the unit and their tensor products.
The [direct formulas](hecke-explicit.md) add all G₂ and F₄ rows. The
degree-two G₂ models need a splitting root. All 25 F₄ models are
polynomial in the four ordered roots. Every character entry for these
models is traced from the action and compared to the ordered table.
It preserves the ambient generator frame and independent root choices.
[`spechtRepresentation`](hecke-representations.md#the-polynomial-specht-action),
[`bipartitionRepresentation`](hecke-bipartitions.md) and
[`evenSignedRepresentation`](hecke-even-signed.md) also accept shapes
directly. The [type A](oracles.md#indexed-hecke-models),
[B/C](oracles.md#indexed-b-and-c-models) and [D](oracles.md#indexed-d-models)
checks compare matrix traces
with pinned class values. The [W-graph checks](oracles.md#w-graph-checks)
distinguish matrix calculations from certified E₈ table entries.

`HeckeCharacterTable` and `heckeCharacterTable` supply arbitrary-rank type-A
character tables with partition labels and CHEVIE minimal class representatives,
preserving ordered roots `(a,b)`. Exact fixtures cover A₁–A₆ and A₉ with default
q, general two-variable roots, normalized Laurent roots, rational coefficients,
zero and group-algebra specializations: 13 cases, 2,355 entries. The direct
native q=0 call has a recorded cancellation discrepancy; its generic polynomial
specialization is checked separately. Independent controls verify hook-length
dimensions, ordinary row orthogonality, homogeneity, root swapping, root-frame
transport and lazy A₁₉ metadata. The trivial group is included. See the [normalization guide](hecke.md#type-a-character-tables).

The type-B provider supplies arbitrary-rank B/C character tables with native
bipartition labels, very-good minimal class words and independent ordered root
pairs on the special node and chain. Fifteen exact fixtures compare all 7,121
entries (15,857 nonzero Laurent terms): B₂–B₆ unequal parameters, equal and
four-variable roots, Laurent/rational/polynomial roots, zero specializations,
group algebra and a C₃ control. Independent B₂ representation, B₄ ordinary
orthogonality, separate-root homogeneity, reordered frames and lazy B₁₅ metadata
are checked. See the
[normalization guide](hecke.md#type-b-unequal-parameter-character-tables).

The type-D provider supplies arbitrary-rank irreducible Dₙ character tables
(n ≥ 4), reusing B restriction and the type-A split correction. Unordered
bipartitions retain both split characters and all-even positive split classes
with native `+`/`-` labels and indices. Fourteen exact fixtures through D₈
compare 17,763 values and 49,260 terms: default, general two-root, Laurent,
rational, polynomial, repeated-root, zero and group-algebra controls. The four
direct q=0 split-entry discrepancies are retained separately from exact generic
specialization. Independent controls pin the two parabolic orientations,
general-root split differences, zero second roots, reordered D₆ frames and
lazy D₁₀ metadata. D₃ uses the A₃ provider and D₂ uses the A₁ × A₁
[product table](hecke-products.md). See the [D guide](hecke.md#type-d-character-tables).

G₂ character tables retain all six exceptional rows and native class labels,
with independent reflection parameters over an exact splitting Laurent ring.
The root-product hint preserves CHEVIE's equal/cubic conventions; changing its
remaining sign exchanges only the two-dimensional rows. Fourteen fixtures
compare 504 class entries (696 terms) and 1,008 complete basis-word traces
(1,566 terms), including general ordered roots, rational/normalized parameters,
explicit polynomial roots, zero, repeated-root and group specializations.
Independent matrix quadratic/braid checks, ordinary orthogonality, root-frame
transport and separate-generator homogeneity pass. For bare independent
parameters, 32 entries are available in the base ring. The other four
need a determinant-product square root, available with squared variables.
See the [G₂ guide](hecke.md#g₂-character-tables).

F₄ character tables retain all 25 native rows and class columns in the paired
long,long,short,short frame. Fourteen exact tables compare 8,750 entries and
13,539 terms, including independent unsquared parameters, general ordered
roots, normalized/rational roots, polynomial inputs, four zero-root boundaries,
the all-zero specialization, repeated roots and the group table. Nine rows
also satisfy separate polynomial matrix checks for all quadratic/braid
relations. Paired-frame transport, exact ordinary orthogonality, homogeneous
scaling and lazy immutable matrices are checked. These traces use the existing
rational coefficient ring without a splitting extension. See the [F₄ guide](hecke-f4.md).

`schurElements(H)` and the aligned character-table Schur methods use the
standard symmetrizing trace `tau(T_w)=delta(w,1)`. Type A uses the quantum-hook
product; B/C uses generalized hooks of its bipartition and the sorted union of
its parts. Type D reuses the B product at special parameter 1, halved for
unsplit rows and retained in full on each split constituent. These formulas
are rank-general for nonzero Laurent-monomial quadratic roots,
with cached single-row and vector access independent of the character matrix.
A fixtures reach A₉; B/C has 14 vectors covering B₂–B₆ and C₃, 226 exact
Schur elements and 10,080 nonzero Laurent terms. Complete small-rank traces,
Q=q=1 group-algebra values, root scaling/swapping, reordered frames and lazy
A₁₉/B₁₅ controls are checked. Eleven D fixtures through D₈ compare 325 Schur
elements and 6,195 terms, plus 576 complete D₄ basis words with 7,488 character
traces. Split labels, group-algebra dimensions, common-root scaling, reordered
frames and lazy D₁₂/D₁₅ controls are checked. Native zero sentinels are retained separately from
exact generic specializations. See the [Schur guide](hecke-schur.md).

G₂ Schur elements use the same paired-root labels and splitting-root convention
as the character table. Thirteen exact vectors compare 78 elements and 478
Laurent terms, including unequal, cubic, four-root, normalized, rational,
root-hint, repeated-root and group cases. Five linked native trace cases check
the standard trace on all twelve basis elements and on the public class words.
Exact zeros, selected-row laziness, independent scaling and reversed frames
are checked. All roots must be nonzero Laurent units; selected linear rows
can compute before a two-dimensional splitting root is needed. See the
[G₂ Schur guide](hecke-schur.md#g₂-root-choices-and-dihedral-products).

F₄ Schur elements retain all 25 native degree/b-invariant/prime labels and
independent long/short ordered roots. Nine cyclotomic factor models give exact
rational Laurent polynomials at nonzero Laurent-monomial roots. Thirteen full
vectors compare 325 elements and 11,772 nonzero terms, covering independent,
swapped, weighted, four-root, normalized, rational, reversed-root, repeated-root
and group specializations. Exact denominator certificates verify the canonical
trace against the separate character table. Weighted Weyl enumeration checks
the four linear rows; group dimensions, paired-frame transport and independent
lazy caches are checked. See the [F₄ Schur guide](hecke-schur.md#f₄-ordered-root-factor-models).

### E₆ Hecke provider and remaining API inventory

The [E₆ provider](hecke-e6.md) adds all 625 generic trace entries and all
25 aligned standard-trace Schur elements. The exact source comparison is
a literal-array extraction at the pinned Chevie.jl revision, with source
digests and no Julia expression execution. Independent tests establish
Weyl orthogonality, exterior-power traces, class-word lengths and orders,
reflection multiplicities and the standard-trace identity symbolically.

The [API inventory](chevie-parity.md) records the remaining Hecke, KL,
cell and general table operations. It distinguishes those tasks from the
completed finite reductive ordinary evaluator on its documented domains.

### E₇ Hecke provider

The [E₇ provider](hecke-e7.md) adds all 3,600 generic trace entries and 60
aligned Schur elements, retaining the native ordered words and labels.
The choice r²=−ab affects 18 entries in the two degree-512 rows. All other
entries are available individually over the base ring. Tests compare all
coefficients in both branches and verify homogeneity, reflection traces,
Weyl orthogonality, exterior powers, actual word lengths and element
orders, and the focused installed-package API.

### E₈ Hecke provider

The [E₈ provider](hecke-e8.md) supplies all 12,544 generic traces on the
ordered native class lifts and all 112 standard-trace Schur elements.
The four degree-4096 rows have 96 entries requiring r²=−ab. Exact tests
cover both signs in independent Laurent variables and both zero-root
boundaries. The ordered specialization agrees with an independent
reflection-ring construction of the Weyl characters. Tests verify the
reflection and longest-element formulas row by row and the symbolic
standard-trace identity on every class word.

All 112 W-graphs admit sparse columns and matrix-derived word traces.
Each generic irreducible is [certified on eight lifts](hecke-wgraphs.md#certifying-an-e₈-character),
with the remaining 104 character entries taken from the ordered table.

### Direct products of Hecke and Weyl tables

[Product tables](hecke-products.md) cover disconnected finite crystallographic
diagrams, including repeated factors, interleaved generators, unequal
parameters and independent splitting choices. Generic traces and Schur
elements multiply, as do ordinary Weyl values at (1,−1). Exact tests include
both orthogonalities for B₂ × G₂, a two-variable standard-trace identity
for A₂ × A₁, ordered split D rows, and individual entries beyond the
JavaScript array limit. Single-entry operations still require each connected
factor's metadata. Full arrays require enough memory for the requested axes.

## Full unitary class catalog

[`unitaryClassTypes`](mixed-classes.md#full-unitary-jordan-families) covers the full
Uₙ vector form for every positive n and either characteristic. It counts
Jordan families, individual classes and centralizers over symbolic q. Tests
compare the count polynomials through n = 9, sum the class equation through
n = 7 and check finite rational classes through U₄.

[Symbolic torus formulas](symbolic-deligne-lusztig.md#full-unitary-torus-sums)
cover every Jordan profile in the full unitary catalog. Exact tests compare
all nine entries of each stored GL₃ and U₃ Green table after substitution
of q² and q³ respectively, with all torus-point arguments. Independent
finite-field comparisons with the embedded evaluator reach U₆. The
[U₈ regression](symbolic-deligne-lusztig.md#two-allocations-on-one-unitary-torus)
checks six ordered arguments, both Green coefficients and the exact
value 2240 − 3584i at q = 3.

## Split special linear class catalog

[`specialLinearClassTypes`](mixed-classes.md#regular-special-linear-families)
covers regular semisimple SLₙ(q) for every positive n in either characteristic.
It gives the symbolic product of field norms, multiplicities by profile,
total counts, centralizer orders, class sizes and representatives in the
original lattice. Independent factorization of squarefree polynomials checks
every profile through n = 6 at q = 2, 3, 5. Symbolic profile sums agree
through n = 9.

The [all-class scope](mixed-classes.md#special-linear-jordan-families)
adds arbitrary Jordan profiles, relative determinant labels, class sizes
and centralizer orders. Independent assignments of actual orbits and
centralizer determinant images check every profile through n = 6 at
q = 2, 3, 4, 5. Symbolic totals and class equations agree through n = 8.
The SL₆ degree-one and degree-two example checks the change in splitting
at fixed determinant inventory over q = 7 and 4.

Both scopes support [symbolic torus sums](symbolic-deligne-lusztig.md#special-linear-torus-sums)
in the supplied SL lattice. Tests compare all five ordinary SL₄ Green rows
with the Chevie.jl rational columns at q = 2, 3, 5 and the (2,3) torus
in SL₅(3) with direct rational-class evaluation. The mixed SL₆ example
checks 12 marked arguments, both labels at q = 7 and invariance under a
determinant twist. Intermediate SL quotient catalogs remain open.

## Projective linear class catalog

[`projectiveLinearClassTypes`](mixed-classes.md#regular-projective-linear-families)
covers regular semisimple split PGLₙ in either characteristic. It quotients
the existing GL primary profiles by the common base-field scalar action
and retains the exact rational scalar stabilizer. Marked spectra include
the full geometric cyclic stabilizer, its Frobenius power and the embedded
connected-centralizer torus in the original projective lattice.

Independent polynomial enumeration checks every profile and rational scalar
stratum for n ≤ 6 at q = 2, 3, 4, 5 and n ≤ 4 at q = 7. Exact coefficient
tests cover the conditional count polynomials and individual class sizes.
Composite C₄ and C₆ controls check component descent. The PGL₃ controls retain
the three F₄ rational classes with centralizer orders 27, 63, 63 and the
F₂ class with geometric C₃ and rational centralizer order 3.

| Scope                                 | Status                                 |
| ------------------------------------- | -------------------------------------- |
| Regular semisimple PGL class catalog  | Rank-general scalar-orbit construction |
| Mixed PGL Jordan catalog              | Rank-general decorated scalar quotient |
| Symbolic PGL torus-character formulas | Rank-general projection of GL matches  |

The [all-class scope](mixed-classes.md#projective-jordan-families) includes
arbitrary Jordan partitions with their exact decoration-preserving stabilizer.
It retains the larger semisimple scalar group separately when marking a class.
The connected semisimple centralizer preserves the original projective lattice
and Frobenius permutations between equal factors.

Independent rational Jordan enumeration checks every primary/scalar stratum,
centralizer order and full class equation for n ≤ 6 at q = 2, 3 and n ≤ 5
at q = 4, 5. Exact coefficient regressions cover the broken C₂ symmetry in
PGL₄ and a C₃ semisimple symmetry broken by unipotent partitions in PGL₆.
A quadratic primary with partition (2) checks Frobenius exchange between
the two rank-one connected-centralizer factors.

Both scopes provide [exact projective torus formulas](symbolic-deligne-lusztig.md#projective-linear-torus-sums).
Tests compare symbolic coefficients and original-lattice arguments for mixed
PGL₄ and PGL₆, including decorated scalar stabilizers and unequal component
weights. Scalar-trivial GL characters give an independent normalization
control at q = 3 and 5. Split/nonsplit PGL₂ involutions retain distinct
rational labels, and changed integral frames preserve character values.

## Projective unitary class catalog

[`projectiveUnitaryClassTypes`](mixed-classes.md#regular-projective-unitary-families)
constructs regular and [mixed PGUₙ(q) families](mixed-classes.md#projective-unitary-jordan-families) in the native adjoint
unitary datum, including its low-rank forms. Its scalar group has order
q+1 and Frobenius acts by −q on the geometric cyclic component group.
The original paired lattice and full embedded torus action are retained.

| Scope                                 | Status                                     |
| ------------------------------------- | ------------------------------------------ |
| Regular semisimple PGU catalog        | Rank-general norm-one scalar quotient      |
| Mixed PGU Jordan catalog              | Rank-general decorated norm-one quotient   |
| Symbolic PGU torus-character formulas | Rank-general projection of unitary matches |

Independent inverse-Frobenius spectra check every regular and mixed
primary/scalar stratum and centralizer for n ≤ 6 at q=2,3 and n ≤ 5
at q=4,5. The mixed class sizes sum to the full group order in all 22 cases.
Exact regressions retain PGU₃(2)'s three regular labels and centralizers
27, 9, 9, and distinguish the C₄ component action at q=3 and q=5.
Mixed PGU₄ and PGU₆ regressions distinguish semisimple scalar symmetries
from the subgroup preserving Jordan partitions. Repeated quadratic and cubic
primaries test the exact linear and unitary return maps. Lattice and
paired-root changes check the full embedded Frobenius.
The conditional count polynomials are compared coefficient by coefficient;
routine tests use the committed independent oracles without Julia.

Both scopes provide [symbolic PGU torus sums](symbolic-deligne-lusztig.md#projective-unitary-torus-sums).
Exact regressions cover unequal U₂ Green weights, a scalar-stabilized mixed
class, six U₈ allocations, and rational PGU₂/PGU₃ labels. The complete stored
GL₃(q²) and U₃(q³) Green fixtures check all nine polynomial entries of each
return block through PGU₆ and PGU₉, including their marked phase arguments.
Scalar-trivial U characters check the quotient normalization independently.
Changed integral/root frames preserve values; torus misses, impossible
scalar strata and theta cancellation have separate tests.

## Special unitary class catalog

[`specialUnitaryClassTypes`](mixed-classes.md#regular-special-unitary-families)
covers regular semisimple SUₙ(q) for every positive n in either characteristic.
It supplies exact counts by profile and in total, symbolic determinant and
period conditions, centralizer orders and representatives in the supplied
lattice. Independent orbit counts check every profile through n = 6 at
q = 2, 3, 4, 5. Symbolic profile sums check the total through n = 9.

The [all-class scope](mixed-classes.md#special-unitary-jordan-families)
adds arbitrary Jordan partitions, the determinant-one U count, relative
SU labels, individual class sizes and centralizer orders. The tests compare
every profile with finite orbit assignments and centralizer determinant
images through n = 6 at q = 2, 3, 4, 5. Symbolic counts and class equations
agree through n = 8. The point returned for a mixed class represents its
semisimple part.

Both scopes support [symbolic torus sums](symbolic-deligne-lusztig.md#special-unitary-torus-sums)
in the supplied SU lattice. Tests check all five ordinary SU₄ Green rows
against the labeled Chevie.jl columns at q = 2, 3, 4, 5, the embedded
(2,3) torus in SU₅(3), and the two relative labels of a mixed SU₆(3)
class. The SU₄ period-two example separates a determinant obstruction,
an empty intersection and character cancellation. Central quotient
catalogs remain open.

## Ordinary orthogonal characters

The [orthogonal character evaluator](orthogonal-character-values.md) supports
odd-characteristic vector SO groups in split B and both D forms. It accepts GL/unitary
factors, positive cores, spinor twists and both fixed dual spaces together. Every unipotent core row is included. The evaluator adds the localized
Fourier terms to its torus projection and retains the rational Witt,
component and orientation labels. The [normalization proof](orthogonal-character-values.md#localizing-the-other-fourier-columns)
states the large-field comparison and the base-change inputs for all odd q.

Tests include fixed-subspace counts, SO₃ against S₅ at q=5, the two
regular negative-space labels in SO₅, both Witt forms of SO₈ and a
defect-five SO₁₃ coefficient. Spinor-norm twists preserve the rational
labels and keep their quadratic powers symbolic. In even SO an
isolated negative dual plane is supported when no positive fixed dual
space is present, using its prescribed quadratic torus character.
Mixed parabolic counts check this route through rank four in both
Witt forms. [Ordered even SO constituents](orthogonal-character-values.md#choosing-an-individual-even-so-constituent)
use the full two-symbol Fourier expansion. Tests cover the mixed SO₆
difference, both relative forks in SO₈ and nonsplit SO₁₀ local-system
transport. In [odd SO](orthogonal-character-values.md#choosing-both-dual-eigenspaces-in-odd-so)
two independent symplectic labels determine one row. Tests check
the mixed SO₇ rational signs, free SO₉ determinant arguments and
the two orders of a defect-four contribution on SO₁₇.

At [even q](orthogonal-character-values.md#odd-so-in-characteristic-two),
odd SO transports every supplied class and ordinary row in the supported
Sp domain through the polar quotient. The public marks retain rational
Sp labels and expose the extra radical line in the natural Jordan partition.
Exact ordinary-table checks cover all SO₅(2) rows and classes and
a mixed section of SO₇(2).

Both [even SO vector forms](#characteristic-two-even-so-class-translation)
also support rational Jordan classes and ordinary values at even q. The
[coverage matrix](orthogonal-character-values.md#coverage-of-supplied-labels-and-classes)
lists the public character labels, class parameters and enumeration options.

The [variant evaluator](orthogonal-character-values.md#orthogonal-variants-with-a-direct-so-reduction)
adds odd-dimensional O and GO at odd q by their scalar factors. At even q it
transports compatible Spin, adjoint, half-spin and connected central-torus data
through certified finite-group identifications, preserving the original lattice
and Frobenius. For odd-q adjoint groups, use the
[projective routes](orthogonal-similitudes.md#projective-orthogonal-values-at-odd-q)
with rational similitude lifts.

For full even-dimensional O, the
[outer-component evaluator](outer-orthogonal-traces.md#domain-and-ordering) handles
every supplied ordinary row in both characteristics. At even q the
[signed torus expression](outer-orthogonal-traces.md#signed-outer-tori-on-mixed-classes)
evaluates individual principal traces. The
[extension matrix](outer-orthogonal-traces.md#ordered-extensions-in-characteristic-two)
also uses higher odd defects, on marked unipotent and mixed classes in both forms.

[Even-dimensional GO/GSO scalar transport](orthogonal-similitudes.md)
uses the existing SO/O values in both Witt forms. At even q every multiplier
has a unique scalar root. At odd q the domain is the square-multiplier
subgroup, with a typed parity condition ensuring central-character descent.
The supplied class is the normalized isometry h in g=c\*h. The O extension
order is preserved under scalar transport.

At odd q, [full connected GSO](orthogonal-similitudes.md#full-connected-gso-at-odd-q)
uses `gsoCharacterExpression` on both multiplier classes. It retains the two
ambient orientations and the orthogonal return mark over the quadratic
extension. For [full GO and rational PGO](orthogonal-similitudes.md#ordinary-rows-on-all-components)
use `goCharacterExpression` and `pgoCharacterExpression`. These evaluate
ordinary extensions and both types of graph pairs on proper and improper
classes of either multiplier type. [Construct the labels over an SO row](orthogonal-similitudes.md#constructing-the-labels-over-an-so-row)
with `goCharacterParameters`, including the PGO multiplier solutions.
[GO and PGO class catalogs](orthogonal-similitudes.md#go-and-pgo-class-families)
give symbolic families, rational marks, field conditions, scalar fibres,
class sizes and multiplicities on all four components in both forms.
Use `goClassTypes` on the vector datum or `pgoClassTypes` on the adjoint datum.
[`goClass`](orthogonal-similitudes.md#constructing-a-go-class) accepts either multiplier type.
`goSquareClass` lifts marked regular and Jordan SO parameters and odd-field
outer O classes. [`goNonsquareClass`](orthogonal-similitudes.md#constructing-a-nonsquare-go-class) infers
the component, return rank and even return form from the signed primaries.
[Outer GO](orthogonal-similitudes.md#nonsquare-outer-go)
uses `goNonsquareOuterCharacterExpression` with
[`row: 'unipotent'`](orthogonal-similitudes.md#general-unipotent-rows) for all
graph-invariant unipotent GSO rows and their multiplier twists on arbitrary
supplied rational Jordan classes, in both Witt forms at every odd q.
Its canonical polar rows `polar-r`
and `polar-s` also cover arbitrary supplied rational Jordan classes on
the nonsquare outer component in vector rank at least three,
with the extension order fixed by the singular-line permutation action.
Their [Alvis–Curtis partners](orthogonal-polar-duality.md), selected by
`polar-r-dual` and `polar-s-dual`, have canonical extensions fixed as
summands of trivial-line Steinberg induction on the same class domain.
The [weighted-line row](orthogonal-similitudes.md#weighted-singular-line-characters)
adds canonical induction from the line stabilizer, with a nontrivial
line character and an independent multiplier character. Quadratic line
characters are included as GSO irreducible labels. Its quotient fibres
are trivial, Steinberg, either ordered polar row, or either
[ordered polar dual](orthogonal-line-polar.md#dual-polar-quotient-fibres).
The polar and dual polar quotient families require ambient vector rank
at least four and use full Jordan line branching.

At odd q, [projective orthogonal scalar quotients](orthogonal-similitudes.md#projective-orthogonal-values-at-odd-q)
cover full rational adjoint PSO in both Witt forms through GSO, with a
typed scalar-triviality condition. The rational images of SO and O have
separate entry points and order-two central conditions. Evaluation retains
supplied rational labels. Full PGO on the nonsquare outer component inherits
all graph-invariant GSO rows and the weighted-line selectors of the
GO source, with the same ordered extensions and rational return marks.
The [odd-height exchange theorem](orthogonal-outer-exchange.md) fixes the
general unipotent normalization. The [ordinary transport proof](orthogonal-outer-ordinary.md)
classifies the graph stabilizers and determines the ordered outer values
with a second fixed symbol, free GL/U primaries and spinor phases.

[Faithful Spin, half-spin and GSpin values](faithful-spin.md) retain the
covering sign in the torus pairing in odd characteristic. Outside the
exceptional dual eigenspaces, a logarithm and partitions determine the
torus expansion. A [marked dual centralizer](faithful-spin.md#marking-the-connected-centralizer)
also covers exceptional spaces given the connected torus list and principal
multiplicities. The [orbit norm test](classical-theory/faithful-uniform.md)
distinguishes individual rows, multiplicity-free sums and proper uniform
projections. A connected rational unipotent label suffices for mixed
values wherever the centralizer has ordinary Green rows.

For irreducible rational parabolic products with factorwise quadratic
self-twist, [signed induction](signed-spin-induction.md) evaluates
the ordered difference on Ω or Spin in odd characteristic. It uses
ordinary GL Green coefficients, marked flag completions and the
ordered trace of the residual factor. The
[starting pairs](signed-spin-induction.md#starting-pairs-in-dimensions-three-to-six)
in dimensions three through six supply that trace for both covering
signs, with individual values on the marked SL, SU and Sp models.
[Exchanged eigenvalue pairs](paired-spin.md) allow arbitrary compatible
partitions on free four-sets in dimensions $4m$ of plus type and
$4m+1$, with linear or unitary returns. A
[self-opposite slot](domino-spin.md) with $x^2=-\mu$ and minimal
2-core can accompany any such exchanged slots, including in dimension
$4m+3$. The pinned Fourier order gives both individual values.
For a pure square multiplier and two orthogonal factors,
[orthogonal graph pairs](graph-spin.md) give all four ordered values
in split dimension $4r$. The common symbol can have any even defect.
Both dual Witt signs and relative forks are included.
[Mixed exceptional slots](mixed-spin.md) combine the two fixed spaces with the self-opposite pair
and exchanged four-sets in B for both covering characters and in D for square multiplier.
[Nonsquare orthogonal returns](orthogonal-spin-return.md) give ordered
values at every compatible even defect. Equal rows include the
ordinary pair sum and both nonlifting extensions. Unequal rows
match each ordinary sum to its signed difference and use the
four-row total on the half-spin image.
[Marked spectra](spin-assembly.md) combine individual Spin values, standard GSpin rows,
central twists and the regular embedding. On the [half-spin quotient](half-spin.md),
empty cores and higher staircases with exchanged factors have ordered values
on both rational cosets. For square multiplier the
[matching orthogonal forks](half-spin.md#matching-orthogonal-forks)
allow an optional order-four slot of even size and additional exchanged factors.
[Exchanged symplectic spaces](quadratic-spin.md) at $x^2=\mu$ and
nonsquare $\mu$ give both ordered rows for defect-one symbols and
[one-row cuspidal symbols](quadratic-spin.md#the-pure-cuspidal-pair) on a pure return.
For the other pure higher-defect symbols, [signed cycles](quadratic-spin.md#higher-defect-cycles)
give the insertion coefficients and the inverse Fourier expansion.
The [local Green ratios](quadratic-spin.md#marked-local-green-ratios)
use the supplied tuple and flag signs at every relative rank. The ordinary sum includes all odd
defects and nonuniform labels.
[Marked local Spin Green functions](spin-local-green.md) cover two-space
flags with a residual three- or six-space and line flags with a residual
four-space. The relative rank is arbitrary. The local values include the
regular correction and the supplied transport of the Levi mark.

[Type-A ordinary character values](type-a-character-values.md) use full
dual-primary GL/GU labels, exact symmetric-group torus transforms and shared
Green factors. Scalar-trivial pullbacks cover full PGL and PGU. Supplied
SL/SU rows with trivial determinant self-stabilizer evaluate directly.
For splitting restrictions, `orderedConstituent` takes the complete
self-twist action, row index and class-origin mark and computes individual
SL/PSL or SU/PSU values through smaller GL or GU expressions at every q.
The SU ordering uses the regular datum and Hermitian cut specified in the
[unitary trace guide](unitary-clifford-traces.md). Central descent is checked
separately. SL/SU class-fibre metadata uses the same unipotent-part bijection
and retains labels under the central quotient. These APIs evaluate supplied
character and class labels within their explicit term budgets.

## Full Deligne–Lusztig class functions

[`evenOrthogonalClassTypes`](symbolic-deligne-lusztig.md#regular-even-orthogonal-class-families)
covers both even SO vector forms in odd characteristic. The regular
default supports symbolic torus matching in the original lattice, with
count polynomials through rank eight, rational centralizers in both forms
of SO₄(3) and SO₆(3), and a reordered D₄ frame as checks.

The [Jordan catalog](symbolic-deligne-lusztig.md#even-orthogonal-jordan-families)
adds semisimple and all-class scopes for counting, lookup and symbolic torus matching. It records
the two Witt forms on occupied ±1 spaces, joint connected labels, SO
orientations, multiplicities and full centralizer orders. Exact tests check
both count polynomials through rank six, the four SO₈ fixed-space sign
strata and the class equations in ranks two through four at q = 3 and 5.
In both Witt forms the formulas recover all ordinary Green rows on
unipotent classes of SO₄ and SO₈ and the regular formulas on every SO₆
torus. The split SO₈(3) tests compare both orientations on the two positive
two-cycle embeddings with the finite-field evaluator. Nonsplit fixtures
check the exchanged SO₄ factors and distinct rational labels.

[`oddOrthogonalClassTypes`](symbolic-deligne-lusztig.md#odd-orthogonal-jordan-families)
covers split SO(2n+1) in odd characteristic on the integral vector lattice,
including reordered root frames and identity Frobenius cosets. The regular
default and the `semisimple` and `all` scopes provide exact multiplicities,
centralizer orders and signed-cycle expressions. The Jordan scopes record
rational Witt forms, connected SO labels and very-even fusion.
Tests check regular count polynomials through rank eight and full counts
through rank five. In SO₅ and SO₇ the class sizes sum to the group order over
F₃ and F₅. In SO₇(3) all tori are checked against the finite-field evaluator
for semisimple part of order one or two. The [catalog formula](symbolic-deligne-lusztig.md#existence-and-vanishing-in-so₅)
checks cover variable reciprocal planes with regular SO₃ and both subregular
SO₅ labels, very-even fusion, and mixed GL and unitary blocks. Field checks
use all tori in SO₅(5) and SO₇(5) for the selected planes. Spin lattices and
characteristic two are outside this catalog.

`projectiveSymplecticClassTypes` covers arbitrary-rank split PGSp, using
`rootdatum('psp',2*n)`, in odd characteristic and characteristic two. The default
is regular semisimple; `{ scope: 'all' }` adds mixed Jordan profiles, exact
rational self-dual labels and decorated scalar stabilizers. Both retain the
original adjoint lattice and the full rational group, including both odd
multiplier square classes. Mixed centralizer orders use the common GSp
similitude orbit once. Independent small-field checks include all S₄/S₆ classes,
rank-one PGL₂ parity, rank-three class-size sums and a rank-four pair exchange
broken by rational Witt labels. Both scopes provide marked adjoint rational
representatives, retaining the semisimple point, connected Frobenius and exact
Jordan/rational-label decorations. Mixed records distinguish the full
semisimple scalar group from its decoration-preserving rational image. Both catalog scopes provide `expression`, projecting
exact GSp matches into the original adjoint torus lattice, combining equal points
once and retaining all Green contributions and component weights. Tests compare scalar-trivial GSp characters, nonsquare
multipliers, stabilized lifts, return cycles and transported root frames. Mixed
formulas retain the GL/U Jordan partitions, exact rational Sp-label tuples,
q^d return fields and the single common similitude orbit. Their rational keys
use the decoration-preserving scalar subgroup. See the [catalog guide](projective-symplectic-classes.md).

`symplecticClassTypes` supplies a lazy q-free primary catalog for arbitrary-rank
split Sp/GSp in characteristic two and odd characteristic, with exact
multiplicities per fixed multiplier, trace-orbit keys and parameters for the existing symbolic evaluator.
It retains common GSp similitude fusion, exact rooted Sp component labels and
quadratic return fields. Independent full counts include GSp₆ per square/nonsquare
multiplier: 93/45 at q=3 and 257/165 at q=5, plus ranks four/five. Exact trace-pool
coefficients and independent quotient-field tests cover degrees one through four;
a rank-twenty prefix verifies laziness. Characteristic-two full count polynomials
agree with the independent class-number generating function through rank six;
Sp/GSp₄ and Sp/GSp₆ parameters replay complete ordinary Green rows. The unique
multiplier square root and exact characteristic-two rational labels remain
symbolic. Concrete representatives, individual class sizes, other isogenies and
ambient twists are further layers.
See the [catalog API and verification](symbolic-deligne-lusztig.md#q-free-symplectic-primary-catalogs).

The `regular-cycles` overload supports regular semisimple classes in certified
split Sp₂ₙ/GSp₂ₙ lattices at any rank. Positive length-d cycles use F\_(q^d);
negative cycles retain N\_(2d/d)=μ. Exact cycle matching preserves every θ term,
the original torus lattice and n² separate regularity conditions. Rank-three
formal fixtures and independent characteristic-polynomial counts cover all signed
types in ranks one through three at q=2,3,5, including nonsquare GSp multipliers.
Rank-ten tests verify direct matching with no full Weyl-group enumeration.
See [regular signed cycles](symbolic-deligne-lusztig.md#regular-symplectic-signed-cycles).
The [semisimple-cycle extension](symbolic-deligne-lusztig.md#repeated-non-self-dual-symplectic-cycles)
supports arbitrary multiplicities of cycles of non-self-dual eigenvalues in the same
split Sp/GSp lattices. It groups equal orbits into GL or unitary rational
centralizer blocks, allocates compatible torus cycles by sign parity and emits
each point once with its exact Green coefficient. Each block accepts an arbitrary
Jordan `unipotentPartition`, defaulting to identity. Shared GL/unitary factors
apply the return twist before substituting q^d. Committed Julia coefficients
verify nonidentity partitions in rank-three and rank-four blocks, extension
degree two, independent products and allocation-dependent coefficients; C₂
regular-unipotent charts provide an additional regression. Identity multiplicity
twelve remains lazy, with no full Weyl or Green-table enumeration.
[Self-dual blocks](symbolic-deligne-lusztig.md#self-dual-symplectic-blocks)
add Sp₂r(q) factors and exchanged Sp₂r(q²) factors, with exact rational
unipotent labels. Complete ordinary Green rows and rational columns for Sp₄/Sp₆
are compared coefficientwise in odd/even characteristic. Odd-characteristic
exchanged blocks also cover both q² return-field ranks. GSp retains the single simultaneous similitude orbit,
including distinct labels with equal values and a rank-three unequal-value
contrast. Independent eigenspace labels, mixed GL/U factors and transported
root frames remain checked; scalar Sp₆(2) gives the flag count 2835.
Remaining gaps are other central isogenies, nonidentity ambient Frobenius,
and a general embedded connected-centralizer datum in this symbolic cycle API.

The constrained rank-two overload of `deligneLusztigExpression` covers certified Sp₄
and GSp₄ lattices with split ambient Frobenius. Shared symbolic-element records
retain containing fields and prescribed quadratic norms. The provider supports
regular split spectra, the mixed J₂ ⊕ (−I₂) stratum, and the hyperbolic quadratic
stratum with free, prescribed-norm, base-field, outside-field a²=μ and scalar data.
Complete formal formulas compare exact sparse coefficients, θ arguments and
separate equality/inequality class conditions. Later
phase checks cover both Sp rational regular-A₁ labels, the coupled GSp torus,
the q=2 norm boundary, both regular rational labels of the exchanged A₁ factors,
and transported paired roots/integral bases. Scalar-times-unipotent coefficients
reuse the complete recorded ordinary Green row: seven odd-characteristic Sp₄
labels, five odd-characteristic GSp₄ labels and six characteristic-two labels
for each form. The identity coefficient 1−q⁴ is characteristic-independent.
Other isogenies, nonregular strata in higher ranks and further non-scalar
unipotent strata remain coverage gaps. The regular quartic chart
retains N\_(4/2)(a)=μ and four coefficient-one θ terms, with all six pairwise
Frobenius inequalities separate. Both torus orientations and isogeny forms
have exact formal assertions, q=2,3,4,5 phase checks, collision rejection and
transported-root regressions. Shorter quartic orbits retain the same intermediate
norm and add explicit class relations. Scalar data give one term of signed degree
(q²−1)² and every recorded ambient unipotent column. The odd outside-field
GSp₄ branch gives two distinct terms of coefficient 1−q², or 1 at either regular
rational unipotent label. Both orientations have full coefficient and phase checks.
The double-negative torus retains two quadratic norm constraints with a common
multiplier. Disjoint norm pairs give eight coefficient-one terms; a repeated
nonfixed pair gives four terms of coefficient 1−q, or 1 at regular unipotence.
The same repeated class has two terms of coefficient q+1 or 1 on the positive
two-cycle. Exact empty intersections, invalid class assignments and θ cancellation
are checked separately, including the q=3 nonsquare-multiplier existence control.
The fixed/nonfixed norm-pair parameter retains b²=μ and a²≠μ. Its four
double-negative terms have coefficients 1−q or one; the mixed torus has two
q+1 or one terms. Both rational regular Sp₄ labels and the GSp₄ multiplier-one
control agree with the independent field-nine sum. Distinct self-dual a,−a
in odd characteristic retain an embedded two-A₁ centralizer and exact rational
labels: nine for split Sp₄, five for split GSp₄ and three for the Frobenius-exchanged
GSp₄ form. Rooted partitions select identity/regular factors, including the two
SO₄ supports with the same orthogonal partition. The exchanged factor cycle
uses q²+1 or 1−q², with both regular rational labels retained. All five torus
types have complete symbolic and later q=3,5,9 comparisons for this stratum.
The variable regular split/norm stratum keeps one base-field pair and one
quadratic prescribed-norm pair; only its four mixed-torus matches survive.
The fixed/split stratum has four split-torus matches with A₁ coefficient q+1
and two mixed-torus matches with coefficient 1−q, or one at regular unipotence.
All other torus intersections are exactly empty. Complete symbolic fixtures,
transported frames and q=4,5,7 phase checks retain their class conditions;
q=3 checks distinguish empty Sp₄ strata from nonsquare-multiplier GSp₄ classes.
See the
[constrained formula guide](symbolic-symplectic.md).

`deligneLusztigExpression` supplies q-free formulas on named primary strata of
certified split GLₙ lattices. It retains exact Green coefficients, individual
θ arguments, Frobenius conjugates, determinant norm maps and separate
class-existence conditions. The eight complete GL₂ formulas are compared
coefficientwise with independent stable-line/cuspidal formulas; 48 later
specializations at q=3,4,5 agree with the exact mixed evaluator, including
nontrivial characters. Supplemental checks cover the GL₃ torus orientations,
transported lattices, a GL₄ extension-field coefficient and trivial-character
coefficient sums through dimension four. See the
[symbolic formula guide](symbolic-deligne-lusztig.md).

`deligneLusztigCharacter` computes R_T^GLₙ(1) on every rational Jordan type,
including semisimple and mixed classes, for certified natural split GL lattices
and explicit identity cosets. The implementation is rank-general. Exact
Chevie.jl-derived coefficient fixtures cover complete type catalogs in dimensions
1–5 and selected mixed classes in dimensions 6 and 8, with every torus partition
in each dimension. Class mass and weighted scalar products supply independent
small-field controls. The [class-function guide](deligne-lusztig.md) records
indexing, symbolic cardinalities and the semisimple/torus-character dependencies
for broader class-type catalogs.

`deligneLusztigMixedValue` evaluates an integral torus character on a given
rational mixed class by exact point/component matching and ordinary Green
terms. Nonempty cases use the split B/C signed-cycle provider, type-A return
factors in certified Frobenius cycles, products, saturated-root connected central
extensions and arbitrary root-free centralizers; certified empty intersections
return zero directly. Twenty-four
independent exact cases cover PGL₄(F₃/F₅) component transport and normalization,
PGL₃(F₄) C₃ components, GL₂ spectra and central classes, and GL₁/U₁ nonreal
characters. Sixteen further complete PGL₄(F₃/F₅) cases verify nonempty factor-permuted
centralizers and ratio-character cancellation. Longer A₁ cycles, exchanged A₂
frames, a coupled PGL₆ three-cycle and native PSO⁻/SO⁻/Spin⁻ D₂ columns have
regression controls. Forty-two independent symplectic flag cases check Sp₄
transvections and their central multiples in split tori at q=3,5,9 and
nonsplit reflection tori at q=3,5, both rational labels, nontrivial central
characters, and split Sp₆ controls at q=3,5. Exact coefficients precede numeric specialization.
The B/C row operation is rank-general. Corrected Srinivasan and Shinoda
ordinary-table recomposition remains a reference gap. Independent type-A
cycles support split and unitary returns. Coupled central-torus quotients
require a split return. See the
[mixed-value guide](deligne-lusztig.md#exact-values-on-a-rational-mixed-class).

## Direct products

Certified products compose the available factor class, character, Green, value
and ICC APIs. Seven whole split symbolic oracle cases and one unitary factor
control compare exact coefficients, both column modes and all ICC blocks.
Mixed Sp₄ products cover nonprincipal series; additional checks cover Ree×SL₂,
field descent, integral basis changes, coupled SO₄ blocks, and rejection of
uncertified coupled quotients. Certified independent factor cycles use return
providers over q^d, with complete labeled A₁/A₂ regression tables and original
geometric class/ICC indices. The [product guide](products.md) records the precise
certificate, indices and whole-oracle metadata/normalization gaps.

Explicit product Levi inputs retain supported rational factors, including
PSO₄⁻×SL₂, Spin₄⁻×SL₂ and SO₄⁻×SL₂. Twelve complete exact maps and their
adjoints check the supplied two-root D₂ orbit, its lattices and full Frobenius.
See the [product Levi oracle inventory](oracles.md#product-levi-maps).

## Levi character maps

Certified reducible ordinary ambient groups tensor supported factor induction
and adjoint restriction maps, retaining the original embedded Levi lattices,
full Frobenius, nested parameters and row labels. Exact whole-product fixtures
cover split, unitary, order-two D and both triality orientations, nonprincipal
series, nonsplit rational Levis, three factors and central/basis controls.
The [product Levi scope](harish-chandra.md#reducible-ambient-groups) distinguishes
integral products and their certified Frobenius orbits from indecomposable coupled quotients.

Certified independent factor cycles have both Levi induction APIs and their
adjoints through one return provider per orbit over q^d. Exact whole-coset
fixtures check A₁/A₂ cycles, graph-return orientations, length three, mixed
fixed factors, Sp₄ rational degrees and coupled SO₄ factors. The
[orbit construction](harish-chandra.md#frobenius-orbits-of-independent-factors)
records labels, representative character blocks and full lattice/Frobenius retention.
Class, standalone-character, Green/value and ICC product coverage follows its
separate factor-preserving certificate above.

Split SO₄ has standard and rational Levi induction with exact adjoint
restriction on its coupled central quotient. Both GL₂ maximal Levis, every
torus type and the full group retain their actual paired lattices and full
root-fixed Frobenius. Exact native fixtures cover seven paired/central frames
and independent Spin₄/PSO₄ controls. The [SO₄ Levi guide](harish-chandra.md#split-so₄-coupled-quotient)
records labels and the character-model composition.

Odd-characteristic twisted D₂ now has both Levi induction APIs and their
adjoints across SO₄⁻/PSO₄⁻/Spin₄⁻ and compatible central extensions. The whole
root orbit and torus use the general D kernels in native orbit-A₁ order. All
rational torus twists retain their actual full Frobenius, including order four;
single-root subsets are nonnormalizing. Exact native fixtures cover 30 frames,
seven forms, 300 valid maps and 300 rejected subsets. The
[twisted-D₂ Levi guide](harish-chandra.md#twisted-d₂-rational-levis) records
isogeny, root-cycle and central-action conventions.

Split type-A standard Levis have exact rank-general induction and adjoint
restriction, with original isogeny lattices and root frames retained. Sixteen
complete symbolic coefficient fixtures cover GL, SL, PGL, an intermediate
quotient and a central extension; independent checks include multiplicities,
transitivity and held-out Pieri. Lusztig induction extends this to arbitrary
Frobenius cycles of equal blocks in split type A, with signed coefficients and
actual integral Levi cosets. Twenty-one complete exact fixtures cover torus and
non-torus rational Levis through GL₁₀, central isogenies and reordered roots;
independent controls include split-Levi agreement, direct power-sum calculations
and a degree-12 Levi. Unitary ambient groups use the same rank-general kernel
with preferred-extension signs and split/unitary rational factors. Twenty-six
full fixtures through U₉ cover HC and nonsplit Lusztig maps for U, SU, PSU,
intermediate quotients and reordered roots; independent controls include
Hermitian flags and a held-out U₁₀ Levi with its U₆ cuspidal source.

Split B/C standard-Levi maps use the shared Schur rule on relative
bipartitions, including nonprincipal series. Twenty-three complete fixtures
through rank seven cover SO/PSO/Spin and Sp/PSp/CSp, with exact ordinary Weyl
principal controls for the paired C₂ frame. Independent checks include split
flags, the published Sp₆ cuspidal row and a held-out rank-eight Levi.
Rational B/C Levis use signed block cycles and the source/target Fourier
families, with GL_m(q^d), U_m(q^d) and an initial classical factor. Forty-eight
complete exact fixtures through rank seven cover nonsplit tori, non-torus
Levis, all six isogeny forms, preferred comparison phases and paired-root
transport. Independent controls include both Sp₄ elliptic torus rows, direct
power-sum inner products, agreement with every split-Levi fixture and a
held-out rank-eight elliptic torus. The original lattices and full ambient
central Frobenius remain on both adjoint maps.
Split D standard-Levi maps use exact Weyl class induction for the principal
series and the shared signed-Schur rule for cuspidal series. Sixty-two complete
fixtures through D₈ cover SO/PSO/Spin, both half-spin orientations, CSO/gpin
controls, both end-node Levis, degenerate pairs, D₂/D₃ source boundaries and
explicit native-to-public root-frame transport. Independent checks include
the D₆ spin-end restriction and a held-out D₉ cuspidal Levi. Source models
index characters while the actual integral Levi and full central Frobenius
are retained on the map. Rational D Levis extend the same Weyl class kernel
to cosets and reuse signed Schur/Adams and Fourier assembly for nonprincipal
series. Fifty-three full coefficient fixtures through D₈ cover nonsplit tori,
SO/Spin and both half-spin frames, twisted classical sources, D₂/D₃ boundaries
and paired-root transport. Independent controls preserve the D₄ degenerate
torus differences and test a held-out D₉ torus; all 62 split-Levi fixtures agree.
Native standard GSpin and CHEVIE `gpin` Levi maps have separate exact
[central-lattice controls](oracles.md#gspin-and-gpin-levi-maps): split and graph-twisted
D₄/D₅/D₆, odd `gpin` B₃/B₄, both end-node Levis, nonprincipal sources and
central inversion. The 39 complete maps use explicit published standard-GSpin
root data and independently checked SO/PSO quotient coefficients.
Order-two D standard Levis use actual defect-2-mod-4 series and the shared
signed Schur kernel. In odd characteristic, 116 complete exact fixtures cover
SO⁻/Spin⁻/PSO⁻, compatible central-torus forms and D₄ half-spin involutions
through rank ten. Swapped ends, fixed and mixed Levis, the ²D₂/²D₃ source
identifications, full paired Frobenius and the first ²D₉ cuspidal source are
checked independently of Green/ICC construction.
Rational ²D Levis share the preferred Weyl-coset inner product, signed
Schur/Adams rule and Fourier assembly with split D. Ninety-two complete exact
fixtures through rank nine cover nonsplit tori, split/twisted classical sources,
mixed GL/U extension cycles and compatible SO/Spin/central/half-spin frames.
All 116 standard-parabolic maps agree with HC induction; independent torus
norm/degree and full central-Frobenius controls preserve the normalization.
Triality HC maps use the six actual G₂ principal characters. Forty-eight complete
exact cases cover `3D4`, `3D4sc` and `3gpin8`, both orientations, reordered roots,
the central-node and three-arm Levis, Borel and full-group boundaries. Both
cuspidals remain excluded from proper-Levi images; independent controls verify
Borel compatibility and complete central Frobenius. Rational triality Levis use
exact Weyl-coset inner products and the existing Fourier families: 170 complete
fixtures cover all seven tori, both nonsplit proper Levis, split/unitary A₂ and standard/full-group
boundaries, all three forms, both orientations and paired-root transport.
Independent root-determinant degree checks, all 48 HC agreements and a central
order-four Frobenius control verify normalization and full-lattice retention.
See the [API and oracle scope](harish-chandra.md).

## Implemented and verified

| Area                                | Public behavior                                                                                                                                                                                                            | Verification                                                                                                                                                                                                                                                                              |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Odd-characteristic twisted D₂       | Classes, standalone characters, Green, actual values and ICC on factor-interchanging SO₄⁻/PSO₄⁻/Spin₄⁻ and compatible central extensions; full input Frobenius retained                                                    | 54 complete native cases across seven forms, paired/root/central frames and q=3,5,9,25; full coefficients in both conventions, geometric Spin V4 descent, explicit oracle hc omission and direct adjoint value controls                                                                   |
| Split SO₄ coupled quotient          | Classes, standalone characters, Green, actual values and all ICC blocks in odd characteristic and characteristic two; paired lattices and root-fixed central Frobenius retained                                            | 24 complete exact native-label cases and four Spin₄/PSO₄ controls, both column modes, all P/L/Ω coefficients, independent central-descent and Jordan checks; odd twisted D₂ has the separate provider above                                                                               |
| Tori and explicit torus factors     | General torus data, including GL₁/U₁ and finite-order lattice Frobenius; singleton class/Springer metadata, Green and unipotent values equal to one, direct and product ICC                                                | 24 complete exact Julia cases across ranks, characteristics and Frobenius orders; both value-column modes and every product ICC block, with independent factor/whole checks                                                                                                               |
| Split F₄ class metadata             | Split F₄ in all characteristics, with generic good data at 0; named classes, component groups, Springer series, closures and field-aware rational labels, paired lattices and central tori                                 | Nine good and twelve bad-characteristic inputs; geometric/rational classes: 16/26 (good), 16/28 (p=3), 20/35 (p=2); complete Springer catalogs, component characters, weighted dimensions, paired frames and independent reflection controls                                              |
| Split F₄, good Green/ICC            | Good characteristic p > 3 or generic 0; 25 ordinary Green rows plus the F₄(a₃) S₄ sign series, both ICC blocks; paired integral frames and split central tori                                                              | Nine complete inputs, 18 ICC series, 29,304 polynomials/110,286 coefficients across both Green column conventions and P/L/omega; exact Lübeck cycle-type comparison of all 676 Green entries and 26 class sizes                                                                           |
| Split F₄, bad Green/ICC             | Defining characteristic 3 or 2; exact C₃/C₄ coefficients, all 4/7 Springer blocks, paired-root frames and split central tori                                                                                               | Twelve complete inputs, 66 ICC series, 47,580 polynomials/155,940 coefficients in both Green conventions and P/L/omega; independent ordinary Green comparisons of 700/875 entries, with explicit D₈ cycle alignment                                                                       |
| Split F₄ characters and good values | Standalone 37-character catalog in every characteristic; actual unipotent restrictions for p > 3 or generic 0, preserving all 26 rational columns and the nonuniform S₄ sign                                               | Six full character inputs: 222 records, 444 degree/fake polynomials and 2,724 coefficients; nine full actual-value inputs: 17,550 polynomials and 33,714 coefficients in both column conventions. Geck §§7.8–7.9/Table 7.1 independently fixes the positive q⁶ sign and five F₄[i] values |
| Split F₄, bad actual values         | All 37 actual rows in characteristic 3 or 2, with 28 or 35 rational columns, exact Q(ζ₃)/Q(i) coefficients and paired-frame transport                                                                                      | Twelve complete inputs, 28,350 polynomials/52,374 coefficients in both column conventions; independent characteristic-two electronic Marcelo–Shinoda comparison, all 111 regular Table 6.B entries and its Remark 4.5 reduction for the other 925, plus exact C₃/C₄ phase controls.       |
| Ree F₄ isogeny and classes          | Integral pullback at Q=2^(2m+1), exact full-group order, paired frames and stable class/closure/component descent                                                                                                          | Five Julia frames: 50 geometric records, 95 rational columns, 20 field branches and 35 bigint pullbacks through m=100; strict ordinary cosets, D₈ enumeration and independent parabolic fusion checks. See the oracle inventory for capability scope.                                     |
| Ree F₄ Springer and ordinary Green  | Seven stable Springer blocks, integral exceptional relative frames; eleven principal coset rows on nineteen rational classes at field size Q=2^(2m+1), exact Phi₈ half-powers in v=√Q                                      | Five complete paired inputs: 2,185 polynomials/7,960 coefficients in both column conventions, 55 symbolic determinants, identity flag count, all Q=2 centralizers and four field sizes                                                                                                    |
| Ree F₄ generalized Green and ICC    | All seven stable blocks, nineteen generalized rows and exact ICC transitions/pairings; Phi₈ coefficients and half-integral Q powers, both column conventions                                                               | Five paired inputs and 35 ICC blocks: 5,730 polynomials/13,780 exact coefficients; independent fake-degree Ω, coefficientwise PᵀLP=Ω, relative coset norms/determinants, genuine Suzuki √Q entries and four field controls                                                                |
| Ree F₄ standalone characters        | All 21 labels, exact cyclotomic half-power degrees/fakes, a/A, eigenvalues, actual/almost Harish–Chandra series and Fourier families                                                                                       | Five paired frames; complete coefficient and metadata comparison, Q=2,8,32,128 controls, and all 21 Q=2 degrees checked with GAP multiplicities, including both linear characters                                                                                                         |
| Ree F₄ actual values                | All 21 character rows on nineteen rational classes, exact cyclotomic half-powers and recorded almost-character comparison phases                                                                                           | Five complete paired inputs in both column conventions; four field controls, Himstedt Suzuki-phase identities and all 399 Q=2 restrictions certified against GAP under one shared class permutation                                                                                       |
| Split A class metadata              | Rank-general GL/PGL/SL, intermediate quotients and split-root central extensions, all characteristics; geometric and stable Springer series, dominance covers and field-aware cyclic rational labels                       | 92 inputs through degree 12, 1,815 geometric records, 230 formal series and 314 field branches; SL₃(F₇), SL₄/μ₂, SL₄(F₃) generator powers, defining-prime removal, paired lattices, reordered roots and central inversion                                                                 |
| Split A ICC matrices                | Rank-general split A across isogenies and central tori, every characteristic; geometric/stable Springer catalogs, exact P/L/omega and central-character metadata                                                           | 30 connected-center cases plus 50 central-series cases (157 series) through degree 12; full coefficient fixtures, A₁ shifts, defining-characteristic branches, paired lattices, reordered roots and ambient Frobenius                                                                     |
| Connected-center A values           | Rank-general split GL/PGL and connected-center extensions; symbolic q, exact finite-field values and class sizes                                                                                                           | 112 baseline cases plus six GL9/PGL10 cases; 1,062 installed comparisons, including 16,200 higher-degree entries                                                                                                                                                                          |
| Disconnected-center A values        | Rank-general split SL and intermediate isogenies; cyclic Frobenius descent, exact cyclotomic half-power Green tables and rational unipotent values                                                                         | 40 full symbolic records through degree 10 with GL/PGL controls, both column modes and defining-characteristic branches; SL₃(F₇) splitting, SL₄/μ₂ fusion, paired basis changes and central tori                                                                                          |
| Unitary A class metadata            | Rank-general U/SU/PSU and intermediate quotients, all characteristics; formal graph-fixed and finite-field Springer catalogs, dominance covers and exact cyclic rational labels                                            | 94 inputs through degree 12, 1,841 geometric records, 129 formal series and 420 field branches; SU₄(q=5), SU₆(q=5,25), defining-prime removal, preferred relative root frames, paired bases, central tori and reordered roots                                                             |
| Unitary A ICC matrices              | Rank-general U/SU/PSU and intermediate isogenies in every characteristic, with central tori; stable central series, exact P/L/omega, geometric component pullbacks and relative Frobenius                                  | 67 inputs/172 series through degree 12; complete matrices through degree 9, nonprincipal higher-degree blocks, defining-prime and field branches, paired lattices, reordered roots and ambient Frobenius                                                                                  |
| Unitary A values                    | Arbitrary-rank U, SU, PSU and intermediate central quotients, including defining-characteristic branches; exact cyclotomic half-power Green tables and rational unipotent values                                           | 68 full symbolic records through dimension 10, both column modes, paired lattices and Frobenius; SU₆ branches q=2,3,4,5 and SU₈ eighth roots of unity                                                                                                                                     |
| Split B/C ICC matrices              | Rank-general split PSO/SO/Spin and Sp/PSp/CSp; all Springer series in odd characteristic and characteristic two, exact P/L/omega and geometric local-system indices                                                        | 70 inputs/122 series: complete matrices at ranks 2–4, all nonprincipal blocks at ranks 5–6 and selected rank-7 controls; 61,215 polynomials/172,690 coefficients, source A₁ order, paired bases, central tori and independent Spin Clifford control                                       |
| Split D ICC matrices                | Rank-general split PSO/SO/Spin, half-spin and central-torus forms in odd characteristic and characteristic two; degenerate labels, all stable Springer series and geometric component pullbacks                            | 89 inputs/175 series: complete ranks 4–6, nonprincipal ranks 7–8; 191,502 polynomials and 763,695 coefficients; C₄ q=3/5/9 branches, both half-spin orientations, actual root/coroot lattices and certified D₄ root-frame transport                                                       |
| Order-two D ICC matrices            | Rank-general SO⁻/PSO⁻/Spin⁻ and central-torus forms; preferred extensions, stable Springer series and geometric component indices                                                                                          | At p=2 both Green tables give all P, L and omega entries at ranks 4–6. Odd characteristic has 44 inputs/78 series: complete ranks 4–6, nonprincipal ranks 7–8; 114,654 polynomials/487,939 coefficients; Spin⁻₁₀ q=3/9 branches, nonprincipal A₁ and cuspidal shifts, central inversion   |
| Triality ICC matrices               | Adjoint, simply connected and ³gpin₈, both graph orientations, odd characteristic and characteristic two; preferred relative characters and full geometric component indices                                               | 24 inputs/30 series, complete P/L/omega: 3,546 polynomials/5,826 coefficients; independent odd trivial/reflection Ω entries and characteristic-two cuspidal q⁸ normalization                                                                                                              |
| Kernel-preserving half-spin ICC     | Both D₄ arms and both characteristics. Preferred principal axes, the odd-field B₂ series and the characteristic-two singleton retain caller-frame supports                                                                 | 10 inputs/20 series, p=0,3,5 and q=3/9 controls; 3,180 polynomials/4,270 coefficients, exact paired-root and central-coweight transport, weighted-Dynkin support alignment                                                                                                                |
| Split B/C values                    | Rank-generic split B/C, connected center, odd characteristic; signed partitions, Springer symbols, nonprincipal series, rational classes and class sizes                                                                   | B₂–B₅, C₂–C₆ and conformal symplectic cases: 55 full symbolic/numeric cases, 748 installed comparisons, 95,465 exact entries; committed coefficient fixtures                                                                                                                              |
| Split Sp values                     | Rank-general type C, rank ≥ 2, odd characteristic; exact half-power generalized Green functions and rational unipotent values; disconnected center retained                                                                | 15 complete oracle cases: Sp₄/Sp₆/Sp₈/Sp₁₂ with PSp/CSp controls, generic and p=3,5 records; rational-class and local-system columns, q=3,5,9,25,27,125 specializations                                                                                                                   |
| Rank-one Sp₂/SL₂ values             | Odd-characteristic A₁ with disconnected center; exact cuspidal half-power row and type-A unipotent ordering                                                                                                                | 18 complete symbolic records for Sp₂/SL₂, PSp₂/PGL₂ and CSp₂/GL₂ in p=0,3,5; both column modes and direct q=3,5,9,25,27,125 specializations                                                                                                                                               |
| Split D values                      | Rank-generic split D, connected center, odd characteristic; degenerate symbols, very-even classes and nonprincipal Springer data                                                                                           | D₄–D₈ and CSO₈/CSO₁₀: 42 complete symbolic/numeric cases; 34,424 polynomial and 224,059 exact coefficient comparisons through the installed API                                                                                                                                           |
| Odd-characteristic split SO values  | Rank-general split SO₂ᵣ, r ≥ 4; all even-defect Springer blocks, rational coefficients and the actual SO component classes                                                                                                 | Six complete exact records: SO₈/SO₁₀/SO₁₂/SO₁₆ in generic odd characteristic, SO₈ in p=3/5; both column bases, adjoint fusion, all 18 SO₈ class sizes and independent nonprincipal-block norms                                                                                            |
| Odd-characteristic Spin B values    | Rank-general odd-dimensional semisimple Spin; faithful Springer series, real half-power Green values and rational unipotent values with exact Clifford class expansion                                                     | Eight complete labeled fixtures through B₂–B₇ in both column modes, p=0,3,5; independent Q₈/D₈ descent and order-32 B₁₂ component/Springer controls                                                                                                                                       |
| Odd-characteristic Spin D values    | Rank-general split/order-two Spin D with integral-center field descent; exact Q(i) half-power Green tables and rational unipotent values                                                                                   | 13 complete labeled fixtures: split D₄–D₈ and twisted D₄–D₇, both column modes and q=3/9 branches; separate nonabelian D₈/D₉ component controls                                                                                                                                           |
| Coupled central-torus values        | Saturated root characters; root-fixed Frobenius or certified independent quotient-factor cycles with split return; quotient Green/actual values retain the original lattice and ambient Frobenius                          | Complete independent A₁×A₁, A₁×A₂ and A₁³ tables; both column conventions (trivial components), integral basis/root-frame changes, central inversion and q=2,3,4,5,9 controls; two distinct PGL₄ mixed-involution transports and exact PGL₆ length-three return polynomials               |
| Even GSpin and central torus values | Rank-general type-D connected-central quotient: standard GSpin → SO, CHEVIE gpin → PSO, Spin × Gm → Spin; original ambient Frobenius retained                                                                              | Nine complete GSpin oracle cases: split/order-two ranks 4,5,6, rank-four characteristic two and central inversion; both column modes. All 13 corrected Spin fixtures check direct products, including q=3/9 descent.                                                                      |
| Odd-characteristic half-spin values | Rank-general split half-spin in even D rank, both central quotients; kernel-preserving D₄ involutions; real half-power Green values and rational unipotent values inflated from PSO                                        | Twelve complete labeled fixtures: split D₄/D₆/D₈ in both orientations and preserving D₄ twists, p=0,3,5; both column modes, independent Clifford/Frobenius controls and rank-14 faithful cuspidal metadata                                                                                |
| Characteristic-2 B/C/D values       | Rank-general split B/C/D across central isogenies; every Springer series contributes, with exact integral q powers                                                                                                         | 41 original records through B₆/C₆ and D₆, plus six complete D₈ forms; both column modes and q=2,4,8; independent Sp₄(2)≅S₆ values and D₈ flag count                                                                                                                                       |
| Order-two D values                  | Rank-general ²D, rank ≥ 4: SO and connected-center Green/unipotent values in odd characteristic; Green values across isogenies in characteristic two; unipotent values from the ordered comparison at each cuspidal source | 28 full labeled records, both column modes: odd ranks 4,5,6,8 and characteristic-two ranks 4,5,6; exact preferred characters and Fourier bases through rank 9                                                                                                                             |
| Triality D₄ values                  | ³D₄, ³D₄sc and the named ³gpin₈ datum in every characteristic; preferred Weyl-coset rows and the cuspidal contribution                                                                                                     | 19 complete exact records in both column modes, p=0,2,3,5 and both triality orientations; independent Spaltenstein regular-column contrasts                                                                                                                                               |
| Split G₂ values                     | Good characteristic p > 3, both residues q ≡ ±1 (mod 3); complete 7×7 Green and 10×7 unipotent tables, S₃ rational class expansion, exact rational polynomials and class sizes                                             | 32 live symbolic/numeric cases, 384 installed comparisons and 4,032 exact entries against Chevie.jl with its documented Frobenius normalization                                                                                                                                           |
| Characteristic-2 G₂ values          | Complete 8×8 Green and 10×8 unipotent tables; five geometric and eight rational classes; exact rational coefficients, both q residues and integer values                                                                   | 14 live generic/numeric cases, 288 installed comparisons, 2,128 exact entries and 1,824 independent specializations                                                                                                                                                                       |
| Characteristic-3 G₂ values          | Complete 9×9 Green and 10×9 unipotent tables over Q(ζ₃); six geometric and nine rational classes; integer class sizes                                                                                                      | Eight live generic/numeric cases, 137 installed comparisons and 1,440 exact entries; 1,260 independent specialization checks                                                                                                                                                              |
| Cyclotomic arithmetic               | Exact Q(ζ₃) field operations and Laurent coefficients; checked rational conversions, negative valuations, exact division, canonical serialization                                                                          | 72 live arithmetic cases and 552 exact operations; all 180 generic G₂ reference entries and 1,260 specializations through the new arithmetic                                                                                                                                              |
| Cyclotomic half-powers              | Arbitrary cyclotomic power-basis coefficients and Laurent half-powers; exact embeddings, division, integer powers and positive-radical specialization                                                                      | Full unitary coefficient fixtures through order 10; inverse laws across prime/composite orders, mixed-order division, equivalent representations and negative half-powers                                                                                                                 |
| Package                             | ESM root, family and [browser](browser.md) entry points with declarations and source maps                                                                                                                                  | Install an npm tarball in a separate consumer; execute Node imports and compile strict TypeScript consumers; verify the README Git installation from the pushed milestone                                                                                                                 |
| Finite Coxeter groups               | A, B, C, D, E6–E8, F4, G2; rectangular root data; reducible finite Cartan matrices                                                                                                                                         | Exact roots, coroots, Cartan matrices, generators, and degrees against Chevie.jl                                                                                                                                                                                                          |
| Element operations                  | Zero-based words, full root permutations, compact elements, matrices, longest element, bounded enumeration, Bruhat order                                                                                                   | All A3 elements and all Bruhat pairs by the independent subword criterion; matrix conversion checks for A3 and B2                                                                                                                                                                         |
| Lattices                            | Full integral character/cocharacter embeddings; Smith quotients, Hermite bases, membership, saturation, integral kernels                                                                                                   | Independent integer identities, deterministic rectangular samples, large exact torsion, and saturated-kernel regressions                                                                                                                                                                  |
| Root data                           | Adjoint and simply connected forms, named classical and exceptional forms, intermediate isogenies, products, derived data                                                                                                  | 173 live Chevie.jl cases, including the complete ambient roots/coroots, both lattices, and a large integer embedding                                                                                                                                                                      |
| Semisimple geometry                 | Torsion torus points, geometric Weyl orbits and transporters, connected embedded centralizers and full component representatives for finite crystallographic integral root data                                            | 14 complete pinned native cases; torus, SL/PGL/GL, coupled SO₄, Spin/PSO, D₄ and G₂, plus split/unitary qF pullbacks; independent small stabilizers, C₁₀ and a large basis shear                                                                                                          |
| Rational semisimple splitting       | Given Frobenius-stable torsion orbits in ordinary finite crystallographic root-datum cosets; alcove transport, full component action, twisted rational labels and connected-centralizer Frobenius/order polynomials        | 20 pinned native cases with complete matrix/coefficient comparisons, four independent PGL₃ finite-field controls, both triality orientations, split/unitary transporter covariance, a large GL shear and a PGL₁₁ non-enumeration control                                                  |
| Rational torus intersections        | Embedded torus matching with a rational semisimple class; distinct points, every component transport and full connected-centralizer Frobenius                                                                              | 30 independent cases / 31 points / 47 transports; PGL4 split/nonsplit, PGL3 component descent, GL/SL/U and exact frame changes                                                                                                                                                            |
| Mixed Jordan classes                | Given rational semisimple class with supported connected unipotent metadata; rational-component fusion from rooted type-A supports and odd SO fork actions on full rational labels, including independent factors          | Stored GL/SL/unitary and PGL cases through PGL9; C3/C4 fusion, paired-root reordering and independent SO5/SO8/SO13 orthogonal controls with full symbolic transport coefficients                                                                                                          |
| Semisimple enumeration              | Complete finite-field semisimple catalogs for ordinary finite crystallographic data within explicit Weyl/point/component budgets; full torus Smith structures, exact Weyl-orbit identity and every rational label          | 13 independent finite-field fixtures / 88 exact rational spectral identities; split A through GL4, unitary forms, exchanged SL2, disconnected PGL2/PGL3 centralizers, Sp4(2)=S6, SL4 torus structures and four reused native order-polynomial controls                                    |
| Central tori                        | Rectangular and empty root matrices, saturated central character/cocharacter lattices, coupled central directions                                                                                                          | GL3, even GPin, CE6/CE7, products, and nontrivial pure torus actions                                                                                                                                                                                                                      |
| Frobenius                           | Positive-chamber normalization, full ambient action, paired cocharacter action, inverse root permutation                                                                                                                   | Triality, unitary groups, twisted classical/exceptional forms, central actions, and finite-order tori                                                                                                                                                                                     |
| Reflection subcosets                | Finite crystallographic embedded subsystems; full ambient lattices and normalizing wF actions, including tori and component permutations                                                                                   | 13 exact native cases; complete roots/coroots, inclusion maps and raw/normalized matrices; nested and central-action controls                                                                                                                                                             |
| Rational forms                      | Finite crystallographic embedded subsystems; normalizer-quotient twisted conjugacy with full lattice actions and a configurable ambient enumeration budget                                                                 | 21 native cases / 53 forms; torus, split/unitary/triality and repeated-factor cases, both E6 D4 examples, and independent central/embedding controls                                                                                                                                      |

Default push and pull-request CI runs the [fast checks](testing.md). The full
unit suite covers every implementation module; the exhaustive workflow enforces V8 minimums
of 90% lines, 85% statements, 85% functions and 80% branches. Live oracle
checks are separate from unit coverage. The documentation gate follows all
package entry points and verifies public declarations and callable
editor-hover metadata. README,
focused guide and JSDoc examples are executed and type-checked. The source-quality
gate checks braced control flow, explicit public signatures and precise source
and declaration types, including inferred results from library calls.

The installed public API passed **173 full root datum cases and 3,284 comparison
checks** against [Chevie.jl at the pinned revision](https://github.com/jmichel7/Chevie.jl/tree/00aacd4d90da277a3ea1567802c254d94c052cc9).
The comparisons cover literal root/coroot matrices and all roots, fundamental
weights and coweights, both lattice quotient groups, saturated central lattices,
and full Frobenius matrices and actions. Derived data are compared up to an
integral change of ambient basis preserving the paired roots and coroots.

## Unipotent character records

`unipotentCharacters` and `UnipotentCharacters` expose rank-general split A/B/C/D,
unitary A, order-two D, triality and split F₄ records. The factory also returns
`ExactUnipotentCharacters` for Ree F₄. Both catalogs provide character labels, family parameters, exact generic
and fake degrees, a/A-values, Frobenius eigenvalues, actual/almost
Harish–Chandra series and exact Fourier families. Unitary singleton families retain
their Fourier signs; B/C/D uses nontrivial symbol-family blocks. All isogenies and
central-torus extensions with one supported component are included; tori provide the trivial-character boundary.

Thirty committed Julia cases compare 635 character records, 1,270 polynomials
and 28,536 nonzero exact coefficients through the installed API. The input
lattices cover GL/SL/PGL through A₁₁, four intermediate quotients, two coupled
central extensions and tori. Independent A₁₆ tests check the q=1 degree identity
and exact large values while Green and Weyl-table computation is blocked.
A separate 29-case unitary oracle compares 633 complete characters in U/SU/PSU
through degree 12 and five intermediate isogenies, including both degree
normalizations, actual/almost series and Fourier signs. U₁₀'s cuspidal degree
and 36/5/1 series sizes are explicit regressions. U₁₆ is computed with Green
and Weyl character-table dependencies blocked; paired-basis and central-Frobenius
controls retain the full input coset. See [character conventions](unipotent-characters.md).
The split B/C fixture has 42 complete PSO/SO/Spin and Sp/PSp/CSp cases at ranks
1,2,3,4,6,7,8: 3,204 characters, 6,408 polynomials and 105,948 exact nonzero
coefficients. Labels, eigenvalues, actual/almost series and complete Fourier
blocks are compared through the installed package. Rank six includes the
first defect-five cuspidal series; rank-nine independence tests block Green
and Weyl-table construction. Central-isogeny, C₂ Levi-orientation, paired-lattice
and central-Frobenius controls preserve the input conventions.
The split D fixture adds 50 cases at ranks 4–9: PSO/SO/Spin, CSO, CHEVIE gpin,
standard GSpin, Spin × Gm, both half-spin orientations at even ranks, and two
central-inversion controls. It compares 3,537 complete characters, 7,074
polynomials and 148,210 exact coefficients. Degenerate `+`/`-` characters keep
their separate singleton families and global indices. Rank-ten fake degrees
satisfy the D Weyl-order identity with Green and Weyl-table builders blocked.
Paired ambient changes and input-root permutations check retained lattices,
central Frobenius and cuspidal Levi transport.
The order-two D fixture adds 50 complete cases at ranks 4–9: SO⁻, PSO⁻,
Spin⁻, twisted CSO/gpin, standard GSpin and Spin × Gm; central inversion,
conjugate D₄ involutions and both kernel-preserving half-spin orientations are
included. It compares 3,095 characters, 6,190 polynomials and 132,736 nonzero
exact coefficients, with supplemental odd-field checks at q=3,5,9. Rank nine
checks the first actual cuspidal series (185/1), the distinct almost series
(150/36) and a nonsymmetric 16-character Fourier family. Rank-ten metadata is
computed with Green, Weyl-table and global Fourier expansion blocked. See
[order-two D character conventions](unipotent-characters.md#order-two-d-characters).
Triality has six complete character cases: adjoint ³D₄, simply connected ³D₄sc
and ³gpin₈, each with both graph orientations. They compare 48 character
records, 96 generic/fake polynomials and 234 nonzero exact coefficients, plus
degree specializations at q=2,3,4,5,8,9. The six-character G₂ principal series
and both actual cuspidal series retain their distinct almost-series indices.
Ambient-basis changes and the earlier even/odd value fixtures check retained
lattices, Frobenius and exact identity degrees. See
[triality character conventions](unipotent-characters.md#triality-characters).
Other classical twists retain separate matrix entries; certified products inherit each factor API.
Standalone ICC support is recorded separately below and in the
[ICC guide](icc.md).

## Intersection-cohomology matrices

`iccTable` and `ICCTable` provide all three stored matrices P, L and omega for
split/unitary type A and tori, including disconnected centers and intermediate
isogenies, split B/C across PSO/SO/Spin and Sp/PSp/CSp, and split D across
PSO/SO/Spin, half-spin and central-torus forms. Order-two D in either characteristic
adds SO⁻/PSO⁻/Spin⁻ and central-torus extensions with preferred Weyl extensions.
Triality ³D₄ includes adjoint, simply connected and ³gpin₈ in both characteristic
branches and graph orientations, retaining full geometric component indices.
Kernel-preserving D₄ half-spin involutions include the faithful B₂ series in
odd characteristic. All records retain the input lattice, ambient Frobenius and
geometric component-character indices, including full Spin groups when the
reference uses an effective quotient.

A defining-characteristic class record selects the characteristic branch and
removes the central prime part in type A. A constructor field selects or
validates the Frobenius-stable series catalog, including odd-rank Spin's C₄
q\*graph action, while coefficients remain symbolic. The [ICC guide](icc.md)
explains formal-default catalogs, source A₁ and preferred-extension row order,
relative Frobenius, matrix orientation and the nonprincipal pairing scale.
Character and class metadata have their own rows in the
[API matrix](unipotent-data.md#coverage-matrix).

## Geometric class records

Ordinary Sp/PSp/CSp and SO/PSO supply field-aware rational labels/counts and
Springer series within their recorded characteristic branch, including split
and order-two D in characteristic two. The
[finite-field inventory](oracles.md#ordinary-classical-field-metadata) compares
complete metadata across ranks, field powers, central extensions and root frames.

Split and unitary A supply `springerSeries`, dominance `closureCovers`
and formal rational-class getters. Unitary formal q=1 selects graph-fixed series.
`springerSeriesAt(q)`, `rationalClassesAt(q)`
and `rationalClassNamesAt(q)` select finite-field metadata while retaining the
full geometric components. The [class guide](unipotent-data.md#split-type-a-class-metadata)
explains the different coordinates for component characters and rational classes.
Its 92 exact metadata fixtures cover GL/SL/PGL and intermediate isogenies through
degree 12, characteristic-primary centers and integral root-frame controls.
The separate [unitary inventory](oracles.md#unitary-type-a-class-metadata) checks
94 inputs and 420 field branches through degree 12, retaining geometric C₄/C₆
components while their Frobenius-effective quotients and stable characters change.

Odd-characteristic split Spin B adds full class-record Springer series and
field-aware rational labels independently of value-table construction. The
[metadata fixture](oracles.md#spin-b-class-metadata) checks 14 inputs, 897
geometric records, 46 formal series and 48 odd-field branches at ranks
2–7,9–11, with both faithful cuspidal series and root-frame controls. Natural
Clifford enumeration checks nonabelian component centers/counts and the
order-32 B₁₂ case, where the pinned native metadata oracle rejects the group.

Odd-characteristic Spin D and half-spin add their full Springer catalog and
field-aware rational labels through the same pure indexing used by ICC. The
[32-case metadata fixture](oracles.md#spin-d-and-half-spin-class-metadata)
compares 1,002 geometric records, 94 formal series and 104 field branches:
Spin D₄–D₉ split and order two, both split half-spin orientations at D₄/D₆/D₈,
and both kernel-preserving D₄ involutions, with p=3/5 controls. Independent
Clifford normalization retains C₄ and the nonabelian centers where native
component data disagree. Separate representation-weight and singleton-series
checks fix the Spin₈ orientation and Spin₁₀ (7,3) conventions.

The class API additionally supports split type A isogenies in all characteristics
and Sp/PSp/CSp in odd characteristic. Its 102 separate committed oracle cases
compare 2,427 complete geometric records through the installed API, including distinct
component-group orders and type A prime-to-characteristic centers. Multi-digit
Jordan labels follow CHEVIE, for example `(10)` for the regular GL₁₀ class.
An additional 58 exact cases compare 1,476 B/C/D class records, 2,235 local systems
and 2,358 closure covers. They include characteristic-two B₂/B₃/B₆, C₂/C₃/C₆ and
D₄/D₅/D₈ across adjoint, simply connected and conformal forms, plus half-spin
D₄/D₈. Odd-characteristic cases check central-character descent and relative
Weyl conventions separately. Public `springerSeries` and `closureCovers` expose
these data without a value calculation. Two reference-only Spin⁻₁₀ fixtures
record full q=3 versus q=9 source metadata; they remain reference-only.
A further 55 odd-characteristic cases compare full root/coroot and Frobenius
matrices, 1,402 class records, 2,573 local systems, 2,050 closure covers and
2,573 rational labels across SO, order-two D twists and B/C controls.
Another 51 cases check 1,686 odd-characteristic Spin/half-spin geometric records
and 2,589 closure covers, including stable classes for order-two D twists.
Twelve regular Spin₁₀/Spin₁₂/Spin₁₄ field contrasts remain reference-only, as
does the earlier ten-case inventory. Integral-lattice and Clifford tests identify
regular Spin₁₀/Spin₁₄ components as C₄; the oracle uses C₂ × C₂ and gives the
wrong split regular rational count at q=3. The new `rationalClassCounts(q)`
operation counts F-twisted conjugacy classes in the full geometric Spin/half-spin
component, including order-two Spin twists. A separate 64-case fixture checks
2,680 class records at q=3,9,5,25: 2,480 reliable center histograms and 2,655
reliable rational counts, plus 200 center and 25 count contrasts verified
independently. The order-16 Spin₁₈ support (9,5,3,1) has center C₄, while the
Spin₁₆ support (7,5,3,1) has center C₂ × C₂. The source gives C₂ × C₂ for both.
Odd-characteristic Spin B/D value tables use checked component characters and
field-selected labels, described below. Spin B class-record getters share the
verified normalized component bases. Their class metadata and full value-table
parity retain separate matrix entries. Half-spin value coverage is listed below.
Class queries defer Weyl characters and Green computation. See the
[form-by-form coverage matrix and dependency order](unipotent-data.md) for the
partial `UnipotentClasses` record and the separate character and ICC APIs.

## Committed exact polynomial parity

Ordinary unit tests and CI read the committed fixtures under `test/fixtures/oracles`.
They compare symbolic coefficients and Laurent exponents directly in each fixture's
declared exact coefficient basis. Numeric evaluation is supplemental. The installed API
passes the same fixture checks after installation in a separate consumer.

| Fixture                                            | Cases | Symbolic cases |
| -------------------------------------------------- | ----: | -------------: |
| Type A baseline, GL₂–GL₈/PGL₂–PGL₈                 |   112 |             14 |
| Higher type A, GL₉/PGL₁₀                           |     6 |              2 |
| Split B/C, including higher ranks and central tori |    55 |             11 |
| G₂, good characteristic and both q residues        |    32 |              8 |
| G₂, characteristic 2 and both q residues           |    14 |              2 |
| G₂, characteristic 3                               |     8 |              1 |
| Split D, D₄–D₈ and conformal orthogonal cases      |    42 |              7 |
| Higher B/C from the public fork, B₆/C₇             |    10 |              2 |
| Total                                              |   279 |             47 |

All 269 original upstream cases are retained exactly; the fork adds ten.
These eight fixture files account for 105,120 symbolic polynomial comparisons
and 619,928 nonzero exact coefficient comparisons, including class-size
polynomials. The original upstream cases account for 64,716 polynomial and
373,148 coefficient comparisons.
The additional `classical-sp.json` contains 15 paired Green/unipotent records,
with complete symbolic tables in both column modes and exact radical
specializations; its scope is listed above. `rank-one-values.json` adds 18
records for the A₁ boundary and its isogeny controls.
`triality-values.json` adds 19 complete records in both column modes, including
the preferred Weyl basis, Fourier matrix and class metadata.
`unitary-values.json` adds 68 complete branch records in a declared cyclotomic
power basis, with exact half-integral exponents and full row/column labels.
The split SL and intermediate-isogeny tables use `split-a-center-values.json`;
`gspin-values.json` checks the actual connected-central quotients. Their
[oracle sections](oracles.md) record exact generation and comparison methods.
Standalone character fixtures have their own inventory above.
Every file records the pinned upstream revision, case parameters and row/column
conventions. Rational signs and denominators are normalized; exponents are
sorted and zeros omitted. Q(ζ₃) coefficients use the declared exact basis and
relation. Equivalent term orders and coefficient representations are regressions.
Julia regeneration and full live parity are explicit steps; ordinary CI does
not start Julia. See [fixture instructions](oracles.md).

## Rank-generic type A

The type A solver uses the natural representation degree as data. Partition
enumeration and the exact Murnaghan–Nakayama/Lusztig–Shoji computation have
no fixed degree cap; complete table costs grow with the partition number.
GL/PGL and connected-center extensions have one column per Jordan partition.
SL and intermediate quotients retain their cyclic rational-class splitting,
selected by the integral root quotient and q−1. The value guide explains
[field branches and geometric components](green-values.md#split-type-a-and-disconnected-centers).

The original higher-degree controls cover generic and q=2,3 tables for GL₉
and PGL₁₀: six cases, 54 comparisons and 16,200 exact entries. S₉ character
orthogonality and the PGL₉ table's independent invariants remain regressions.
The split-SL fixtures extend exact labeled comparisons through degree 10,
including defining characteristics dividing the center and surviving
nonprincipal blocks in intermediate quotients. Unitary value and standalone
character records have separate capability rows and oracle inventories.

`scripts/oracles/type-a-family.jl` generates the original GL/PGL controls;
`node scripts/compare-type-a-family-parity.ts <file>` checks a saved stream
through the installed package. The [oracle guide](oracles.md) records the
other explicit type-A fixture commands. Ordinary tests use committed data.

## Rank-generic split B/C

Connected central-torus extensions and root-fixed Frobenius cosets share the
same B/C providers for classes, Green functions, values and every ICC series.
The [extension fixture](oracles.md#bc-central-extensions-and-identity-cosets)
adds twelve complete exact cases, including Spin₇×Gm, identity Sp₆, higher ranks,
PSp/CSp controls, central inversion and an integral basis/root-order change.
Original data and coefficient assertions remain in their separate inventories.

B/C providers supply signed Weyl characters, Springer data, component character
expansions and classical Fourier families to the shared Green kernel. The
following measurements concern connected-center odd-characteristic B/C.
The measured scope includes B₂–B₆,
C₂–C₇, and CSP₄/CSP₆ with split central tori. B₄ and B₅ exercise nonprincipal
Springer series of relative ranks zero and one; C₆ exercises a nonprincipal
series. Complete symbolic matrices, rational class indices and sizes agree
with pinned Chevie.jl; numeric q=3,5,27,49 supplement the coefficient checks.
The q=49 cases are outside the interpolation samples. Rank-two q=3 matrices,
exact signed-character and Fourier orthogonality, independent Steinberg and
trivial-character identities, flag counts, and total unipotent counts are
regression tests. Sp, Spin and characteristic-two values have separate
capability rows and fixture inventories; these measurements concern the
connected-center split case.

The 55 B/C cases are committed in `test/fixtures/oracles/classical-bc.json`.
The unit suite and an isolated installed-package consumer compare 19,319
symbolic polynomial entries and 84,350 nonzero exact coefficients, including
class sizes, coefficient signs, denominators and Laurent exponents. The file
records upstream revision, input parameters and row/column conventions.
The sparse schema also supports exact Q(ζ₃) coordinates; its normalization
regressions cover equivalent reordered expressions and negative exponents.
See [fixture generation](oracles.md) for the separate Julia step.

The additional B₆/C₇ file uses the public MIT
[Chevie.jl fork at a0a6890](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
It contains complete symbolic tables and q=3,5,27,125 for PSO₁₃ and PSp₁₄,
with 40,404 polynomial and 246,780 exact coefficient comparisons. The q=125
values are held out from interpolation. These ranks extend the measured range;
no odd-characteristic rank cap was removed from the TypeScript implementation.

## Split B/C/D in characteristic two

The shared Green solver uses the existing XSP(4,2) and XSP(4,0) Springer data.
Family providers associate every Springer block with its almost-character rows;
the common Fourier assembly retains the integral cuspidal-Levi q-powers.
Numeric group calls select the characteristic-two input. Symbolic calls use
`unipotentClasses(G, 2)`; the generic symbolic branch remains odd-characteristic.

`classical-characteristic-two.json` contains 41 complete labeled cases:
rank-one Sp/SL and their central controls, B₂/B₃/B₄/B₆, C₂/C₃/C₄/C₆ and
D₄/D₅/D₆. The named forms include PSO/SO/Spin/gpin, Sp/PSp/CSp, CSO and
half-spin. Both rational-class and local-system columns, integral root data,
Springer series, class sizes and every exact polynomial coefficient are checked.
Direct q=2,4,8 values supplement the symbolic comparisons. These ranks measure
validation coverage; the algorithms have no rank-specific value tables or cap.

Independent tests construct Sp₄(2)'s faithful action on six odd quadratic forms,
then derive its six unipotent rows from ordinary S₆ characters. They check the
cuspidal sign row and all class sizes. The regular cuspidal Green entries are
±q in Sp₄ and ±q² for the distinct D₄ series. A D₈ q=2 flag-count regression
uses the reflection-degree product for PSO, Spin and half-spin. The separate
`classical-d-eight-p2.json` profile now verifies complete 120×120 Green and
unipotent matrices for PSO, SO, Spin, CSO, the named gpin datum and canonical
half-spin at rank eight, in both column modes with q=2,4,8 samples. Its local
reference patch preserves arbitrary precision through the X row transforms and
reuses two ICC blocks per group. Every regenerated D₆ coefficient and label
matches the original oracle. The historical unpatched Int64 overflow and exit-137
observations are retained separately in the
[oracle notes](oracles.md#split-d₈-characteristic-two-oracle-repair).

## Rank-generic split D

The type D provider supplies even signed Weyl characters, periodic symbols and
even-defect Springer data to the same classical assembly and exact Green kernel.
No separate solver or rank-specific value tables are used. Connected-center
forms retain the Springer series of defect divisible by four and quotient the
component groups accordingly. Very-even classes retain separate +/− labels;
periodic character symbols and split Weyl classes retain indices 0 and 1.

All coefficients, Laurent exponents, class sizes and rational labels agree with
pinned Chevie.jl for PSO₈–PSO₁₆ (D₄–D₈) and CSO₈/CSO₁₀. The committed oracle
has seven symbolic cases plus q=3,5,27,49,125 for each group: 42 cases and
203,484 matrix entries. The q=125 values are held out from interpolation.
D₈ exercises the first nonprincipal Springer series and the Spin component
quotient convention. Independent regressions cover exact Weyl-character and
Fourier orthogonality, the complete Springer correspondence, Steinberg and
trivial values, flag counts and the total unipotent count.

Higher ranks are algorithmic but have not been checked against upstream.
The split characteristic-two and order-two-twist inventories are recorded
separately below. Split SO retains all even defects and the rational columns of
its actual component groups. Six full symbolic fixtures cover ranks 4,5,6,8,
including the higher-rank defect-four block, with explicit SO₈ p=3/5 controls.
All 18 SO₈ class sizes agree with Gonshaw–Liebeck–O’Brien Table 5; the five
adjoint fusions retain the unequal 3311 pair. Independent exact polynomial
checks cover identity Green values and all pairwise norms of the five-row
nonprincipal B₂ block. Complete higher-rank table parity beyond rank eight is
open. See [SO conventions](green-values.md#split-even-special-orthogonal-groups)
and [oracle checks](oracles.md#split-so-values). Spin D values are described below.
The explicit driver is `scripts/oracles/classical-d.jl`; run its saved output
through `node scripts/compare-type-d-parity.ts <file>` to check the actual
installed API. Routine tests and CI read the committed fixtures without Julia.

## Odd-characteristic Spin values

Odd-dimensional Spin₂ᵣ₊₁ uses rank-general Clifford characters and faithful
Springer series of relative rank (r−4d²+3d)/2, for the admissible signed charges d.
Eight full labeled `spin-b-values.json` records cover B₂–B₇ and additional p=3/5
branches, with rational-class and local-system coefficients, SO descent and
regular C₂ checks. The component basis is stable over every odd field. Rank one
continues through the existing type-A boundary.

Independent natural Clifford enumeration distinguishes the Q₈ component on
Spin₁₅ partition (9,5,1) from the source D₈ model. Their complete ordinary
character tables agree, so the full labeled value comparisons remain valid.
The first five-distinct-odd-block case, Spin₂₅ partition (9,7,5,3,1), has a
component of order 32 with 17 classes and a faithful character of degree four.
Component and faithful-Springer completeness tests reach B₁₂; the pinned oracle
rejects that component, so full table parity is verified through B₇. See the
[Spin B methodology](oracles.md#odd-dimensional-spin-values) for exact scope.

Split and order-two Spin D use rank-general Clifford component characters,
faithful Springer bipartitions and the shared Green kernel. The integral
quotient X/(Q+(qF−1)X) selects the field branch. Paired lattice shears and
large representative fields are checked independently of polynomial evaluation.

`spin-values.json` contains 13 complete labeled cases in both rational-class
and local-system conventions: split ranks 4–8 and twisted ranks 4–7, with
both q=3/9 branches at ranks 5 and 7. All polynomial coefficients are compared
in the exact `(1,i)` basis with exponents in v=√q. Reliable literal source
tables match after component-label alignment in nine cases; four cases use
independently corrected C₄ component characters with the pinned Julia local
Green kernels. The [oracle methodology](oracles.md#spin-value-reconstruction)
records the distinction and checks ordinary Green recomposition, SO/adjoint
fusion, regular center characters and total unipotent class size.

Four further component-character controls cover (7,5,3,1) in Spin₁₆ and
(9,5,3,1) in Spin₁₈, with trivial and outer Frobenius action. These check the
nonabelian groups’ distinct centers C₂ × C₂ and C₄, respectively. Spin₁₈ has
component coverage here, not complete value-table parity. Ranks beyond the
full fixtures use the algorithm without a complete checked oracle table.

Field-selected value columns preserve the full geometric Spin component in
`table.uc`. The coverage matrix tracks
class-record Springer/rational-label getters separately. Type-D central torus
extensions inherit those capabilities from their connected central quotient. Half-spin values use the quotient inputs described below.

## Half-spin values

Split semisimple half-spin uses a rank-general central quotient of the Spin
correspondence. The integral weight lattice selects the retained faithful phase;
PSO supplies the center-trivial rows. Both orientations retain their distinct
very-even classes. The same shared Green kernel computes the faithful blocks.

`half-spin-values.json` contains twelve complete labeled cases: both orientations
at D₄/D₆/D₈, p=3/5 controls, and the kernel-preserving D₄ involutions. Exact
coefficient comparisons cover rational-class columns and the local-system basis
recovered by component-character inversion. Tests also check PSO fusion,
ordinary Green recomposition, regular center characters and class sizes.

A paired-root relabeling identifies each preserving D₄ coset with canonical
SO⁻₈ with identical ambient Frobenius. The direct noncanonical oracle path has
missing Springer supports; its errors are recorded separately. The usual
spin-node swap exchanges the two half-spin kernels and fails integrality on X.
It is not an odd-characteristic half-spin Frobenius form. Higher even D ranks
have no nontrivial diagram action preserving either half-spin kernel.

Independent Clifford checks distinguish the D₈ component at partition (7,5,3,1)
from Q₈ at (13,9,5,1). The oracle encodes the latter as D₈; its ordinary
character table and rank-14 faithful cuspidal support are verified separately.
Full-table oracle parity beyond rank 8 remains open. A synthetic order-32
component control checks the general character formula without a full rank-18
table computation. See [half-spin methodology](oracles.md#half-spin-values).

## Order-two D twists

The ²D provider uses preferred Weyl-coset extensions and distinct actual/almost
symbol bases with the shared exact Green solver. It retains stable unipotent
supports and each form's rational-class splitting.

| Forms and characteristic                                                             | GreenTable                                           | UnipotentValues                      | Exact full-table fixture scope                                                                                                                                       |
| ------------------------------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PSO⁻, SO⁻, CSO with integral graph action, gpin⁻; odd characteristic                 | Implemented                                          | Implemented                          | Ranks 4,5,6,8; both column modes; formal coefficients and q=3,5,9                                                                                                    |
| PSO⁻, SO⁻, Spin⁻, CSO with integral graph action, gpin⁻; characteristic 2, ranks 4/5 | Implemented                                          | Implemented                          | Full 10×10 / 20×20 tables in both column modes, independently reconstructed from ordinary Green functions and published nonuniform values; q=2,4,8,16 specialization |
| PSO⁻, SO⁻, Spin⁻, CSO with integral graph action, gpin⁻; characteristic 2, rank 6    | Implemented                                          | Implemented                          | Full 36×36 tables in both column modes; independent 32-sign Hecke/Bruhat certificate valid for every q ≥ 2, exact recomposition and q=2,4,8,16 checks                |
| PSO⁻, SO⁻, Spin⁻, CSO with integral graph action, gpin⁻; characteristic 2, rank 7    | Implemented                                          | Implemented                          | Full 65×65 tables in both column modes; shared affine certificate excludes all 1,022 mixed ten-sign choices over q ≥ 2 and fixes the global sign by the regular cell |
| PSO⁻, SO⁻, Spin⁻, CSO with integral graph action, gpin⁻; characteristic 2, rank 8    | Implemented                                          | Implemented                          | Full 110×110 tables in both column modes; ten opposite trace pairs and nineteen exact forcing bounds certify all twenty signs for q ≥ 2; q=2,4,8,16 checks           |
| PSO⁻, SO⁻, Spin⁻, CSO, gpin⁻; characteristic 2, rank ≥ 9                             | Implemented                                          | Implemented by the source comparison | D₉ elliptic certificate checks all 36 comparison coordinates. D₁₆ checks the ordered cuspidal trace and all eight rational marks                                     |
| Spin⁻; odd characteristic                                                            | Implemented with exact cyclotomic/half-power scalars | Implemented with rational scalars    | Ranks 4–7, both column modes; center-corrected fixtures and adjoint fusion, including the q=3/9 branches                                                             |
| Half-spin D₄ with kernel-preserving involution                                       | Implemented with exact half-powers                   | Implemented with rational scalars    | Both orientations, p=0,3,5; exact root-isomorphism transport and original geometric labels                                                                           |
| Half-spin D₄ with kernel-preserving involution; characteristic 2                     | Pending                                              | Pending                              | The odd-characteristic root transport is verified separately; complete characteristic-two twisted tables remain unverified                                           |
| Half-spin with spin-node interchange                                                 | Requires an integral datum automorphism              | Same prerequisite                    | The standard half-spin lattice is not preserved by the single graph interchange                                                                                      |

The separate `twisted-d-reduction.json` checkpoint compares the complete exact
rank-nine decomposition matrices and the projection onto the principal actual
Harish–Chandra series. The companion
`twisted-d-elliptic.json` checks an automatically generated comparison system:
ten absolute elliptic minima give 1,966 equations of rank 35 on 36 signs,
and the regular anchor selects their common positive orientation. These are
exact reduction and certificate regressions. The public D₉ table is now checked
against every stored affine trace coefficient, including the regular anchor.
The [normalization guide](even-twisted-d-normalization.md#all-cuspidal-sources)
derives the comparison at every nonsplit cuspidal source and proves
propagation through its relative series.

The 28 complete records are in `twisted-d-values.json`. Additional exact data
check preferred characters, signed-cycle classes and actual/almost Fourier
bases at ranks 4,5,6,7,8,9, including the first defect-six symbols and CHEVIE's
sixteen-character family sign convention. The rank-sixteen test checks the
64-member family against the ordered-symbol pairing. These basis checks are separate from
full value-table parity. Independent tests derive twisted flag counts and the
total unipotent count at q=2,4,7,11, and the characteristic-two cuspidal D₄ Green
entries ±q². `even-twisted-d-values.json` independently reconstructs complete
rank-four/five unipotent tables using those ordinary Green inputs and Geck's /
Hetz's nonuniform formulas. The relative rank-one almost-series order is aligned
with the solver's B₁ order, and all ordinary and nonuniform decompositions are
checked coefficient by coefficient. A separate comparison matches all rank-four
entries with Lübeck's `uni2D4.0`. The shared rank-six/seven fixture fixes all five
relative-B₂ signs and all ten relative-B₃ signs by exact Hecke/Bruhat polynomial
certificates. The rank-seven record also supplies its complete Green inputs and
preferred-symbol/Fourier basis. The same affine reduction and cached polynomial
trace verifier handle both ranks. The separate rank-eight fixture uses a compact twenty-sign forcing chain
with nineteen exact bounds and ten opposite trace pairs. The source-propagation
proof covers every relative rank. At rank nine it retains the
additional actual Harish–Chandra series and verifies all 36 nonuniform
coordinates against the independent elliptic input. At rank sixteen the
marked cuspidal almost value is −q²⁰. These algorithms use the shared solver
without fixed-rank production tables. See the
[normalization construction](even-twisted-d-normalization.md).
See [oracle details](oracles.md#order-two-orthogonal-twists).

## Triality

This section covers Green functions and unipotent characters **on unipotent
classes**. For semisimple and mixed inputs, see the [ordinary character guide](triality-character-values.md#supported-rows-and-supplied-classes).

The triality provider restricts the split D₄ Springer correspondence to the
stable characters and supports, then supplies preferred Weyl extensions and
Fourier data to the shared Green kernel. The seven principal rows have literal
CHEVIE Weyl-coset labels; eight actual characters have named rows. In characteristic
two the rank-zero cuspidal series contributes to both public value APIs.

| Forms and characteristic                           | GreenTable  | UnipotentValues | Exact full-table fixture scope                                                                                      |
| -------------------------------------------------- | ----------- | --------------- | ------------------------------------------------------------------------------------------------------------------- |
| ³D₄ and the named ³gpin₈ datum, odd characteristic | Implemented | Implemented     | p=0,3,5; 7×7 Green and 8×7 unipotent tables; both column modes; q=3,5,9,25,27                                       |
| ³D₄, ³gpin₈ and ³D₄sc, characteristic 2            | Implemented | Implemented     | Both triality orientations; 8×8 tables in both column modes; q=2,4,8                                                |
| Inverse triality on the adjoint datum              | Implemented | Implemented     | p=0,2; complete coefficients and the actual Frobenius action                                                        |
| ³D₄sc, odd characteristic                          | Implemented | Implemented     | p=0,3,5; both triality orientations; complete coefficients, full geometric components and effective-character lifts |

The 19 records retain complete paired root data, six stable geometric classes,
closure covers, component characters, rational labels and Springer metadata.
Odd-characteristic simply connected records separate full geometric C₂×C₂
components from the Frobenius-effective quotient used for values. Independent
F-twisted conjugacy enumeration confirms the rational-class counts, and all
coefficients and class sizes agree with adjoint and gpin controls after label
alignment. An integral lattice shear checks descent in a changed ambient basis.
The preferred-character and Fourier bases are checked separately. Independent
regressions use Spaltenstein §1/Table 2: the seven ordinary Green rows agree on
the two regular columns, the extra Green row has values ±q², and the four
specified unipotent rows have differences +q², −q², +q², −q². Character degrees
fix the label alignment. Flag counts, total unipotent counts and the torus
determinant identity provide additional checks. See the [oracle methodology](oracles.md#triality).

## Split G₂ in characteristic 2

`greenTable` and `unipotentValues` implement characteristic 2 with the existing
rational polynomial and bigint table contracts. The regular component group is
C₂, giving eight rational classes; the subregular group remains S₃. There are
three Springer series of relative ranks 2, 0, 0 and a new regular cuspidal row.
The public API retains the pinned source rational-class order and its C₂ generator.

The installed comparison covers both generic q residues and twelve powers of 2,
including q=2, q=4, 2⁴⁰ and 2⁴¹. All 2,128 entries, class sizes, labels, numeric
calls and symbolic specializations match the reference in 288 comparisons.
Independent rational arithmetic checks all 1,824 numeric specializations. The
q ≡ −1 branch uses the documented negative subregular cuspidal Frobenius trace
before the source Fourier transform; the regular C₂ trace is unchanged.
Unit regressions cover the complete q=2 Green table and q=2,4 unipotent tables.
Exact symbolic and numeric characteristic-2 reference cases are committed as fixtures.

## Split G₂ in characteristic 3

The public `cyclotomicGreenTable` and `cyclotomicUnipotentValues` APIs implement
the checked characteristic-3 tables. They use six geometric classes, nine
rational classes, a 9×9 Green table, a 10×9 unipotent table, and four Springer
series of relative ranks 2, 0, 0, 0. The subregular component group is C₂, the
regular component group is C₃, and the geometric class `(~A1)_3` appears.
The rational class labels and generator convention match the pinned upstream,
with ASCII names described in [green-values.md](green-values.md#split-g₂-in-characteristic-3).

Entries use exact Q(ζ₃) coefficients with ζ₃²+ζ₃+1=0. At q=3 the Green table
contains 3ζ₃ and the unipotent table contains −2−3ζ₃. The numeric tables expose
`Cyclotomic3` values and bigint class sizes; symbolic tables expose
`CyclotomicLaurentPolynomial` values and rational class-size polynomials.
The existing bigint and rational APIs retain their types.

`scripts/oracles/g2-characteristic3.jl` exports the generic tables and
q=3,9,27,81,243,729,3³⁰. The installed consumer checks 137 comparisons across
all eight cases: every entry, rational class label, class size, direct numeric
call, and symbolic specialization. All 1,440 exact entries match the pinned
Chevie.jl. Independent rational-coordinate arithmetic checks all 1,260 numeric
specializations. Geometric and Springer metadata are also characterized against
the source. Unit regressions check the complete q=3 matrices and API boundaries.
Exact characteristic-3 reference coefficients and numeric cases are committed under `test/fixtures/oracles`.

### Ordinary values in G₂ and ²G₂

[Split G₂ ordinary characters](g2-character-values.md) covers all rational
Jordan class families and dual character series, including the small fields.
Use `splitG2Catalog` with the characteristic and residue conditions, then
select a row and class from that catalog. The orbit multiplicities, class
sizes, degrees, Green coefficients and torus exponents remain symbolic.

`row.expression(column)` gives the individual irreducible on every
marked class. For the eight nonuniform rows it includes the quadratic
and cubic contributions over involutions and long A₂ points. Use
[`markedClass`](g2-character-values.md#rational-marks) to select a product
sign, cubic exponent or bad-prime trace without fixing the field size.
`classFromRoots` takes normalized root coordinates over a supplied field.
`cubicLabels` transports a comparison generator on both classes and rows.
`uniformExpression` isolates the torus sum for comparison.

[Small Ree groups](ree-g2.md) use `reeG2Catalog()` at $Q=3^{2m+1}$
for $m\geq 0$. Choose a Ward label or a regular torus family on each
side. The four torus domains retain their rational Weyl actions, including
both coordinates on the torus of order $Q+1$. All ordinary rows include
the individual rational contrasts via `expression`. Choose
[`reeG2Catalog({ mParity: 0 })` or the odd branch](ree-g2.md#root-coordinates-and-table-labels)
for root coordinates, the four local almost characters and the ordered
[Shintani descents](ree-g2.md#ordered-shintani-correspondence). The regular
trace and the two square classes determine all seven cyclic marks.
The full groups at $Q=3,27$ give exact ordinary Gram matrices of sizes
11 and 35. At $Q=3$ the surviving regular torus has order seven.

### Split F₄ ordinary characters and Jordan classes

[Split F₄](f4-semisimple.md) uses `splitF4Catalog({ qMod12 })` for all
prime-power residues. The class and dual catalogs give embedded connected
centralizers, Weyl actions, marked torus coordinates, multiplicities and
the degrees of semisimple characters. The 101 rational types across the
field branches agree with Lübeck's centralizer data, including the fusion
of maximal tori. Use `series.phase(column, options)` for the pairing on a
chosen local torus.

[`splitF4OrdinaryCatalog({ qMod12 })`](f4-semisimple.md#ordinary-character-values)
adds the ordinary characters in every series, all rational Jordan families
and their exact degrees, class sizes and multiplicities. Every pair admits
an individual symbolic value and a separate torus projection, including
in characteristics two and three. The [signed transport](f4-semisimple.md#the-signed-calculation-in-odd-characteristic)
uses the actual relative action and marked classical Green functions.
The catalog fixes the Spin₉ flag and cyclic origins intrinsically.
Comparing a matrix or an external table requires the corresponding
rational marks.

### Suzuki ordinary characters and Green functions

[`suzukiCatalog()`](suzuki.md) gives the seven row and column families
and the three Green rows of $^2B_2(Q)$. The inverse regular classes
order the cuspidal pair. Cyclic orbit exclusions specialize to the
five rows and classes of the full fixed group at $Q=2$.

### Ree F₄ ordinary characters and Jordan classes

[`reeF4Catalog({ mParity })`](ree-f4.md) keeps $Q=2^{2m+1}$ symbolic
on either parity branch. It gives 51 row families and 51 class families
over eighteen semisimple types, with multiplicities, cyclic coordinates,
exclusions and torus phases. Use `row.expression(column)` for the individual
value, including the signed Suzuki pair or cubic mark where applicable.
`row.uniformExpression(column)` isolates the torus projection.
[`reeF4Boundary()`](ree-f4.md#the-boundary-at-q--2) resolves all 29 full-group
and 22 Tits characters at $Q=2$, with ordered lifts on the five split classes.

### E₆ and ²E₆

[`adjointE6JordanCatalog(field)`](e6-odd.md) gives
ordinary and rational Jordan families of the full adjoint fixed points.
Choose `form` (`'split'` or `'twisted'`), `qMod3` and `characteristic`
(`'odd'` or the default `'even'`). These determine all residue conditions.
`row.expression(column)` includes the intermediate D₄ and D₅ contributions,
including triality. Choose the character and class charts independently.
At odd primes the signed D contributions use involution marks in the
Levi closure. At three the regular triple carries the cubic comparison.
At other primes the isolated determinant mark and the quotient coset are
distinct. In [characteristic two](e6-adjoint-even.md) the smallest groups
are E₆(2) and ²E₆(2).3, with 180 and 266 classes.

Use `adjointE6Catalog` for the two semisimple catalogs alone and
`adjointE6Green` for the ambient principal Green matrix, signed
intermediate rows and ordinary unipotent restrictions.

For the simple image, simply connected group and regular embedding,
[`cubicE6Catalog(field, group)`](e6-cubic-even.md) resolves the cubic
congruences, central twists and ordered constituents. The central lift
and translation of the rational unipotent part are independent inputs
on the cover. At odd primes the quadratic sign at 6,2 is also independent.
`translateE6Class` returns a central translate in the same
frame, accounting for changes of the unipotent label.

### E₇ in characteristic two

[`evenE7Catalog({qMod3, isogeny})`](e7-even.md) pairs all ordinary rows with
intrinsically marked Jordan classes. Use `qMod3: 2` for odd exponents of two
and `1` for even exponents. The adjoint and simply connected lattices give
the same finite group. Their torus coordinates are paired in opposite orders.
The 356 semisimple families per residue include distinct embeddings with
the same torus order. The count of ordinary classes at two is 531.

`row.expression(column)` includes the D₄ inductions, the cubic pairs and the
two exceptional regular terms. `evenE7Green()` gives the principal matrix,
unipotent class weights and the ten signed rows. Rational marks use the
origins in the [guide](e7-even.md#rational-marks). Comparing an external
generator or representative requires its orientation in these coordinates.

### E₇ in odd characteristic

Use [`oddE7Catalog({form, qMod12})`](e7-odd.md) for the adjoint,
simply connected, simple or regular embedding group. The row list includes
the ordered restrictions, scalar twist orbits, degrees and multiplicities.
`columns` gives connected Jordan coordinates. [Rational families](e7-odd.md#rational-class-families)
in `classes` include quotient fusion, diagonal lifts, sizes and multiplicities.
On a fixed split fibre of the simple group the central translation
test at `family.origin` selects the actual representative.

The adjoint and regular-embedding evaluations include all ten quadratic
targets, both cubic systems and the exceptional order-four pair.
Both derived groups have individual values on marked classes. For
[ordered restrictions](e7-odd.md#ordering-a-split-restriction) choose the
diagonal lift and compare the two triple origins when both are active.
The five labels with vanishing folded projection use the
[D₆ half-spin transports](e7-odd.md#primitive-order-four-differences)
on the primitive support. The eight exceptional E₆ labels include the
two comparison fibres of Theorem 9.1. These are intrinsic comparisons in
chosen frames. Identifying an external matrix with those marks is separate.

### E₈ in characteristic two

[`evenE8Catalog({qMod15})`](e8-even.md) uses the four possible residues of
a power of two. Each has 47 geometric systems and 688 rational return
types. Ordinary values include the D₄ and E₇ inductions, both cubic
series and the mixed cuspidal terms. The 90 labels over the isolated
dual E₆A₂ use the ordered 3-cycle comparison. The [rational marks](e8-even.md#rational-marks)
distinguish columns with equal ordinary Green values. Numerical matrix
recognition and absolute external column numbering require additional data.

### E₈ in odd characteristic

[`oddE8Catalog({qMod60})`](e8-odd.md) gives 833 semisimple types at
three, 849 at five and 850 on each of the sixteen unit residues
modulo sixty. The [rational marks](e8-odd.md#rational-marks) retain the
D₄ lift, ordered E₇ trace and cyclic component generators. The twenty
dual D₈ coordinates use signed cycles. `oddE8QuarticClass` identifies
the D₅(73) × A₃(4) origin from two marked partial squares.
`oddE8FromInverse` resolves the cubic or quintic exponent on a
semisimple cyclic quotient. See the [fifth-root example](e8-odd.md#a-mixed-fifth-root-value).
Tests compare five Green branches and seventeen degree files in odd
characteristic. Separate mixed entries check the ordered corrections.

## Root datum conventions and names

`RootDatum.rank` is the full rank of the character lattice; `semisimpleRank`
is the number of independent simple roots. `Coxeter.rank` retains the existing
array of zero-based generator indices. The two interfaces have distinct types.
Simple roots are rows in X and simple coroots are rows in its dual Y, so
`cartan = simplecoroots * transpose(simpleroots)`. Adjoint data use `(I, C)`;
simply connected data use `(transpose(C), I)`.

Supported split names are `gl, sl, pgl, sp, csp, psp, so, pso, spin, gspin, gpin, cso,
halfspin, tgl, slmod, E6, E7, E8, E6sc, E7sc, CE6, CE7, F4, G2`. Twisted names
are `u, su, psu, 2A, 2D, so-, pso-, spin-, gspin-, gpin-, 3gpin8, 3D4, triality,
3D4sc, 2E6, 2E6sc, 2CE6, 2F4, 2G2`. The `2F4` and `2G2` constructors
return integral isogenies `ReeFrobenius` and `ReeG2Frobenius`, respectively.
Ordinary twists retain `RootDatumCoset`. Named CHEVIE data retain their live oracle coverage,
`gspin` and `gspin-` have explicit paired-matrix oracles at the pinned revision.
CHEVIE returns a split datum for `2A` of rank 1 and `psu` of dimension 2;
the corresponding TypeScript overloads retain these return kinds.

`spets(W, F0)` normalizes to the positive chamber. Its `.F` is the unscaled
finite-order part on row vectors in X; `.phi` is its forward root permutation.
`actCharacter(x)` is `x*F`, `actCocharacter(y)` is `y*F^-T`, and
`Frobenius(WF)(i)` uses the **inverse** of `.phi` on root indices. Supported
value and character providers read the full coset directly; each API's
Frobenius coverage is recorded in its capability table.

Ordinary root-data inputs and matrix outputs use safe integer numbers; Ree
pullbacks use exact bigint rows. Lattice arithmetic and
quotient torsion use bigint; fundamental weights use exact `Rational` values.
`orderBigInt` retains large group orders; `.order` rejects unsafe number
conversion. Enumeration defaults to 100,000 elements, root generation has a
100,000-positive-root bound. Actions fixing central characters and verified
ambient-derived subcosets/powers have exact `orderBigInt`; standalone
unrecognized central actions retain a 1,024-step finite-order test.
The [diagram twistings](root-data.md#diagram-twistings) of standalone
data include lattice-preserving component permutations, with separate
orbit, operation and dense-output bounds.
The indexed [rational-twistings catalog](rational-twistings.md) uses
normalizer/transport orbits and a separate nonempty-quotient bound,
or native lazy maximal-torus axes. A final matrix outside safe number precision raises an error; intermediate
integer transformations and coroot pairings remain in bigint.

Symplectic dimensions must be even. SO, Spin, and GPin dimensions start at 3;
standard even GSpin and CSO dimensions start at 4;
halfspin dimensions start at 8 and are divisible by 4. `slmod(n,q)` follows
CHEVIE's coweight-index convention for divisors `q<n`; its `q=n` endpoint is
not implemented upstream and raises an index error here as well. Other
low-dimensional aliases outside these domains remain gaps.

## Reproduce the checks

```sh
npm ci --ignore-scripts
npm run format:check
npm run build
npm run test:quality
npm run coverage
npm run test:package
npm run test:fixtures
npm run test:docs
```

Ordinary checks require only Node.js. [Oracle methodology and regeneration](oracles.md)
describes the separate live Julia jobs, saved-output consumers and source pins.

## Remaining gaps

| Area                             | Remaining scope or dependencies                                                                                                                                                                                                                                                                                              |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Green and unipotent value tables | Generic Suzuki ICC, generalized Green and ICC providers for ²G₂, exceptional families beyond G₂ and F₄ and their Ree forms, other coupled central quotients, uncertified factor cycles or unsupported return providers, and two-variable Green functions                                                                     |
| ICC matrices                     | Remaining families and twists beyond the supported A/B/C/D and torus cases; other coupled central quotients, uncertified factor cycles and unsupported return providers. Character, class and value coverage is tracked separately                                                                                           |
| Arithmetic and group models      | Multivariate rational-function coefficients for nonmonomial Schur parameters; multiradical field arithmetic; representations for noncrystallographic and affine groups; general nonintegral symmetrizations for Suzuki/Ree `2B2`, `2G2`, `2F4` and general `2I2`; the integral Ree isogenies for G₂ and F₄ are covered above |
| Root data and Frobenius          | Standalone fundamental-group/minuscule metadata, subtorus complements, general class-type enumeration, mixed classes with uncertified rational-component actions or p-components, general Suzuki/Ree descent outside the ²G₂ catalog, arbitrary finite-field specializations and downstream Frobenius dispatch               |
| Further computations             | Additional table/coset fusion and relative-group operations, coefficient extensions, normalizers beyond the supported bounded reflection-subgroup algorithms, and complex reflection groups                                                                                                                                  |

The [class metadata matrix](unipotent-data.md#coverage-matrix) tracks
`UnipotentClasses`, `UnipotentCharacters` and `ICCTable` separately by form,
characteristic and twist. Implementation sources and licensing are recorded
in [provenance](provenance.md).

## Symbolic component contribution adapter

`deligneLusztigContributionExpression` reuses a rational matching certificate
and the connected centralizer's existing ordinary Green provider. It retains
all weight-one component transports and adds only terms at the same actual
point. Formal chart arguments retain their fields and norms. Independent
native SO₅ fixtures give `2θ(-1)` and `2(1-q²)θ(-1)` in odd characteristic;
the nonsplit four-space label exists but has no match in the positive two-cycle
torus. Stored PGL₄ cases compare every original transport and coefficient.

The adapter works on an exact connected label. SO₅ now has a full mixed catalog:
four split and three nonsplit labels, preserving both regular rational classes.
The signed one-cycle torus meets the nonsplit label and gives `2(q²+1)θ(t)` at
identity and `2θ(t)` at either regular label. Embedded D₄ frames in SO₉ use
lattice-selected vector weights and weighted-diagram transport, retaining
18/14 canonical connected labels and 16/14 mixed classes. Independent signed
degree controls, complete canonical generalized Green coefficients and a
D₄×SO₃ product verify this action. The same odd-block and very-even rules
cover SO₁₂ and vector lattices in A₃ frames. The
[simultaneous SO₄×SO₄ action](mixed-classes.md#simultaneous-orthogonal-transport)
retains both relative orientations even alongside a GL₂(q²) factor.
[Transport around a Frobenius cycle](mixed-classes.md#rotations-within-a-frobenius-cycle)
keeps the two regular SO₄ labels distinct in SO₅×PSO₁₂ while a projective
component exchanges the two A₂ factors. [Exchanges between cycles](mixed-classes.md#exchanging-frobenius-cycles)
carry complete rational labels through matching return diagrams. SO₅×PGL₈
checks both GL₂(F₉) factors from all four choices of starting roots.
Generic eigenvalue-chart inference and validity over other
field branches are separate from this supplied-certificate operation. See the
[workflow and example](symbolic-deligne-lusztig.md#component-transport-contribution-expressions).

## Characteristic-two even SO class translation

Both vector forms have a lazy field-aware Jordan catalog via
`evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' })`.
It retains connected SO labels and paired-block invariants, including
full-isometry orbits which split into two SO orientations. Nonsplit
unipotent field getters share the native exact basis. Supplied classes
support symbolic Green sums and ordinary values including the
nonuniform D series at every even q. The nonsplit fixed-space
table uses the same source comparison at every rank. The
[order-two ICC blocks](icc.md#characteristic-two) use their own pairing normalization.
See [coverage, normalization and proof](orthogonal-character-values.md#even-so-in-characteristic-two).

## Ordinary orthogonal variants with SO sources

The [ordinary orthogonal guide](orthogonal-character-values.md#orthogonal-variants-with-a-direct-so-reduction)
documents `orthogonalVariantCharacterExpression`. Odd O and GO at odd q use
their scalar-times-SO decomposition, including both central O signs and an
independent formal GO scalar character. At even q, certified B/D central
isogenies transport individual SO labels to Spin, adjoint and compatible
half-spin forms. Connected scalar centers with split Frobenius supply their
primitive central-cocharacter coordinates exactly once. The total Frobenius,
original datum and chosen root frame are retained. Full adjoint fixed points
in odd characteristic, disconnected even O/GO and triality require separate
transport and are excluded from this reduction.

[Even-dimensional O on the outer component](outer-orthogonal-traces.md)
uses `evenOrthogonalOuterCharacterExpression` in both Witt forms. In odd
characteristic all supplied SO labels and outer Jordan classes are covered.
In characteristic two, `evenOrthogonalOuterExtensionData` gives the
[ordered Fourier coefficients](outer-orthogonal-traces.md#ordered-extensions-in-characteristic-two)
of every invariant residual symbol, the induction sign and the terms
of each odd-defect series. The full evaluator combines these with all
linear and unitary return factors in the local Witt frame.
At even q, [`evenOrthogonalFullClassTypes`](even-outer-classes.md)
lists and recognizes marked O, GO and PGO families on both components.
It records how SO classes fuse, computes exact multiplicities, centralizers
and class sizes, and evaluates a full row on formal eigenvalues.
`evenOrthogonalOuterClassTypes` specializes to the outer component and
lists the rational refinements of a partition.

## Remaining classical ordinary-character scope

Choose the **finite group** first. A finite central image and all rational
points of the adjoint group can have different classes and characters.
For example, `rootdatum('psp', 2*n)` gives rational PGSp, while a lift
to Sp with `descent: 'psp'` gives the finite image PSp.

**Formal** means the expression, including its field and orbit conditions,
can be built before choosing $q$. **Phases** means the indicated route
takes a prime power and rational phases or a marked finite column, keeping
the polynomial powers of $q^{1/2}$ exact. These descriptions refer to
ordinary values on supplied inputs. Unless specified, both Witt forms
and both characteristics apply where defined. The last column describes
class families available before specialization. Where no ordinary row catalog
is indicated, supply the dual label including its local unipotent choices.

| Group and field                                                                                          | Value on a supplied label                                                                                                                                                                                                         | Class families and required marks                                                                                                                   |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [GL, GU](type-a-character-values.md), all                                                                | Formal · `generalLinearCharacterExpression`, `unitaryCharacterExpression`                                                                                                                                                         | GL Jordan types and `unitaryClassTypes`. Choose primary orbits, partitions and eigenvalues.                                                         |
| [SL, SU, PSL, PSU](type-a-character-values.md#what-to-supply), all                                       | Formal · `specialLinearCharacterExpression` or `specialUnitaryCharacterExpression`, with `orderedConstituent` for a split restriction and optional central descent                                                                | Special-group catalogs retain the determinant fibre. Supply the Jordan or Hermitian origin and self-twist permutation. Projective images use lifts. |
| PGL, PGU, all                                                                                            | Formal · `projectiveLinearCharacterExpression`, `projectiveUnitaryCharacterExpression`                                                                                                                                            | Both projective catalogs include mixed classes and decorated scalar stabilizers.                                                                    |
| [Intermediate A and central tori](central-descent.md#from-a-based-root-datum), all                       | Formal · `intermediateTypeAPresentation` recovers the kernel and central action. Its `catalog` gives ordered expressions, degrees and multiplicities. `intermediateTypeACharacter` descends a full-group row.                     | All cosets, scalar fusion and dual twist orbits. Use the based datum or an explicit kernel. Keep the determinant reference.                         |
| [Sp, PSp](unipotent-mixed-values.md#individual-sp-and-psp-rows), all                                     | Formal · `symplecticCharacterExpression`, also `symplecticInvolutionSeriesExpression` for an odd-field negative symbol                                                                                                            | `symplecticClassTypes` on Sp. Keep fixed-space labels, the order of the negative symbol and the central sign for PSp.                               |
| [GSp, PGSp](symplectic-character-formulas.md), all                                                       | Formal · `symplecticCharacterExpression`, including exchanged returns and scalar descent                                                                                                                                          | GSp and projective symplectic catalogs. Supply the multiplier branch and simultaneous rational marks.                                               |
| [Odd-dimensional SO, O, GO](orthogonal-character-values.md#coverage-of-supplied-labels-and-classes), all | Formal · `orthogonalCharacterExpression`, `orthogonalVariantCharacterExpression` for scalar extensions. Odd-dimensional GSO equals GO and PGO reduces to SO.                                                                      | Odd fields use `oddOrthogonalClassTypes`. In characteristic two use `oddOrthogonalPolarClass` from Sp.                                              |
| Even-dimensional SO and O, odd                                                                           | Formal · `orthogonalCharacterExpression` on SO, [outer traces](outer-orthogonal-traces.md) and [scalar transport](orthogonal-similitudes.md#scalar-transport) for O                                                               | `evenOrthogonalClassTypes` retains SO orientations. Supply the O extension or induction and the discriminant on an outer class.                     |
| [GSO, GO, rational PSO and PGO](orthogonal-similitudes.md#route-map), even dimension, odd field          | Formal · `gsoCharacterExpression`, `goCharacterExpression`, `projectiveOrthogonalCharacterExpression`, `pgoCharacterExpression`                                                                                                   | `goClassTypes` and `pgoClassTypes` fuse full orbits. Keep the connected lift for GSO and PSO. `goCharacterParameters` starts with an SO row.        |
| Finite SO and O images, even dimension, odd field                                                        | Formal · `orthogonalImageCharacterExpression` and `fullOrthogonalImageCharacterExpression`                                                                                                                                        | Use SO or O lifts and test the character at $-I$.                                                                                                   |
| [Even-dimensional SO, O, GSO, GO, PSO and PGO](even-outer-classes.md), even field                        | Formal · connected SO, `evenOrthogonalSimilitudeCharacterExpression` and the full catalog's `expression`                                                                                                                          | `evenOrthogonalFullClassTypes` retains the SO fibre and both Dickson components. Keep the native twisted D marks.                                   |
| [Spin, Ω and GSpin vector sector](spin-assembly.md#vector-restrictions-before-choosing-a-field), odd     | Formal · `vectorSpinCharacterExpression` gives one GSpin row or a Spin restriction, conditional on the dual orbits when needed.                                                                                                   | Use SO class families and the norm condition. A split restriction gives the pair sum.                                                               |
| [Faithful GSpin](spin-assembly.md#the-quadratic-return-in-faithful-gspin), odd                           | Formal · `faithfulGSpinCharacterExpression` retains the nonsquare multiplier, quadratic symbol, GL and U residues, scalar and norm twist.                                                                                         | Supply the marked SO projection, covering lift and, for unequal D rows, the ordinary constituent. A split Spin restriction gives a pair sum.        |
| [Ordered faithful Spin](spin-assembly.md#ordered-faithful-spin-packets-before-choosing-a-field), odd     | Formal · `faithfulSpinPacketExpression` gives the individual rows for a positive-rank quadratic return with optional order-four slot.                                                                                             | Specify the residue modulo eight, Cayley and lift marks, native columns in B, quadratic values on free class orbits and local transports.           |
| [Signed Spin and Ω pairs](spin-assembly.md#signed-spin-packets-on-a-residue-class), odd                  | Formal · `signedSpinPacketExpression` handles both covering signs, fixed symbols, all self-opposite cores and exchanged GL and U four-sets.                                                                                       | Supply the rational flags, cuts and transports. Provide native subgroup columns to retain the primitive tests.                                      |
| [Marked Spin, Ω and GSpin](spin-assembly.md), odd                                                        | Formal · `regularSpinExpression` for the two-centre embedding and `stableHalfSpinExpression` for stable extensions. Phases · `generalSpinCharacter`, `spinPacket` and `regularSpinValue`.                                         | Supply the spectrum, lift, signs and local transport for faithful rows or ordered pairs.                                                            |
| [Spin and quotient row catalogs](spin-character-catalog.md), odd                                         | Formal · `spinCharacterCatalog` gives degrees, capacities, residue tests and the separate half-spin actions. Phases · `rows` gives individual packet parameters.                                                                  | Finite images of Spin. Matching two exchanged pairs uses the marked pullback.                                                                       |
| [Spin and quotient class catalogs](spin-class-catalog.md), odd                                           | Formal · `spinClassCatalog` gives class multiplicities, group and centralizer orders for finite images and [both full half-spin cosets](half-spin-classes.md).                                                                    | Individual marked classes, including diagonal fusion and negative Frobenius returns. Keep row-specific Levi marks separate.                         |
| [Finite PΩ](spin-assembly.md#central-quotients-of-marked-packets), odd                                   | Formal · `centralConditions` on vector rows and `signedSpinCentre` for pairs test the kernel. Evaluate an eligible row on a marked lift.                                                                                          | [`spinClassFusion`](spin-class-fusion.md) fuses marked Spin lifts over $g$ and $-g$ and gives image centralizer orders.                             |
| [Split half-spin](spin-character-catalog.md#full-rational-half-spin-rows), odd                           | Formal · `halfSpinFamilies` gives degrees and formulas on both cosets, including [quotient tori](spin-character-catalog.md#symbolic-quotient-tori). Phases · `row.value` specializes them.                                        | Supply the flag, Levi and [diagonal comparisons](spin-assembly.md#matching-unequal-nonsquare-returns) required by the row.                          |
| Spin, Ω, GSpin and compatible half-spin, even                                                            | Formal · `orthogonalVariantCharacterExpression` in the certified SO frame with compatible split central coordinates                                                                                                               | Use the corresponding SO labels. Retain the root order, central basis and any kernel-preserving twist.                                              |
| [Triality](triality-character-values.md#supported-rows-and-supplied-classes), both orientations          | Formal · eight unipotent rows, seven toral and seven positive-rank series with involutions at odd q. Use [central transport](central-descent.md#triality-with-a-central-torus) and `frame.expression(row)` for a torus extension. | Supply the owned torus or marked Jordan class. The square centralizer orders the exceptional pair on its support.                                   |

### Select a row and class before choosing the field

1. **Choose a parameter domain.** Fix the form, central quotient and
   characteristic or residue conditions. For an intermediate linear or
   unitary group, `branch(I)` means $\gcd(2n,q-\epsilon)=I$, with
   $\epsilon=1$ or $-1$ respectively. In odd-field Spin catalogs the
   second argument is a residue modulo eight. Neither choice fixes $q$.
2. **Keep the row and class coordinates independent.** A partition
   decorates an orbit. Its length, allowed starts and excluded coincidences
   are part of the domain. Retain the family multiplicities and capacity
   inequalities. Apply any central congruence to the row starts. An empty
   parameter domain at a small field differs from a valid character value
   of zero.
3. **Select the rational marks.** Choose the constituent and class in
   the same reference frame. Two classes with equal Jordan partitions
   can have different determinant labels. In a covering group keep the
   chosen lift and any Levi comparison independently.

For example, take the rational points of $\mathrm{SL}_6/\mu_2$.
Here `slmod` takes the coweight index $3$, so the covering kernel has
order $2$. This selects the second of three ordered constituents on
a nonlifting class, for the branch $q\equiv 7\pmod{12}$.

```ts
import { intermediateTypeAPresentation, rootdatum } from 'tschevie';

const frame = intermediateTypeAPresentation(rootdatum('slmod', 6, 3));
const branch = frame.catalog.branch(6);
const pair = (size: number) =>
  Array.from({ length: 2 }, () => ({ degree: 1, partition: [size], residue: 0 }));
const rows = branch.rowFamilies({ order: 3, primary: pair(1) });
const classes = branch.classFamilies({ order: 1, primary: pair(3) });
const row = Array.from(rows).find((r) => r.index === 1);
const column = Array.from(classes).find((c) => c.obstruction === 1 && c.labelPower === 0);
if (row && column) {
  const value = row.expression(column);
  console.log(value.formula.components.map((term) => term.order).join(', '));
}
```

```text
1, 3
```

Keep `value.row.coordinates` and `value.column.coordinates` with the
formula. They translate the compressed starts to the full primary slots.
The [quotient example](central-descent.md#quotient-families-and-representatives)
resolves the phases for all three rows. For full rational half-spin,
use [`imageExpressions` or `nonliftingFormula`](spin-character-catalog.md#choosing-a-value)
according to the class's `volume` bit. A [quotient-torus expression](spin-character-catalog.md#symbolic-quotient-tori)
retains both the dual congruence and the class orientation rule.

### Priorities for symbolic evaluation

The source map in `docs/classical-theory/scope.md` and the papers in
`papers/odd/` and `papers/even/` describe the mathematical inputs.
The review found no missing ordinary value coefficient on the specified
marked domains. The following distinctions matter when building a caller.

- **Phase evaluation.** The [regular Spin embedding](spin-assembly.md#regular-embeddings)
  and [triality](central-descent.md#triality-with-a-central-torus)
  retain the paired torus charts. For [primitive Spin signs](mixed-spin.md#later-primitive-signs)
  supply the subgroup comparisons when building the packet. The resulting
  polynomials give the two integrality tests at specialization.
- **Input preparation.** The [type A lattice](central-descent.md#from-a-based-root-datum)
  determines the attachment of the centre. A raw matrix additionally
  requires primary and Jordan decomposition, the form on each fixed
  space and comparison with the chosen Jordan basis or Hermitian cut.
  The public formulas consume these data. Arbitrary-matrix
  recognition and automatic row enumeration for every group remain separate.
  In dimension two [`orthogonalPlaneCatalog`](orthogonal-plane.md)
  gives the connected and full groups, similitudes and central forms
  in paired torus coordinates. The higher-dimensional orthogonal
  vector constructors start in dimension three, with even groups
  starting at four.
- **Conventions.** A marked pullback fixes the diagonal partner in an
  unequal four-member Spin packet. A generator choice fixes a torus
  coordinate system. The [triality square test](central-descent.md#triality-with-a-central-torus)
  distinguishes the exceptional columns on their support. Matching
  [external names](#external-labels-and-ordered-correspondence) can
  still require a generator anchor. Keep the orbit when a symmetry
  preserves all supplied marks and permutes the candidate names.

### Checks on the value routes

The determinant checks in `test/intermediate-type-a.test.ts` include a
nonlifting pair of three-chains, an order-four generator descending to
order two and independent unitary plane traces.
`test/intermediate-type-a-catalog.test.ts` checks the same ordered traces
from compressed spectra, inverse cubic rotations and the two adjoint
realizations of $S_4$. `test/intermediate-type-a-masses.test.ts` checks
both class equations and degree masses for all kernels in dimension six,
the independent $D_3$ counts and a two-dimensional central torus.
`test/intermediate-type-a-presentation.test.ts` checks both actions on
reordered chains, coupled central tori, integral weight descent and
geometric lifts in defining characteristic. The equal-order linear and
unitary examples distinguish the two central attachments by the weights
that descend. The catalog tests also check ties in scalar reduction
that only the central torus point separates.
The full orthogonal checks in `test/go-ordinary.test.ts` cover all four
odd-field branches.
In characteristic two `test/outer-orthogonal/even-full-catalog.test.ts` checks the two
symbolic component masses and the CTblLib fusion fibres in dimension
twelve. `test/signed-spin-packet-expression.test.ts` checks the marked
volume, absolute Gauss phase and primitive sign tests against ordered
values. `test/spin-class-fusion.test.ts` checks the volume stabilizers,
half determinants and symbolic centralizer orders.
`test/spin-character-catalog.test.ts` checks symbolic degree masses, the
four central sectors of split Spin₈(3) and both half-spin orbit counts.
`test/spin-class-catalog.test.ts` compares the class equations, central
translation traces and full rational half-spin totals.
`test/half-spin-classes.test.ts` compares both coset masses, the
split D₄ centralizer distribution and the ordered transfer signs.
`test/half-spin-rows.test.ts` and `test/half-spin-evaluation.test.ts`
check the two central sectors, the Steinberg norm, a regular torus
pairing and independent Green coefficients in rank six.
`test/spin-packet.test.ts` checks four ordered members, and
`test/half-spin-fork-oracle.test.ts` checks the nonlifting half norm.

### Triality and local column checks

For **triality**, check the row, the class and any external numbering separately.

- [Row parameters](triality-character-values.md#supported-rows-and-supplied-classes)
  include the residue periods and rational normalizer exclusions. For example,
  `[11,0]` has no admissible parameter at q=2. A valid row can still have
  value zero through a torus miss or cancellation.
- [Supplied classes](triality-character-values.md#one-supplied-class-evaluator-for-unipotent-rows)
  retain the original lattices and Frobenius. The guide links each construction
  and its conditions, covering all 29 even-q and 33 odd-q published column strata
  for the eight unipotent rows.
  The [cyclic A1³ comparison](triality-character-values.md#native-a1-cubed-class-transport)
  supplies ordinary Green inputs in both center forms. Its native generalized
  Springer and ICC metadata remain a separate capability.
- [External labels](triality-character-values.md#checked-marks-and-external-labels)
  require a fixed class representative and, for toral rows, a paired dual
  generator. The [ordered comparisons below](#external-labels-and-ordered-correspondence)
  identify which finite-table positions have independent anchors.

The ordinary half-spin statement has an explicit regression in
`test/orthogonal-variant-values.test.ts` using the kernel-preserving
involution on `rootdatum('halfspin', 8)` and the nonsplit SO source
label `62(11)`. The same test rejects triality in the SO-variant transport;
its separate ordinary API uses the triality toral provider.
The direct ordinary column route is tested with ICC and full-table
construction disabled.

On $C_4\perp E_4$ with a split identity four-space in characteristic two,
the [positive three-cycle proof](outer-orthogonal-traces.md#the-positive-three-cycle-on-a-four-chain-with-split-fixed-complement)
gives $Q_{(+3)}=(q^2-1)^2$ by rational parabolic descent.
The [four-chain parabolic proof](outer-orthogonal-traces.md#full-positive-cycles-with-a-four-chain)
extends the full positive-cycle value to every rank n≥3 and both
rational fixed-space signs in split O₂ₙ⁺, with both extension signs.
The public outer Springer API supplies the independent class,
component-group and relative $B_{n-d^2}$ labels in arbitrary rank.
The [principal-series proof](outer-principal-comparison.md) identifies
the normalized raw Green entries for every signed torus and every
marked outer unipotent class in the split form. The public Springer method
`greenValue` uses [Witt transport](outer-orthogonal-traces.md#local-marks-and-green-factors)
to return these polynomials in both forms. The ordinary evaluator uses the
same matrix for the defect-one part of every ordinary row.
The [cuspidal source comparison](outer-cuspidal-frobenius.md) proves
the split outer Frobenius multiplier at all odd-square sources.
The public `evenOrthogonalOuterCuspidalSource` selector evaluates
these unit-normalized traces on supplied rational unipotent classes
at source rank, with exact coefficients and component signs.
At positive relative rank, `generalizedGreenValue` evaluates the
marked local Green entries. Rank-six regressions compare the
repeated unitary and longer-orbit returns with CTblLib on all 171
outer classes of each form at q=2.

The [nonsquare GSp/PGSp audit](symplectic-character-formulas.md#ordinary-checks-with-an-exchanged-return-factor)
checks actual ordinary series on exchanged Sp(q²) classes: exact marked cuspidal
polynomials with GL primary ranks one through four, higher-return-rank Steinberg
values, mixed unipotence and a single scalar-trivial PGSp descent condition.
These are coefficient/argument checks, separate from external row-number matching.

The [defect-five B₆ check](symplectic-character-formulas.md#higher-defect-ordinary-induction-from-a-known-unipotent-column)
adds independently pinned unipotent inputs and a finite parabolic proof
for actual GSp/PGSp ordinary series with allocated GL₂ cycles.

### External labels and ordered correspondence

| External convention                              | Internal data and verified match                                                                                                                                                                                                 | Unfinished correspondence                                                                                                                |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| CHEVIE unipotent row and rational-column labels  | Committed exact coefficient fixtures, including both column modes, preferred D frames and triality class words                                                                                                                   | This does not provide external labels for all ordinary Lusztig series                                                                    |
| Odd-q symplectic Weil pair                       | Oscillator phase fixed on the split upper transvection, with the prescribed real/imaginary Gauss root                                                                                                                            | A different table's generator or additive character needs its change of convention                                                       |
| An–Hiss θ₃, classes C₁/C₂                        | Ordered negative symbol `[[0],[2]]` and native marks `211(11)` / `211(2)`, checked symbolically in `sp4-ordinary-literature-comparisons.test.ts`                                                                                 | This rank-two match does not pin every higher cuspidal pair by an independent Gelfand–Graev datum                                        |
| Deshpande θ₁₀ mixed row                          | The native cuspidal unipotent row B2 and the square classes of the two upper entries, with exact symbolic coefficients                                                                                                           | No arbitrary database numbering is inferred                                                                                              |
| Odd-q symplectic cuspidal pairs                  | Ordered [staircase GGGR selector](symplectic-gggr-staircase.md#using-the-selector) for pure negative cuspidal pairs at every square rank, with trace-compatible Gauss sums                                                       | Mixed cuspidal sources and external table origins need their own comparison. The S8(3) match is relative to a marked Weil row            |
| Split SL/PSL constituents                        | Whittaker-line origin and determinant label. Independent projectors and the [cubic SL₃ GGGR correspondence](sl3-split-labels.md) pin the stated frames                                                                           | No automatic matcher from arbitrary matrix or external table labels                                                                      |
| SU/PSU constituents                              | Regular datum, signed Frobenius slots and Hermitian cut origin. The [cubic SU₃ GGGR audit](su3-split-labels.md) fixes the norm-one determinant transport; SU₂(3) and GU₄(3) give independent checks                              | Printed Simpson–Frame indices need a marked Hermitian C₃ origin; general external matrix/table matching remains separate                 |
| Split SO₄ matrix class signs                     | [Determinant-form audit](so4-class-signs.md): rooted very-even orbits and Shoji primitive marks, with exact ordered ordinary coefficients                                                                                        | Other embeddings need frame transport; no unmarked ATLAS numbering is assigned                                                           |
| SO₈⁻(3) classes 3F / 3G                          | [Marked 3311 columns](so8-minus-class-columns.md): determinant/Witt conversion and independent 22/4 fixed-line counts                                                                                                            | Only the two class columns are matched; external irreducible labels remain unassigned                                                    |
| GO/PGO induced rows                              | Existing marked GSO row, its graph orbit, and scalar-trivial descent. Split tensor matrices independently check the sum                                                                                                          | External native GO/PGO row numbers are not assigned                                                                                      |
| Canonical GO/PGO polar rows                      | Singular-line permutation action, marked SO symbols and a reflection fixing both extension signs. [The pencil proof](orthogonal-similitudes.md#the-two-polar-constituents-on-nonsquare-outer-classes) gives ordered coefficients | External table row numbers are not assigned                                                                                              |
| Triality unipotent rows and columns              | [All eight rows and u labels](triality-character-values.md#unipotent-rows-and-regular-classes). At even q, u6/u7 match `62(11)`/`62(2)`, with ATLAS 8A/8B at q=2 and power checks at q=2,4                                       | Uniform values alone cannot order this pair                                                                                              |
| Triality toral family [14,0]                     | Primitive cyclic X weight and explicit theta(ab)=E(13) mark give CTblLib rows 31,32,33 with exponents 1,4,2 on 13A/B/C                                                                                                           | An unmarked generator needs a transport to the ATLAS word                                                                                |
| Triality toral family [15,0]                     | [Coroot conversion and q=3 power maps](triality-character-values.md#external-marking-for-150) identify CTblLib rows 51–53 relative to column 55 and connect the semisimple and mixed columns                                     | Cubing the generator and compensating the dual character preserves the block. The table alone does not choose a field generator          |
| Triality involution class labels [2,0..4]        | Himstedt's h4 root-group convention fixes c₂,₃/c₂,₄; at q=3 the square map anchors CTblLib columns 11/12 and the degree-3942 values −5,4                                                                                         | A different root-group or matrix pinning still needs its transport; the class and dual-character labels are different axes               |
| Triality dual involution character rows [2,0..3] | Degree ordering D\*(1,q,q³,q⁴), prescribed quadratic lattice pairings, both odd-q symbolic regimes and the independent q=3 degree-pinned four-by-five block                                                                      | Arbitrary external matrix origins still require their own transport; other dual series are separate routes                               |
| Triality A1³ class columns [3,0/1], [7,0/1]      | Marked SC coordinates (a,a,a²,a) map to adjoint (1,1,a,1); full paired/Frobenius certificates and the native identity/regular labels identify both center forms                                                                  | The comparison is for ordinary Green inputs; native generalized Springer/ICC metadata and arbitrary external matrix origins are separate |
| Triality A1 character rows [3,0/1], [7,0/1]      | Trivial/Steinberg order fixed by the q³ degree ratio; primitive integral center weight, separate moduli q−1/q+1, and calibrated h3/h7/h15 generator pairings match all three pinned generic regimes                              | Arbitrary external character numbering and uncalibrated generators remain separate matches                                               |
| Triality A2 character rows [4,0..2], [9,0..2]    | Dual partitions [3], [2,1], [1,1,1], physical return tori and Phi3/Phi6 pairings; the unitary preferred extension and singleton Fourier factors are explicit                                                                     | An unmarked external torus or matrix generator still needs its own pairing transport                                                     |

For the symplectic source comparison see
[the stated ordering boundary](unipotent-mixed-values.md#individual-sp-and-psp-rows)
and the [proof's normalization scope](symplectic-character-formulas.md).
For disconnected traces see [Digne–Michel 2015, Propositions 2.13 and 6.4](https://msp.org/pjm/2015/279-1/pjm-v279-n1-p10-p.pdf).
These results give specific normalized inputs, rather than every ordinary
outer coefficient for free. For automorphism and stabilizer reductions use
[Schaeffer Fry–Taylor, final v3](https://arxiv.org/abs/2005.14088v3)
with its corrected Theorem C and Section 16.

### Focused normalization question for further research

The [Sp₈ comparison](symplectic-gelfand-graev-ordering.md) computes both
GGGR multiplicities. Only the anisotropic two-block multiplicity space
supports the pair. The length-four mark and the trace Gauss sum determine
the order there. For [Sp₁₈ at (6,4,4,2,2)](sp18-gelfand-graev-ordering.md)
both binary forms must be anisotropic, and the six-chain and additive
marks determine the order with the Gauss root ratio. The
[uniform staircase theorem and selector](symplectic-gggr-staircase.md)
extend this to the pure negative pair at every rank $k^2$.
Mixed cuspidal sources and independent database row dictionaries
still require their own comparison.

On Ω and Spin the difference of two constituents is the trace
of the product of the normalized spinor intertwiner with the
representation matrix. The
[spinor-kernel analysis](classical-theory/spinor-kernel.md) gives
its support. For example the degree-two row of SO₃(3) sums to −1
at a regular unipotent, while its Ω₃(3) constituents have values
$\zeta_3,\zeta_3^2$ in the PSL₂ ordering. The
[signed flag formula](classical-theory/signed-induction.md) reduces
an irreducible rational product to its smaller ordered trace when
both factors admit the quadratic self-twist. The
[starting pairs](signed-spin-induction.md#starting-pairs-in-dimensions-three-to-six)
give explicit initial values in all four dimension residues.
[Paired Spin rows](paired-spin.md) handle exchanged free spectra
including cuspidal unitary staircases. For
[Theorem 17.4](classical-theory/elliptic-induction.md),
[local Green values](spin-local-green.md) give individual semisimple
and regular terms with supplied Gauss products and marked intersections.
For the [minimal-core labels of Theorem 19.1](domino-spin.md), the
selector also computes the intersections, pinned Gauss sums and
Fourier average. [Arbitrary staircase cores](domino-spin.md#staircase-cores)
use the mixed reference of [Theorem 25.1](classical-theory/staircase-cores.md)
for both covering signs, including additional exchanged four-sets.
The [defect-one formula](quadratic-spin.md) uses
the same marked terms on two symplectic factors exchanged by
Frobenius. The [ordinary sources](classical-theory/ordinary-sources.md)
give their full sum on every odd defect. The [pure cuspidal pair](quadratic-spin.md#the-pure-cuspidal-pair)
uses the adjacent triangular partitions and an oriented negative volume.
The [higher-defect expansion](quadratic-spin.md#higher-defect-cycles)
computes the marked local factors at every relative rank on a pure return.
[Half-spin extensions](half-spin.md) use actual quotient characters
on the other coset and a finite multiplicity test at a pure staircase.
The [fork calculation](half-spin.md#matching-orthogonal-forks)
uses signed triangular inversion for the two simultaneous choices.
The mathematical formulas also cover [additional exchanged slots at higher defect](classical-theory/relative-signs.md).
The [square-multiplier graph calculation](classical-theory/graph-values.md)
orders both relative forks in split type D. The [mixed calculation](mixed-spin.md)
uses the chain-subgroup Fourier test for later exterior primitives.
The [ordinary nonsquare return](orthogonal-spin-return.md#ordinary-values-and-pair-order)
uses the two ordinary components for the pair assignment. The full
mathematical audit in `docs/classical-theory/scope.md` in the source
tree covers the assembly of several exceptional factors.
