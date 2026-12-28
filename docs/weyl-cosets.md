# Preferred ordinary Weyl coset extensions

For inclusions of embedded cosets, see [fusion and signed induction](weyl-coset-fusion.md).

`weylCosetCharacters(coset)` selects Lusztig's preferred extensions of
diagram-invariant ordinary Weyl characters. It uses the normalized based
action of a `RootDatumCoset`, exact bigint traces and the native ordinary
row axis. The factory is asynchronous; row selection and traces are
synchronous. Only an explicit `extension.model()` constructs matrices.

`weylCosetTable(coset)` adds native ordered character and twisted-class
axes, class sizes, W-centralizers, recognition and exact class power maps.
Both interfaces use the same preferred extensions.

```ts
import { Coxeter } from 'tschevie/coxeter';
import { spets } from 'tschevie/rootdata';
import { weylCosetCharacters } from 'tschevie/weyl';

const W = new Coxeter('A', 2);
const C = await weylCosetCharacters(spets(W.datum, [1, 0]));
const r = C.ordinary.rowIndex({ family: 'A', partition: [2, 1] });
const E = C.extension(r);
console.log(E.trace([]).toString(), E.trace([0]).toString());
const M = await E.model();
console.log(M.dimension, M.traceCoset([0]).toString());
```

```text
0 1
2 1
```

These are ordinary Weyl-group extensions, independent of a finite field
or Hecke parameter. Finite reductive twisted ordinary characters and
generic Hecke coset representations have separate semantics.

## Action, row labels and invariance

Write σ for `C.diagram`, the forward simple-root permutation of
`coset.phi`. The conventions are

Φ⁻¹ρ(s)Φ = ρ(σ(s)), E.trace(w) = tr(ρ(w)Φ).

Root-datum Frobenius operations use the inverse permutation; the written
coset here uses forward φ. The original input matrix may have been
normalized by a Weyl element during coset construction. This API evaluates
the resulting `coset.F` and `coset.phi`.

`C.ordinary` is an [ordinary Weyl table](weyl-characters.md).
`rowImage(r)` returns the row of χᵣ composed with σ.
`isInvariant(r)` tests equality with r; `extension(r)` rejects a
noninvariant row. Flat and factor-tuple indices retain the ordinary
conventions. No invariant-row catalog is enumerated implicitly. The separate
`weylCosetTable` interface uses the native coset axis and links each row
back to its ordinary index.

The two equal-bipartition D constituents remain separate ordinary rows.
The fork involution exchanges them; neither extends individually.
Both extend under a split action. D₄ triality also permutes noninvariant
rows. A transported based D₄ frame can apply triality to the labels:
compare characters through the actual generator map, rather than assuming
equality of displayed bipartitions. D₂ uses its two A₁ components; D₃
uses its identified A₃ frame.

```ts
import { Coxeter } from 'tschevie/coxeter';
import { spets } from 'tschevie/rootdata';
import { weylCosetCharacters } from 'tschevie/weyl';

const W = new Coxeter('D', 4);
const C = await weylCosetCharacters(spets(W.datum, [1, 0, 2, 3]));
const parameter = { family: 'D' as const, bipartition: [[2], [2]] as const };
const plus = C.ordinary.rowIndex({ ...parameter, degeneracy: 0 });
const minus = C.ordinary.rowIndex({ ...parameter, degeneracy: 1 });
console.log(C.isInvariant(plus), C.rowImage(plus) === minus);
const r = C.ordinary.rowIndex({ family: 'D', bipartition: [[1], [3]] });
console.log(C.extension(r).preferredLabels[0].label, C.extension(r).trace([]).toString());
```

```text
false true
3.1 2
```

## Preferred normalization

All ordinary providers remain available with split action. The nontrivial
based crystallographic actions use the pinned CHEVIE conventions:

| Action | Preferred intertwiner                                                          |
| ------ | ------------------------------------------------------------------------------ |
| ²Aₙ    | Φ = (−1)^b(λ) ρ(w₀), b(λ) = Σᵢ(i−1)λᵢ                                          |
| ²Dₙ    | Restrict the preferred ordered Bₙ bipartition; Φ is its special-node generator |
| ³D₄    | The unique rational extension over the minimal order-three diagram quotient    |
| ²E₆    | Φ = (−1)^aχ ρ(w₀), with the native a-values                                    |

For ²D, form increasing beta sets of defect zero. The preferred ordered
pair has its first row lexicographically larger than the second;
equivalently the smallest unmatched entry is in the second row.
`preferredLabels` retains this ordered B label separately from the
underlying unordered D label. With B special generator U and adjacent
generator T₁, the D fork generators are UT₁U and T₁, and Φ = U.
Thus Φ² = 1 and conjugation exchanges the fork. The other D₄
transpositions use actual based diagram isomorphisms. Exchanging the
two mapped fork nodes amounts to conjugation with U and does not change
the character.

