# Reflection-subgroup normalizers

`await weylSubgroupNormalizer(W, roots, options?)` computes a reflection
subgroup normalizer inside a finite crystallographic Coxeter group.
It needs roots and words, without loading character tables. Import it
from `tschevie/weyl`, `tschevie/hecke` or `tschevie`.

For an actual [class fusion](weyl-fusion.md), use
`await weylNormalizer(fusion, options?)`. This preserves its source group,
ordered root images and generator frame, including negative simple-root
images. The operation concerns ordinary Weyl groups; Frobenius and preferred
coset character extensions have separate semantics.

```ts
import { Coxeter } from 'tschevie/coxeter';
import { weylSubgroupNormalizer } from 'tschevie/weyl';

const W = new Coxeter('A', 3);
const N = await weylSubgroupNormalizer(W, [0, 2]);
console.log(N.order.toString(), N.quotientOrder.toString());
const c = N.complementGenerators[0];
console.log(c.simplePermutation.join(','));
const split = N.decompose([...N.generatorImages[0], ...c.word]);
console.log(split.subgroupWord.join(','));
console.log(split.complement.rootPermutation.join(',') === c.rootPermutation.join(','));
```

```text
8 2
1,0
0
true
```

Here H=A₁ × A₁ and the quotient interchanges its factors.

## Inputs and output

Roots are zero-based indices in `W.roots`, including negative roots.
Array selections are snapshotted before asynchronous loading. Simple-root
subsets retain their supplied order; other generating sets use the existing
canonical positive subsystem base. A `RootDatumSubcoset` supplies its actual
base when its parent has the same based root system as W. Frobenius is ignored.

The result is immutable and its methods are synchronous.

| Member                                              | Meaning                                                                                                |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `group`, `subgroup`                                 | Original ambient group and exact based subgroup                                                        |
| `simpleRootImages`, `rootImages`, `generatorImages` | Actual certified root and reflection-word embedding                                                    |
| `order`, `quotientOrder`                            | Exact bigint orders of N_W(H) and N_W(H)/H                                                             |
| `isParabolic`, `standardParabolic`                  | Exact test and, when true, a transporter taking its root system to the returned standard simple subset |
| `complementGenerators`                              | Generators of the chosen base stabilizer C, with reduced ambient words and full root actions           |
| `normalizerGenerators`                              | Subgroup generators followed by complement generators                                                  |
| `contains(word)`                                    | Exact root-set stabilization test                                                                      |
| `project(word)`                                     | Canonical complement representative of a quotient element                                              |
| `decompose(word)`                                   | Unique n=h c, with h in the original subgroup word frame                                               |
| `conjugate(h,n)`                                    | Source word for n⁻¹ h n                                                                                |
| `computation`                                       | Local object counts and charged root-image work                                                        |

A complement element has `word`, `rootPermutation` and `simplePermutation`.
The latter acts on the original ordered subsystem simple base. Projection
and conjugation reject words outside the normalizer. Invalid words raise
RangeError. Quotient multiplication projects concatenated ambient words;
inversion projects a reversed word.

No quotient elements or conjugacy classes are implicitly enumerated.
Generators are deterministic Schreier choices and can be redundant. Their
order is not asserted to match a native CHEVIE generator list.

## The base action can have a kernel

```ts
import { Coxeter } from 'tschevie/coxeter';
import { weylSubgroupNormalizer } from 'tschevie/weyl';

const N = await weylSubgroupNormalizer(new Coxeter('A', 3), [0]);
const c = N.complementGenerators[0];
console.log(N.order.toString(), N.quotientOrder.toString());
console.log(c.simplePermutation.join(','));
console.log(c.rootPermutation.some((r, i) => r !== i));
```

```text
4 2
0
true
```

C acts trivially on the single subgroup root and nontrivially on its
ambient complement. Identifying quotient elements by their diagram
permutations would lose this element. The complete ambient root action
is faithful and retains it.

## Existence and choice of complement

Let R be the subsystem of roots whose reflections lie in H and Δ its
selected simple base. An ambient Weyl element normalizes H exactly when
it stabilizes R: conjugation carries the reflection in α to that in
the image of α.

Set C={n in N_W(H): Δ acted on by n equals Δ}. The finite reflection
group H acts simply transitively on the chambers of R. For n in the
normalizer there is a unique h in H with h⁻¹ n in C. Thus
N_W(H)=H ⋊ C, H intersects C trivially, and n↦c in n=h c is a
homomorphism. Existing positive-base descent computes this representative.

