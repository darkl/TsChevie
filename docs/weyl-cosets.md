# Preferred ordinary Weyl coset extensions

`weylCosetCharacters(coset)` selects Lusztig's preferred extensions of
diagram-invariant ordinary Weyl characters. It uses the normalized based
action of a `RootDatumCoset`, exact bigint traces and the native ordinary
row axis. The factory is asynchronous; row selection and traces are
synchronous. Only an explicit `extension.model()` constructs matrices.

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
conventions. No invariant-row catalog is enumerated implicitly, and no
new dense native coset row or class axis is assigned.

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
This interface does not provide native dense coset table numbering,
coset class recognition or power maps, generic Hecke coset traces,
noncrystallographic/Ree actions, or arbitrary extra constituent choices
in a larger cyclic extension.
