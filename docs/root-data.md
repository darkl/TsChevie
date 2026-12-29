# Integral root data and Frobenius

A root datum records characters X and cocharacters Y in chosen dual integral
bases. `RootDatum` uses rectangular simple-root and simple-coroot matrices to
specify the root-system type, isogeny form and central torus.

## Row conventions and named forms

All indices are zero based. Simple roots are rows of R in X; simple coroots
are rows of R∨ in Y. With r the ambient rank and s the semisimple rank, both
matrices are s×r and

```text
C = R∨ * transpose(R)
reflection_i = I - transpose(coroot_i) * root_i
x acted on by w = x * matrix(w)
```

`RootDatum.rank` is r, including central directions. `semisimpleRank` is s.
For compatibility, `Coxeter.rank` lists generator indices; use its `.length`
for the number of generators. Positive roots are ordered by height, then reverse
lexicographic simple-root coefficients; all negative roots follow in the same order.
`rootdec` gives these coefficients, while `roots` and `coroots` give the
actual ambient lattice vectors. A root and its paired coroot have the same index.

`coxgroup(type, rank)` constructs the adjoint datum `(R,R∨)=(I,C)`;
`{sc:true}` constructs the simply connected datum `(transpose(C),I)`.
`rootdatum` accepts named forms, a Cartan matrix (adjoint form), or the pair
`rootdatum(R,R∨)`. Classical name arguments are natural-module dimensions,
except `2A`, whose argument is the semisimple rank. `supportedRootData` lists
all names; [coverage.md](coverage.md#root-datum-conventions-and-names) gives
parameter domains and low-rank exceptions.

```js
import { rootdatum, derivedDatum, torus } from 'tschevie/rootdata';

const G = rootdatum('gl', 3);
console.log(G.rank, G.semisimpleRank);
console.log(G.centralCocharacters.basis[0].join(', '));
console.log(derivedDatum(G).rootLattice.quotient.torsion.map(String).join(', '));
console.log(torus(2).rank, torus(2).semisimpleRank);
```

```text
3 2
1, 1, 1
3
2 0
```

The derived datum is SL₃, so its character/root quotient has order three.
This construction saturates the coroot span inside Y and changes to the dual
character basis before removing central directions, preserving the isogeny form.

For a single type A component, [`intermediateTypeAPresentation`](central-descent.md#from-a-based-root-datum)
retains the connected centre and the embedding of the finite kernel in
both factors. It recovers the split or unitary class and character catalog
from the original integral datum, including the action on any central torus.

## Even GSpin and central quotients

`rootdatum('gspin', 2*n)` constructs standard even GSpin as the dual of the
CSO paired datum. Its character basis is e₀,e₁,…,eₙ. The first simple root is
−e₁−e₂ with coroot e₀∨−e₁∨−e₂∨; the remaining pairs are
(eᵢ−eᵢ₊₁, eᵢ∨−eᵢ₊₁∨). `gspin-` exchanges the first two simple roots
and fixes the central character subspace. The names accept even dimensions
starting at four; type-D value coverage starts at n=4.

| Datum                                      | Connected central torus dimension | Quotient by that torus |
| ------------------------------------------ | --------------------------------- | ---------------------- |
| Standard `gspin`                           | 1                                 | SO₂ₙ                   |
| CHEVIE `gpin` in even dimension            | 2                                 | PSO₂ₙ                  |
| `rootdatum('spin', 2*n).product(torus(1))` | 1                                 | Spin₂ₙ                 |

The [CHEVIE manual](https://webusers.imj-prg.fr/~jean.michel/gap3/htm/chap086.htm#SECT002)
records the two-dimensional center of its even `gpin` datum. The standard
GSpin extension has kernel Gm in its map to SO; see the
[Clifford-algebra description](https://mathoverflow.net/a/256012).
These paired lattices distinguish the three groups even though each has a
simply connected derived subgroup.

```js
import { rootdatum, torus, unipotentClasses } from 'tschevie';

const groups = [
  rootdatum('gspin', 8),
  rootdatum('gpin', 8),
  rootdatum('spin', 8).product(torus(1)),
];
console.log(groups.map((G) => G.rank).join(', '));
console.log(
  groups
    .map((G) => unipotentClasses(G, 3).classes.find((c) => c.dimBu === 0)?.componentGroupOrder)
    .join(', '),
);
```

```text
5, 6, 5
2, 1, 4
```

## Lattices, weights and isogenies

`rootLattice` and `corootLattice` are integral sublattices of X and Y.
`IntegerLattice.basis` is a row Hermite basis; `quotient` gives the free rank
and nontrivial Smith torsion factors of the ambient quotient. `contains`
tests integral membership. `saturation()` instead returns the rational span
intersected with the ambient integer lattice.

`centralCharacters` is the saturated kernel of the coroot pairing, giving
characters of G/G_der. `centralCocharacters` is the saturated kernel of the
root pairing, giving cocharacters of the connected center. The torsion of
X/rootLattice detects a disconnected center under the current value API's
integral criterion. The paired matrices retain any coupling between split
central tori and the derived group.

Fundamental `weights` and `coweights` are exact rational rows in the rational
root and coroot spans:

```text
weights   = inverse(transpose(C)) * R
coweights = inverse(C) * R∨
```

They pair as the identity with the simple coroots and roots respectively,
and need not belong to the integral ambient lattice of the chosen form.
`dual()` exchanges roots and coroots. `product(other)` takes block-diagonal
paired data, preserving central ranks. `intermediateGroup(G,...indices)`
uses the Cartan type of a semisimple G and adds selected fundamental
coweights to the coroot lattice; an index array adds their sum as one
generator. With no indices it returns the simply connected form.

## Semisimple torus elements and geometric centralizers

`ss(G, phases)` represents a torsion torus point in Y(T) tensor Q/Z, using
one exact `Rational` phase per full ambient coordinate. A phase r represents
exp(2πir); integer phases are the identity. Coordinates normalize to [0,1),
and `.order` is the exact least common multiple of their denominators. Omit
phases for the identity point. In characteristic p, these coordinates model
semisimple elements whose order is prime to p.

```js
import { coxgroup, Rational, ss, orbit, centralizer } from 'tschevie/rootdata';

const G = coxgroup('A', 2);
const s = ss(G, [new Rational(1, 3), new Rational(1, 3)]);
const C = centralizer(G, s);
console.log(s.toJSON().join(', '));
console.log(s.order.toString(), orbit(G, s).length);
console.log(C.connected.rank, C.connected.semisimpleRank);
console.log(C.componentGroupOrder.toString());
```

```text
1/3, 1/3
3 2
2 0
3
```

Here G is PGL₃ and s is projectively conjugate to diag(1,ζ₃,ζ₃²).
Its connected centralizer is a rank-two torus; three components act on that
torus. `componentRepresentatives` includes identity and records each component's
ambient `.word`, full character `.matrix`, and `.rootPermutation`. The torus
action remains available when the connected datum has no roots. For PGL₄,
the point with phases [0,1/2,0] has connected type A₁×A₁ and a component
interchanging its two factors.

`C.connected` retains the original full X/Y bases, isogeny and central torus.
`simpleRootIndices` and `rootInclusion` locate its roots in G. Roots belong
to the connected centralizer precisely when `s.evaluate(root)` has phase
zero. Centralizers may be non-Levi subsystems: the G₂ order-three fixture
has connected type A₂. The root-subsystem operation uses the actual paired
roots and coroots, including coupled central quotients such as SO₄.

`orbit(G,s)` enumerates distinct torus points. `weylTransporter(G,s,t)`
returns a shortest ambient word sending s to t, or `undefined` for distinct
orbits. All torus arithmetic and conjugacy operations retain the same G
instance. `.mul`, `.inverse` and integer `.pow` operate on normalized phases;
`.evaluate(character)` returns a phase modulo one, and `.toJSON()` produces
canonical reduced-fraction strings.

Weyl words use the character-row convention above. Their pullback on torus
phases is y\*transpose(matrix(word)), so `s.act(a.concat(b))` equals
`s.act(b).act(a)`. `s.pullback(M)` applies any full integral character matrix,
including qF. For example, the unitary action at q=2 is:

```js
import { rootdatum, Rational, ss } from 'tschevie/rootdata';

const UF = rootdatum('u', 3);
const s = ss(UF.W, [0, new Rational(1, 3), new Rational(2, 3)]);
console.log(s.pullback(UF.F).pow(2).toJSON().join(', '));
```

```text
2/3, 1/3, 0
```

These are **geometric** Weyl orbits over an algebraic closure. Finite-field
rational classes inside a stable geometric orbit are computed by
`rationalSemisimpleClasses` through Frobenius descent in its component group. The full qF pullback above is
separate from the contragredient change of cocharacter coordinates described
below. A [class type](https://jmichel7.github.io/Chevie.jl/stable/ct/) groups
finite-group elements whose centralizers are conjugate; it is a different indexing
object from an individual torus point or its Weyl orbit.

### Alcove computation and resource budgets

The centralizer follows [CHEVIE's semisimple algorithm](https://jmichel7.github.io/Chevie.jl/stable/semisimple/):
reduce a rational lift to the closed affine alcove, test its stabilizer in
(P∨ intersect Y)/Q∨, transport back, then remove connected-subsystem left
descents. This gives the positive-base-preserving component complement of
the connected Weyl group, including its centralizer-torus action.

The finite candidate group is the torsion of Y/Q∨. Smith generators are
transported back to the original integral basis and reduced to minuscule
alcove vertices; this retains coupled quotients without enumerating every
combination of component vertices. Initial coroot translations bound wall
crossings independently of a large integral basis shear.

`orbit` and `weylTransporter` accept `{maximumElements}`; the limit counts
visited torus points. `centralizer` accepts `{maximumComponents}`; that
limit counts fundamental-group candidates. Each defaults to 100,000 and
raises `RangeError` when exceeded. The centralizer construction uses root
systems and the finite candidate group independently of the full Weyl-group
order. Exact [fixtures and regeneration](oracles.md#semisimple-elements)
record the native reference outputs and conventions.

## Rational splitting of a given semisimple orbit

`rationalSemisimpleClasses(ambient, s, q)` computes the rational classes
inside the geometric orbit of s. Supply a split `RootDatum` or an ordinary
`RootDatumCoset`, a point owned by its underlying datum, and a prime power q.
Use a safe integer or `bigint` for the field size and a safe integer for
the characteristic. Orders and torsion coordinates use exact bigint
arithmetic. The constructor checks that the
point's order is prime to the defining characteristic and that its orbit is
Frobenius-stable.

```js
import { coxgroup, Rational, ss, rationalSemisimpleClasses } from 'tschevie/rootdata';

const G = coxgroup('A', 2);
const s = ss(G, [new Rational(1, 3), new Rational(1, 3)]);
for (const q of [4, 2]) {
  const splitting = rationalSemisimpleClasses(G, s, q);
  console.log(q, splitting.classes.length);
  console.log(splitting.classes.map((c) => c.centralizerOrder.toString()).join(', '));
}
```

```text
4 3
27, 63, 63
2 1
3
```

This is the orbit of projective diag(1,ζ₃,ζ₃²) in PGL₃. Over F₄, two of
its three rational classes have the same connected-centralizer type and
order. Each retains its own component label. Over F₂ the component
Frobenius inverts C₃, leaving one twisted-conjugacy class. The connected
centralizer is a torus in both cases: its empty root permutation carries
none of this component action. The implementation uses full ambient roots
and lattice matrices for that action.

The result exposes the complete descent data:

| Property               | Meaning                                                                        |
| ---------------------- | ------------------------------------------------------------------------------ |
| `frobeniusImage`       | qF(s), before transport                                                        |
| `transporter`          | Ambient word w sending qF(s) to s                                              |
| `transportedFrobenius` | Raw unscaled character matrix wF in the caller's lattice                       |
| `centralizer`          | Geometric connected datum and component complement                             |
| `connectedFrobenius`   | Positive-base representative of wF on the connected centralizer                |
| `componentAction`      | Frobenius permutation of `centralizer.componentRepresentatives`                |
| `classes`              | Separate component twisted classes, connected Frobenius forms and exact orders |

Each class has a `label` given by the JSON word of its component cocycle,
a representative and all member component indices. `connectedFrobenius`
retains the full ambient character/cocharacter lattices. `connectedOrder`
and `centralizerOrder` specialize its exact order polynomials at the chosen
field size; the latter includes the fixed-component factor. Recompute the
splitting for a new field size: respecializing a polynomial retains the
recorded Frobenius and component action.

Labels are relative to the base transporter. An optional `{transporter}`
fixes this choice explicitly and is checked by applying it to qF(s).
For left Weyl actions, replacing s by u·s transports w to
u w F(u)⁻¹, where F(u)=F u F⁻¹. It conjugates the centralizer Frobenius
by u and transports the component labels. Preferred connected positive
bases are normalized afterward. The tests check this identification in
split and unitary frames, retaining every rational class.

### Finite-candidate algorithm

The transporter reduces both points to affine alcoves, compares the finite
adjoint alcove candidates P∨/Q∨, and checks equality in the original torus
lattice. The adjoint candidate group accommodates central translations
coupled to fractional semisimple coweights. The geometric centralizer uses
its integral subgroup (P∨ intersect Y)/Q∨.

After connected chamber normalization, Frobenius acts on the full component
complement. A semisimple centralizer's component group A in a connected
reductive group is abelian, so its twisted classes are the cosets of
(F−1)A. Their cocycles give the connected forms aF. This uses root systems
and finite alcove/component groups; the PGL₁₁ regression disables the Weyl
and point-orbit enumeration methods.

`{maximumCandidates}` bounds these finite groups, with default 100,000.
A supplied transporter bypasses the alcove search. Invalid fields, limits,
transporters, ownership, characteristic torsion and unstable orbits raise
`RangeError`. [Exact fixtures](oracles.md#rational-semisimple-splitting)
include native CHEVIE component actions and independent finite-field
PGL₃ matrices. The [coverage inventory](coverage.md#implemented-and-verified)
tracks the ordinary-coset scope, class enumeration and mixed-class work separately.

## Enumerating semisimple classes at a finite field

`semisimpleClasses(ambient, q)` enumerates all rational semisimple classes
for an ordinary finite crystallographic datum or Frobenius coset. It keeps
stable geometric orbits and their rational component labels separately:

```js
import { rootdatum, semisimpleClasses } from 'tschevie/rootdata';

const classes = semisimpleClasses(rootdatum('pgl', 2), 3);
console.log(classes.geometricClasses.length, classes.classes.length);
const involutions = classes.classes.filter((cl) => cl.element.order === 2n);
console.log(
  involutions
    .map((cl) => cl.rationalClass.centralizerOrder)
    .sort()
    .join(', '),
);
```

```text
3 4
4, 8
```

The two involutions are rationally distinct inside one geometric orbit.
A catalog entry exposes its `index`, `geometricIndex`, unique `label`, common
geometric `element`, and `rationalClass`. The latter contains the component
cocycle, full connected-centralizer Frobenius and exact order polynomials
from `rationalSemisimpleClasses`. This describes the rational class through
descent data; the torus point represents its geometric orbit.

Each geometric representative minimizes the JSON serialization of its
normalized exact coordinates over its Weyl orbit. Geometric records use
that key order; component labels retain their ambient-word shortlex order.
A complete rational `label` is the JSON pair `[coordinates, componentWord]`,
so equal centralizer types and orders still retain separate labels.
Labels use the caller's lattice coordinates and root frame.

The `tori` array contains every rational maximal-torus form from `twistings`
in its existing order. Each record gives the embedded `coset`, finite
rational `order`, and nontrivial cyclic Smith `invariants`. The algorithm
forms M=qF−I in the full character basis. If UMV=D, its fixed torus points
are V D⁻¹a modulo Y with 0≤aᵢ<Dᵢᵢ. All of this arithmetic uses bigint,
including a sheared qF−I whose entries exceed the safe numeric range.

Every semisimple rational class meets a rational maximal torus. The algorithm
enumerates these torus lattices, removes overlap by exact Weyl-orbit identity,
and applies component descent once per stable geometric orbit. Connected
centralizers retain the original embedded lattice and full Frobenius,
including central actions, coupled isogenies and cycles of equal components.

Three positive safe-integer limits bound a complete computation:

| Option              | Meaning                                                           | Default |
| ------------------- | ----------------------------------------------------------------- | ------- |
| `maximumElements`   | Ambient Weyl-group order and each point-orbit size                | 100,000 |
| `maximumPoints`     | Sum of the rational torus orders, including overlap between forms | 100,000 |
| `maximumCandidates` | Finite alcove/component candidates in each rational splitting     | 100,000 |

The total torus order is checked before generating points. Exceeding a
limit raises `RangeError`; a returned catalog is complete. Field sizes
use the same prime-power safe-integer range as given-orbit splitting.
The [coverage inventory](coverage.md#implemented-and-verified) separates
ordinary-coset verification from exceptional Frobenius isogenies and mixed classes.
[Independent fixtures](oracles.md#finite-field-semisimple-enumeration)
check complete class identities, including disconnected centralizers.

For exact matching of a rational semisimple class with a specified maximal
torus, use [`semisimpleTorusIntersection`](torus-intersection.md). Each distinct
point retains all component-corrected tori in the connected centralizer.

For rational mixed classes above one of these semisimple labels, use
[`mixedClasses`](mixed-classes.md). It retains the selected embedded connected
centralizer and accounts for rational-component fusion of unipotent labels.

## Frobenius conventions

`RootDatumCoset` stores a root datum W and the **unscaled finite-order part**
F of Frobenius. Supply this unscaled matrix to `spets(W, action)`, which accepts
a full ambient character matrix or a permutation of the simple roots; the
latter extends by the identity on central directions. It normalizes the
result into the positive chamber by Weyl reflections and checks paired roots,
coroots, integrality and finite order.

For row vectors, `actCharacter(x,k)` is `x*F^k`, and
`actCocharacter(y,k)` is `y*(F^-k)^transpose`. The property `phi` is the
**forward** permutation of roots under F. CHEVIE's root-index operation
`Frobenius(WF)(i,k)` uses `phi^(-k)`. Triality makes the difference visible:

```js
import { rootdatum, Frobenius } from 'tschevie/rootdata';

const WF = rootdatum('3D4');
const index = 0;
const inverseImage = Frobenius(WF)(index);
console.log(WF.order);
console.log(inverseImage);
console.log(WF.phi[inverseImage] === index);
console.log(Frobenius(WF)(index, 3) === index);
```

```text
3
3
true
true
```

Ordinary named twisted constructors return `RootDatumCoset`; the documented low-rank
`2A(1)` and `psu(2)` cases return split `RootDatum`. These cosets support root
and ambient-lattice actions. For Green and unipotent values, use the split forms
listed in the [value-table guide](green-values.md).

The native `psu(n)` datum is adjoint unitary; its full finite fixed-point
group is PGUₙ(q). The image of SUₙ(q) has index gcd(n,q+1).
The [projective unitary class catalog](mixed-classes.md#regular-projective-unitary-families)
uses that full fixed-point group and the norm-one scalar quotient.

## Diagram twistings

`twistings(W)` lists the based diagram automorphisms of a standalone
`RootDatum` that preserve its integral lattices and fix its central
characters pointwise. Each result is a normalized `RootDatumCoset`.
Both orientations of triality occur. For an adjoint `Coxeter` object
supply its `.datum`. Use [rationalTwistings](rational-twistings.md) to
find forms of a proper reflection subsystem inside a specified parent.

```ts
import {
  coxgroup,
  diagramTwistings,
  intermediateGroup,
  rootdatum,
  twistings,
} from 'tschevie/rootdata';

const D = diagramTwistings(coxgroup('D', 4));
console.log([...D.entries()].map((e) => e.label).join(' '));
const triality = D.entry(3).coset;
console.log(triality.phi[0], triality.frobeniusRoot(0), String(D.indexOf(triality.power(-1))));
console.log(
  twistings(rootdatum('so', 8))
    .map((f) => f.order)
    .join(' '),
);

const A = coxgroup('A', 3);
const pair = A.product(A);
const coupled = intermediateGroup(pair, [0, 3]);
console.log(twistings(pair).length, twistings(coupled).length);
```

```text
() (1,3) (0,1) (0,1,3) (0,3) (0,3,1)
1 3 5
1 2
8 4
```

The adjoint D₄ datum and Spin₈ admit every permutation of the three ends.
The SO₈ lattice singles out the vector end. In the A₃ pair the intermediate
quotient adds a diagonal coweight class in ℤ/4 × ℤ/4. Reversing one factor
negates just one coordinate and loses the diagonal subgroup. Reversing
both factors preserves it, as does exchanging them.

### Labels and recognition

`diagramTwistings(W, options)` provides indexed access to the same forms.
Its `size` and each entry's `index` and `order` are exact bigints.
Use `entry(i)`, `entries()` or `forms()` for individual entries, iteration
or a stream of cosets. An entry constructs its `coset` on first access.
The parameter `permutation` gives the forward images of the zero-based
simple roots in the supplied frame. The label writes the same permutation
in disjoint cycles. `permutationIndex(p)` recognizes that parameter.
`indexOf(F)` checks the full based character matrix as supplied, including
the center. It rejects a Weyl translate that moves the positive base.
`indexOf(coset)` uses its normalized matrix and checks its ordered paired
datum. Both paths require a complete square integral matrix on the full
lattice, including any central directions.

The order follows the [Chevie.jl transversal convention](provenance.md#diagram-twistings).
Within each type, adjacent component exchanges precede the internal
generators on its first component. Distinct types are grouped in order
of first appearance. The ordered transversals are filtered by lattice
membership. For comparisons across generator frames or implementations
that iterate type dictionaries differently, match the transported
permutation. Array positions can differ.

### Lattice and order checks

Let B consist of the simple-root rows followed by a basis of the central
characters. These rows form a rational basis of X. A permutation P of the
simple rows preserving the directed Cartan matrix extends by the identity
on the last rows. In ambient coordinates the unique action is
F = B⁻¹PB. The dual action is BᵀPB⁻ᵀ. Thus P preserves Y exactly when
the row lattices of BᵀP and Bᵀ agree. Finite order makes integrality
equivalent to unimodularity and gives the dual test on X. Constructing
the coset also checks every paired root and coroot. The central summand
is fixed, so the full order equals the order on simple roots.

The algorithm computes a Schreier orbit of row Hermite forms of BᵀP.
Loops generate the full stabilizer, including products of individually
inadmissible generators. A common point base for the diagram group and
the lattice stabilizer then gives indexed access. At each step the
surviving images are the orbit under the remaining stabilizer, transported
by the chosen prefix. Each has equally many completions by orbit-stabilizer.
This preserves the filtered order without listing the entire diagram
group or enumerating the Weyl group.

By default `maximumObjects` is 10,000 per lattice or point orbit and
`maximumOperations` is 10,000,000. The latter counts entries of composed
or inverted permutations and full lattice matrices sent for Hermite
reduction. It excludes integer bit complexity and subsequent coset
construction. A large lattice orbit can exhaust a bound even for a small
stabilizer. `twistings(W)` and the catalog's `toArray(maximumForms)`
default to at most 10,000 forms. A bound violation raises `RangeError`.

A pure torus has just the identity here. For GL₃ the diagram reversal
fixing the center would send the first coordinate vector to
(2, 2, −1)/3. The unitary action instead negates the center and is
available through `rootdatum('u', 3)`. Other central actions require an
explicit `spets` matrix. Ree isogenies lie outside this diagram operation.

## Embedded reflection subcosets

`subspets(WF, roots, word=[])` constructs the reflection subsystem generated by
the selected ambient roots and the action of wF on it. A split `RootDatum` can
be supplied in place of `WF`. Root indices and the ambient simple-reflection
word are zero based, and matrices multiply in written word order followed by
the parent's normalized `F`. `reflection_subcoset` is a compatibility alias.
The constructor checks that wF normalizes the generated subsystem.

```js
import { rootdatum, subspets } from 'tschevie/rootdata';

const G = rootdatum('gl', 4);
const L = subspets(G, [0, 2], [1, 0, 2, 1]);
const T = subspets(rootdatum('gl', 3), [], [0, 1]);
console.log(L.W.rank, L.W.semisimpleRank, L.order);
console.log(L.simpleRootIndices.join(', '));
console.log(L.phi.slice(0, 2).join(', '));
console.log(T.W.rank, T.W.semisimpleRank, T.order);
```

```text
4 2 2
0, 2
1, 0
3 0 3
```

The two A₁ factors in `L` are exchanged by Frobenius. `T` is a nonsplit
three-dimensional torus. Both results retain the original character and
cocharacter lattice bases, including the central complement. `W` contains the
embedded paired root datum; `parent` retains the immediate ambient coset.
`rootInclusion` maps every subgroup root to its index in `parent.W.roots`, and
`simpleRootIndices` gives the corresponding simple-root inclusions. These maps
compose for nested subcosets.

Simple-root generating sets retain their supplied order. Arbitrary root sets
generate their reflection closure and select its canonical positive base in
ambient root order. `generatingRoots` and `twistWord` retain immutable snapshots
of the original input. The full matrix `inputF` records wF before chamber
normalization; inherited `F`, `phi`, `Frobenius` and lattice actions use its
positive-chamber representative. This distinction preserves central actions
and nonsplit torus data even when the subsystem root permutation is trivial.

The [exact oracle inventory](oracles.md#reflection-subcosets) records the
native cases and regeneration command.

## Rational forms and twistings

The additive [`rationalTwistings` catalog](rational-twistings.md) avoids
ambient Weyl enumeration: nonempty subsystems use the based normalizer
quotient, while tori use native lazy coset axes. It supplies class sizes,
centralizers, labels, recognition and on-demand embedded representatives.
The synchronous API below retains its original ordering and limits.

`twistings(WF, roots, options={})` enumerates rational forms of the embedded
reflection subgroup generated by the selected roots. A split `RootDatum` can
be supplied in place of `WF`. The second argument can also be a `RootDatum`
subsystem in the same full character and cocharacter bases, such as the `W`
of a `subspets` result. Each returned `RootDatumSubcoset` retains its paired
embedding, parent and full lattice action.

```js
import { rootdatum, twistings } from 'tschevie/rootdata';

const tori = twistings(rootdatum('gl', 4), []);
console.log(JSON.stringify(tori.map((T) => T.twistWord)));

const repeated = twistings(rootdatum('gl', 6), [0, 1, 3, 4]);
console.log(repeated.map((L) => L.phi.slice(0, 4).join(',')).join(' | '));
console.log(twistings(rootdatum('u', 4), [0, 1]).length);
```

```text
[[],[0],[0,1],[0,2],[0,1,2]]
0,1,2,3 | 2,3,0,1
1
```

The first call lists maximal tori. The second gives the split and exchanged
A₂×A₂ forms, including their action on the central complement. The unitary
example transports a Levi embedding that Frobenius moves to a conjugate
subgroup. An embedding whose type has no Weyl-conjugate Frobenius image gives
an empty list.

The forms are classified by twisted conjugacy in N_W(R)/W(R). The algorithm
realizes this quotient as the subgroup C preserving the canonical positive
simple base of R. It finds the ambient elements w for which wF preserves
that base and takes C-conjugacy orbits of the coset elements wF. The row-action
formula is h⁻¹(wF)h = (h⁻¹wFhF⁻¹)F. This retains distinct embeddings and central
actions even when the induced permutation on the subsystem roots is the same.

Within each orbit, the representative uses the shortest lexicographically
first reduced ambient word, and the result is sorted in that shortlex order.
The [oracle fixtures](oracles.md#rational-form-enumeration) record both this
canonical choice and CHEVIE's original class representatives. All root and
word indices are zero based; `inputF` and `F` follow the subcoset conventions
above. The returned list and each result are immutable.

The method enumerates the ambient finite Weyl group. `options.maximumElements`
sets its order budget, defaulting to 100,000, and a smaller budget fails before
enumeration. Increase it explicitly when the group's order and available
resources permit. Coxeter `allwords` and `twistings(WF, roots)` share the same breadth-first
enumeration kernel; full lattice matrices are built through `subspets`.

## Exactness and resource bounds

Matrix inputs/outputs are safe integer numbers. Intermediate lattice
arithmetic, quotient torsion and `orderBigInt` use bigint; weights use reduced
`Rational` fractions. `.order` rejects a group or Frobenius order outside safe-number range.
Finite root generation is limited to 100,000 positive roots. Actions fixing
central characters use their exact root-permutation order. Derived subcosets
and powers use a verified full-lattice origin; their `orderBigInt` is not
bounded by an order search. Standalone unrecognized central actions retain
the 1,024-step finite-order test. Coxeter enumeration has a configurable
size guard, defaulting to 100,000 elements. The two-argument `twistings`
uses the same ambient enumeration budget. These limits raise explicit errors.

The implementation and conventions follow the MIT
[Chevie.jl root-data source](https://github.com/jmichel7/Chevie.jl/blob/00aacd4d90da277a3ea1567802c254d94c052cc9/src/Rootdata.jl)
and [coset constructors](https://github.com/jmichel7/Chevie.jl/blob/00aacd4d90da277a3ea1567802c254d94c052cc9/src/Cosets.jl).
See [coverage.md](coverage.md) for the checked paired lattices, Frobenius
actions, source revisions and remaining gaps.

## Ree G2 isogeny

`rootdatum('2G2')` returns a `ReeG2Frobenius`. In the long-first
simple-root frame its base pullback is $J=\left(\begin{smallmatrix}0&3\\1&0\end{smallmatrix}\right)$.
The full pullback $3^mJ$ squares to $QI$ at $Q=3^{2m+1}$, $m\geq 0$.
The normalized root action exchanges the two lengths. The integral
pullback retains the multiplier three on long roots.

`new ReeG2Frobenius(datum)` transports this isogeny through a change of
paired basis of a semisimple G₂ datum. The [ordinary catalog](ree-g2.md)
accepts this transported input. Use `groupOrder(3)` for the full group
of order 1512 and `pullback(27)` for the integral matrix with off-diagonal
entries `9n` and `3n` in the standard frame.

## Ree F4 isogeny

`rootdatum('2F4')` returns a `ReeFrobenius` with a semisimple integral F₄ datum
in `W`. Its full character-row pullback is tJ at field size Q=2t², where t=2^m
and m≥0. In the canonical simple-root basis ordered long,long,short,short,
J is antidiagonal with row entries 2,2,1,1. Consequently J²=2I and
(tJ)²=QI. Simple reflections are reversed, and positive root multipliers
are retained alongside the normalized permutation `phi`.

```js
import { rootdatum, Frobenius } from 'tschevie/rootdata';

const ree = rootdatum('2F4');
console.log(
  ree
    .pullback(8)
    .map((row) => row.join(' '))
    .join('\n'),
);
console.log(Frobenius(ree)(0), ree.groupOrder(2).toString());
```

```text
0 0 0 4
0 0 4 0
0 2 0 0
2 0 0 0
3 35942400
```

Pullback entries are immutable `bigint` rows, supporting arbitrary m when Q
is supplied as a bigint. `J` itself is an integral safe-number matrix.
`new ReeFrobenius(datum)` transports this matrix through reordered paired roots
and integral ambient changes of basis. The initial model covers semisimple F₄.
Ordinary `RootDatumCoset` retains its integral unimodular, paired-root and
finite-order validation. The normalized `Frobenius` helper gives root directions;
`pullback(Q)` gives the full inseparable character-lattice action.

`groupOrder(Q)` computes Q¹²(Q⁶+1)(Q⁴−1)(Q³+1)(Q−1) exactly. At Q=2 it gives
the full group ²F₄(2) of order 35,942,400, whose index-two derived Tits subgroup
has order 17,971,200. Those are distinct group models. The
[GAP table-library entries](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/ctbltoc/data/2F4%282%29%27.2.html)
record the full group and its index-two subgroup independently.
[`reeF4Catalog`](ree-f4.md) uses this pullback on the eleven rational
tori. [`reeF4Boundary`](ree-f4.md#the-boundary-at-q--2) computes both
groups at $Q=2$ with explicit restriction and class fusion.

The [class API](unipotent-data.md#ree-f4-classes) uses the same Q field size.
Its field-aware queries retain the library's safe-integer field-size contract;
the root-lattice pullback and group-order operations support arbitrary bigint Q.

Ree Springer records also retain integral relative Cartan frames and their
separate `relativeFrobeniusPullback` matrices. Their normalized permutations
and base isogenies are described in the [class guide](unipotent-data.md#ree-f4-classes).
The [ordinary Green API](green-values.md#ree-f4-ordinary-green-functions)
uses the same field parameter Q and preserves the input paired frame.

## Direct products

See the [product guide](products.md) for exact tensor composition, integral-lattice
certification, factor-preserving Frobenius, indices and oracle evidence.
