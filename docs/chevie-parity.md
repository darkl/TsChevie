# CHEVIE API coverage beyond ordinary evaluation

This inventory audits the public exports from `src/index.ts`,
`src/characters/index.ts`, `src/hecke/index.ts`, `src/rootdata/index.ts`
and `src/coxeter/index.ts` against
[Chevie.jl at a0a6890387c924be4e12cf6857c9ede87456be10](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The reference implementations are in `HeckeAlgebras.jl`, `KL.jl`,
`Chars.jl`, `Cosets.jl`, `PermRoot.jl` and `tbl/weyl*.jl`.

## Three character calculations

| Calculation                                    | Public entry                                              | Scope                                                                                                         |
| ---------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Ordinary characters of a Weyl group            | [`weylCharacterTable(W)`](weyl-characters.md)             | A, B/C, D, G₂, F₄, E₆, E₇, E₈, their direct products and the trivial group                                    |
| Generic Iwahori–Hecke traces                   | `HeckeCharacterTable`, `heckeCharacterTable`              | Those families on the supplied T-word lifts, with ordered roots and the stated splitting conditions           |
| Ordinary characters of finite reductive groups | [Symbolic selectors and evaluator](ordinary-selection.md) | The documented [intrinsic input domains](ordinary-coverage.md), retaining rational marks and field conditions |

Internal exceptional Weyl tables used by Green functions do not supply
generic Hecke traces at variable roots. A generic trace on a Weyl class
word also has a different argument from an ordinary value on a rational
Jordan class of a finite reductive group.

For a finite group given by its ordinary character values, the
[supplied table API](character-tables.md) works directly on the ordered axes.

## Hecke algebra, bases and cells

| Chevie.jl operation                              | Existing TsChevie implementation                                                                                                          | Remaining public API                                                                                                    |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `hecke`, `Tbasis` and multiplication             | `HeckeAlgebra`, `HeckeElement`, `basis`, `T`, synchronous single-term `.inverse()` and [bounded finite-sum inversion](hecke-inversion.md) | Finite sums extend the pinned single-term source; exact Laurent units, support-parabolic and coefficient-work limits    |
| Bar and `Cpbasis`                                | `HeckeBar`, `KazhdanLusztigBasis.bar` and `.basis` for compatible positive integral one-variable weights                                  | Multivariate ordered weight groups                                                                                      |
| `KLPol`                                          | [`kazhdanLusztigPolynomial`](hecke-kl.md) and `KazhdanLusztigBasis.polynomial` return exact ordinary P(y,w)                               | Unequal weights retain normalized Laurent coefficients                                                                  |
| `Cbasis`, `Dpbasis`, `Dbasis`                    | C, C′, D and D′ with sparse transitions, canonical trace and inverse-word dual labels                                                     | Implemented on the positive one-variable weight domain                                                                  |
| `left_cells` and preorders                       | `KazhdanLusztigCells` gives simple actions, left/right/two-sided cells and element/cell preorders                                         | Existing enumeration budget applies                                                                                     |
| `character(LeftCell)` and representations        | [Left-cell quotient columns, matrices, traces and exact decompositions](hecke-cells.md)                                                   | Same finite enumeration and weight domain as the cells                                                                  |
| `Wgraph`, `DualWGraph`, `WGraphToRepresentation` | [Rational graphs, equal-weight cell conversion and all F₄, E₆, E₇ and E₈ rows](hecke-wgraphs.md)                                          | Unequal-weight cell graphs retain Laurent edges                                                                         |
| `Lusztigaw`, `LusztigAw`, `AsymptoticAlgebra`    | [Indexed virtual vectors, Schur a/A endpoints and finite based-ring multiplication](hecke-asymptotic.md)                                  | Equal weights or positive rank-two/F₄ factors, with [full F₄ cells and signed units](hecke-asymptotic.md#full-f₄-cells) |
| Lusztig's H→J map (revised Theorem 18.9)         | [Exact sparse basis and generator images](hecke-lusztig-map.md)                                                                           | Same certified J domain, with [full F₄ checks](hecke-lusztig-map.md#full-f₄-example) at `maximumElements: 1152`         |
| `CharTable(AsymptoticAlgebra)` and J models      | [Native J characters and rational indexed actions](hecke-asymptotic-modules.md)                                                           | Signed cyclic left cells, including [all 25 F₄ actions](hecke-asymptotic-modules.md#full-f₄-models) under local bounds  |

The source comparisons and focused checks linked from the guides verify the
stated operations and normalizations. This inventory does not infer coverage
from an export name alone. The multiplication, bar, C′ and preorder algorithms
share their standard-basis kernel.
The default left-cell module uses C′ coordinates. Its explicit
`'sign-dual'` twist matches the equal-weight descent matrix convention
after basis alignment. The [source notes](provenance.md#left-cell-matrices-and-characters)
distinguish those matrices from cached character lists.

## W-graphs and representation providers

[Graph conversion](hecke-wgraphs.md) works over rational weights for
the finite crystallographic inputs of `Coxeter`. The graph action needs
one common ordered pair and a square root of its negative product.
The [left-cell quotient](hecke-cells.md) also supports unequal positive
integral weights. The following entries separate four different sources
of matrices in the pinned library.

| Reference provider                                                                                                                                     | TsChevie scope                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`KL.Wgraph(c)`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L989-L1021)                                | `leftCellWGraph` for equal-weight cells within the existing enumeration limit. Original quotient basis order is retained.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| [`Wgraph(W,i)`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/KL.jl#L1024-L1038) and stored `WGraphs`           | `irreducibleWGraph` supplies all F₄ and E₆ rows. `loadIrreducibleWGraph` also covers all 60 E₇ rows and all 112 [E₈](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl#L2952-L2974) rows, including the external literals and Curtis duals. H₃ and H₄ are outside the current group domain.                                                                                                                                                                                                                        |
| [`WGraphToRepresentation` and `DualWGraph`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1514-L1609) | Compact import/export, Curtis duality, both edge signs, ordered generators, sparse columns, traces and certified decompositions. The distinct complex reflection group format `WGraph2Representation` is outside this domain.                                                                                                                                                                                                                                                                                                                                       |
| [`representation(H,i)`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/HeckeAlgebras.jl#L622-L658)               | [`heckeRepresentation`](hecke-representations.md) selects a type-A Specht module, a [B/C bipartition](hecke-bipartitions.md), a [D constituent](hecke-even-signed.md), [direct G₂/F₄ formulas](hecke-explicit.md) or a stored equal-parameter graph for F₄ and E₆–E₈. It includes the unit and arbitrary tensor products of these models. [Generic coset traces and intertwiners](hecke-cosets.md) cover split, ²A, ²D, ³D₄, ²E₆ and component cycles on their stated domains. Triality uses all seven actual pinned models and its source preferred normalization. |

In E₈ the [eight-column certificate](hecke-wgraphs.md#certifying-an-e₈-character)
uses matrix traces to identify an ordered row. The other character entries
come from that row. The `trace` method always uses the sparse graph action.

[A](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyla.jl#L110-L119) uses Specht models, implemented here in a [scaled Murphy basis](hecke-representations.md#the-polynomial-specht-action).
[B/C](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylbc.jl#L203-L204) and
[D](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyld.jl#L145-L150) use imprimitive models. TsChevie implements B/C in a [polynomial shuffle basis](hecke-bipartitions.md#the-generator-rule).
D restricts this basis and uses a [cyclic construction](hecke-even-signed.md#a-cyclic-line-for-the-generic-split-row)
for the two constituents of each equal pair.
[G₂](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylg2.jl#L84-L98) has direct generator formulas.
The [unequal F₄ branch](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weylf4.jl#L295-L319) also supplies
separate matrices. TsChevie supplies all six G₂ and all 25 F₄
matrix rows through the indexed dispatcher. The [direct models](hecke-explicit.md)
use a splitting choice in degree two for G₂. Every F₄ row works over
the polynomial ring in the four ordered roots, including zero and
repeated specializations.

## Character and Schur providers

| Family                                           | Generic traces                                                                   | Standard-trace Schur elements       | Provider status                                           |
| ------------------------------------------------ | -------------------------------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------- |
| A                                                | Arbitrary rank, including the trivial group                                      | Quantum hooks                       | Implemented                                               |
| B/C                                              | Arbitrary rank, independent special-node and chain pairs                         | Generalized hooks                   | Implemented                                               |
| D                                                | Irreducible Dₙ for n≥4; D₃ uses A₃                                               | B restriction with split correction | D₂ uses A₁ × A₁                                           |
| G₂                                               | Six rows over the splitting ring, 32 entries over the base ring                  | Same root-product convention        | Implemented                                               |
| F₄                                               | 25 rows in independent long/short pairs                                          | Native cyclotomic models            | Implemented                                               |
| E₆                                               | 25 rows in a common ordered pair                                                 | 25 aligned cyclotomic products      | [Implemented](hecke-e6.md)                                |
| E₇                                               | 60 rows in the specified splitting Laurent ring, with entrywise base-ring access | 60 aligned cyclotomic products      | [Implemented with explicit root choices](hecke-e7.md)     |
| E₈                                               | 112 rows in the splitting Laurent ring, with 12,448 base-ring entries            | 112 aligned cyclotomic products     | [Implemented with explicit root choices](hecke-e8.md)     |
| Reducible products                               | Tensor products with independent root choices and transported class words        | Products of factor elements         | [Implemented with single-entry access](hecke-products.md) |
| Noncrystallographic and complex reflection types | Outside current `Coxeter` inputs                                                 | No providers                        | Group and coefficient domains precede tables              |

The pinned E₇ and E₈ Hecke tables use v²=−a/b and retain its sign. The
explicit choice `rootParameter` supplies r=(−b)v. Changing the choice
exchanges the E₇ degree-512 pair or both E₈ degree-4096 pairs. E₆ needs
no splitting root. These trace algorithms are independent of W-graphs.

All implemented Schur providers retain the nonzero Laurent-monomial-root
contract. Trace polynomials support wider specializations. Neither operation
asserts generic-row irreducibility at every specialized parameter.

## General character-table operations

Chevie.jl's [`CharTable`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1127-L1133)
records the ordered axes, character matrix, centralizers and group order.
Its [scalar product and decomposition](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1243-L1293)
use complex conjugation and class sizes. The [induction table](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1859-L1877)
also needs the fusion of source classes into target classes.

[`ordinaryCharacterTable`](character-tables.md) accepts a complete class
axis and any subset of ordinary irreducibles of a finite group. It keeps
cyclotomic values, checks Hermitian orthogonality and distinguishes a
projection onto known rows from an exact virtual-character expansion.
`ordinaryClassFusion` checks a supplied subgroup map and gives restriction,
induction and exact multiplicities without accessing group elements.
[`possibleOrdinaryClassFusions`](character-tables.md#searching-for-compatible-maps)
searches from partial image constraints with separate node, work and result
bounds. It preserves distinct label choices. Search completion is independent
of the completeness of either character axis and gives no embedding certificate.
[`possibleOrdinaryPowerMaps`](character-tables.md#searching-for-prime-power-maps)
uses the GAP3 [`Powermap`](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/lib/ctmapcon.g#L1840-L1878)
convention of one prime exponent at a time. Whole maps keep the original
labels. Supplied and proposed maps share the
[cyclic normalizer test](character-tables.md#power-maps-and-practical-limits).
Only completed, consistent searches can report forced entries.
[`ordinaryCyclicRestriction`](cyclic-restriction.md) composes supplied
maps on one cyclic subgroup. It preserves the `char_powers_class` trace
order and computes the counts of the roots in `eigen` by exact Fourier
inversion. Missing traces remain explicit.
[`ordinarySchurFunctor`](schur-functors.md) uses those traces in the
Jacobi–Trudi identities. It follows the centralizer normalization in
Chevie.jl's [`schur_functor`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1327-L1368).
An individual entry can be determined by cancellation even when the
entire cyclic spectrum is unavailable.

TsChevie supplies [indexed ordinary Weyl tables](weyl-characters.md) for
all named crystallographic families, arbitrary products and the unit.
They provide native class power maps, exact rational scalar products,
internal tensor products and integral or rational decompositions.
Classical labels and entries are selected on demand; factored operations
avoid full Cartesian enumeration. The generic Hecke tables keep their
separate trace semantics and existing synchronous API. The additive
[Hecke coset facade](hecke-cosets.md) uses the same native ordinary axes
with generic T-word traces and explicit preferred intertwiners.

| Pinned operation                                     | Current facade                                                                                                     | Domain or remaining work                                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Native class power maps                              | `WeylCharacterTable.power` and `powerMap`                                                                          | All supported crystallographic families, products and rank zero                                 |
| `scalar_product`, `decompose`                        | `WeylClassFunction.scalarProduct`, `coefficients`, `decompose`                                                     | Exact rational values; integral virtual-character decomposition                                 |
| Internal character tensor products                   | `WeylClassFunction.tensor`                                                                                         | Pointwise ordinary product, retaining factorization                                             |
| `CharTable`, complex scalar products and `decompose` | [Supplied data](character-tables.md), including partial rows and class powers                                      | Exact cyclotomic coordinates and signed integral expansions                                     |
| `schur_functor`                                      | [Schur, symmetric and exterior powers](schur-functors.md), including `ordinarySchurEntry`                          | Ordinary characters on supplied tables with explicit trace dependencies and work limits         |
| Supplied subgroup fusions and `induction_table`      | [`ordinaryClassFusion`](character-tables.md#restriction-and-induction)                                             | Necessary compatibility checks on the supplied class images and available rows                  |
| `fusion_conjugacy_classes`, `induction_table`        | [Root embeddings](weyl-fusion.md) and [certified arbitrary word maps](weyl-word-fusion.md), sharing lazy branching | All supported Weyl sources and targets, including explicit kernels with deflation and induction |
| Ordinary Weyl coset tables                           | [Preferred rows, native classes and actual power targets](weyl-cosets.md#native-coset-tables)                      | Split, ²A, ²D, ³D₄, ²E₆ and component cycles; lazy indexed axes, exact W-centralizers           |

The existing Harish–Chandra and Lusztig maps operate on finite reductive
characters. They do not supply the ordinary Weyl subgroup operations in this
table. Internal Weyl and family Fourier matrices serve their own algorithms.

## General word-defined Weyl maps

[`weylWordFusion`](weyl-word-fusion.md) checks Coxeter relations and exact
image order on ambient roots, or verifies proposed inverse words on both
presentations and both compositions. Generator images need not be reflections.
It retains all native labels, supports products and transported frames, and
requires injectivity by default. Explicit noninjective maps report their kernel;
their adjoint averages over that kernel before induction from the image.

The existing root-fusion contract is unchanged. Both kinds share one sparse
class-map and branching implementation. An inverse certificate permits direct
class fibers on huge isomorphism axes. No source or ambient group elements
are enumerated; Schreier point orbits and class sums have independent bounds.
The [supplied table API](character-tables.md) shares the centralizer-weighted
sums. Its subgroup maps carry no generator-level certificate.

## Reflection-subgroup normalizers

[`weylSubgroupNormalizer` and `weylNormalizer`](weyl-normalizers.md)
supply exact normalizer and quotient orders, based complement generators,
faithful ambient root actions, split factorization and source-word conjugation.
Parabolics use standard-subset galleries and Schreier point-stabilizer chains;
nonparabolic inputs use bounded conjugate-subsystem orbits. Ambient components
are factored independently. No ambient Weyl-group scan is required.

The complement is determined by the embedded simple base. Its diagram action
can have a kernel. General nonreflection normalizers and normalizers in
larger diagram-extension groups remain outside this facade.

[`weylRelativeGroup` and `weylRelativeCoset`](weyl-relative.md) implement
the distinguished standard-parabolic cases of `relative_group` and
`relative_coset`. They provide the relative Cartan matrix, ordered generator
lifts, inverse and quotient maps. A stable base gives the induced Frobenius
and a lift of each native relative column to the original lattices, without
listing the quotient. Other normalizer quotients retain their based actions
without an inferred Coxeter presentation.

## Rational twistings and reflection subcosets

[`twistings(W)` and `diagramTwistings(W)`](root-data.md#diagram-twistings)
give all based diagram automorphisms of a standalone finite crystallographic
datum that fix the central character space and preserve the full lattice.
The [one-argument source operation](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Cosets.jl#L505-L546)
includes component permutations and distinct conjugate actions. The indexed
interface recognizes full matrices and simple permutations. The guide
specifies the deterministic order, resource bounds and central-action scope.

[`rationalTwistings`](rational-twistings.md) classifies every rational
form of a fixed embedded reflection subgroup on the documented finite
crystallographic root-datum domain, subject to explicit computation bounds.
Each factor uses its own parabolic or root-set orbit. The same traversal
supplies both normalizer generators and a path to the required Frobenius
image without enumerating the ambient Weyl group. Nonempty subsystems retain
ambient-shortlex quotient labels. Maximal tori use native twisted coset
axes and their lazy product indexing. Entries provide quotient class
sizes/centralizers, recognition and on-demand `subspets` with the full
paired lattice action. Transporter choices are validated computational
shortcuts, not extra rational markings.

This covers the fixed-subgroup `twisting_elements`/`twistings` operation.
The synchronous `twistings(parent, roots)` enumerates the ambient Weyl group.
The indexed catalog uses a separate quotient bound for nonempty subsystems.
The distinguished relative table offers indexed access under the hypotheses above.
A Levi interpretation requires a parabolic subsystem; formal reflection
subcosets do not assert reductive realizability in every characteristic.

[`weylCosetFusion` and `weylSubcosetFusion`](weyl-coset-fusion.md)
certify paired inclusions with the normalized full Frobenius shift. The
native class map commutes with powers into the actual target cosets.
Preferred restriction and induction give signed coefficients. Arbitrary
nonreflection coset homomorphisms and larger diagram-extension normalizers
remain outside this domain.

## Ordered remaining work

1. Prioritize practical E₇ and E₈ left-cell recognition. Compare generalized
   τ-invariants of two words by following common right star operations.
   A mismatch of right descent sets witnesses inequality. Exhausting all
   reachable pairs proves equality of the invariants. An interrupted
   comparison leaves the answer open. In equal-parameter E₈,
   [Geck–Halls, Definition 5.5 and Theorem 6.4](https://arxiv.org/pdf/1401.6804#page=14)
   also require equal, independently certified word a-values for the
   left-cell criterion. E₇ needs its own justification. Relative KL
   polynomials, constructible characters and involution models are related
   targets.
   An independent reference is Meinolf Geck's
   [PyCox 1.6180](https://github.com/geckmf/PyCox/blob/750a004cbc6090ff43676397b15f77e64a0a1215/chv1r6180.py#L15273-L15694)
   and the [published algorithms](https://doi.org/10.1112/S1461157012001064).
   The [PyCox source](https://github.com/geckmf/PyCox/blob/750a004cbc6090ff43676397b15f77e64a0a1215/chv1r6180.py#L1-L17)
   is GPL-3.0-or-later. It serves only as an external oracle. Its code
   and representative data remain outside the package.
2. Extend coefficient fields for Schur elements at nonmonomial roots and
   for character values and models requiring roots outside the Laurent ring.
3. Extend [J computation](hecke-asymptotic-modules.md) to additional
   unequal-parameter domains when the required certificates are available.
   Arbitrary unequal B_n remains outside the present certificate.
   The generic inverse of phi, the right-hand variant of the map and
   balanced generic models are separate from the rational actions at v=1.

Wider reflection-group domains require their own group and coefficient
providers. Noncrystallographic coverage for H₃, H₄ and I₂(m) remains open.

The finite reductive ordinary milestone retains its
[coverage caveats](ordinary-coverage.md). These provider tasks do not
change its supported domains.