For A and E₆, w₀ implements based opposition and w₀² = 1. Multiplying
its representing matrix by the prescribed sign preserves intertwining
and order two. Cyclicity of trace gives ±χ(w w₀). These signs are
established preferred normalizations from the cited source. E₆ reuses
its native Schur valuations to recover aχ.

For triality, certify a D₄ root subsystem in F₄. Solve B M = σ(B)
on its ordered simple-root basis, and check that M permutes all F₄ roots,
belongs to W(F₄) and has order three. Restrict a rational F₄ irreducible
with the same degree and multiplicity one in the desired D₄ row.
Equality of degrees makes the restriction exactly that row; its M action
provides the intertwiner on every word.

Uniqueness concerns the minimal quotient C₃. Its three extensions differ
by a linear character of C₃. The coset trace is not identically zero:
matrix-coefficient orthogonality gives squared norm one on Wφ.
Multiplying a nonzero rational value by a primitive cube root is
nonrational. Hence at most one extension is rational; the certified F₄
model proves existence for the seven invariant rows.

## Products and central directions

Suppose σ cycles components 0,…,k−1. Pull the word in component j back
to component 0 through σ⁻ʲ, obtaining uⱼ. If A is the preferred
intertwiner for the return action σᵏ, the preferred trace is

tr(ρ(u₀)ρ(u₁)…ρ(uₖ₋₁) A).

For a stable tensor character, transport one base module to each
component. The operator
v₀⊗…⊗vₖ₋₁ ↦ v₁⊗…⊗vₖ₋₁⊗A v₀
has the required conjugation action. Its diagonal sum contracts the
tensor indices to the displayed trace, proving the formula.
Different component cycles multiply independently. This is CHEVIE's
descent-of-scalars convention, including nontrivial return actions.
`preferredLabels` records one local normalization per component cycle.

The full `coset.order` can exceed `diagramOrder` because of central
lattice action. The W representation inflates from the diagram quotient:
the additional central kernel acts trivially. No extra characters of that
kernel are selected. A pure torus or rank-zero datum has the unit extension.

## Sparse models and scope

`model()` supplies indexed ordinary representation operations plus
`phiColumn(source)`, `cosetColumn(word,source)` and `traceCoset(word)`.
Columns contain exact constant multivariate Laurent polynomials.
`traceCoset` sums the diagonal of the actual sparse action, separately
from the entrywise `extension.trace` formula. The ordinary `trace` method
is also matrix-derived. Dense generators and matrices are explicit requests.

Entrywise traces use classical recursions, existing exceptional ordinary
providers and component contraction, without enumerating Weyl elements
or a full character axis. D₄ row transport checks its small ordinary
table; triality uses the small certified D₄→F₄ restriction. Matrix
construction retains the existing safe-integer basis-dimension contract.
Matrix traces visit the basis. Providers stay lazy; ordinary coset traces
do not import the matrix dispatcher.

