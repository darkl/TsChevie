# Embedded Weyl subgroup fusion and branching

`weylClassFusion` and `weylSubgroupFusion` construct exact class maps
for reflection subgroups of supported finite crystallographic Weyl groups.
They use actual root images and preserve native labels and generator frames.
These operations act on [ordinary Weyl class functions](weyl-characters.md);
generic Hecke traces on class-word lifts have separate semantics.

## Generate a subgroup

```ts
import { Coxeter } from 'tschevie/coxeter';
import { weylCharacterTable, weylSubgroupFusion } from 'tschevie/weyl';

const G = await weylCharacterTable(new Coxeter('A', 3));
const F = await weylSubgroupFusion(G, [0, 2]);
console.log(F.images.map(String).join(','));
const permutation = F.induce(F.source.constant(1));
console.log(permutation.degree.toString());
console.log([...permutation.decompose()].map((c) => c.label + ':' + c.multiplicity).join(','));
```

```text
0,1,1,2
6
22:1,31:1,4:1
```

Roots are zero-based indices in `G.group.roots`, including negative roots.
Simple-root subsets retain their supplied order; other generating sets use
the existing canonical positive subsystem base. The source table is
`F.source`. An existing `RootDatumSubcoset` can supply its actual base
instead. Its parent must have the same based root system as the target.
Only its underlying Weyl subgroup is used, independently of Frobenius.

For an already chosen source table use
`await weylClassFusion(H, G, simpleRootImages)`.
Supply one target root for each original source simple generator.
Selections are snapshotted before asynchronous loading. The returned
fusion has synchronous methods.

| Member                           | Result                                       |
| -------------------------------- | -------------------------------------------- |
| `source`, `target`               | Exact ordered table objects                  |
| `subgroupIndex`                  | Exact group index as a bigint                |
| `simpleRootImages`, `rootImages` | Actual images of simple roots and all roots  |
| `generatorImages`                | Ambient reflection words                     |
| `imageWord(word)`                | Written substitution of those generators     |
| `image(j)`, `entries()`          | One class image or lazy native index pairs   |
| `images`                         | Explicit dense class-map request             |
| `preimages(i)`                   | Source classes contained in target class i   |
| `restrict(f)`, `induce(h)`       | Exact rational class functions               |
| `inductionCoefficient(h,g)`      | Integral multiplicity of g in induction of h |

## Certification and class recognition

Every image coroot/root pairing must equal the source Cartan entry in
the original generator order. These pairings give the source Coxeter
relations on the image span; the reflections fix its orthogonal complement.
Thus the prescribed generators define a homomorphism.

Generator orbits construct the full root map. Every transition is checked
against both actual reflection actions, and the map must be injective.
If an image word is the identity, equivariance and injectivity imply that
the source word fixes every source root. Faithfulness of the source
reflection action proves that word is the identity. This certifies an
embedding without enumerating Weyl elements. Group orders must also
satisfy Lagrange divisibility.

A source class representative is transported through its actual generator
images, then recognized in the target. Homomorphisms preserve conjugation,
so this class map is well-defined. Element orders, centralizer divisibility
and class sizes are additionally checked.

`table.classOf(word)` exposes the same exact recognition. A, B/C and D
reuse signed natural-coordinate cycles; D retains split-class diagonal
parity. E₆/E₈ use full root-permutation cycles, F₄/G₂ retain both root
orbits, and E₇ also uses cycles of −w. These are the pinned native
algorithms. The complete native exceptional class catalog must have
distinct keys; collisions are rejected. Characteristic polynomials alone
are insufficient.

## Split D labels depend on the based embedding

```ts
import { Coxeter } from 'tschevie/coxeter';
import { weylCharacterTable, weylSubgroupFusion } from 'tschevie/weyl';

const D = await weylCharacterTable(new Coxeter('D', 4));
const P = await weylSubgroupFusion(D, [0, 2, 3]);
const M = await weylSubgroupFusion(D, [1, 2, 3]);
const plus = D.classIndex({ family: 'D', bipartition: [[4], []], degeneracy: 0 });
const minus = D.classIndex({ family: 'D', bipartition: [[4], []], degeneracy: 1 });
const p = P.induce(P.source.constant(1)),
  m = M.induce(M.source.constant(1));
console.log(p.value(plus).toString(), p.value(minus).toString());
console.log(m.value(plus).toString(), m.value(minus).toString());
```

```text
2 0
0 2
```

Conversely, the usual based D₄ embedding in B₄ merges its two split
4-cycle classes. A canonical subsystem base can differ from that
signed-coordinate convention by D₄ triality. Its native fork labels must
be interpreted through the returned root images. Fusion is never inferred
merely from equal displayed cycle partitions.

## Restriction, induction and cost

For f on G, restriction is Res(f)(C) = f(F(C)).
For h on H, induction is

Ind(h)(D) = |C*G(x_D)| Σ*{C: F(C)=D} h(C)/|C_H(x_C)|.

Group the defining conjugation sum by H-classes. Each conjugate of x_D
has |C_G(x_D)| conjugating elements, and an H-class has
|H|/|C_H(x_C)| elements. This proves the formula for rational class
functions. Substitution into the ordinary scalar product gives

⟨Ind(h), f⟩\_G = Σ_C h(C)f(F(C))/|C_H(x_C)| = ⟨h, Res(f)⟩\_H.

`inductionCoefficient(sourceRow,targetRow)` uses this reciprocity and
sums only source classes. It is the native CHEVIE matrix entry at
[targetRow][sourceRow]. No dense branching matrix is implicitly requested.

Functions must belong to the indicated table objects. Restriction
evaluates only requested classes. Induction constructs fibers once and
evaluates h only on requested fibers; it never constructs the target vector.
Fiber construction enumerates H-classes, with default
`maxSourceClasses: 1000000`. Explicit nonnegative integer overrides are
accepted by `preimages`, `induce` and `inductionCoefficient`.
Equal-order embeddings instead use inverse root transport, avoiding
source class enumeration even on enormous products. Explicit `images`
requests obey the JavaScript array-length bound.

See [provenance](provenance.md#embedded-weyl-fusion-and-branching) and
[validation](oracles.md#embedded-weyl-fusion-checks) for exact sources and
independent tests. Supported embeddings use actual target root reflections
and the same paired Cartan matrix.
[Arbitrary generator-word maps](weyl-word-fusion.md) have a separate
presentation and image-order certificate, including nonreflection embeddings.
Table-only fusion searches and wider group/table domains remain separate
work. [Preferred coset extensions](weyl-cosets.md) use an explicit based
diagram action. A `RootDatumSubcoset`
input does not supply a coset character extension.
