# Source layout

The main public entry points are `tschevie`, `tschevie/coxeter`,
`tschevie/rootdata`, `tschevie/unipotent` and `tschevie/hecke`.
The narrower `tschevie/green`, `tschevie/weyl`, `tschevie/hecke/algebra`,
`tschevie/hecke/representation`, `tschevie/hecke/cosets` and
`tschevie/hecke/asymptotic` entries expose
the same functions and constructors as the corresponding broad entry.
`tschevie/ordinary/groups` lists field templates. `tschevie/ordinary`
also exposes the [on-demand selector](browser.md). Import these public
paths in applications.

## Browser delivery

`src/unipotent/class-functions/selection/Dispatch.ts` validates requests
and routes them to one provider. `Selector.ts` imports those providers
statically. `Lazy.ts` uses literal module imports inside callbacks so a
bundler can identify the split points without executing them. The field
menu uses scalar conditions and small residue lists. It never constructs
a Weyl or character table.

`scripts/browser/ModuleEffects.ts` inspects the JavaScript emitted by
TypeScript on every build. Under `dist/` it generates package metadata
listing modules with possible initialization. Pure re-exports, function
declarations and plain data may be pruned. The audit retains calls,
constructor invocations, assignments and static initializers. Providers
are reached through explicit value imports. A bare import fails the build
so a new dependency on load order must be checked before changing that
contract.