The [pinned sources](provenance.md#preferred-ordinary-weyl-extensions) and
[validation](oracles.md#preferred-weyl-extension-checks) distinguish
source comparisons from independent reflection and matrix checks.
[Generic Hecke coset traces](hecke-cosets.md) have a separate interface
for split, ²A, ²D, ³D₄, ²E₆ and component-cycle returns.
Noncrystallographic/Ree actions and arbitrary extra constituent choices
in a larger cyclic extension remain outside that generic scope.

## Native coset tables

```ts
import { Coxeter } from 'tschevie/coxeter';
import { spets } from 'tschevie/rootdata';
import { weylCosetTable } from 'tschevie/weyl';

const W = new Coxeter('D', 4);
const T = await weylCosetTable(spets(W.datum, [1, 3, 2, 0]));
console.log(T.size.toString(), T.row(4).ordinaryIndex.toString());
console.log(T.column(4).order.toString(), T.column(0).classSize.toString());
const square = await T.powerMap(2);
console.log(square.target.characters.diagram.join(','));
console.log(square.target.column(square.image(4)).order.toString());
const cube = await T.powerMap(3);
console.log(cube.target.characters.diagramOrder, cube.target.size.toString());
```

```text
7 10
12 48
3,0,2,1
6
1 13
```

`row(i)` and `column(j)` use native zero-based coset order.
`row(i).ordinaryIndex` selects the unchanged ordinary Weyl row;
`extension(i)` selects its existing preferred extension.
`value(i,j)` evaluates that extension on the native column word.
`rowIndex` and `classIndex` accept the returned structured parameters.
For ²D the character parameter retains the preferred ordered B pair;
the class parameter retains the positive/negative signed cycle pair.
Triality retains both native row restriction indices and class names.
Split, ²A and ²E₆ parameters wrap the corresponding ordinary parameter.

`classOf(word)` recognizes the class of the written wφ. Native words,
labels and preferred rows are transported together through the based
generator frame. The table returns W-conjugacy class sizes and
centralizers in W. Their class mass is `groupOrder = |W|`, rather than
the order of the full semidirect product.

For several component cycles, parameters and tuple indices have one
entry per cycle in its first-component order, last cycle fastest.
The representative word is placed in the base component of each cycle.
The unit has one class and one row. D₂ and D₃ follow the identified
Cartan presentations: component descent for A₁×A₁ and opposition in A₃,
respectively, rather than separate historical low-rank ²D labels.

The axes, entries and `rows()`/`columns()` iterators are lazy. No dense
Cartesian table or class list is requested implicitly, including for
indices larger than the safe numeric integer range.

## Native recognition and centralizers

For ²A and ²E₆, translation w ↦ ww₀ converts twisted conjugation into
ordinary conjugation. The native class axes have the corresponding
ordinary labels and centralizers. ²A retains CHEVIE's longest-in-class
construction followed by w₀ and its specified descent reduction;
²E₆ retains its 25 source words. Orders of wφ are computed from the
actual coset action, not copied from the translated ordinary element.

For ²D, embed wφ in the odd coset of B. Each odd element lies in its
own B-centralizer, so that centralizer meets both D cosets.
Consequently its D-centralizer has half the B-centralizer order,
and its B-class remains one D-conjugacy class. Odd signed cycle types
therefore give the full native class axis and exact class sizes.
The two-state class-count recurrence imposes odd negative-cycle parity.

For the preferred ²D character axis, equal-length defect-zero beta sets
compare first by partition length; for tied lengths they compare the
increasing parts. Equivalently, after the lengths tie, the first unequal
small-part multiplicity has its sign reversed. These two statistics
count accepted completions in native colored-partition order. Row swap
pairs opposite nonzero length differences; identical pairs are excluded.
Counting and unranking use polynomially many states, without scanning
the bipartition catalog.

Triality uses the seven pinned native words and their distinct full-root
cycle signatures, in either direction and transported frames. Independent
small-group conjugacy orbits check their completeness and centralizers.
This recognizer uses root actions, not character-value collisions.

For a cycle of components, its twisted centralizer is isomorphic to
the centralizer of the norm element under the return action.
Indeed commutation with wφ determines every other component of a
centralizing tuple from its base component. Closing the cycle gives
exactly the local centralizer equation. Thus its order is the local
centralizer order, while the class size is the full product Weyl order
divided by that order. Distinct component cycles multiply independently.

## Powers and their target cosets

```ts
import { Coxeter } from 'tschevie/coxeter';
import { spets } from 'tschevie/rootdata';
import { weylCosetTable } from 'tschevie/weyl';

const T = await weylCosetTable(spets(new Coxeter('A', 2).datum, [1, 0]));
console.log([...T.columns()].map((c) => c.label).join(','));
const square = await T.powerMap(2);
console.log(square.target.characters.diagramOrder);
console.log([...square.entries()].map((p) => p.target.toString()).join(','));
console.log((await T.power(2, -1)).table === T);
```

```text
111,21,3
1
0,0,2
true
```

`powerMap(k)` returns a lazy map with explicit `source`, `target`,
the exact integer `exponent` and `cosetExponent` (its residue modulo
the full source coset order m). `image(j)` is a native target index;
`entries()` iterates source/target index pairs. `power(j,k)` returns
the target table, target index and the same two exponents.
`powerTarget(k)` returns just the target table.
All accept positive, zero, negative and arbitrarily large bigint powers.

The target is Wφᵏ. It is the original coset exactly when k ≡ 1 modulo m.
A power is not relabeled as an endomap merely because φᵏ has the same
action on roots. Extra central-lattice action remains part of the target.
In particular an even power of an involutory coset lands in W, and
triality powers can change direction or land in W.

To compute the map, take the full-root permutation of wφ, raise it
cyclewise to k, and remove φᵏ on the right. The remaining permutation
is a Weyl element and is converted to a certified word before target
recognition. This follows directly from (wφ)ᵏ = vφᵏ and works without
repeating a word k times. Conjugation commutes with powers, so the map
is well-defined on classes.

The joint root action and cyclic coordinate give a faithful action of
W ⋊ ⟨φ⟩: a kernel element has cyclic coordinate zero and then fixes
every root, so its Weyl part is the identity. The actual order of wφ is
therefore the least common multiple of its root-permutation order and m.
This also handles pure tori and central actions larger than the diagram
quotient. Power maps concern classes; their target rows always use the
target's documented preferred normalization.
