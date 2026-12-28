# Relative Weyl groups and cosets

A Levi subgroup can have a large group of symmetries in the ambient Weyl
group. For a distinguished standard parabolic these symmetries themselves
form a Coxeter group. Its twisted classes index the rational forms of the
Levi. This gives access to individual forms even when listing the whole
normalizer quotient would be impractical.

For example, the central D₄ in ²E₆ has a relative group of type A₂.
Frobenius exchanges the two relative generators. The native ²A₂ columns
therefore supply three forms.

```ts
import { rootdatum } from 'tschevie/rootdata';
import { weylRelativeCoset, weylCosetTable } from 'tschevie/weyl';

const R = await weylRelativeCoset(rootdatum('2E6'), [1, 2, 3, 4]);
const table = await weylCosetTable(R.coset);
console.log(R.relativeIndices.join(','));
for (const c of table.columns()) {
  const L = R.subcoset(c.word);
  console.log(c.label, String(c.centralizer), L.phi.slice(0, 4).join(','));
}
```

```text
0,5
111 6 0,1,2,3
21 2 0,3,2,1
3 3 3,0,2,1
```

The last column displays the induced permutation of the four D₄ nodes.
Its orders are 1, 2 and 3. The lifts on the full ambient character lattice
have orders 2, 2 and 6. Use `L.orderBigInt` for the latter.

## Operations and conventions

The functions are available from `tschevie/weyl`, `tschevie/hecke` and
`tschevie`. All generators are zero based. Words act from left to right.

- `await weylRelativeGroup(W, J)` accepts a finite crystallographic
  `Coxeter` and distinct simple indices. It returns the parent, the
  input `parabolicIndices`, the relative Coxeter `group` and the maps
  below. For the empty subset the relative group recovers the parent
  up to generator ordering. For the full set it is trivial.
- `relativeIndices` lists the outside nodes in parent component order,
  increasing within each component. Entry i corresponds to relative
  generator i and to its reduced ambient word `generatorImages[i]`.
- `toParent(x)` returns a reduced ambient word for the based lift.
  `fromParent(w)` inverts that map on elements preserving J as a
  positive simple base. `project(w)` accepts the entire normalizer,
  removing the left parabolic factor. Both return reduced relative words
  and reject elements outside their respective domains.
- `await weylRelativeCoset(G, J)` accepts a normalized `RootDatumCoset`.
  Use `spets(W)` for a split root datum. Its based action Φ must preserve
  J. The result also carries `parentCoset`, the induced `coset` on the
  relative root space and `subcoset(x = [])` on the original lattices.
  Use the latter for [fusion and signed induction](weyl-coset-fusion.md).

The [relative table](weyl-cosets.md#native-coset-tables) uses native
coset labels and has the same indexing capabilities as any supported
Weyl coset. For a normalizing wΦ, `table.classOf(R.project(w))` gives
its relative column. Conversely `R.subcoset(table.column(k).word)`
gives a representative of form k. This correspondence preserves class
sizes and centralizers **in the quotient**. The
[twisting catalog](rational-twistings.md) has its own representative
order. Translate by words, for example via
`catalog.classOf(R.toParent(c.word))`. Neither a column number nor a
displayed subsystem type identifies a form across catalogs.

## Why the presentation works

Let `H = W_J`. Denote by `w_K` the longest element of `W_K`. For each
outside node s put `v_s = w_(J∪{s}) w_J`. The distinguished condition is
that each `v_s` sends J onto J. Equivalently, the reverse product, which
is the outgoing [parabolic arrow](weyl-normalizers.md#parabolic-algorithm),
returns to J. In that case `w_(J∪{s})` normalizes H, so it commutes with the
unique longest element of H. The arrow and `v_s` then agree.

All paths from J in the standard-parabolic category now consist of
loops at J. By the gallery description of the normalizer, the `v_s`
generate the entire stabilizer C of the positive base J. We have
`N_W(H) = H ⋊ C`. On the root space modulo the span of J each `v_s` is
a reflection. Its difference from the identity has image in the line
of the projected `α_s`, and it negates that vector since the opposition
of J∪{s} preserves J. In the outside simple basis the entry in row i
and column j of the relative Cartan matrix is thus

```text
δ_ij − coefficient of α_i in α_j v_i .
```

The action is faithful on C. An element acting trivially on the quotient
fixes the dual face pointwise. A point in the relative interior of that
face has stabilizer H, and C intersects H trivially. The projected simple
roots bound the chamber on this face. Their off-diagonal Cartan entries
are nonpositive since `v_i` sends every other outside simple root to a
positive root. This is the finite relative Coxeter system. For a based
word, an outside simple root has nonzero image modulo J and the sign of
its projection is its ambient sign. This gives the relative left descents
used by `fromParent`. For `project`, containment of the images of J
in the parabolic root span first certifies normalization, since the
roots in that span are exactly the parabolic roots.

The normalized forward Φ permutes the `v_s` by the same permutation as
their outside nodes. The implementation checks `v_s Φ = Φ v_(Φ(s))` on
all ambient roots. Modulo H, conjugation by the normalizer on H wΦ
therefore becomes twisted conjugation by C. This proves the column
correspondence above. Only the lift retains actions on the original
centre and on H itself.

## Scope and checks

The construction uses one longest-element step per outside node.
It enumerates neither W nor C. Root systems, generator actions and word
reductions still take space and time. For arbitrary parabolics or other
reflection subgroups, use the [normalizer](weyl-normalizers.md) or
`rationalTwistings` under their own limits. The distinguished construction
does not assign a relative Coxeter presentation to every quotient.
It covers integral based root-datum actions, excluding the exceptional
isogeny objects and general complex reflection groups.

The implementation follows Chevie.jl
[`relative_group`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Eigenspaces.jl#L394-L450)
and [`relative_coset`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Cosets.jl#L863-L867).
The corresponding GAP3 CHEVIE definitions are
[`RelativeGroup`](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/pkg/chevie/prg/coxeter.g#L789-L836)
and [`RelativeCoset`](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/pkg/chevie/prg/coset.g#L290-L298).
The pinned [E₈ example](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/test/runtests.jl#L258)
gives F₄ in reversed order. Independent small root-permutation checks
identify the complete based normalizers in types A, B, C, D, F and G.
Other checks cover an interleaved component cycle, triality and an
eight-block unitary Levi with quotient S₈ of order 40,320.

Run `npx vitest run test/weyl-relative.test.ts` for the source checks.
After a build, `npm run test:weyl-subcosets-package` exercises the installed
API, its declarations and the shared lazy loading boundaries.