The package includes source files for the JavaScript and declaration
maps. The E₈ [W-graph blocks](browser.md#indexed-hecke-transfer-costs)
contain only generated string constants. Their compiled modules carry
the payloads and attribution. The manifest excludes the duplicate
TypeScript literals, and `scripts/build.ts` removes the corresponding
map references and files from the compiler output. The graph router
and decoder retain their sources and maps.

## Root-datum construction

`RootSubsystem.ts` generates paired embedded subsystems on unchanged ambient
lattices. `RootDatumSubcoset.ts` combines them with the full wF action and
retains inclusion maps. `RootActions.ts` checks ordered root and coroot
inclusions using cached positions in immutable root lists.
`RootDatumCoset.ts` verifies the two input actions once, then composes
simple-reflection permutations during chamber descent while updating
the full character matrix.

`Twistings.ts` dispatches by arity. `rootdata/twistings/Diagram.ts`
computes the lattice stabilizer of the based diagram action.
`coxeter/PermutationIndex.ts` uses ordered transversals and the point
stabilizers in `PermutationGroup.ts` to index its elements.
For a specified embedding, `TwistingClasses.ts` computes
normalizer-quotient conjugacy orbits on full ambient roots. Both `allwords`
and this enumeration reuse `coxeter/WeylEnumeration.ts`, while `subspets`
constructs the resulting embedded lattice actions.

`rootdata/twistings/Factory.ts` adds an indexed asynchronous catalog.
`Construction.ts` uses the normalizer's paths for transport and shares
chamber descent between transport and class recognition.
`Quotient.ts` computes twisted classes in the based complement.
Maximal tori use the native coset axes. In either case
`Catalog.ts` caches individual entries and their optional subcosets.
`CosetOrder.ts` checks ambient-word or same-datum power origins. Subcosets,
twisting entries and twisted Weyl columns share its full-lattice order rule.
`coxeter/RootComponents.ts` and `coxeter/Inputs.ts` share component
inclusions, array and option validation, and numeric shortlex order.
`coxeter/Computation.ts` checks exact resource bounds
without importing character providers.

`rootdata/semisimple/` groups the geometric and finite-field computations by
responsibility. The public root-data barrel exports the same constructors,
functions and record types from these internal folders:

| Folder      | Responsibility                                                                 | Representative modules                                                              |
| ----------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `geometric` | Exact torus points, Weyl transport and geometric centralizers                  | `SemisimpleElement`, `SemisimpleOrbit`, `SemisimpleCentralizer`                     |
| `rational`  | Frobenius descent, centralizer orders and finite-field class catalogs          | `RationalSemisimpleClasses`, `ComponentDescent`, `SemisimpleClasses`                |
| `tori`      | Rational torus lattices, matching points and individual centralizer transports | `RationalTorusPoints`, `SemisimpleTorusIntersection`, `TorusIntersectionTransports` |

`SemisimpleCentralizer` reuses `RootSubsystem.ts` for the connected embedded
datum; the component complement retains full lattice matrices and ambient
words. Weyl words use the existing Coxeter descent code, independently of
full-group enumeration.

`RationalSemisimpleClasses.ts` assembles the given-orbit descent.
`AlcoveTransport.ts` supplies a finite-candidate transporter;
`ComponentDescent.ts` computes Frobenius and coboundary classes on the full
component complement; `ReductiveOrder.ts` combines component-return degrees
and full-lattice determinants. `algebra/CharacteristicPolynomial.ts` shares
the exact Newton-trace kernel with the Ree character determinants, and
`algebra/FiniteField.ts` supplies common prime-power validation.

`SemisimpleClasses.ts` assembles complete finite-field catalogs from
`twistings`, exact Weyl-orbit deduplication and the existing rational descent.
`RationalTorusPoints.ts` computes the qF−I Smith kernel in the full ambient
lattice and enumerates residue tuples after the total point budget is checked.
`SemisimpleClassesTypes.ts` keeps the public torus, rational-label and limit types.

`SemisimpleTorusIntersection.ts` joins the Smith torus points to one geometric
point orbit and the selected rational class. `TorusIntersectionTransports.ts`
certifies each component correction and builds its embedded connected-centralizer
torus; `TorusIntersectionTypes.ts` keeps points and individual transport records
separate. Positive-base descent and point-orbit words reuse the semisimple
helpers. Mixed classes and torus matching share owned rational-class selection.
`RootActions.ts` converts full-lattice actions into indices in immutable root
rows for component descent, torus transports, mixed-class fusion and the
connected central-torus quotient. Root-datum and Frobenius constructors retain
paired-root validation. Geometric traversal, finite-field enumeration and torus
matching reuse one exact coordinate key, scoped to the original datum owner.

`rootdata/RootDatumConstructors.ts` keeps the public overloads, argument checks,
torus facade and `supportedRootData`. `SplitRootData.ts` owns the integral split
constructions and shared dimension/torus helpers. `TwistedRootData.ts` equips
those data with graph and full ambient Frobenius actions. Discovery retains
registry insertion order: split names first, followed by twisted names.

## Mixed conjugacy classes

`conjugacy/MixedClasses.ts` composes rational semisimple descent with lazy
unipotent metadata on the original connected-centralizer datum.
`MixedClassActions.ts` certifies the component permutations using family
actions and rooted type-A tuples. `MixedClassTypes.ts` defines connected labels
and fusion orbits. The facade is exported from `tschevie`.

`unipotent/products/classes/RootedPartitions.ts` transports factor parameters through
certified root embeddings. `CentralTorusClasses.ts` supplies a class-only
adjoint quotient model when saturated root characters certify a connected
central torus kernel; the public record keeps the original lattice and F.

## Hecke algebra, C′ basis and cells

`hecke/HeckeAlgebra.ts` validates quadratic-root parameters in the actual
Coxeter frame. `HeckeElement.ts` supplies immutable sparse algebra operations.
`StandardBasis.ts` owns the common right-descent multiplication and lazy basis
metadata cache. Standard coefficient queries and weighted-basis word reduction
reuse that same canonical-word cache. `HeckeTypes.ts` keeps the coefficient and
word contracts explicit.
`WeightedParameters.ts` validates the positive integral weight convention and
owns both directions of the parent/normalized coefficient change. C/C′
conversions and the D/D′ longest transport reuse those same weight scales.
`HeckeBar.ts` computes semilinear bar images independently of the C′ basis.
`KazhdanLusztigPrime.ts` shares normalized C′ columns and simple actions
between `KazhdanLusztigBasis.ts` and the cell engine. The descending
recurrence works on canonical words and sparse integral Laurent powers.
Only requested supports are cached.
`KazhdanLusztigConversions.ts` supplies the signed coefficient involution
and sparse triangular conversions for all four bases.
`KazhdanLusztigDual.ts` computes cached longest complements and the
semilinear transport for the native D/D′ labels. The public polynomial facade
extracts ordinary P(y,w) from the existing equal-weight engine.
`hecke/cells` obtains right actions from left actions by inversion.
`CellPreorder.ts` supplies iterative
strongly connected components and reachability, and `KazhdanLusztigCells.ts`
keeps enumeration, inversion and immutable public indices together.
`CellTypes.ts` distinguishes C′ action coefficients from standard-basis terms.
`CellRepresentation.ts` takes the within-cell blocks of the cached left
actions and handles the two generator conventions.
`PrimeCellColumns.ts` applies the C′ shortening recurrence within a
left-cell quotient. Both actions look up quotient coordinates using
the same canonical word objects. The recurrence shares Laurent arithmetic with
`KazhdanLusztigPrime.ts` and keeps intermediate columns local to a call.
`hecke/representation` shares the matrix product and trace code across
[left cells](hecke-cells.md), [W-graphs](hecke-wgraphs.md) and
[indexed models](hecke-representations.md). `Dispatcher.ts` selects
one model per identified component. `Tensor.ts` restricts words to
the factor frames shared with the table in `characters/products/Factors.ts`.
`characters/ClassicalAxes.ts` indexes partitions and bipartitions by block
size for both the representation dispatcher and ordinary Weyl tables.
Its common `IndexedAxis` contract retains bigint positions. The two D axes
share their counting tables, while each lookup has an independent cursor;
no global cache or full label catalog is needed.
`TableauAction.ts` handles sparse columns, products and class traces.
`representation/type-a` supplies tableau ranking, Garnir straightening
and the Specht module. `representation/type-b` indexes binary shuffles
and couples two Specht actions through the [special generator](hecke-bipartitions.md#the-generator-rule).
`representation/type-d` restricts that action at special roots $(1,-1)$.
`EvenSigned.ts` handles fork labels and the opposite-root fold.
`SplitBasis.ts` constructs the [polynomial lattice](hecke-even-signed.md#polynomial-columns-at-arbitrary-roots)
for two equal shapes.
`representation/exceptional` contains the lazy G₂ and F₄ direct formulas.
`F4Data.ts` stores the nine normalized models, including the two
[basis changes](hecke-explicit.md#two-changes-of-basis) computed by
`scripts/oracles/HeckeF4MatrixSource.ts`. `F4.ts` applies the row
substitutions and clears negative exponents before specialization.
`characters/f4/F4Parameters.ts` supplies the ordered root pairs and polynomial
substitution for both the direct matrices and the separate trace formulas.
It imports neither data set.
`Character.ts` evaluates class lifts, identifies single E₈ rows with a
[certificate](hecke-wgraphs.md#certifying-an-e₈-character) and uses exact
Weyl scalar products for general decompositions. Models with known
constituents check their ordered class traces in the full Laurent ring.
`MatrixAction.ts` validates generator words in the ambient frame, extends sparse
columns and traces to algebra elements, and builds dense matrices on request.
Its indexed generator matrices and the J model adapter share the frozen
column projection in `Columns.ts`.
`hecke/wgraphs` separates graph data and duality, the compact format,
equal-weight cell extraction and the stored F₄, E₆, E₇ and E₈ graphs.
`Graph.ts` shares the frozen descent and edge arrays across conversions
when they belong to the same group. `Compact.ts` lifts each fan block's
weights once. `IndexedGraph.ts` compiles the active edges and evaluates
one column at a time. `Representation.ts` checks ordered roots and applies
the chosen convention. `LazyCatalog.ts` loads the E₇ and E₈ data in
blocks that keep dual pairs together. `e8/Decode.ts` restores the
selected compact literal.
`hecke/characters` keeps the character-table provider boundary separate:
`HeckeCharacterTable.ts` is the public facade and registry,
`HeckeCharacterTypes.ts` names the exact labels and matrix types,
`TypeACharacterProvider.ts` transports native minimal class words and memoizes
traces. `TypeACharacterValues.ts` keeps its homogeneous recursion reusable by D.
`BrokenStrips.ts` supplies the partition-only recursion data and exact
positive-strip weights shared by the A/B character recursions.
It reuses partition enumeration, labels and centralizer arithmetic without
loading Green or ICC providers.
`SchurHooks.ts` shares formal quantum-hook cancellation and exact ordered-root
normalization. `TypeASchurElements.ts` applies the partition-statistic shift;
`TypeBSchurElements.ts` adds generalized cross hooks and the sorted-union shift.
`SchurElementCache.ts` shares lazy row/vector caching across family providers,
retaining exact zero entries and keeping character traces independent.
`TypeBCharacterProvider.ts` supplies signed-cycle labels and native minimal
lifts in the caller's B/C frame. `TypeBCharacterValues.ts` shares the broken-strip
helper for positive cycles and removes connected hooks for negative cycles,
with the two root pairs homogenized before specialization.
`TypeDCharacterProvider.ts` restricts B traces, applies the A split correction
and transports pure even-signed labels and class words. Both split indices are
retained; no Green or ICC tables are loaded to construct these character tables.
`TypeDSchurElements.ts` reuses the B hook product at special parameter 1 and
applies the index-two trace factor, retaining a full element on each split row.
`G2CharacterProvider.ts` transports paired-root labels and class words.
`G2Parameters.ts` shares the exact root-product convention between
`G2CharacterValues.ts`'s rotation traces and `G2SchurElements.ts`'s standard-trace
products. The same lazy row/vector cache serves all Schur providers.
Independent parameter coordinates use the existing rational Laurent ring.
The cohesive `characters/f4/` modules separate provider/frame transport,
native metadata, pooled normalized polynomials and homogeneous evaluation.
The two data modules are generated explicitly from the pinned exact oracle;
the compact polynomial pool retains the native 25-by-25 index matrix.
Trace access evaluates the four-root polynomials on demand.
The exact named-variable coefficient ring lives in
`algebra/MultivariateLaurentPolynomial.ts`; it uses the existing rational type.

## Supplied ordinary tables

`src/characters/` validates finite class and character axes and uses
`algebra/ClassSums.ts` for the pairings and induction sums shared with
Weyl tables. `Axis.ts` indexes classes by order on first use.
`ClassFunction.ts` checks integral coordinates, Adams operations and
residual norms. `Powers.ts` checks power cycles and generates the relevant
unit actions from the cyclotomic fields. `Fusion.ts` validates supplied maps
and complete candidates. `MapSearch.ts` shares the bounded traversal,
image constraints and power comparisons between `FusionSearch.ts` and
`PowerSearch.ts`. `PrimeCharacters.ts` tests kernels, cyclotomic
congruences and the cyclic eigenspaces of tensor powers.
`PowerTraces.ts` validates character inputs and work limits for cyclic
restriction and Schur functors. It follows powers of one generator and
resolves Galois translates of divisor traces. `CyclicRestriction.ts` exposes these
traces and uses `CyclicSpectrum.ts` for the
[Fourier transform](cyclic-restriction.md#exact-fourier-inversion)
by Ramanujan sums. `Schur.ts` shares the traces and calls
`JacobiTrudi.ts` for [Schur functors](schur-functors.md) with formal
missing powers. The dimension and type A quantum degree formulas share
`algebra/PartitionHooks.ts`.
See [supplied ordinary tables](character-tables.md) for the public API.

## Ordinary Weyl class functions

`hecke/weyl/WeylCharacterTable.ts` loads connected providers on demand and
combines their indexed axes in the original Cartan component order.
`ClassicalFactors.ts` reuses `characters/ClassicalAxes.ts`, hook dimensions
and Murnaghan–Nakayama values. `ExceptionalFactor.ts` specializes only the
selected generic family and loads its pinned prime power maps separately.
`NativeClassical.ts` supplies the labels and words shared by generic tables,
ordinary tables and D representations, without importing a trace provider.

`ClassFunction.ts` supplies immutable public functions with sparse value
caches. `FunctionModel.ts` keeps factored terms, known irreducible pairings,
the common centralizer-weighted rational sum and explicit enumeration bounds.
It does not share a pairing with the Hecke algebra's canonical trace:
ordinary scalar products and generic trace duality have different semantics.
`ExceptionalClasses.ts` implements the pinned complete exceptional class
keys, rejecting collisions; classical recognition reuses the signed-word
algorithms. `fusion/Embedding.ts` checks paired Cartan entries and the full
root action and shares table-free subsystem construction with normalizers.
`fusion/ClassMap.ts` caches transported class images and
fibers, with inverse root transport for equal-order embeddings.
`fusion/Factory.ts` loads the root machinery only when an embedding is
requested. Restriction and induction return ordinary rational class
functions; they do not load unrelated family catalogs or coset tables.
See the [ordinary Weyl guide](weyl-characters.md) for labels and domains.

`fusion/WordCertification.ts` checks arbitrary generator-word maps by their
Coxeter presentations and exact image order, or by two verified inverse maps.
`ClassFusion.ts` retains root-specific marks; `WordFusion.ts` retains kernel,
image and certificate data. Both reuse the same class transport and adjoint.
The generic bounded root-permutation work and Schreier order chain live in
`coxeter/PermutationGroup.ts`, also used by the normalizer algorithms.
The [word-map guide](weyl-word-fusion.md) states the kernel-averaging semantics.

`fusion/CosetFusion.ts` certifies the based Frobenius offset on the full
lattice. It uses the same class transport, inverse fibers and adjoint for
[compatible coset inclusions](weyl-coset-fusion.md).

## Reflection-subgroup normalizers

`hecke/weyl/normalizers/` shares the paired embedding and subsystem
construction in `fusion/Embedding.ts`; no character values are loaded.
`Parabolic.ts` uses an integral annihilator and dominant-face descent,
then the standard-parabolic category. `PermutationWork.ts` supplies
local statistics and bounds through the shared permutation work counter.
`Construction.ts` selects a standard parabolic or a full root set
independently in each ambient factor. `Orbit.ts` computes stabilizers
and transporters together by Schreier paths on the selected objects.
`Normalizer.ts` retains full root actions,
based complements, split factorization and source-word conjugation.
The [guide](weyl-normalizers.md) explains the independent bounds and
the kernel of the action on the subsystem diagram.

`hecke/weyl/relative/Relative.ts` uses the standard-parabolic arrows
directly for [distinguished relative systems](weyl-relative.md). It
computes the quotient Cartan matrix, verifies the induced diagram action
and lifts relative words to `subspets` without loading a character table.

## Weyl and Hecke cosets

`hecke/weyl/cosets/` decomposes based diagram actions into component cycles
and selects invariant ordinary rows. `CharacterAction.ts` transports rows
through the actual generator frame; `DFrame.ts` and `TrialityFrame.ts`
keep fork and triality coordinates consistent with the native axes.
`PreferredSigns.ts` shares the exact partition parity and the lazy E₆
a-signs between ordinary and generic opposition extensions.

The `tables/` subfolder owns lazy native row/class axes, W-centralizers
and powers with explicit destination cosets. These are ordinary group
operations. `hecke/cosets/` owns the separate generic T-word traces:
`Cocenter.ts` shares sparse twisted class-polynomial reduction, while
the family providers retain their parameter and root domains.
`cosets/triality/` separates its seven generated sparse models from its
49 native trace polynomials. Matrix literals load only on a model request.

`hecke/representation/CosetAction.ts` assembles the common cyclic tensor
action for ordinary and generic extensions. Public columns and traces
share input validation and one internal sparse image; traces read its
diagonal directly. `Columns.ts` contains pure sparse-column helpers
without importing matrix providers or character data. Dense matrices
remain explicit requests.

The [ordinary coset guide](weyl-cosets.md) and
[generic coset guide](hecke-cosets.md) document the different value
semantics, preferred normalizations, root choices and supported domains.

## Finite Hecke inversion

The general [finite-sum inverse](hecke-inversion.md) is isolated in
`hecke/inversion/`. Its factory keeps the synchronous single-term path,
then loads `Finite.ts` only for a sum. The finite calculation restricts
to the support parabolic and applies a matrix-free Faddeev–LeVerrier recurrence.
`Budget.ts` supplies the checked coefficient operations to the existing
`StandardBasis.ts` kernel, charging before polynomial convolutions. Regular
traces are computed directly; no character provider or matrix catalog is used.

## Asymptotic Hecke computation

`hecke/asymptotic/` separates the finite asymptotic-ring computation from
indexed character data. `Structure.ts` uses certified left-cell Delta minima
for exact a-values and signed units, and caches requested leading products.
P8 matches left and inverse right cells for the signed projections.
The other products use the leading terms of `leftCellPrimeAction`.
P12 permits smaller certified standard parabolics.
`Algebra.ts` exposes the asymptotic ring, distinguished unit and indexed two-sided blocks.
It and the parabolic reducers reuse `KazhdanLusztigCells.wordIndex` and the
cell engine's single canonical axis instead of constructing parallel index maps;
`Element.ts` keeps sparse integral coordinates and parent checks.
`LaurentElement.ts` extends those coordinates to the fixed weighted Laurent
ring; `SparseTerms.ts` shares normalization and bilinear multiplication with
the integral elements. `LusztigHomomorphism.ts` uses signed distinguished
columns of the existing sign-dual cell quotients. Canonical images use
the same projected columns as J products with all Laurent coefficients.
The map imports no character catalogs and has its own parent-order allowance.
Cell columns and tableau models share `representation/TableauAction.ts`;
dense matrices are constructed only on request.
`modules/Table.ts` transposes the same normalized leading-trace extraction
used by virtual vectors, and records actual ordinary specialization rows.
`modules/CyclicCell.ts` uses one sparse rational elimination for the
triangular presentations of the sign-dual quotients at v=1 and the
relations on possible images of their cyclic vectors.
`modules/Specialization.ts` evaluates the maps on signed idempotents and
factors the action into sparse images and dual rows. `modules/Model.ts`
loads the indexed generic model on request, preserves its native root
branch and checks the ordinary source character from its action.
Laurent action and character inputs share the parent checks in
`LaurentElement.ts`; no J basis-pair scan or balanced-model assumption is used.

`Characters.ts` obtains native a/A endpoints from the existing
single-row Schur formulas in `Schur.ts`. Its named virtual-character
vectors request the existing generic trace reducer only when used. On
connected diagrams the reducer exposes class terms for single-power
extraction from the native traces.
`Factory.ts` keeps that character-data branch behind an asynchronous
public entry. `Coefficients.ts` shares one-variable endpoint checks and
the equal-weight/positive-dihedral/F₄ certificate without importing tables.
Signed distinguished coefficients are retained in full and cell-block units.
`KazhdanLusztigCells.parabolic` supplies the reusable restricted weighted
engine and its ordered generator embedding; local cells do not replace global cells.
The [guide](hecke-asymptotic.md) distinguishes element a-values,
character endpoints and virtual-character vectors. The
[H→J guide](hecke-lusztig-map.md) fixes the dagger convention and explains
why local parabolic products do not supply the full homomorphism.
The [J module guide](hecke-asymptotic-modules.md) distinguishes leading
character values, matrix-derived traces and the separate linear-solve bound.

## Unipotent computation

`src/unipotent/index.ts` defines the public entry point. Its named lists in
`class-functions/` cover catalogs (`CatalogExports.ts`), classical
characters and shared tori (`CharacterExports.ts`), exceptional
characters (`ExceptionalCharacterExports.ts`), Spin and its variants
(`SpinExports.ts`) and triality (`TrialityExports.ts`).
Only named exports in those lists reach the package. The family contracts
and finite-field validation sit beside the entry point.

| Folder            | Responsibility                                                                                 | Representative modules                                                          |
| ----------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `type-a`          | Split/unitary partitions, cyclic centers, class metadata and exact type-A factors              | `TypeAProvider`, `UnitaryProvider`, `CyclicTypeAValues`, `TypeAFactorization`   |
| `type-d`          | Even orthogonal data, graph twists, triality and preferred Weyl extensions                     | `TypeDProvider`, `TwistedDSymbols`, `TrialityProvider`, `EvenSignedCharacters`  |
| `classical`       | B/C providers and shared partitions, symbols, Spin and Clifford components                     | `ClassicalFamily`, `ClassicalSymbols`, `SpinComponents`, `SpinSpringer`         |
| `exceptional`     | G₂, F₄ and Ree family data and scalar conventions                                              | `G2Provider`, `F4Provider`, `ReeF4Provider`, `F4WeylTable`                      |
| `levi`            | Typed Harish–Chandra/Lusztig providers and shared character-map, Schur and Fourier operations  | `HarishChandra`, `Lusztig`, `SignedSchur`, `LeviFourier`                        |
| `green`           | Class capability selection, uniform Green factorization, ICC and scalar-aware table boundaries | `UnipotentClasses`, `ClassProviders`, `GreenKernel`, `ICCTable`, `ValueTables`  |
| `class-functions` | Jordan catalogs, symbolic expressions and values on rational mixed classes                     | `DeligneLusztigCharacter`, `DeligneLusztigMixedValue`, `GeneralLinearClasses`   |
| `products`        | Certified factorwise class, character, Green, value and ICC composition                        | `ProductFamily`, `classes/ProductColumns`, `ProductValues`, `ProductCharacters` |

Family-specific Levi providers stay with the common Levi operations, and use
family catalogs and root-frame helpers through explicit imports. Shared
symbol/Spin code serves several classical forms; it is grouped by that shared
mathematical role.

## Dependency clusters

`classical/characters` contains partitions, symbols and character formulas;
`classical/springer` contains Springer and ICC machinery;
`classical/isogeny` contains Spin, half-spin, Clifford and central-form data.
At the classical root, `ClassicalFamily.ts` provides class metadata and
defers table construction to `ClassicalValues.ts`. Each Springer series
indexes the component characters on each rational column once. This same
change of basis gives the Green and almost-character rows and, with the
component-order divisor, recovers the class sizes from the trivial system.
`ElementaryComponents.ts` supplies the common exact binary component-character
basis used by triality and the twisted D₂ descent.
`classical/characters/SignedWords.ts` shares written B/C signed actions and
cycle partitions with Levi maps and the D split-class correction. The B/C
ordinary Green selector matches the paired Cartan frame and indexes its
existing principal block, independently of character tables and Green factors.

`levi/harish-chandra` contains the actual-series induction maps;
`levi/lusztig` contains rational Levi and preferred-extension/Fourier machinery.
`levi/shared` contains the embedded-lattice helpers, relative character bases,
block cycles and Schur operations used by both. For example, rational block
cycles also support triality Harish–Chandra maps, so they remain shared.
`ProductLevi.ts` composes both induction APIs after the common integral-factor
certificate; it tensors character-only records and maps while reconstructing
the actual Levi and full Frobenius in the original ambient lattice.

`type-d/triality` groups the four triality character, descent, provider and
standalone catalog modules. General type-D modules retain their existing roles.
`type-d/so4` separates integral coupled-quotient recognition, native-axis
Springer/Weyl transport, the lazy class/Green/ICC provider and the standalone
character catalog. The `TwistedD2` modules add integral isogeny normalization,
Frobenius-stable Springer inputs, geometric V4 descent and the orbit character
catalog. They reuse D₂ algorithms and the shared solver while keeping coupled
SO₄ and the factor-interchanging D₂ coset outside the integral product path. `FamilyType.ts` selects this
family consistently for the public class, character and ICC entry points.
All groups contain several implementations rather than single-file wrappers.

## Capability and arithmetic boundaries

`green/UnipotentClasses.ts` owns immutable class records and their identity
cache. `ClassProviders.ts` owns the selected family capabilities and provides
metadata, ICC and value operations independently. Providers import these
implementations directly, preserving class-only laziness.

`ValueTableTypes.ts` documents the scalar domains, options and row/column
metadata. `ValueTableAssembly.ts` freezes labeled matrices and specializes
exact values. `ValueTables.ts` contains the public overloads and associated
re-exports. These layers use the same provider instance and field branch.

The shared solver in `green/GreenKernel.ts` takes family data and degree
bounds. The modules in `green/factorization/` separate modular interpolation,
exact polynomial certification and rational coefficient arithmetic.
The [Green algorithm guide](green-algorithm.md) explains the normalization.

The `products/classes` group assembles the geometric supports and component
bases in `ProductGeometry.ts`. `ProductColumns.ts` orders the rational columns
for metadata, transport and value matrices. `ProductFamily.ts` combines
Springer and ICC data. `ProductValues.ts` builds the tensor matrices lazily
and uses the same field residue for construction and validation.

`FactorOrbitGeometry.ts` retains full geometric copies and component-character
descent. `FactorOrbitFamily.ts` adapts cached return providers and norm columns.
`FactorOrbitSubstitution.ts` shares exact q^d substitution with
`FactorOrbitCharacters.ts`.

`F4WeylTable.ts` keeps the fixed F₄ Weyl matrix in its documented class order,
with one exact row per line and its upstream notices.

`F4ClassData.ts` keeps the component bases, geometric class definitions, closure
covers and Springer profiles in native order. `F4Provider.ts` grades roots and
transports canonical Levi indices to assemble the caller's class metadata.
`ReeF4Green.ts` owns the cached Green/ICC factors and t-to-v normalization;
`ReeF4Values.ts` applies almost-character row phases, signed column scales and
the transposed family Fourier matrices. Its typed context reuses those same
factors and component expansions.

## Readability and verification

Source modules group related operations and aim for about 450 nonblank code
lines or fewer. Longer files such as `ReeF4Green.ts` keep conventions, worked
examples and JSDoc beside the relevant factor operations.

Tests that spy on the solver, factor cache or class entry point import its
implementation module directly. The public barrels provide application
imports. Clean builds remove generated output, so obsolete flat module paths
cannot be satisfied by stale JavaScript.

`npm run check:fast` verifies precise source/declaration types, exact fixtures,
installed package exports and documentation examples. The
[testing guide](testing.md) describes exhaustive checks; the
[oracle guide](oracles.md) records coefficient schemas and explicit regeneration.

`rootdata/DirectFactorOrbits.ts` shares the ordered return-word operation
between Levi maps and ordinary Green-row lookup.
`unipotent/products/FactorOrbitGreen.ts` classifies return-provider rows at
q^d and finds their existing tensor indices. Native D₂ retains its own
class/value provider and compares only the principal Weyl-coset label with
the adjoint return model. These lookups leave Green matrices lazy.

`unipotent/class-functions/symbolic/` separates the q-free expression facade,
public node/term types, labeled torus-cycle allocation, and later exact
specialization. `DeligneLusztigExpression.ts` keeps the public overloads together.
`GeneralLinearExpression.ts` recovers the GL torus cycles on the natural weights
and passes them to `GeneralLinearTerms.ts` for allocation. The finite-field mixed
evaluator provides an independent specialization check.

`symbolic/TorusPhase.ts` pairs torus coordinates in turns. The
[split G₂](g2-character-values.md) and [Ree](ree-g2.md) expressions
share exact phase and coefficient evaluation. Each family validates its
own parameter tuples, including those on which the value is zero.

For [split F₄](f4-semisimple.md), `irreducible/f4/Strata.ts` constructs
the two embedded centralizers and their Weyl actions. `Parameters.ts`
uses their common lattice relations and retains the affine component
of each side in the pairing in `Catalog.ts`. `Jordan.ts` constructs the rational
centralizer columns. `Weyl.ts` matches the local tori and their rational
positions. `Fourier.ts` and `Factors.ts` supply character coefficients and
Green entries. `Values.ts` pairs them with the contributions from `Middle.ts`
and `Mixed.ts` for the ordinary families in `Ordinary.ts`. In odd
characteristic `LocalReturns.ts` transports the marked classical Green
functions along the normalizer of the two long roots.

For [Ree F₄](ree-f4.md), `irreducible/ree-f4/Tori.ts` constructs the
integral generators and rational Weyl groups. `Strata.ts` embeds the
centres and counts regular orbits. `Parameters.ts` checks the cyclic
digits and root exclusions on both sides. `Green.ts` and `Values.ts`
combine the Fourier blocks, local Green functions and torus phases for
`Catalog.ts`. `Boundary.ts` resolves the restrictions to the Tits group.

The adjoint E₆ and ²E₆ groups in [characteristic two](e6-adjoint-even.md)
and [odd characteristic](e6-odd.md) use
`irreducible/e6/Centres.ts` for both integral lattices. `Factors.ts` and
`Jordan.ts` attach connected labels and degrees. `Tori.ts` enumerates
rational positions and `Signed.ts` supplies the nonprincipal corrections.
The [central forms](e6-cubic-even.md) use the same local data.
`cubic/Fibres.ts` separates the three central congruences.
`cubic/Seeds.ts` matches translating components to inducing tori, and
`cubic/Induction.ts` computes the fixed double cosets. `cubic/Values.ts`
combines both ordered Fourier terms with the parent value.

E₈ in [characteristic two](e8-even.md) and [odd characteristic](e8-odd.md)
uses `irreducible/e8/Bases.ts` and
`Centres.ts` for the embedded returns and open counts. `Uniform.ts`
pairs the tori, `Regular.ts` and `Relative.ts` transport the D₄ and E₇
systems, and `Planes.ts` and `Cubic.ts` handle the E₆ intersections and
the mixed cuspidal terms. In `e8/odd`, `Quadratic.ts` transports the
saturated quartet, `Quartic.ts` computes the two E₇ inductions and
`Cuspidal.ts` compares the primitive traces with their partial squares.

[Even](e7-even.md) and [odd](e7-odd.md) E₇ share `irreducible/e7/Tori.ts`
and the phase pairing in `irreducible/e6/Values.ts`. The weight-chart
lifts in `e6/Parameters.ts` retain the denominator three for E₆ and two
for E₇. The scalar pairings belong to their respective central forms.
In `e7/odd`, `Fusion.ts` gives the rational families and `Induction.ts`
transports the active root frames and enumerates fixed double cosets.
The `restriction` directory contains the folded projections, ordered
D₆ inductions and the two E₆ comparison fibres for split rows.

Split F₄ and both E₆ forms enumerate local tensor factors using
`products/ProductCombinatorics.ts` in last-factor-fastest order.
`TorusSum` in `symbolic/TorusPhase.ts` combines equal affine phases,
keeping their full denominators and the multiplicity of each transporter.

The symbolic layer shares multiplicative element normalization, field/norm
constraints with explicit intermediate targets, exact specialization and
`WeylExpressionOrbit.ts` across strata.
`signed-cycles/SignedCycleFrame.ts` certifies the defining weights against
the roots, coroots and integral lattice of split Sp, GSp or odd SO. In GSp
it also certifies the primitive multiplier.
`signed-cycles/SignedCycleMatching.ts` recovers the signed permutation from
the torus action and matches compatible cycle types directly.
`signed-cycles/TypeAPrimaryMatching.ts` shares primary validation, exact phases
and GL/U Green blocks with the projective providers.
`signed-cycles/TypeACycles.ts` follows each marked orbit under q-power
Frobenius in SL or inverse Frobenius in U and SU. It recovers the
permutation directly on the defining weights with the prescribed sign.
This works even when the weights sum to zero. The marked orbits pass
to the same `LinearBlocks.ts` matcher that uses reciprocal pairs in Sp and SO.
`orthogonal/OddOrthogonalCycles.ts` handles the optional −1 plane in the
regular case. `OrthogonalJordanCycles.ts` matches Jordan profiles for
both SO catalogs. `OrthogonalBlockClasses.ts` identifies native SO labels
and their component orbits. `EvenOrthogonalJordanLabels.ts` normalizes
the joint SO orientation for catalog and direct inputs.
In characteristic two, `CharacteristicTwoBlocks.ts` indexes native connected
labels by their paired-block and component invariants. `CharacteristicTwoExpressions.ts`
retains the rational class orientation. In both characteristics,
`OrthogonalBlockGreen.ts` reads the direct and reversed columns separately.
`SignedBlockMatching.ts` combines them with the parity of the marked
torus phases before assigning a coefficient to each distinct point.

`class-functions/irreducible/orthogonal/` evaluates ordinary rows.
`OrthogonalCharacterExpression.ts` dispatches the three routes described
in the [SO coverage matrix](orthogonal-character-values.md#coverage-of-supplied-labels-and-classes).
The `class-functions/irreducible/orthogonal-variants/` modules keep
finite-group transport separate from the SO character computation.
`OrthogonalVariantTransport.ts` certifies the root frame and central factors.
`OrthogonalVariantExpression.ts` composes the source expression and scalar
characters. Odd SO in characteristic two uses the symplectic evaluator through
`PolarOrthogonalExpression.ts` and retains its rational quotient marks in
`PolarOrthogonalClass.ts`. The two vector SO routes share determinant
arguments and exact specialization in `OrthogonalCharacterArguments.ts`
and `OrthogonalCharacterTerms.ts`. Their local traces use `OrthogonalTraceMatches.ts`
at odd q and `CharacteristicTwoLocalization.ts` at even q.

The [full class catalog](even-outer-classes.md) in
`class-functions/catalogs/outer-orthogonal/` combines the reciprocal
primary counts with the marked Springer classes on the 1-primary.
`FullClassCatalog.ts` joins the SO families via `ConnectedFusion.ts`
to the Dickson-odd families in `OuterClassCatalog.ts`. Both use the
shared `EvenClassCatalog` in `ClassFamilies.ts` for isometry charts,
scalar factors, class sizes and field checks. `OuterClassOrders.ts`
supplies the two count series.
`OuterClassLabels.ts` lists the rational refinements of a partition.
`class-functions/symbolic/orthogonal/EvenFixedOrders.ts` computes the
local orthogonal centralizers on both components.

The [outer trace evaluator](outer-orthogonal-traces.md) in
`class-functions/irreducible/full-orthogonal/` uses the opposite parity
of the same ordered symbol expansion at odd q. At even q it matches
folded tori and counts fixed singular lines on explicit rational summands.
`tori/OuterTorusExpression.ts` exposes a single raw torus trace using the same
signed allocations as the ordinary expressions. `OuterClassMarks.ts`
translates the one-space marks of either Witt form into the common
split frame. `tori/OuterGreenColumns.ts` supplies direct formulas and
resolves the local class once when the trace needs a Green matrix.
`OuterPrincipalGreen.ts` caches the factorization by folded rank and
odd defect for `greenValue` and `generalizedGreenValue`. On the
principal series, `tori/OuterGreenAverages.ts` groups the signed torus
types by character argument and applies five known averages before
evaluating individual entries. `OuterCuspidalSource.ts` evaluates
the unit-normalized source using the shared rational marks in either
form, without constructing the full class catalog. `EvenFieldTraces.ts`
contracts the ordered symbol expansion against the signed characters,
then matches the residual and GL/U cycles in one allocation.

`SymplecticRegularCycles.ts`
validates arbitrary-rank class fields and intermediate norms, exposes one θ coordinate
per torus cycle, and records the full regularity conditions. Its Green coefficient is
one. The independent test oracle
factors xⁿh(x+μ/x) and never imports production matching.
`SymbolicRelations.ts` reduces monomials under separately declared class
equalities. The `symplectic/` group separates constrained torus
charts, class strata and the C₂ provider.
`SymplecticStrata.ts` assembles the starting torus point and class metadata;
`SymplecticClassRelations.ts` owns quadratic/quartic/scalar class equations and
monomial normalization. `SymplecticCharts.ts` uses the shared field and norm
constructor in `signed-cycles/SignedCycleData.ts`. Positive length d gives field
degree d; negative length d gives degree 2d and norm target d. The two negative
one-cycles retain their common multiplier. Exact empty Weyl intersections bypass
Green lookup while retaining all class conditions for specialization.
Self-dual class normalization is shared by scalar strata and the fixed/nonfixed
split- and norm-pair strata; it reduces b²=μ while retaining the separate class equality.
Base-field and quadratic prescribed-norm validation is shared by regular and
fixed-plane pairs. Mixed regular pairs keep one of each containing-field type.
`SymplecticPairClasses.ts` constructs the embedded two-long-root centralizer
and selects its exact rational label through pure rooted class metadata. The
coupled SO₄ provider supplies both native A₁ partitions; the exchanged form
retains its full Frobenius matrix. A per-eigenvalue regularity operation feeds
the existing signed-cycle solver, so factor exchange contributes at q².
`SymplecticGreen.ts` reuses existing A₁ Green factors over q^d along signed
Frobenius cycles. `SymplecticScalarGreen.ts` selects named rational columns
from the ambient exact provider, transporting roots and torus words to the
certified C₂ order. Its ordinary-row lookup selects no numerical field.
Quadratic and quartic charts share scalar class reduction and rational-column
selection. The quartic shorter-orbit relation retains the intermediate norm;
the existing signed root-line cycles determine its anisotropic rank-one return.
Coupled SO₄ centralizers expose ordinary-row classification
in their existing family provider, keeping public value dispatch polymorphic.

The [symbolic workflow guide](symbolic-deligne-lusztig.md) and
[rank-two chart reference](symbolic-symplectic.md) document those coordinate
conventions separately from finite-field evaluation.

`signed-cycles/SignedCycleData.ts` shares immutable orbit domains, class inequalities,
fresh torus coordinates and full-lattice assembly between regular and repeated
cycle strata. `signed-cycles/LinearBlocks.ts` merges reciprocal Frobenius orbits
and combines Jordan partitions by direct sum for both orthogonal and
symplectic classes. Identity Green degrees use exact order-quotient division;
nonidentity blocks use `type-a/TypeAGreenValues.ts`, shared with numerical GL
Deligne–Lusztig evaluation. That lookup selects the cached ordinary factor,
applies the unitary return twist, then substitutes q^d. The existing regular
matcher retains its point order; both paths share reciprocal phase construction.

`signed-cycles/SignedBlockMatching.ts` performs one capacity-based point enumeration for
GL, unitary, symplectic and orthogonal blocks. Each block supplies its relative signed-cycle
rule, phases and Green operation. `SymplecticSelfDualBlocks.ts` validates square
roots, keeps independent eigenspace labels and certifies the fixed or exchanged
factor orbit. `SymplecticGreen.ts` supplies the exact symplectic identity degree
in that return field; general GL/U partitions retain the shared type-A lookup.

`SymplecticBlockClasses.ts` selects full Sp rational columns and computes one
joint similitude orbit for GSp. The component translation is the annihilator
of the Springer characters descending through the center, in the existing
binary component basis. `SymplecticBlockGreen.ts` requests the shared
symplectic Green factors for a nonidentity label and substitutes the return
field q^d. Identity retains the exact order-quotient shortcut. Both operations
leave the caller's lattice and torus-chart assembly in `signed-cycles/SignedCycleData.ts`.

`class-functions/DeligneLusztigContributions.ts` shares connected-label lookup,
ordinary Green rows and every weight-one component transport between the
numeric mixed-value evaluator and `symbolic/ContributionExpression.ts`. The
symbolic adapter checks point ownership by identity, orders the supplied
charts by point index and adds Green polynomials at each point. Two points
can share a formal θ argument. `conjugacy/MixedClassActions.ts` computes the
component action on rational labels independently of this sum.
`type-d/OrthogonalClassActions.ts` transports SO component actions through
weighted Dynkin diagrams while retaining rational indices. `TypeDClassFrames.ts`
selects the vector weight from the integral lattice and its orbit size;
`TypeDGreenRows.ts` classifies split and order-two torus words, including split
Weyl classes and canonical preferred extensions. The SO and triality-related D₄
providers expose these pure capabilities through
`ClassProviders.ts`. `products/classes/ProductClassActions.ts` composes one action
through independent embeddings and the shared product-column ordering,
retaining the simultaneous action across factors.

For [faithful covering characters](faithful-spin.md), `irreducible/spin/SpinFrame.ts`
converts marked logarithms to the paired lattice. `SpinPairCentralizer.ts`
keeps the physical return arrows and the component permutation of
partitions. `SpinUniformity.ts` tests the norm of the unipotent orbit and
assembles the chosen member's torus weights. `FaithfulSpinCharacter.ts` uses
the same lattice phases and ordinary Green transports as mixed
Deligne–Lusztig values.

For [signed spinor restrictions](signed-spin-induction.md),
`irreducible/signed/SignedSpinDomain.ts` checks rational orbits, primitive
signs and the spinor kernel for both formal and specialized classes.
`SignedInductionDomain.ts` checks the parabolic factors, their central
characters and the residual dimension. `SignedLinearFactor.ts` compresses a quadratic
self-twist using the type A character expansion and the triangular
matrix in `OrdinaryFlags.ts`. `SignedQuotients.ts` counts paired frames
on the three primitive forms. `SignedSpinInduction.ts` transports the
residual difference in the chosen tensor order.
`SignedSpinStartingPair.ts` supplies marked residual traces through
`TypeAStartingPair.ts` and `WeilStartingPair.ts`. The former uses
`type-a/ordered/OrderedTracePolynomial.ts` to evaluate phases while keeping
the Green and Gauss powers symbolic.

For [exchanged pairs](paired-spin.md), `irreducible/paired/PairedSpectrum.ts`
normalizes the dual lift and `PairedDomain.ts` derives its determinant
rows and scalar weights. `PairedIntersection.ts` enumerates rational
Levi representatives and groups their cycles by target primary before
the covering lifts are evaluated. `PairedLinear.ts` inverts the local
type A transform and supplies the linear and unitary return functions.
`PairedSpinGreen.ts` selects the maximal family on each fixed space
and multiplies the transported local factors. `PairedSpinCharacter.ts`
combines them with the ordinary torus sum.

The [marked local Green functions](spin-local-green.md) in
`irreducible/elliptic/` share `SpinGreenFlags.ts` and the signed Weyl
transform in `SpinGreenSeries.ts` with the paired evaluator.
`SpinLineFlags.ts` computes the isotropic line quotients and projects
onto the individual interval characters for the residual four-space.
`SpinLocalGreen.ts` handles the regular mark of a twist and the two
rank signs in the semisimple and regular terms.

For a [self-opposite slot](domino-spin.md), `irreducible/domino/DominoWeyl.ts`
forms the two runners and the fixed Weyl average. `DominoIntersection.ts`
evaluates the normalized terms at the marked central points.
For [larger cores](domino-spin.md#staircase-cores),
`irreducible/staircase/StaircaseOrder.ts` fixes the mixed reference and
the diagonal character. `StaircaseIntersections.ts` combines the
exchanged factors with the signed cycles on each target primary.
It shares `elliptic/TriangularTargets.ts` with the higher-defect
symplectic series. `elliptic/SpinCycleExpansion.ts` provides the
signed cycle coefficients, regular tensor comparison and Gauss
factors for the graph, mixed and half-spin series.

The [orthogonal graph series](graph-spin.md) in `irreducible/graph/`
uses signed exterior moves in `GraphSpinWeights.ts` and the ordinary
SO rows in `GraphSpinOrdinary.ts`. The class charges in `GraphSpinLocal.ts`
select the vacuum or a triangular starting line before enumerating cycles.
`GraphSpinCalibration.ts` fixes the common sign of that line, and
`GraphSpinCharacter.ts` pairs the two differences with the ordinary sums.

The [mixed series](mixed-spin.md) in `irreducible/mixed/` uses the
same signed exterior entries with two types of insertion.
`MixedSpinCalibration.ts` tests the later primitive signs on individual
chain negations. `paired/PairedWords.ts` assigns all separating Levi
scalars and return cycles together for the staircase and mixed series.

The [orthogonal return](orthogonal-spin-return.md) in
`irreducible/orthogonal-return/` shares those assignments at fixed
defect. `OrthogonalReturnOrder.ts` pairs the marked volume with the
rational dual character. `ReturnDescent.ts` handles both actions on
the pair labels, using `half-spin-forks/HalfSpinMatching.ts` for the
stable pair. In `irreducible/ordinary-return/`, `ReturnSources.ts` expands
both ordinary components and `ReturnPoint.ts` transports the marked
Green columns. `OrthogonalReturnSum.ts` fixes the primitive signs,
then `ReturnAssignment.ts` matches the sums to the ordered differences.
The orthogonal and symplectic returns share covering lattice pairings
and cycle assignments in `spin/SpinReturnTori.ts`.

The [marked spectrum evaluator](spin-assembly.md) in `irreducible/assembly/`
uses `SpinSlots.ts` for the decorated negation test. `GeneralSpinCharacter.ts`
applies the scalar pairing and `SpinPacket.ts` selects the ordered restriction.
In `assembly/`, `RegularExpression.ts` shares the central pairing with triality
through `symbolic/CentralExpression.ts`. `RegularUniform.ts` pairs full-lattice
torus weights and connected Green rows. `StableExtensions.ts` applies both
roots of the central square using the ordering of `RegularSpin.ts`.
`HalfSpinLevi.ts` computes the two obstructions and `HalfSpinFree.ts` assigns
the free primaries before removing their geometric scalars.

For [formal Spin packets](spin-assembly.md#signed-spin-packets-on-a-residue-class),
`spin-expressions/SpinPhases.ts` combines the marked powers and evaluates
their pairing in turns for GSpin and Spin. `spin-packets/PacketShape.ts`
uses the fixed return frame for both covering signs. `spin-exchange/ExchangeSpectrum.ts`
supplies the ordinary sums and signed determinants with the same coordinates
on each four-set. `spin-exchange/PrimitiveComparisons.ts` collects the marked
chain and graph tests for later starting indices. `spin-packets/PacketAssignments.ts` places the cycles
on rational primaries, using the same orbit enumeration for fixed and free
factors. `paired/PairedWords.ts` orders the cycles for both formal and
specialized traces.

In `irreducible/spin-catalog/`, `CatalogDomain.ts` selects the field
branch and image. `DualOrbits.ts` counts and orders free four-sets.
`OrbitStarts.ts` checks a supplied residue tuple or enumerates all
canonical starts with their phases.

- [Row families](spin-character-catalog.md) live in `rows/`.
  `Spectra.ts` divides the decorated labels by the residual twist.
  `Selector.ts` translates each representative to ordinary or signed
  coordinates and reuses Jordan degrees for the same decorated Levi
  during one enumeration. `Selection.ts` handles central tests and
  refines the starts by quadratic character, preserving the ordered
  labels. `SpinCharacterCatalog.ts` exposes the row and orbit iterators.
  `HalfSpinRows.ts` labels the full rational extensions and inductions.
  `ImageValues.ts` and `NonliftingValues.ts` evaluate their restrictions
  to the two cosets. `QuotientValues.ts` selects the dual lift and
  `QuotientGreen.ts` pairs the actual torus with the marked class.
- [Symbolic quotient tori](spin-character-catalog.md#symbolic-quotient-tori)
  live in `torus/`. `DualTori.ts` visits the connected return classes.
  `Positions.ts` matches the signed cycles and pairs the two lattices.
  `SignedSources.ts` and `ScalarWeights.ts` supply the marked positions
  for `SignedTerms.ts`. `Expression.ts` combines the two traces and
  checks the cyclic starts at specialization.
- [Class families](spin-class-catalog.md) live in `classes/`.
  `ClassLabels.ts` imposes the Cayley determinant conditions.
  `SpinClassCatalog.ts` selects a central fusion branch for each
  family. `HalfSpinCounts.ts` uses the row permutation to count
  classes in the two cosets of the full rational group.
- [Full half-spin classes](half-spin-classes.md) live in `half-spin/`.
  `DiagonalClasses.ts` selects the image orbits. `NegativeFrobenius.ts`
  supplies the cyclic starts, volume rule and marked Green return over
  $q^2$ to both symbolic and specialized values. `NonliftingClasses.ts`
  computes the transferred centralizers and mark stabilizers.

For [central quotients](spin-assembly.md#central-quotients-of-marked-packets),
`spin-central/SpinConditions.ts` derives the volume congruences from the
SO scalar character and the faithful torus coordinates. `SpinCentre.ts`
tests the vector and volume kernels. `SpinOrbits.ts` reads the diagonal
action in the signed packet order before any class evaluation.

The [half-spin selector](half-spin.md) in `irreducible/half-spin/`
tests the quotient lattice before choosing the ordered formula.
`HalfSpinSeries.ts` applies the dual lift in the oriented frame and
reconstructs both values from the ordinary sum and marked difference.
`HalfSpinPositions.ts` enumerates the covering points under negative
Frobenius. Both `HalfSpinDomino.ts` and `HalfSpinStaircase.ts` use
one Green return on the exchanged sign spaces. `HalfSpinCalibration.ts`
and `RotationGreen.ts` compute the multiplicity that orders the
staircase extensions. The [matching forks](half-spin.md#matching-orthogonal-forks)
in `irreducible/half-spin-forks/` use the same covering positions.
`HalfSpinForkTori.ts` embeds both split Weyl classes.
`HalfSpinBranching.ts` shares a signed triangular inverse across rows of
the same level and field sign.
`HalfSpinRefinement.ts` pairs the quotient scalar character with
the common induction.

`irreducible/quadratic/QuadraticSpinCharacter.ts` uses the same average and intersections
for [exchanged symplectic spaces](quadratic-spin.md), with a diagonal
Weyl label and quadratic scalar on each exceptional cycle.
`QuadraticSources.ts` pairs signed symbol removals with the ordinary
unit sources. `QuadraticPoint.ts` transports the lifted torus phases
and `QuadraticGreen.ts` computes the shifted positive factor and
the recursive source sign. `CuspidalSpinCharacter.ts` selects the adjacent
triangular class and evaluates both lifts of the pure one-row return.
`QuadraticHooks.ts` shares the bead moves for ordinary removals and
signed insertions. `QuadraticSpinSeries.ts` evaluates the inverse
signed transform. `QuadraticIntersections.ts` assembles the scalar
tuples, transported flag marks and local Green columns. The
[relative normalization](quadratic-spin.md#why-the-local-calculation-works-in-relative-rank)
in `green/SpringerGreen.ts` removes the common fibre power.
The sum and difference use the same lift
from `spin/SpinEvaluation.ts`. Each trace keeps its own geometric terms
and uses `spin/SpinTrace.ts` for Clifford reconstruction and signed
column products. `type-a/ordered/OrderedTracePolynomial.ts` supplies the
compressed GL or GU value.

The ordinary similitude implementation in `irreducible/gso` keeps connected
GSO character data, rational classes and local phases together. Its `full/`
subdirectory contains the GO Clifford-induced and canonical outer routes.
`GSOClass.ts` shares nonsquare primary normalization between the two determinant
components. Its improper class normalizer serves canonical values and induced
zeros, retaining the same native return labels, conditions and immutable
primary snapshot. `full/GOOuterRows.ts` describes each canonical row by its
degree, minimum rank and scalar trace or singular-line fibre behavior.
`GOOuterCharacterExpression.ts` assembles the character arguments from that
model. `GOOuterLineInduction.ts` selects each quotient fibre once and shares
the split-singleton loop. The polar and Steinberg helpers retain the exact
mathematical coefficients, including the common singleton support test.
The `projective/` subdirectory contains the adjoint/vector quotient domains and expressions.
`ProjectiveOrthogonalDescent.ts` shares their scalar conditions and quotient
specialization. Source evaluators validate the rational class before the
quotient helper applies the additional central-character condition.

[Central descent](central-descent.md) uses `symbolic/CentralTorus.ts` for
the Frobenius discrepancy and weight pairing. In `irreducible/type-a/`,
`IntermediateTypeA.ts` selects the determinant subgroup and
`IntermediateTypeAExpression.ts` checks the full generator before descent.
The [quotient catalog](central-descent.md#quotient-families-and-representatives)
in `type-a/intermediate/` shares the same kernel conditions.
`CentralPresentation.ts` reads the [based datum](central-descent.md#from-a-based-root-datum)
using the saturated central basis and the type A chain from the Levi
calculation. A single Smith decomposition gives the kernel and both
directions of transport on points and weights.
`OrbitProfiles.ts` recovers the signed Frobenius rotations on either side.
`OrbitCounts.ts` counts the exact stabilizers in each determinant residue.
`CentralLattice.ts` uses Smith coordinates on the torus and its dual.
`Representatives.ts` minimizes the class and dual starts before iterating
the central coordinates. Tied class translations act on the torus point.
`Evaluation.ts` applies the ordered projector. In `type-a/ordered/`,
`TraceComponents.ts` compresses both the class and dual slots for each
supported divisor. `TraceWeights.ts` keeps the split and Hermitian signs
separate. `TraceEvaluation.ts` transports the residues and
`OrderedTracePolynomial.ts` combines divisor traces for one row or a packet.
`irreducible/CharacterPhases.ts` pairs determinant coordinates and prescribed
powers for type A, symplectic and orthogonal values. The vector Spin norm
check uses the same phases in turns. In `irreducible/triality/`, `TrialityCentral.ts`
splits rational tori in the paired lattices and `TrialityMarks.ts` uses
the rational normalizer to test common changes of generators.

`irreducible/triality/TrialityInput.ts` checks torus ownership and character
names and evaluates weights in the original frame. `toral/TrialityTorusDomain.ts`
locates the fixed node and a first arm, then caches each torus's order
polynomial, signed degree, X relations and full rational normalizer.

- `TrialityToralDomain.ts` and `TrialityCubicToral.ts` certify the Phi12 and
  cyclic cubic pairings respectively.
- `TrialitySignedToral.ts` checks the unimodular basis and twelve actions
  for `[6,0]` and `[15,0]`. `TrialityPhiSquaredToral.ts` checks the index-four
  sublattice and 24 actions for `[12,0]` and `[13,0]`.
- `TrialityToralPair.ts` translates the actions on the two Frobenius chains
  into polynomial actions on the ordered pair of residues. It lifts those
  residues back to X for the full stabilizer check in `TrialityRegularTorus.ts`.

`classes/TrialityClassInput.ts` resolves native rational labels and reuses
the field and root conditions in `TrialityJordanClass.ts`. A regular point
has an empty vanishing root set. Marked classes retain their embedded
centralizers and Green transports. `classes/TrialityCentralizerIsogeny.ts`
certifies the native cyclic A1³ comparison on paired lattices with
Frobenius. Class availability and character conditions stay separate.

`involution` groups the coupled classes and their Green returns.
`classes/TrialityUnipotentClassMarks.ts` selects published columns using
the complete rational centralizer action and native rational labels.
`series/TrialityJordanUnipotent.ts` keeps the shared Fourier evaluation,
native cuspidal Green contribution and public value facades. The two
involution phases and characteristic-two u6/u7 marks retain their
existing normalization. All routes use the common class/Green adapter.
The sibling
`a1`, `a2` and `s2` folders own their ordinary-row facades, lattice domains
and public types for split/nonsplit/cubic-center A1, split/unitary A2 and the
dual involution series, respectively. They share weighted term collection,
raw degree assembly, exact specialization and their typed records in `series`.
Each family's Fourier/preferred-extension normalization and
character restrictions remain in its own engine. The s2 route also retains
its individual prescribed quadratic lattice weights. `a1/TrialityCubicA1SeriesDomain.ts`
certifies both cubic cyclic pairings and the fixed dual A1 over q,
retaining the full negative action for the nonsplit center. The existing
A1 domains retain their derived return field q³. The shared A1 types and
expression keep facade-specific character divisors, primitive weights and
specialization exclusions distinct, with stable public aliases.
All routes use the same
connected class/Green adapter, preserving rational labels and transports.
The controller boundaries retain each route's class and character guards.

The orthogonal capability requires a certified semisimple SO ambient vector
lattice. This supplies rational isometries on the eigenspaces. General
similitude and central-quotient component actions need their own certificate,
even when their root permutations agree with an orthogonal one.

`TorusCharacterCharts.ts` supplies the shared GL/U/Sp/GSp chart registry and
primitive defining-weight certificate, including integral changes of basis.
`CyclicTorusCharacters.ts` follows signed lattice returns to label independent
GL, U and Sp residues by q^d−epsilon in theta-coordinate order.
`TorusCharacterPresentation.ts` retains qA−I over the full defining-weight
basis, including GSp's common multiplier. Exact Smith operations specialize
the finite character group and transport its generators to the formula's
theta coordinates; they retain coupled relations rather than choosing a splitting.

Symbolic point identity and formal theta snapshots are shared by
`SymbolicElementArithmetic.ts`. Weyl-orbit, regular-cycle and repeated-block
matchers use its same ordered point key; expression builders use its immutable
theta record without combining distinct point identities. `WeylExpressionOrbit.ts`
retains its existing key re-export. Mathematical providers own Green coefficients,
rational class descent and component fusion; the shallow folder groups class
validation, matching and specialization by responsibility.

`unipotent/class-functions/catalogs/` groups the
[symbolic class catalogs](symbolic-deligne-lusztig.md#supplied-classes-and-class-catalogs).

- `UnitaryClassCatalog.ts` counts unitary Frobenius orbits and marks each
  primary with its field and norm. It shares the integral weight frame in
  `GeneralLinearClassFrame.ts` and the Jordan profiles, Möbius inversion and
  centralizer products in `GeneralLinearClasses.ts` with split GL. The
  catalog and torus matcher use the same `unitaryReturnSign` for each period.
- `SpecialLinearClassCatalog.ts` and `SpecialUnitaryClassCatalog.ts` share
  regular semisimple profiles and lattice transport in `DeterminantOneDomain.ts`.
  `DeterminantCounts.ts` averages determinant characters over the cyclic
  groups of orders q−1 and q+1. Counts expose the evaluator's `divisibilitySign`
  alongside each term's order so consumers can inspect the same congruence
  predicate before choosing q. `symbolic/PrimarySpectrum.ts` records exact
  periods, disjointness and the determinant equation. The all-class
  scopes share `DeterminantOneJordanCatalog.ts` for relative labels and
  `DeterminantJordanCounts.ts` for the splitting index, class sizes and
  Macdonald totals. `DeterminantExpressions.ts` constructs the torus sum through the shared
  provider registry and associates it with all the relative labels of a marking.
  Its SL and SU overloads retain each catalog's precise family type.
  The GL and U generating products in
  `GeneralLinearClasses.ts` provide the full-group counts.
- `projective/ProjectiveLinearCatalog.ts` and `ProjectiveLinearJordanCatalog.ts`
  expose the regular and all-class scopes. `ProjectiveCatalogBase.ts` shares the
  original frame and lazy iteration. `ProjectiveClassRecords.ts` builds the
  rational representatives and connected semisimple centralizers.
  `ScalarOrbitCounts.ts` computes scalar cycles and colored primary selections;
  `ScalarStabilizer.ts` distinguishes semisimple and decoration-preserving
  scalar groups. `ProjectiveLinearTypes.ts` defines the class-side API.
  `ProjectiveExpressions.ts` retains the selected family and rational labels.
  `signed-cycles/ProjectiveCycles.ts` projects shared GL and U matches into the
  original adjoint lattice, adding Green contributions at equal projected
  arguments and retaining the coupled torus equations.
  `ProjectiveUnitaryCatalog.ts` preserves the regular PGU facade; its
  `{scope: 'all'}` overload selects `ProjectiveUnitaryJordanCatalog.ts`.
  `ProjectiveUnitaryBase.ts` owns the lazy original-lattice frame and counts;
  `ProjectiveUnitaryRecords.ts` builds both scopes with their full unitary
  transport. Both scopes share the projective formula adapter, which retains
  the norm-one scalar condition and rational class key. These reuse signed
  scalar counts, decorated rational keys,
  projective point/block conversion and unitary primary marks.
  `ProjectiveCatalogOperations.ts` shares lazy profile/scalar iteration,
  scope totals, validation and frozen numeric records between the catalog
  bases; each family retains its lattice certification and group-order formula.
  `ProjectiveUnitaryTypes.ts` keeps the distinct parameter identity and
  separates semisimple from decoration-preserving component groups.
- `projective/ProjectiveSymplecticCatalog.ts` retains the regular PGSp facade;
  `ProjectiveSymplecticJordanCatalog.ts` adds the all-Jordan scope. Their shared
  `ProjectiveSymplecticDomain.ts` certifies the original adjoint lattice and owns
  lazy covering GSp catalogs. `ProjectiveTraceCounts.ts` combines trace
  negation with the shared colored-subset counter. `ProjectiveSymplecticJordanData.ts`
  normalizes the rational self-dual tuple and computes its lazy exact centralizer.
  `ProjectiveSymplecticRepresentatives.ts` shares the original-lattice point
  map and signed Frobenius return words. `ProjectiveSymplecticMixedRepresentatives.ts`
  adds repeated eigenspaces, embedded connected centralizers and retained rational
  Jordan data; mixed class orders reuse the catalog's lazy size computation.
  `ProjectiveSymplecticSpectrum.ts` shares their marked-lift checks with regular
  formulas. `ProjectiveSymplecticMixedSpectrum.ts` validates the parallel mixed
  profile, computes its decorated scalar subgroup and canonical rational key
  for both formulas and standalone markers.
  `signed-cycles/ProjectiveSymplecticCycles.ts` shares regular/mixed projection,
  reconstructing covering
  natural weights before projecting to the original adjoint lattice.
  `ProjectiveExpressionTerms.ts` combines projected contributions for PGSp and
  both projective type-A providers, leaving their mathematical matching paths separate.
  `ProjectiveTorusLattice.ts` also owns their shared original-X placeholders,
  name-collision handling and coupled qF equations; it keeps lattice metadata
  separate from the covering point matchers.
- `PrimaryProfiles.ts` streams signed degrees and Jordan partitions. Its
  partition ordering also fixes the primary order in GL and U.
  `TraceOrbits.ts` assigns eigenvalue names, forms the keys x + μ/x and
  groups the profiles by trace pool. `TraceOrbitCounts.ts` counts primitive
  traces. `PrimaryCounting.ts` shares multiplicity arithmetic with GL and
  filters the signed profiles by field size without reading lazy parameters.
- `orthogonal/RegularOrthogonalClasses.ts` builds the regular SO records. The odd
  catalog tracks an optional −1 plane. The even catalog retains the Witt
  form and the SO orientation over each full orthogonal family.
- `orthogonal/OrthogonalJordanData.ts` distributes rank across the ±1 spaces
  and signed primaries at odd q. It shares centralizer orders, lazy numeric
  records and field-availability checks with `CharacteristicTwoCatalog.ts`.
  At odd q, `EvenOrthogonalJordanCatalog.ts` keeps simultaneous orientation
  reversals together. `OddOrthogonalJordanCatalog.ts` accounts for determinant
  compensation by the odd positive space.
- `orthogonal/GOClassCatalog.ts` selects the vector or adjoint frame.
  `GOClassMarks.ts` takes full isometry orbits and the simultaneous similitude
  action. `GOClassRecords.ts` connects the scalar counts to `goClass`, exact
  centralizer orders and checks on marked eigenvalues. The orthogonal and
  symplectic catalogs share `symbolic/SimilitudeComponents.ts` for diagonal
  actions and `projective/ProjectiveTraceCounts.ts` for trace negation.
- `SymplecticSelfDualProfiles.ts` normalizes each tuple of self-dual labels
  under the common similitude action from `symbolic/symplectic/SymplecticBlockClasses.ts`.
  The catalog reuses that tuple across choices of the remaining trace orbits.

Import the class catalog factories from `tschevie` or `tschevie/unipotent`.

## Shared exceptional Hecke evaluation

E₆, E₇ and E₈ share homogeneous ordered-root traces and cyclotomic Schur
products under `src/hecke/characters/`. G₂, E₇ and E₈ reuse exact monomial
square-root extraction with their own native conventions.
`SplitExceptionalProvider.ts` handles E₇ and E₈ root choices, frame
transport, individual entries and immutable matrices. The two coefficient
pools live in `e7/data/` and `e8/data/`.

The source readers in `scripts/oracles/` interpret the different E₇ and
E₈ tuple rules before separating even and odd powers. Runtime modules
import no fixtures, filesystem or Julia tooling.

## Direct product tables

`src/hecke/characters/products/ProductCharacterProvider.ts` matches
connected diagrams to the original generator frames, selects local root
choices and composes metadata, traces and standard-trace Schur elements.
`products/TableIndex.ts` converts flat and component indices and stores
sparse product entries until a full array is requested.
`CharacterValueCache.ts` shares individual connected entries with the
immutable trace matrix for A, B/C, D, G₂, E₇ and E₈.
See the [direct product guide](hecke-products.md) for the public methods.
