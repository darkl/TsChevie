# Rational twistings of an embedded reflection subgroup

`rationalTwistings(parent, roots, options={})` is an asynchronous,
indexed catalog of all rational forms of one fixed embedded reflection
subgroup. Import it from `tschevie/rootdata` or `tschevie`.
The parent is a paired `RootDatum` or a normalized `RootDatumCoset`;
roots are zero-based indices in its complete root list. An embedded
paired datum in the same full lattice bases is also accepted.

To vary the ambient diagram action itself, start with
[`diagramTwistings(W)`](root-data.md#diagram-twistings). Each entry's
`coset` can serve as the parent here.

The domain is finite crystallographic root data with an integral,
finite-order unscaled Frobenius. The distinct Ree isogeny objects
`ReeFrobenius` and `ReeG2Frobenius` are not inputs to this catalog.

The calculation uses the actual embedding and Frobenius. Abstract Dynkin
type alone does not decide whether the Frobenius image is conjugate to the
selected subsystem. In triality, for example, an A₃ embedding can have no
rational form. All matrices retain the parent's full character and
cocharacter lattices, including the directions outside the subgroup.

```js
import { rootdatum, rationalTwistings } from 'tschevie/rootdata';

const roots = [
  ...Array.from({ length: 9 }, (_, i) => i),
  ...Array.from({ length: 9 }, (_, i) => i + 10),
];
const forms = await rationalTwistings(rootdatum('gl', 20), roots);
console.log(String(forms.quotientOrder), String(forms.size));
console.log([...forms.entries()].map((c) => String(c.order)).join(','));
console.log(forms.entry(1).subcoset.W.rank);
const unitary = await rationalTwistings(rootdatum('u', 4), [0, 1]);
console.log(String(unitary.size));
```

```text
2 2
1,2
20
1
```

This repeated A₉×A₉ Levi has a quotient of order two, although its ambient
Weyl group is S₂₀. No ambient Weyl elements are listed.

## Meaning of the catalog

Write H=W(R) for the embedded reflection subgroup, Δ for its positive
simple base, and C for the stabilizer of Δ in the ambient Weyl group W.
The normalizer splits as N_W(H)=H⋊C. The catalog has one entry per twisted
conjugacy class of N_W(H)/H. If a based action tΦ normalizes R, these are
the C-conjugacy classes of the coset C tΦ. If no such transporter exists,
the catalog is empty.

A raw normalizing wΦ is first considered modulo left multiplication by H.
Conjugation by N then gives the rational-form equivalence. This is not
ordinary conjugacy of arbitrary raw wΦ matrices. The method
`classOf(word)` validates normalization on every subsystem root, removes
the connected left descents and returns the corresponding quotient class.
It also recognizes words containing a nontrivial connected H-factor.

Each entry exposes:

- `index`, `label`, a typed `parameter` and the ambient `word` for w;
- `order`: the actual order of wΦ on the full lattice;
- `classSize` and `centralizer`: the twisted class size and centralizer
  **in C**, with product `quotientOrder`;
- `subcoset`: the embedded `RootDatumSubcoset`, constructed and cached
  only on first access.

The catalog retains `generatingRoots`, `simpleRootIndices`,
`rootInclusion`, subgroup/normalizer/quotient orders and based quotient
generators. `transporter` is one certified t; it is undefined exactly
when no form exists. Entries and arrays are immutable. `entry(i)`,
`entries()`, `forms()` and `classIndex(parameter)` support sparse or
iterated use. `toArray(maximumClasses=10000)` is an explicit bounded
dense request.

`isParabolic` distinguishes actual Weyl-conjugate standard parabolics.
These give the usual rational Levi subgroups in the reductive-group
interpretation. Other inputs define formal reflection subcosets. The
catalog does not assert that every nonclosed reflection subsystem is a
reductive subgroup in every characteristic.

## Ordering and native labels

There are two explicit conventions.

For a **nonempty subsystem**, `convention` is
`'normalizer-shortlex'`. In each C-orbit choose the shortest,
lexicographically first ambient reduced word for w, then sort these words
in that order. This agrees with the existing synchronous `twistings`
API. Labels show zero-based generators separated by dots. The identity
label is `'1'`, so it can coincide with the display of the word `[1]`.
For example, this happens for the first factor of A₁ × A₁. Use
`{ kind: 'normalizer', word }` or the catalog index as the key. These
remain distinct even when the displayed labels agree. A quotient C
need not itself be a reflection group.

For the **empty subsystem**, `convention` is
`'ambient-native-coset'`. The catalog uses the existing
[Weyl coset table's native classes](weyl-cosets.md#native-coset-tables),
including ²A, ²D, ³D₄, ²E₆ and component cycles. The labels and words are
the table's native representatives, and parameters are
`{ kind: 'ambient', parameter }`. This need not agree with the legacy
ambient-shortlex torus order. Use `classOf` to translate a word; do not
align the two APIs by array position. Neither W nor a Cartesian product
of class axes is enumerated.

The synchronous [`twistings`](root-data.md#rational-forms-and-twistings)
contract and its ambient enumeration bound are unchanged. Arbitrary
semisimple-class enumerators that use it retain their own documented
limits; this new catalog does not silently change those callers.

## Construction and completeness

The conventions follow the pinned MIT
[Chevie.jl `Cosets.jl`, lines 377–456](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Cosets.jl#L377-L456)
and [`subspets`, lines 939–986](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Cosets.jl#L939-L986).
The implementation reuses the [normalizer construction](weyl-normalizers.md)
and native coset axes.

**Based complement.** H acts simply transitively on the chambers of R.
For n∈N, exactly one h∈H makes hn preserve the positive chamber, hence Δ.
Thus C maps isomorphically to N/H, and the based representative is unique.
Removing negative subsystem-simple images computes it. This uses the
complete ambient root action: an element of C can fix every root of R
while acting nontrivially on its central complement.

**Transport.** A form exists exactly when R and its image under Φ⁻¹
are W-conjugate. In each ambient factor independently, standardize a
parabolic part of R and leave a nonparabolic part unchanged. Write p
for the product of these changes. The normalizer calculation already
records a path from the resulting object to every object in its orbit.
For a parabolic part these are standard subsets connected by Howlett
arrows `w_J w_(J∪{s})`. Other parts use full root sets and simple
reflections.

Read off the path d to the Φ⁻¹ image of this object in each factor.
This works even when Φ permutes factors, because W acts separately
in each factor and Φ preserves parabolicity. A full nonparabolic root
set contains negative roots and cannot match a standard simple subset.
If any target is absent there is no form. Exceeding an orbit bound
raises an error instead. Otherwise put q = ΦpΦ⁻¹. In row-action order
`R p d = R p Φ⁻¹`, so `t = p d q⁻¹` satisfies `R t Φ = R`.
Removing H-left descents makes tΦ based.

**Twisted classes.** Fix α=tΦ. Every based candidate is uniquely cα,
c∈C. With β(h)=αhα⁻¹, conjugation by h sends c to
h⁻¹cβ(h). The implementation lists C from its certified generators,
checks the result against its independently computed order, and traverses
these orbits. Positive steps in finite conjugation generators also reach
their inverse steps. Consequently every class occurs once, its stabilizer
has order |C| divided by the orbit size, and the class sizes sum to |C|.
Changing the initial transporter only changes coordinates on the same
candidate set; the final ambient-shortlex representatives are unchanged.
An optional `options.transporter` bypasses the path lookup. The same
root and chamber checks apply, and the canonical classes are unchanged.

## Full lattice orders

The rational character space splits as the root span and the annihilator
of the coroots. Weyl elements act trivially on the latter. On the root
span a positive-base diagram automorphism has trivial intersection with
W, so the diagram order divides the root-permutation order of every wΦ.
It follows that the order on the entire lattice is

```text
lcm(order of the full ambient-root permutation of wΦ, order of parent Φ).
```

This equality retains central Frobenius and works on coupled or sheared
integral lattices; it is not an order guessed from the subsystem diagram.
A subcoset's ambient word and paired embedding are verified against its
full input matrix before this construction is used. `orderBigInt` is
exact; `order` raises an error outside the safe-number range.
`RootDatumCoset.power(k)` accepts exact integer or bigint powers on the
same datum and verifies its origin. Character, cocharacter and inverse
root actions also accept bigint exponents.

In particular a derived torus is not subject to the old 1024-step order
search. A new, standalone matrix with unrecognized central action still
uses that bounded finite-order test. A caller-supplied origin is never
trusted without checking its full lattice equality and paired inclusion.

## Bounds and verification

There is no ambient group-order or numeric-q bound in this catalog.
Nonempty subsystems enumerate C, with
`maximumQuotientElements=10000`. The shared normalizer/transport work
has `maximumObjects=10000` per individual orbit and
`maximumOperations=10000000` root-image operations. Root generation,
integer bit complexity, canonical word descent and existing native
table-provider construction are outside that counter. Increasing a bound
changes the computation allowance, not the mathematical equivalence.
Maximal-torus axes do not use the quotient-enumeration bound.
For a stable distinguished standard subset the
[relative coset table](weyl-relative.md) indexes rational forms without
enumerating C. It uses native relative labels. Other nonempty subsystems
can still exceed the quotient bound.

The [21-case native fixture](oracles.md#rational-form-enumeration)
supplies 53 forms, with quotient orders, twisted centralizers and full
lattice matrices. The new catalog compares every nonempty-subsystem
representative in ambient-shortlex order and translates the torus entries
to native labels. Independent raw H-left/N-conjugacy orbits check split,
unitary, nonparabolic and triality cases and a component cycle. High-rank
controls include the repeated GL20 Levi and an E7 Levi in E8 without
ambient enumeration, and an SL29 torus of order 2520. These are exact
comparisons and structural tests, not a claim of independently tabulating
every possible input.

Run the focused tests with:

```sh
npx vitest run test/rational-twistings*.test.ts test/root-coset-order.test.ts
npm run test:rational-twistings-package
```

The installed-package command also reports raw/gzip/Brotli sizes, checks
the unchanged root-construction budget and the catalog's initial and
fixed-subgroup dynamic closures, and verifies actual lazy loading. It
does not run a full browser or exhaustive project suite.

Use [`weylSubcosetFusion`](weyl-coset-fusion.md) on a catalog entry's
`subcoset` to fuse its classes into the parent, restrict preferred rows
or compute signed induction coefficients.