This applies to parabolic and nonparabolic reflection subgroups.
C is canonical after the embedded base is fixed. Changing that chamber
conjugates C by H; an abstract subgroup without that choice does not
specify a complement. The generating set remains an algorithmic choice.

For a fusion with another positive system, descent finds h₀ in H taking
that base to the ambient-positive subsystem base. Computation takes place
there and is transported back by h₀. Ordered labels and actions are
preserved without guessing diagram identifications.

## Parabolic algorithm

The existing integer-kernel algorithm computes the integral annihilator
of the root span. Choose a generic integral point v there. For a kernel
basis v_j, use v=Σ M^j v_j, where M exceeds the sum of absolute pairings
of any root with those basis vectors. The leading nonzero coefficient
dominates its predecessors. A root therefore vanishes on v precisely
when it lies in the subgroup root span.

The point stabilizer of v is generated by its zero-root reflections.
Hence H is parabolic exactly when R contains all those zero roots.
Reflect a negative simple evaluation to move v to the dominant chamber.
Each step decreases the number of negative root evaluations by one, so
there are at most |Φ⁺| steps. Zero roots never cross a sign wall.
For parabolic H this transports its positive base to a standard subset I.

For standard I, use the pinned CHEVIE parabolic category. At an object J
and s outside J put `d = w_J w_(J∪{s})`, where `w_K` is the longest element
of `W_K`. Then J acted on by d is another positive standard base J′.
Store path transporters `t_J` from I. The Schreier loops

`t_J d t_(J′)⁻¹`

generate its positive-base stabilizer. Indeed, chamber galleries in
the restricted Coxeter arrangement on Fix(W_I) use these rank-one
extensions. A base-preserving element gives a gallery starting and
ending at I. Replacing each edge by its recorded path expresses it as
a product of these loops. Conversely every loop preserves I.
This is the finite parabolic groupoid construction.

An exact Schreier point-stabilizer chain computes the order of this
generated group. Ambient simple roots form a faithful permutation base;
orbit–stabilizer multiplies the successive point-orbit sizes.
The count of standard-subset objects is not the full subgroup-conjugacy index.

Arbitrary and conjugate parabolics are supported. For a distinguished
standard subset, [`weylRelativeGroup`](weyl-relative.md) uses these same
arrows to construct a Coxeter presentation of the quotient. A stable subset
also supports `weylRelativeCoset` and its rational lifts.

## Other reflection subgroups and products

For nonparabolic R, traverse its orbit of root sets under ambient simple
generators. Path transporters and Schreier loops generate the exact set
stabilizer N_W(H). Projecting those generators gives generators of C.
Orbit–stabilizer gives

|N_W(H)|=|W|/|orbit(R)|, |C|=|N_W(H)|/|H|.

Only conjugate subsystems are visited, without listing W or C.
The orbit can still be large and has an explicit computation bound.

Independent ambient Cartan components are processed separately and their
orders multiplied. Ambient Weyl elements cannot exchange different ambient
components, even when their abstract types coincide. No Cartesian product
of object orbits is formed. Rank zero, empty root subgroups and full Weyl
subgroups are included.

## Bounds and scope

`WeylNormalizerOptions` accepts exact nonnegative allowances:

| Option              |  Default | Bound                                                      |
| ------------------- | -------: | ---------------------------------------------------------- |
| `maximumObjects`    |    10000 | Any one local parabolic, subsystem or Schreier point orbit |
| `maximumOperations` | 10000000 | Charged root-image work in finite orbit/group computation  |

These allowances govern construction. The work counter charges explicit
permutation composition/inversion in the orbit and group algorithms,
subsystem root visits and dominant-vector dot products. Existing root/lattice
construction, positive-chamber normalization and canonical reduced-word
descent are outside that counter. It does not bound elapsed time or integer
bit complexity. Exhaustion raises RangeError and gives no mathematical
conclusion. No rank or q cutoff is added.

This is a normalizer inside W. It does not enlarge W by diagram
automorphisms, construct a normalizer character table, or handle arbitrary
nonreflection subgroup embeddings. For [rational twistings](rational-twistings.md)
the same based quotient is used with its induced Frobenius.

See [source attribution](provenance.md#reflection-subgroup-normalizers)
and [independent validation](oracles.md#reflection-subgroup-normalizer-checks).
After a build, `npm run test:weyl-normalizers-package` checks installed
facades, declarations and lazy provider isolation without a browser run.
It measures the normalizer and relative coset imports from `tschevie/weyl`,
checks that arithmetic loads on demand and verifies that computing the
quotient leaves character tables and representation catalogs unloaded.
