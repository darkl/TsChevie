# Fusion from arbitrary generator words

`await weylWordFusion(H, G, generatorImages, options?)` certifies a map
between supported [ordinary Weyl tables](weyl-characters.md). One ambient
word is supplied for each original source simple generator. Images can be
arbitrary group elements; they need not be root reflections.

This complements the unchanged [root-embedding facade](weyl-fusion.md).
Import it from `tschevie/weyl`, `tschevie/hecke` or `tschevie`.
Certification and branching load on demand.
Generator-word substitution here is an ordinary group map; no generic Hecke
algebra homomorphism is asserted.

```ts
import { Coxeter } from 'tschevie/coxeter';
import { weylCharacterTable, weylWordFusion } from 'tschevie/weyl';

const H = await weylCharacterTable(new Coxeter('A', 1));
const G = await weylCharacterTable(new Coxeter('A', 3));
const F = await weylWordFusion(H, G, [[0, 2]]);
console.log(F.imageOrder.toString(), F.imageIndex.toString());
console.log(F.images.map(String).join(','));
console.log(F.induce(H.constant(1)).values.map(String).join(','));
```

```text
2 12
0,2
12,0,4,0,0
```

The source involution maps to (12)(34) in S₄. This is not a reflection
of the ambient A₃ group. Its induced trivial character is the permutation
character on twelve cosets.

## Certification and labels

Let s_i be the original source generators, and let g_i be the actual
ambient permutations of all roots induced by their supplied words.
The calculation checks

g_i²=1, (g_i g_j)^m_ij=1,

where m_ij is 2, 3, 4 or 6 from the source Cartan matrix. These are the
defining Coxeter relations, so the assignment defines a homomorphism φ.
Identity generator images are allowed by the presentation.

Relations alone do not prove injectivity. An exact Schreier
point-stabilizer chain computes the order of the generated image on the
ambient roots. Those simple roots form a faithful permutation base.
The kernel therefore has order |H|/|image φ|. Both divisibility checks
are verified against the known source and target orders.

By default `requireInjective: true` rejects a nontrivial kernel. It does
not infer faithfulness from generator orders, degrees, class powers or
character invariants. The chain visits point orbits and Schreier
generators, without enumerating H, G or the image group.

A source class representative is substituted through the actual generator
words and recognized by the existing native `G.classOf` algorithm.
Homomorphisms preserve conjugacy, so this gives a well-defined class map.
Native source/target labels and transported frames are retained, including
the two split D labels. Power compatibility follows from φ(h^k)=φ(h)^k.

The input words are indispensable embedding data: two abstract group types
do not select a particular homomorphism. No ambiguous table-only map is guessed.

## Output and shared branching

The returned `WeylWordFusion` is immutable with synchronous methods.

| Member                                | Meaning                                                      |
| ------------------------------------- | ------------------------------------------------------------ |
| `source`, `target`, `generatorImages` | Original tables and snapshotted written generator images     |
| `imageOrder`, `kernelOrder`           | Exact bigint orders certified by the presentation and action |
| `imageIndex`                          | Group index of the image, including maps with a kernel       |
| `isInjective`                         | Whether the certified kernel has order one                   |
| `certificate`                         | Checked method and charged work/point-orbit statistics       |
| `imageWord(w)`, `image(j)`            | Written substitution and one native class image              |
| `entries()`, `images`                 | Lazy class pairs, or an explicit dense request               |
| `preimages(j)`                        | Source classes over a native target class                    |
| `restrict(f)`, `induce(h)`            | Pullback and its centralizer-weighted adjoint                |
| `inductionCoefficient(h,g)`           | Integral adjoint multiplicity against ordinary irreducibles  |

The common `WeylClassMap` interface supplies the same branching operations
as root embeddings. `WeylClassFusion` retains its existing root fields and
`subgroupIndex`. A word fusion does not invent root images or a subgroup
index |G|/|H| when the map has a kernel.

Dense `images` obeys the JavaScript array-length bound. Class fibers
use the existing `maxSourceClasses` allowance, default 1000000.
Restriction and single image requests do not enumerate the source class axis.

