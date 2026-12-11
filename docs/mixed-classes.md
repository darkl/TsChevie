# Mixed conjugacy classes

`mixedClasses(splitting, selected=0)` classifies rational mixed conjugacy
classes above one specified rational semisimple class. Import it from
`tschevie`; `rationalSemisimpleClasses` supplies the field size, cocycle,
embedded connected centralizer and full Frobenius.

```js
import { rootdatum, Rational, ss, rationalSemisimpleClasses, mixedClasses } from 'tschevie';

const G = rootdatum('pgl', 4);
const s = ss(G, [0, new Rational(1, 2), 0]);
const splitting = rationalSemisimpleClasses(G, s, 3);
const mixed = mixedClasses(splitting, 0);
console.log(mixed.connectedCentralizer.W.rank);
console.log(mixed.connectedClasses.map((cl) => cl.name).join('; '));
console.log(mixed.classes.map((cl) => cl.members.length).join(', '));
console.log(mixed.classes.map((cl) => cl.componentStabilizerOrder.toString()).join(', '));
```

```text
3
11,11; 11,2; 2,11; 2,2
1, 2, 1
2, 1, 2
```

Here s is projective diag(I₂,−I₂). Its connected centralizer is
(GL₂×GL₂)/Gₘ, embedded in the original rank-three lattice. The other
component exchanges its two A₁ factors. It fuses the two one-regular-block
classes and fixes the identity and two-regular-block classes. The second
rational semisimple class has exchanged factors under Frobenius and is
selected with `mixedClasses(splitting, 1)`.

## Records and indexing

`selected` accepts a zero-based index or the actual record from
`splitting.classes`. A record from a different splitting raises `RangeError`.
Every returned array and class record is frozen.

| Property                        | Meaning                                                                     |
| ------------------------------- | --------------------------------------------------------------------------- |
| `semisimple`, `semisimpleClass` | Original splitting and selected rational cocycle                            |
| `fieldSize`                     | The splitting's exact bigint field size                                     |
| `connectedCentralizer`          | Selected `connectedFrobenius`, with the original X/Y bases                  |
| `unipotentClasses`              | Lazy unipotent class provider on that exact datum and Frobenius             |
| `connectedClasses`              | All rational unipotent classes in the connected centralizer before fusion   |
| `componentActions`              | Every rational semisimple-centralizer component and its forward permutation |
| `classes`                       | Orbits of connected rational labels, with their component stabilizer orders |

A connected row retains its `geometricIndex`, full geometric
`componentIndex`, and field-aware `name`. These agree with
`unipotentClasses.rationalClassesAt(fieldSize)` and
`rationalClassNamesAt(fieldSize)`. A mixed class lists its complete `members`
and the first member as its `representative`. Its `componentStabilizerOrder`
is the stabilizer in A(s)^F. Full mixed centralizer orders require additional
unipotent centralizer data.

The opaque `label` serializes the semisimple point, rational semisimple
component word and representative unipotent indices. Labels belong to the
caller's lattice/root frame and splitting. Separate semisimple cocycles
retain separate labels even when their centralizer orders agree. To compose
with `semisimpleClasses`, select the geometric record by `geometricIndex`
and pass the entry's `rationalClass` as `selected`.

## Component fusion

For x=su, Jordan decomposition reduces conjugacy with fixed rational
semisimple part s to unipotent conjugacy in C_G(s)^F. Write C=C_G(s)^0
and A=C_G(s)/C. Lang's theorem gives the quotient A^F of the rational
centralizer by C^F. When its order is prime to the defining characteristic,
every unipotent element lies in C, so the desired classes are exactly the
A^F-orbits on C^F-unipotent classes. The constructor checks this condition.

The existing semisimple component complement preserves C's positive base.
Its Frobenius-fixed representatives give the rational component action.
Connected choices of lifts act by inner automorphisms on C^F class labels.
A trivial rational component group therefore retains every connected label,
including distinct rational classes with the same partition.

For a nontrivial action, the first implementation certifies rooted type-A
Jordan tuples when each stable geometric support has exactly one rational
class. `unipotentClasses.typeAClassParameters` records each partition with
its actual simple-root indices in the connected datum. Character rows use
pullback, so the left action transports a rooted factor by the inverse
simple-root permutation. The complete tuple determines the image label.
Tori and singleton rational lists are fixed automatically.

The component group itself controls fusion. Four equal blocks with a C₄
component admit cyclic rotations, with distinct adjacent and alternating
patterns; arbitrary permutations would fuse too many classes. Partition
flattening also loses the factor supports. Exact regressions cover both
failures.

For connected-center data that fail integral direct-product factorization,
class metadata can pass through the connected central-torus quotient.
Saturated simple-root characters give its adjoint character lattice.
Unipotent elements lift uniquely, and the connected torus kernel gives
surjectivity on rational points by Lang's theorem. The adapter retains the
original public datum and Frobenius. This class-only normalization leaves
Green, value and ICC capabilities to their certified providers.

## Verified scope

| Path                                     | Current verification or requirement                                                                                                      |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Connected rational centralizers          | Reuse supported field-aware unipotent providers; GL, SL and unitary controls retain split/nonsplit Frobenius and central rational labels |
| Disconnected torus centralizers          | PGL₂ split/nonsplit involutions and all three PGL₃ C₃ cocycles over F₄                                                                   |
| Rooted type-A component action           | Two-, three- and four-block PGL centralizers through PGL₉, including exchanged blocks and C₃/C₄ fusion                                   |
| Multiple rational classes on one support | Retained for a trivial rational component group; nontrivial actions require an additional certificate                                    |
| Other nontrivial component actions       | Explicit `RangeError` until a family supplies a verified rational-label action                                                           |
| Rational p-components                    | Explicit `RangeError`; unipotents outside the connected component need their own construction                                            |

In particular, projective and orthogonal components can act differently on
rational labels of the same geometric class. The SO₈ point with coordinates
(1/2,1/2,0,0) is an explicit unsupported regression: its two SO₄ factors
have split rational labels whose action is not determined by their partitions.
A failed certificate raises an error before returning a partial catalog.

The [oracle guide](oracles.md#mixed-jordan-classes) describes the independent
finite-matrix and cyclic-normalizer fixtures. The [CHEVIE class-type guide](https://jmichel7.github.io/Chevie.jl/stable/ct/)
explains the Jordan reduction and distinguishes class types from individual
classes; the [unipotent guide](https://jmichel7.github.io/Chevie.jl/stable/ucl/)
records geometric component and Springer conventions. This API classifies
rational labels above a supplied semisimple class.

## Connected labels and contribution expressions

The SO₅ involution with native torus coordinates `(1/2,1/2)` is a compact
instance of the multiple-label gap. Its split connected SO₄ centralizer has
labels `11,11`, `11,2`, `2,11`, `2,2(11)` and `2,2(2)`. The full constructor
requires a certified component action on all five labels and currently raises
`RangeError` at the two regular labels. The nonsplit connected form retains
three labels and reaches the same gate. This is a class-fusion prerequisite,
separate from the available root data, rational matching and Green tables.

The [symbolic contribution adapter](symbolic-deligne-lusztig.md#component-transport-contribution-expressions)
uses a supplied connected label and all certified torus transports directly.
Its SO₅ fixtures keep the split and nonsplit rational labels distinct, and
retain both connected regular labels without asserting their fusion. The full
catalog gap remains covered by a regression until that component action is
independently certified.
