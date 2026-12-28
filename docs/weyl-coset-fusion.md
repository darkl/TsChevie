# Fusion and induction for Weyl cosets

A rational form of an embedded subgroup comes with its own Frobenius.
For example, the two equal blocks in a Levi can be exchanged. To locate
its twisted classes in the parent, one needs both the underlying Weyl
embedding and the element implementing that exchange.

```ts
import { rootdatum, subspets } from 'tschevie/rootdata';
import { weylSubcosetFusion } from 'tschevie/weyl';

const L = subspets(rootdatum('gl', 4), [0, 2], [1, 0, 2, 1]);
const map = await weylSubcosetFusion(L);
console.log(map.images.map((j) => map.target.column(j).label).join(','));
console.log(map.inductionCoefficient(1, 3).toString());
```

```text
22,4
-1
```

The two classes of the exchanged A₁ × A₁ lie over the cycle types
(2,2) and (4) in S₄. The standard character labelled 31 has value
−1 at both classes. Its restriction therefore has coefficient −1
on the trivial preferred source row. Coefficients on cosets are signed.

## Inputs and conventions

Use `await weylSubcosetFusion(L)` for an embedded
[`subspets`](root-data.md#embedded-reflection-subcosets) or the
`subcoset` of a [rational twisting](rational-twistings.md). The target
is the immediate parent. To reuse tables or go directly to a larger
parent, use `await weylCosetFusion(source, target)` with two
[`weylCosetTable` results](weyl-cosets.md#native-coset-tables).
Both functions are exported by `tschevie/weyl`, `tschevie/hecke` and
`tschevie`.

Write the cosets as HΨ and WΦ, using the normalized forward actions on
character rows. The input lattices must use the same full paired bases.
Each ordered source simple root and its coroot must occur as a pair in
the target. The [ordinary embedding](weyl-fusion.md) checks every
reflection orbit. The algorithm recovers t acting as ΨΦ⁻¹ on target
roots by Weyl descent. It then verifies the matrix equality tΦ = Ψ on
the entire lattice, including central directions. This also checks the
cocharacter action by duality. A common parent object is unnecessary
when these equalities certify the inclusion directly.

The resulting `embedding` retains the underlying ordinary group fusion.
The reduced `twistWord` represents t and can differ from the supplied
word of a subcoset whose chamber was normalized. For a source word x,
`imageWord(x)` represents i(x)t in the target frame. Indeed
i(x)Ψ = i(x)tΦ as actual matrices. Conjugation by H on the left coset
of matrices maps to conjugation by i(H), so the image is well defined
on H-conjugacy classes. Homogeneous root coordinates, a displayed
diagram type or a match of orders alone would omit the central action.

## Indexed calculations

- `source` and `target` keep their native class and preferred row indices.
  `image(j)` selects one target column, `entries()` iterates pairs, and
  `images` explicitly requests the dense class vector.
- `preimages(k, options?)` returns the source classes in target class k.
  Equal-order embeddings remove the shift before applying inverse
  generator words. Other embeddings build the fibers once from the source
  classes. The target class axis is never scanned.
- `restrictionValue(b, j)` evaluates target row b on the image of j.
  `inductionValue(a, k, options?)` evaluates the induced source row a.
  `inductionCoefficient(a, b, options?)` gives the signed pairing with b.
- `await map.power(n)` gives the inclusion HΨⁿ in WΦⁿ for any integer
  n. The two [power targets](weyl-cosets.md#powers-and-their-target-cosets)
  are computed independently. Their new shift is ΨⁿΦ⁻ⁿ, which need
  not be tⁿ. In particular the zeroth power has the split group axes.

Let f(j) be the fused class, h_j the centralizer in H and g_k the
centralizer in W. Counting conjugators gives the induced value at k as

```text
g_k sum_{f(j)=k} a(j) / h_j .
```

Pairing with b on WΦ cancels g_k and gives the restriction pairing
`sum_j a(j) b(f(j)) / h_j`. The supported preferred traces are
integer valued. Equivalently the coefficient is the trace of Ψ on
the H-multiplicity space, with the chosen extension on the source
dual. This action has finite order, so its rational trace is an algebraic
integer and hence integral. The implementation checks exact division.
The sum and first fiber construction accept `maxSourceClasses` with
default 1,000,000. Individual images need no class sum or group enumeration.

These operations cover compatible embedded crystallographic cosets on
the native ordinary table domains. They require a common coordinate
system. Arbitrary table-only matching, isogeny maps between different
lattices and nonreflection coset homomorphisms are separate questions.

## References and checks

[GAP3 CHEVIE, spets.g lines 111–122](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/pkg/chevie/prg/spets.g#L111-L122)
locates each source representative in a common parent.
[Chevie.jl, Chars.jl lines 1825–1878](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1825-L1878)
gives the split A₁ × A₁ induction example and centralizer pairing for
reflection cosets. The split example is checked entry by entry. The
exchanged example uses direct permutation characters. Independent root
orbits check unitary, twisted D, triality and F₄ targets. Further checks
cover nested embeddings, reversed chambers and power targets.

For the eight orthogonal A₁ factors on four coordinate planes of D₈,
the based complement permutes the planes and exchanges the two positive
roots on an even number of planes. The latter exchanges cost one
coordinate sign change each. This identifies the complement with W(D₄).
The D₈ graph involution gives the odd coset in W(B₄). Independent signed
plane permutations give 13 split classes and 9 twisted classes under
W(D₄). Several have identical component cycle lengths. The tests compare
every orbit and its size and fuse the chosen representatives into the
actual D₈ coset.

Run `npx vitest run test/weyl-coset-fusion*.test.ts` for these checks.