## General homomorphisms

Set `requireInjective: false` to permit a kernel explicitly. The
pullback is still f(C) = f(φ(C)). Its adjoint is

`φ_!χ(D) = |C_G(g_D)| Σ_{C mapping to D} χ(C)/|C_H(h_C)|`.

For an embedding this is ordinary subgroup induction. In general it is
kernel averaging, or deflation, followed by induction from the image.
Thus the degree is `imageIndex` times the dimension of kernel invariants,
rather than necessarily `imageIndex` times the source degree.

```ts
import { Coxeter } from 'tschevie/coxeter';
import { weylCharacterTable, weylWordFusion } from 'tschevie/weyl';

const H = await weylCharacterTable(new Coxeter('A', 2));
const G = await weylCharacterTable(new Coxeter('A', 1));
const F = await weylWordFusion(H, G, [[0], [0]], { requireInjective: false });
console.log(F.kernelOrder.toString(), F.imageIndex.toString());
console.log(F.induce(H.character(1)).values.map(String).join(','));
console.log(F.induce(H.character(0)).values.map(String).join(','));
```

```text
3 1
0,0
1,-1
```

This is the sign quotient S₃→C₂. The degree-two row has no kernel invariants
and deflates to zero; the sign row descends to the target sign character.

For the adjoint formula, group the sum
`|H|⁻¹ Σ_{x∈G,a∈H: x⁻¹φ(a)x=g} χ(a)`
by source classes. For each a with φ(a) in D, there are |C_G(g)| such x.
This proves the displayed class formula. Substituting into the ordinary
centralizer-weighted scalar product gives Frobenius reciprocity

`⟨φ_!χ,f⟩_G = Σ_C χ(C) f(φ(C))/|C_H(h_C)| = ⟨χ,φ^*f⟩_H`.

Kernel averaging of a representation gives its kernel-invariant subspace,
which is stable under H and factors through the image. This proves
integrality of the irreducible adjoint multiplicities.

## Verified inverse words

Optional `inverseGeneratorImages` supplies proposed source words for all
original target generators. Certification checks both Coxeter presentations
and both composite identities on generators. It also requires equal group
orders. The resulting two homomorphisms are inverse, so this is a complete
isomorphism certificate without a Schreier order calculation.

The verified inverse transports a requested target representative directly
back to its unique source class. This avoids class-fiber scans even for
product axes larger than the dense array limit. Entrywise induction can
therefore use `maxSourceClasses: 0`. Scalar-product decompositions and
`inductionCoefficient` can still require source class sums and keep their
existing allowance.

An incorrect inverse is rejected. Supplied words and nested inverse words
are snapshotted before asynchronous work.

## Bounds and supported domain

`WeylWordFusionOptions` has these construction allowances:

| Option              |  Default | Meaning                                       |
| ------------------- | -------: | --------------------------------------------- |
| `requireInjective`  |     true | Reject a certified nontrivial kernel          |
| `maximumObjects`    |    10000 | Maximum points in any Schreier orbit          |
| `maximumOperations` | 10000000 | Charged root-domain work during certification |

The work counter charges word evaluation, permutation composition and
the explicit permutation-order checks. It does not bound elapsed time,
integer bit complexity, array snapshots or class recognition. Branching
uses the separate class-sum limits described above. Exhaustion is a
computational error and gives no conclusion about the proposed map.

All current finite crystallographic Weyl families and products can be source
or target. There is no new rank, q or group-order cutoff. A certificate can
still exceed the explicit computation allowance.

This operation does not search for fusions from abstract tables alone,
supply arbitrary non-Weyl finite-group character tables, introduce complex
coefficient fields, or fuse Frobenius cosets. The latter remains part of
the separate twistings/subspets work.

See [source attribution](provenance.md#word-defined-weyl-fusion) and
[independent tests](oracles.md#word-fusion-and-branching-checks).
After a build, run `npm run test:weyl-word-fusion-package` for installed
contracts, lazy loading and lightweight production-ESM checks.
