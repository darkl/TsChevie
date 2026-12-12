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

For a symbolic family before choosing q, use the
[class catalogs](symbolic-deligne-lusztig.md#supplied-classes-and-class-catalogs).
Start with a [unitary primary profile](#full-unitary-jordan-families),
[a connected SO₄ label in SO₅](symbolic-deligne-lusztig.md#from-a-class-label-to-a-formula)
or [two connected labels in SO₈](symbolic-deligne-lusztig.md#even-orthogonal-jordan-families).
Each example links the class data to a symbolic torus sum.
For determinant-one groups, find the relative labels of a Jordan profile
in [SLₙ](#special-linear-jordan-families) or [SUₙ](#special-unitary-jordan-families).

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

For a nontrivial action, family capabilities certify the full rational-label
permutation. Rooted type-A Jordan tuples apply when each stable geometric
support has exactly one rational class. `unipotentClasses.typeAClassParameters` records each partition with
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
| Odd orthogonal component action          | SO fork involutions in odd characteristic; every odd-block rational label is fixed and very-even supports are exchanged                  |
| Independent orthogonal factors           | Compose the same supplied component on the actual factors; split and nonsplit SO₄×SO₄ controls preserve simultaneous fusion              |
| Multiple rational classes on one support | Retain all original indices; nonorthogonal diagonal actions require their own certificate                                                |
| Other nontrivial component actions       | Explicit `RangeError` until a family supplies a verified rational-label action                                                           |
| Rational p-components                    | Explicit `RangeError`; unipotents outside the connected component need their own construction                                            |

The SO₈ point with coordinates (1/2,1/2,0,0) has connected centralizer
SO₄×SO₄. Determinant one allows the simultaneous orientation flip. The 25
split connected labels give 17 mixed classes, while the nine nonsplit labels
remain distinct. The [two relative orientations](#simultaneous-orthogonal-transport)
are visible in the Green coefficients.

The [oracle guide](oracles.md#mixed-jordan-classes) describes the independent
finite-matrix and cyclic-normalizer fixtures. The [CHEVIE class-type guide](https://jmichel7.github.io/Chevie.jl/stable/ct/)
explains the Jordan reduction and distinguishes class types from individual
classes; the [unipotent guide](https://jmichel7.github.io/Chevie.jl/stable/ucl/)
records geometric component and Springer conventions. This API classifies
rational labels above a supplied semisimple class.

## Full unitary Jordan families

Use `unitaryClassTypes(rootdatum('u', n))` to count conjugacy classes in
Uₙ(q) before choosing a field. The natural module has dimension n over
𝔽(q²). Each primary describes one orbit of nonzero eigenvalues under
x ↦ x^(−q). Its `degree` is the exact period and its `partition` lists the
Jordan block sizes on **one** eigenspace. The orbit contributes
`degree × sum(partition)` dimensions.

```js
import { rootdatum, unitaryClassTypes } from 'tschevie';

const catalog = unitaryClassTypes(rootdatum('u', 4));
const family = catalog.classInfo({ primary: [{ degree: 2, partition: [2] }] });
console.log(catalog.classCountPolynomial.toString());
console.log(catalog.classCount(2).toString());
console.log(family.conditions[0].available.toString());
console.log(family.classExists(2), family.classExists(3));
console.log(family.centralizerOrder.toString());
```

```text
q^4 + 2q^3 + 4q^2 + 5q + 2
60
(q^2 - q - 2)/2
false true
q^4 - q^2
```

At q = 2 all three elements of 𝔽₄× have period one, so the degree-two
family is absent. A single primary of degree one with partition
`[1, 1, 1, 1]` needs just one of those elements. Four separate primaries
of degree one with partition `[1]` need four distinct elements.

- `catalog.classTypes` streams symbolic profiles. `catalog.specialize(q)`
  keeps the realizable families and returns exact bigint counts and orders.
- `classMultiplicity` counts individual classes in a family. Assignments of
  distinct orbits to identical partitions count once. `classSize` counts
  the elements of each individual class.
- `parameter.primary` marks each orbit with a formal representative.
  For odd d it has norm one from 𝔽(q^(2d)) to 𝔽(q^d). For even d it
  belongs to 𝔽(q^d)×. In both cases the marks stand for disjoint orbits
  of exact period d.

Use [`catalog.expression(word, family.profile)`](symbolic-deligne-lusztig.md#full-unitary-torus-sums)
to obtain the Green coefficients and formal character arguments on an embedded torus.

The e-th iterate fixes q^e − (−1)^e eigenvalues. Möbius inversion removes
shorter periods, and division by d gives `orbitCount(d)`. On a multiplicity
space the return group is unitary over q^d for odd d and general linear over
q^d for even d. See [Fulman–Guralnick, §6.2](https://arxiv.org/pdf/0902.2238#page=37).
For totals, `classCountPolynomial` takes the coefficient of t^n in
[Wall's product](https://arxiv.org/pdf/0902.2238#page=13)
`∏_{i≥1} (1+t^i)/(1−qt^i)`, avoiding a traversal of the profiles.

## Regular special linear families

Use `specialLinearClassTypes(rootdatum('sl', n))` to count regular semisimple
classes of split SLₙ(q) in either characteristic. Each primary describes
a distinct irreducible polynomial of degree d with partition `[1]`.
The degrees sum to n. You can pass a GL primary array directly to
`classInfo` or use a profile from the lazy `catalog.classTypes` iterable.

```js
import { Rational, rootdatum, specialLinearClassTypes } from 'tschevie';

const four = specialLinearClassTypes(rootdatum('sl', 4));
const split = four.classInfo(Array.from({ length: 4 }, () => ({ degree: 1, partition: [1] })));
console.log(split.classExists(5), split.classExists(7));
console.log(split.classMultiplicity.evaluate(7).toString());

const five = specialLinearClassTypes(rootdatum('sl', 5));
const family = five.classInfo({
  primary: [
    { degree: 2, partition: [1] },
    { degree: 3, partition: [1] },
  ],
});
const point = family.representative({
  fieldSize: 3,
  eigenvalues: { x1: new Rational(1, 8), x2: new Rational(1, 26) },
});
console.log(point.toJSON().join(', '));
console.log(family.centralizerOrder.evaluate(3).toString());
```

```text
false true
3
1/8, 1/2, 7/13, 17/26
104
```

At q = 5 the four distinct scalars exhaust the nonzero field elements.
Their product is −1, so this GL₄ family has no SL₄ class. The orbit
supplies in `split.conditions` allow the four choices. The count in
`split.classMultiplicity` also imposes determinant one. Sum its polynomial
terms of orders dividing q−1, or use `.evaluate(q)`.

In the SL₅ example, `family.parameter.determinant` is the product of the
degree-two and degree-three field norms. Both norms are −1, so the product
is one. The representative checks exact periods, disjointness and this
joint equation before returning coordinates in the supplied rank-four
lattice. Each determinant-one GL class here gives one SL class because
the centralizing torus realizes every determinant.

`catalog.specialize(q)` streams families with positive multiplicity.
For the total, `catalog.classCount(q)` uses
[Fulman–Guralnick, Theorem 2.4](https://arxiv.org/pdf/1209.3345#page=4)
directly. It evaluates `(qⁿ − (−1)ⁿ)/(q + 1)` and subtracts one when n is
even and q is odd.

## Special linear Jordan families

Pass `{ scope: 'all' }` to include every Jordan partition. The default
catalog keeps the [regular semisimple families](#regular-special-linear-families).
Use `determinantOneMultiplicity` to count qualifying GL classes and
`splittingIndex` to count the SL labels inside each one. Their product
is `classMultiplicity`.

```js
import { rootdatum, specialLinearClassTypes } from 'tschevie';

const catalog = specialLinearClassTypes(rootdatum('sl', 6), { scope: 'all' });
for (const partition of [[2], [1, 1]]) {
  const family = catalog.classInfo([
    { degree: 1, partition },
    { degree: 2, partition: [2] },
  ]);
  console.log(family.name);
  for (const q of [7, 4]) {
    console.log(
      q,
      family.determinantOneMultiplicity.evaluate(q).toString(),
      family.labelsAt(q).length,
      family.classMultiplicity.evaluate(q).toString(),
      family.centralizerOrder.evaluate(q).toString(),
    );
  }
}
```

```text
1:[2] | 2:[2]
7 42 2 84 32928
4 6 1 6 960
1:[1,1] | 2:[2]
7 42 1 42 790272
4 6 1 6 14400
```

Both profiles require a scalar a and a quadratic orbit represented by b
with **(a · Norm(b))² = 1**. The q(q−1)/2 exact quadratic orbits each
allow two scalars for odd q and one for even q. This uses the **sum** of
each partition.

Splitting depends on the **individual parts**. Their gcd with q−1 gives
the index r of the centralizer determinant image. The two chains of size
two give r = 2 for odd q. Replacing one chain by two singletons forces
r = 1. Each SL class has the GL class size divided by r, and its
centralizer order is the GL centralizer order times r/(q−1).
See [De Franceschi, Liebeck and O’Brien, Theorem 2.3.1](https://arxiv.org/pdf/2401.07557#page=29).

`labelsAt(q)` returns generator powers relative to a chosen GL representative
and determinant generator. It returns an empty list if the determinant
condition has no solution. `semisimplePart(options)` uses the original
SL lattice and is common to all labels at one marking. For a torus word,
`catalog.expression(word, entry.profile).specializeLabels(options)` gives
the [uniform value on each SL label](symbolic-deligne-lusztig.md#special-linear-torus-sums).
To count all SL
classes directly, `catalog.classCount(q)` evaluates
[Macdonald’s formula](https://arxiv.org/pdf/0902.2238#page=11).

## Regular projective linear families

`projectiveLinearClassTypes(rootdatum('pgl', n))` streams regular semisimple
families in the original projective lattice, in either characteristic.
Each profile uses the existing GL primary degrees with partition [1] and
a `scalarOrder`. This is the exact order of the subgroup of F_q× that
preserves the unordered lifted spectrum. The common scalar action is taken
once across the whole spectrum.

```js
import { Rational, rootdatum, projectiveLinearClassTypes } from 'tschevie';

const catalog = projectiveLinearClassTypes(rootdatum('pgl', 3));
const split = catalog.classInfo({
  primary: [
    { degree: 1, partition: [1] },
    { degree: 1, partition: [1] },
    { degree: 1, partition: [1] },
  ],
  scalarOrder: 3,
});
const cubic = catalog.classInfo({
  primary: [{ degree: 3, partition: [1] }],
  scalarOrder: 3,
});
const s = split.rationalRepresentative({
  fieldSize: 4,
  eigenvalues: { x1: 0, x2: new Rational(1, 3), x3: new Rational(2, 3) },
});
const c = cubic.rationalRepresentative({
  fieldSize: 4,
  eigenvalues: { x1: new Rational(1, 9) },
});
console.log(
  split.classMultiplicity.evaluate(4).toString(),
  cubic.classMultiplicity.evaluate(4).toString(),
);
console.log(s.centralizerOrder.toString(), c.centralizerOrder.toString());
console.log(s.element.equals(c.element), s.rationalKey === c.rationalKey);
console.log(s.scalarStabilizer.geometricOrder, s.scalarStabilizer.rationalOrder);
```

```text
1 2
27 63
true false
3 3
```

The split profile gives one rational class over F₄ and the cubic profile gives
two. They have the same geometric projective spectrum. Their rational keys
and connected-centralizer Frobenius retain the three rational classes separately.
The second cubic mark x1 = 2/9 gives the other cubic class.

- `classTypes` streams primary profiles and scalar strata without choosing q.
  `classExists(q)` tests exact multiplicity; `specialize(q)` streams positive
  multiplicities and individual class sizes.
- `classMultiplicity.terms` contains exact polynomials active when their
  `order` divides q−1. `classCountFormula` gives the total without walking
  the profiles.
- `rationalRepresentative(options)` gives the projective point, a word w
  with wF(s) = s, the embedded connected-centralizer torus with that Frobenius,
  and a `rationalKey` for the unordered lift modulo F_q×. Compare keys using
  the same field and identification of multiplicative phases in Q/Z.
- `scalarStabilizer(options)` gives the geometric cyclic order h, its
  generator permutation on the lifted eigenvalues, Frobenius power q mod h
  and the rational subgroup of order gcd(h,q−1). That rational subgroup is
  `profile.scalarOrder`. Over F₂ a geometric C₃ can have only one rational point.

The `weightFrame` rows represent λ_i/λ_n and the final row is zero.
The lower-numbered endpoint of the supplied type-A chain fixes the orientation.
A different isogeny or nonidentity Frobenius is rejected by the lattice certificate.

For a regular GL lift with torus order T, the full rational projective
centralizer has order `scalarOrder*T/(q−1)`. Its class size is the GL class
size divided by `scalarOrder`. This includes the disconnected centralizer
components.

The counts use Burnside's lemma on the scalar action on GL primary data.
A scalar of order r permutes the irreducible polynomials of each degree.
Exact fixed-point inversion determines its cycles; the coefficient of u^m
in ∏(1+u^l)^c_l counts invariant selections of m distinct primaries.
Möbius inversion on scalar subgroups then selects the exact stabilizer.
The closed total uses the squarefree GL polynomial count from
[Fulman–Guralnick, Theorem 2.2](https://arxiv.org/pdf/1209.3345#page=3).

## Projective Jordan families

Use `projectiveLinearClassTypes(G, { scope: 'all' })` to include all positive
Jordan partitions. The regular semisimple catalog remains the default.
Each primary is a distinct irreducible polynomial with one partition on
each of its Frobenius-conjugate eigenspaces.

The profile's `scalarOrder` refers to the stabilizer of the **full Jordan
data**. A symmetry of the semisimple spectrum can exchange eigenspaces of
equal dimension while moving unequal unipotent partitions.

```js
import { Rational, rootdatum, projectiveLinearClassTypes } from 'tschevie';

const all = projectiveLinearClassTypes(rootdatum('pgl', 4), { scope: 'all' });
const family = all.classInfo({
  primary: [
    { degree: 1, partition: [2] },
    { degree: 1, partition: [1, 1] },
  ],
  scalarOrder: 1,
});
const marked = family.rationalRepresentative({
  fieldSize: 3,
  eigenvalues: { x1: 0, x2: new Rational(1, 2) },
});
console.log(marked.semisimpleScalarStabilizer.rationalOrder, marked.scalarStabilizer.rationalOrder);
console.log(marked.semisimpleCentralizerOrder.toString(), marked.centralizerOrder.toString());
console.log(
  family.classMultiplicity.evaluate(3).toString(),
  family.classMultiplicity.evaluate(5).toString(),
);
```

```text
2 1
2304 144
1 3
```

Here −1 swaps the two size-two eigenspaces of the semisimple part.
The partitions (2) and (1,1) differ, so the full class has trivial scalar
stabilizer. With partition (2) on both eigenspaces, the swap survives and
the full centralizer has order 36 at q = 3. The semisimple centralizer
has order 2304 in both cases.

`semisimplePart(options)` returns the point in the original projective lattice.
`rationalRepresentative(options)` adds the unipotent partitions, distinct
eigenvalue phases and separate scalar stabilizers. Its `connectedCentralizer`
is the connected centralizer of the semisimple part, with the full Frobenius
transport. Its `centralizerOrder` and `classSize` refer to the full mixed class.
A degree-d primary of multiplicity m cycles d blocks of m vector positions,
so return-field factors and the coupled projective lattice are retained.

The full-class centralizer formula is
`scalarOrder * |C_GL(g)| / (q−1)`. It uses the Jordan-preserving stabilizer.
The semisimple order is computed separately from the eigenspace dimensions
and its own scalar stabilizer. The rational key retains the partition at
each eigenvalue and identifies only common F_q-scalar multiples of the
decorated spectrum.

Both scopes provide [projective torus sums](symbolic-deligne-lusztig.md#projective-linear-torus-sums)
through `expression(word, profile)`. They retain the original projective
character coordinates, exact Green coefficients and rational class keys.

The same scalar cycles used by the regular catalog carry partition colors.
Selecting one cycle consumes distinct irreducibles of a single color.
Exact multinomial coefficients enforce competition between different partitions.
For the closed total, scalar order r replaces u by u^r in each Jordan-size
factor of the [GL class generating product](https://arxiv.org/pdf/0902.2238#page=9).
Its fixed-class count is k(GL\_(n/r)(q)); Burnside then takes the common scalar
quotient.

## Regular projective unitary families

Use `projectiveUnitaryClassTypes(rootdatum('psu', n))` for regular
semisimple classes in PGUₙ(q). The native `psu` name follows the adjoint
unitary root datum: its **full fixed-point group is PGU**. The image of
SUₙ(q) has index gcd(n,q+1) in that finite group.

A primary degree is an exact orbit length under x ↦ x^(−q).
The common scalar quotient is the norm-one group of order q+1.
Every profile retains its exact rational scalar stabilizer, while an
individual marking also records the full geometric cyclic stabilizer.

```js
import { Rational, rootdatum, projectiveUnitaryClassTypes } from 'tschevie';

const catalog = projectiveUnitaryClassTypes(rootdatum('psu', 3));
const family = catalog.classInfo({
  primary: [{ degree: 3, partition: [1] }],
  scalarOrder: 3,
});
const marked = family.rationalRepresentative({
  fieldSize: 2,
  eigenvalues: { x1: new Rational(1, 9) },
});
console.log(
  catalog.classCount(2).toString(),
  family.classMultiplicity.evaluate(2).toString(),
  marked.centralizerOrder.toString(),
);
console.log(marked.scalarStabilizer.frobeniusPower);
console.log(
  marked.element.pow(2).pullback(catalog.coset.F).act(marked.frobeniusWord).equals(marked.element),
);
```

```text
3 2 9
1
true
```

The other cubic mark x1 = 2/9 gives a distinct rational label.
Together with the three degree-one primaries at 1, ζ₃, ζ₃², these
are the three regular classes over F₂, with full centralizer orders
9, 9 and 27. Their rational keys retain the distinct norm-one scalar
orbits of unitary lifts.

- `classTypes` and `classInfo(profile)` expose symbolic families.
  `classExists(q)` tests their scalar stratum; `specialize(q)` streams
  positive multiplicities and exact individual class sizes.
- `parameter` retains inverse-Frobenius orbits with their containing
  fields and odd-degree norm constraints, using the [full-unitary conventions](#full-unitary-jordan-families).
- `representative(options)` gives the geometric point.
  `rationalRepresentative(options)` also gives its rational key, scalar
  components and the embedded connected-centralizer torus with full wF.
- `scalarStabilizer(options)` gives cyclic order h, generator permutation,
  Frobenius power −q modulo h and rational order gcd(h,q+1).

For a unitary lift with torus centralizer T, the full centralizer order is
`scalarOrder * |T| / (q+1)`. A degree-d primary contributes q^d−(−1)^d
to |T|. The geometric C₄ spectrum of fourth roots of unity illustrates
descent: at q=3 all four scalar components are rational, while at q=5
Frobenius inverts C₄ and leaves a rational C₂.

The rank-general counter uses fixed points of inverse Frobenius and the
same scalar-cycle inversion as split PGL. A scalar of order r fixes
squarefree characteristic polynomials g(x^r). Burnside's lemma therefore
uses the regular Uₙ(q) counts of
[Fulman–Guralnick, Theorem 3.2](https://arxiv.org/pdf/1209.3345#page=5)
and divides by q+1. The total stays lazy and independent of profile enumeration.

## Projective unitary Jordan families

Use `projectiveUnitaryClassTypes(G, {scope: 'all'})` for all Jordan
families in the same PGU datum. The default scope stays regular semisimple.
Each primary carries an arbitrary positive partition on one eigenspace.

The scalar subgroup for a mixed class preserves the **partitions**, as
well as the eigenvalues. A scalar can swap two equal-dimensional eigenspaces
in the semisimple part and fail to preserve their different Jordan partitions.

```js
import { Rational, rootdatum, projectiveUnitaryClassTypes } from 'tschevie';

const catalog = projectiveUnitaryClassTypes(rootdatum('psu', 4), { scope: 'all' });
const family = catalog.classInfo({
  primary: [
    { degree: 1, partition: [2] },
    { degree: 1, partition: [1, 1] },
  ],
  scalarOrder: 1,
});
const marked = family.rationalRepresentative({
  fieldSize: 3,
  eigenvalues: { x1: 0, x2: new Rational(1, 2) },
});
console.log(marked.semisimpleScalarStabilizer.rationalOrder, marked.scalarStabilizer.rationalOrder);
console.log(marked.semisimpleCentralizerOrder.toString(), marked.centralizerOrder.toString());
```

```text
2 1
4608 288
```

Both eigenspaces have dimension two. Their semisimple scalar C₂ exchanges
them, but only the identity preserves partitions (2) and (1,1). Replacing
both partitions by (2) retains C₂ and gives mixed centralizer order 72 at q=3.

- `semisimplePart(options)` returns the geometric semisimple point.
- `rationalRepresentative(options)` also retains the distinct eigenvalue
  phases, their unipotent partitions, and the full connected semisimple
  centralizer in the original lattice. Its rational key uses the decorated
  norm-one scalar orbit.
- `semisimpleScalarStabilizer(options)` uses eigenspace multiplicities;
  `scalarStabilizer(options)` uses full partitions. Both retain the −q
  action on geometric components.
- `centralizerOrder` belongs to the full mixed class:
  `scalarOrder * |C_U(g)| / (q+1)`. The quotient by q+1 is taken once.
  `semisimpleCentralizerOrder` uses the larger semisimple stabilizer.

On a repeated degree-d primary, the connected centralizer has d linear
blocks permuted by Frobenius. Their return is unitary for odd d and linear
for even d, over F\_(q^d). The written `frobeniusWord` and embedded
`inputF` retain the full action, before choosing the positive chamber.

The full count is
`k(PGU_n(q)) = sum_{r | gcd(n,q+1)} phi(r) * k(U_(n/r)(q)) / (q+1)`,
[Macdonald's formula as recorded by Fulman–Guralnick, §3.3](https://arxiv.org/pdf/0902.2238#page=14).
Each Jordan size contributes a unitary polynomial factor; scalar order r
replaces its variable by its r-th power. The resulting count stays q-symbolic
and lazy. PGU₃(2), for example, has ten classes in all, including its three
regular semisimple labels.

Both PGU scopes provide
[`expression(word, profile)`](symbolic-deligne-lusztig.md#projective-unitary-torus-sums).
Its character arguments use the original projective lattice and its
specialized value retains the decorated rational class key.

## Regular special unitary families

Use `specialUnitaryClassTypes(rootdatum('su', n))` for regular semisimple
classes of SUₙ(q) in either characteristic. A profile lists the exact
periods under x ↦ x^(−q), with partition `[1]` on every orbit. The degrees
sum to n. The natural weights sum to zero in the supplied rank n−1 lattice,
so **the product across the whole spectrum is one**.

```js
import { Rational, rationalSemisimpleClasses, rootdatum, specialUnitaryClassTypes } from 'tschevie';

const G = rootdatum('su', 5);
const catalog = specialUnitaryClassTypes(G);
const family = catalog.classInfo({
  primary: [
    { degree: 2, partition: [1] },
    { degree: 3, partition: [1] },
  ],
});
console.log(family.classMultiplicity.terms[0].polynomial.toString());
console.log(family.centralizerOrder.toString());

const point = family.representative({
  fieldSize: 3,
  eigenvalues: { x1: new Rational(1, 8), x2: new Rational(1, 28) },
});
console.log(point.toJSON().join(', '));
console.log(rationalSemisimpleClasses(G, point, 3).classes[0].centralizerOrder.toString());
```

```text
(q^4 - 2q^3 - q^2 + 2q)/6
q^4 - q^3 + q - 1
1/8, 3/4, 11/14, 19/28
56
```

The symbolic equation in `family.parameter.conditions` is
`x1 / x1^q × Norm_(6/2)(x2) = 1`. At q = 3 the two factors have phases
3/4 and 1/4 in ℚ/ℤ. Their product is one. The representative uses the
original lattice coordinates and its Weyl orbit is Frobenius stable.

`family.conditions` gives the full unitary orbit supplies. Use
`family.classExists(q)` for the determinant test too. For instance, the
four period-one eigenvalues at q = 3 have product −1, so the corresponding
regular family exists in U₄(3) and is absent from SU₄(3).

`classMultiplicity.terms` and `catalog.classCountFormula.terms` record
polynomial contributions by determinant character order m. Sum the terms
with m dividing q+1, or call `.evaluate(q)`. The example above has just
the order-one term. Equal periods require distinct orbits, counted by
Newton's identities applied to determinant character sums. The total
`catalog.classCount(q)` uses [Fulman–Guralnick, §3, Theorem 3.4](https://arxiv.org/pdf/1209.3345#page=7)
directly. `catalog.specialize(q)` streams the families of positive count.

## Special unitary Jordan families

Pass `{ scope: 'all' }` to include repeated eigenvalues and nontrivial
Jordan blocks. Use the same primary profiles as [full Uₙ](#full-unitary-jordan-families).
The catalog first counts U classes satisfying determinant one, then determines
how many SU classes lie inside each of them.

```js
import { rootdatum, specialUnitaryClassTypes } from 'tschevie';

const catalog = specialUnitaryClassTypes(rootdatum('su', 6), { scope: 'all' });
for (const partition of [[2], [1, 1]]) {
  const family = catalog.classInfo({
    primary: [
      { degree: 1, partition },
      { degree: 1, partition: [4] },
    ],
  });
  console.log(family.name, family.classExists(2));
  console.log(
    family.determinantOneMultiplicity.evaluate(3).toString(),
    family.splittingIndex.evaluate(3).toString(),
    family.classMultiplicity.evaluate(3).toString(),
  );
  console.log(
    family
      .labelsAt(3)
      .map((label) => label.power)
      .join(', '),
  );
}
```

```text
1:[2] | 1:[4] false
6 2 12
0, 1
1:[1,1] | 1:[4] false
6 1 6
0
```

Both profiles require distinct norm-one eigenvalues x and y with
x²y⁴ = 1. At q = 2 this forces x = y. At q = 3 six ordered pairs
qualify. Each orbit determinant enters the equation raised to the
**sum** of its partition. Equal partitions at the same period are
interchangeable.

The splitting index r is the **gcd of q+1 and all individual Jordan
parts**. A block of size j contributes j-th powers to the determinant
image of the centralizer. Each qualifying U class splits into r equal
SU classes. The SU centralizer order is r times the U centralizer order
divided by q+1. See [De Franceschi, Liebeck and O’Brien, Proposition 7.1.2(i)](https://arxiv.org/pdf/2401.07557#page=138).

- `labelsAt(q)` gives a set of relative determinant cosets for each
  qualifying U class. Power zero denotes a chosen representative.
  Other powers use a common generator of the cyclic norm-one group.
  The list is empty for an absent family.
- `family.parameter` retains the symbolic spectrum and its determinant
  condition. `family.semisimplePart({ fieldSize, eigenvalues })` returns
  the point in the SU lattice shared by the labels. Keep the Jordan
  partitions and the relative label alongside this point.
- `catalog.expression(word, family.profile)` gives the
  [uniform torus sum](symbolic-deligne-lusztig.md#special-unitary-torus-sums).
  Use `specializeLabels(options)` on that formula to keep a value for each label.
- `catalog.specialize(q)` streams one record per realizable profile.
  `classMultiplicity` includes all its labels. `classSize` counts the
  elements of one SU class.
- `catalog.classCountFormula` counts all SU classes without visiting
  profiles. A term of order d contributes when d divides q+1, using
  the same divisibility convention as the [regular catalog](#regular-special-unitary-families).

## Odd-characteristic orthogonal components

For an even-dimensional orthogonal space in odd characteristic, an odd Jordan
block gives a rational nondegenerate odd-dimensional summand. Minus the identity
on that summand centralizes the unipotent and has determinant −1. Multiplying
an outer conjugator by it gives an SO-rational conjugator. Thus the component
fixes each individual rational label, including the different quadratic-form
labels on the same geometric support. For a very-even partition the two SO
supports are exchanged. This is the finite-field splitting criterion in
[Gonshaw–Liebeck–O’Brien, Proposition 2.4(i)](https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf#page=6).

The SO₅ involution with native coordinates `(1/2,1/2)` illustrates both effects.
Its split connected SO₄ labels are `11,11`, `11,2`, `2,11`, `2,2(11)`, `2,2(2)`.
The component exchanges `11,2` and `2,11`, while fixing both regular labels
`2,2(11)` and `2,2(2)` separately. There are four split mixed classes and three
nonsplit ones. The latter retain `11,11` and the same two regular suffixes.

The ambient positive two-cycle, word `[1]`, and the signed one-cycles, word `[0]`,
both have order q²−1. They meet different rational semisimple labels. The first
meets the split four-space; its two transports give q+1 and 1−q on `2,11`.
The signed torus meets the nonsplit four-space. Both transports give q²+1 at
identity and one at either regular rational label. Exact polynomial sums are
therefore `2(1−q²)θ(t)` and `2(q²+1)θ(t)` at identity in the two cases, and
`2θ(t)` for the stated mixed/regular classes.

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  semisimpleTorusIntersection,
  symbolicConstant,
  deligneLusztigContributionExpression,
} from 'tschevie';

const G = rootdatum('so', 5);
const splitting = rationalSemisimpleClasses(G, ss(G, [new Rational(1, 2), new Rational(1, 2)]), 3);
const nonsplit = mixedClasses(splitting, 1);
const match = semisimpleTorusIntersection(splitting, subspets(G, [], [0]), 1);
const formula = deligneLusztigContributionExpression(
  match,
  nonsplit.unipotentClasses,
  '11,11',
  match.points.map((point) => ({
    point,
    argument: [symbolicConstant(-1), symbolicConstant(-1)],
  })),
);
console.log(mixedClasses(splitting, 0).classes.length, nonsplit.classes.length);
console.log(formula.contributions.length, formula.terms[0].coefficient.toString());
```

```text
4 3
2 2q^2 + 2
```

The [symbolic adapter](symbolic-deligne-lusztig.md#component-transport-contribution-expressions)
retains both individual transports and their exact coefficients. Its reference
field selects the rational label and transport certificate; Green polynomials
stay formal. The odd-block proof establishes these SO₅ formulas for every odd q.

| Additional boundary                 | Status                                                                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Higher ordinary SO                  | The same partition rule is verified on split/nonsplit SO₁₂ centralizers in SO₁₃; 57/51 connected labels give 54/51 mixed classes            |
| Embedded triality-related D₄ frames | SO₉ keeps its canonical half-spin-oriented labels and transports the natural vector action; 18/14 connected labels give 16/14 mixed classes |
| Other isogenies and actions         | Spin, half-spin and nonorthogonal diagonal actions require their own rational-label certificates                                            |

The orthogonal capability requires a certified semisimple SO ambient vector
lattice. This supplies rational isometries on the eigenspaces. General
similitude and central-quotient component actions need their own certificate,
even when their root permutations agree with an orthogonal one.

## Simultaneous orthogonal transport

In split SO₈ take −I₄ ⊕ I₄ and Jordan type (2,2) on each four-space.
In each D₂ = A₁ × A₁ exactly one A₁ is regular. The first embedded pair
of simple roots is ordered sum, difference and the second difference, sum.
A positive swap fixes the sum root and reverses the difference root.
At the identity these give Green factors 1+q and 1−q respectively. A regular
A₁ contributes 1 in either torus.

For the positive two-cycles `subspets(G, [], [1, 3])`, each matching point
has two transports. The following coefficients multiply its own θ(t).

| Connected labels in one component orbit | Two Green contributions | Coefficient |
| --------------------------------------- | ----------------------- | ----------- |
| `11,2,2,11` and `2,11,11,2`             | (1+q)² and (1−q)²       | 2(q²+1)     |
| `11,2,11,2` and `2,11,2,11`             | 1−q² twice              | 2(1−q²)     |

The other embedding, word `[0, 3]`, interchanges the two coefficients.
Both tori miss the nonsplit class. On the split class a character can also
cancel the two distinct point contributions after evaluation.

Adjoining a GL₂(q²) return in SO₁₆ doubles the number of mixed labels. Its
split return torus multiplies each coefficient above by 1+q² at the identity
and by 1 at a regular unipotent.

## Rotations within a Frobenius cycle

Choose a factor B in a length-d cycle of independent factors. Write φ for
the pullback of Frobenius on the simple roots. The rational labels on B
belong to its return group over q^d. When a commuting component σ sends B
to φ^k(B), the remaining d−k steps bring the image back to B. For k > 0
the resulting root action is `φ^(d−k) σ` restricted to B. For k = 0 use σ
directly. One extra turn acts by return Frobenius and fixes the rational
tuple. Starting at φ^j(B) conjugates the calculation by φ^j.

The field power preserves Jordan partitions in connected-center type A.
For ordinary orthogonal isometries in odd characteristic it preserves the
square class of each form on an odd Jordan multiplicity space. The returned
graph action determines the orientation of a very-even class. Each ambient
isometry certificate comes from the integral factor containing the paired
roots. Field actions on other rational labels require a separate certificate.

For example, in SO₅×PSO₁₂ over F₃ a projective component exchanges two
A₂ factors and dualizes them. The returned GL₃ partition stays fixed.
For partition (2,1) and either regular rational label in the SO₄
eigenspace, all four transports contribute 1+2q² each at every matching
point. The two rational labels remain distinct.

## Exchanging Frobenius cycles

Suppose the pullback σ sends the output factor B to φ^k(C) on another
length-d cycle. The label for B comes from C. For k > 0 apply φ^(d−k)
to the image to reach C's chosen base. For k = 0 the image already lies
there. Commutation with φ determines the action on every other copy.
Changing either starting factor introduces the corresponding change of
frame and, at most, a full turn of return Frobenius on the rational label.

The root map must preserve the Cartan pairings and intertwine the return
diagrams. In connected-center type A, Jordan partitions identify the
columns in the split and unitary catalogs. For ordinary SO isometries in
odd characteristic, the two providers must agree on the integral weight
lattice and the Frobenius action in their canonical diagrams. The residual
graph map then transports the orientations and retains the individual
component labels. Each exchange moves whole columns, including their
rational indices.

For example, in SO₅×PGL₈ over F₃ take the split orthogonal involution
and two copies of each primitive eighth root in the projective spectrum.
Negation swaps the two GL₂(F₉) factors. The projective torus of type
(4,2,2) has eight matching points. Its four-cycle gives the nonsplit
GL₂ torus and its two two-cycles give the split one. With either regular
SO₄ label, the following coefficients multiply each point's own θ(t).

| GL₂ unipotent labels                  | Four transports at one point | Coefficient |
| ------------------------------------- | ---------------------------- | ----------- |
| Identity and regular, in either order | Two each of 1+q² and 1−q²    | 4           |
| Both identity                         | Four copies of (1+q²)(1−q²)  | 4(1−q⁴)     |

In the first row, trivial θ gives 32. The first projective simple-root
character gives zero by cancellation across the eight points.

## Projective orthogonal lift signs

A rational projective element has a vector lift on which Frobenius acts
by a common sign ε. For ε=1 the lift is rational. For ε=−1 Frobenius
interchanges the two lifts. Keep the selected rational class with its
torus intersection even when the two centralizers have equal orders.

In PSO₁₆ over F₅, take a root a of a²+a+2 in F₂₅. On an isotropic eight-space take
two copies each of a, a⁵, −a, −a⁵ in that order, and use the inverse
transpose on the dual. In the native `rootdatum('pso', 16)` frame the
phases are `[1/12, 0, 1/6, 0, 1/3, 0, 1/6, 0]`. Supply the fractions
using `new Rational(1, 12)` and the corresponding denominators.
The transporter `[2,1,3,2,6,5,7,6]` exchanges conjugate eigenspaces
without changing the lift sign. With this choice, the mixed orbit with
one regular GL₂ factor has the following connected members.

| Rational index | ε   | Connected labels            | Matching points |
| -------------- | --- | --------------------------- | --------------- |
| 0              | +1  | `11,11,2,2` and `2,2,11,11` | 64              |
| 1              | −1  | `11,2,2,11` and `2,11,11,2` | 64              |

The positive (2,2,4) torus has word `[1,3,5,6,7]`. Pass
`{ maximumPoints: 359424, maximumElements: 161280 }` to cover its full
order and the geometric orbit size. Each point contributes
`(1+q²)θ(t) + (1−q²)θ(t)`. The two rational classes have disjoint
sets of arguments. In simple-root coordinates the character
`[-2,3,0,0,0,0,0,0]` reads ε at each point, giving values +128 and
−128 respectively. See the [independent count](oracles.md#projective-orthogonal-lift-signs).

## Embedded orthogonal D frames

For an ordinary SO ambient group, the integral character lattice and the Weyl
orbit of a highest weight identify its natural vector action. In type D the
orbit has size 2n, computed by a parabolic stabilizer order. D₄ has three
minuscule orbits of size eight; the index-two character lattice selects one.
This anchors the action even when diagram recognition chooses a half-spin
canonical frame. The component fixes that vector node, and weighted Dynkin
diagrams transport its action on geometric classes. Fixed supports retain each
individual rational label; moved very-even supports have trivial components.
The class record, full Frobenius, and original indices stay unchanged.

The same lattice and orbit tests recognize the middle fundamental weight
of A₃ as the six-dimensional orthogonal vector representation. Even Jordan
sizes occur with even multiplicity, so dimension 2 modulo 4 forces an odd
block. Every rational label is therefore fixed, including both regular
labels `4(11)` and `4(2)` in the A₃ frame. Two six-spaces give 49 mixed
classes for either rational form. The nonsplit case uses unitary Green rows.

In the native SO₉ involution -I₈⊕I₁, the split connected centralizer has 18
rational labels and its component action gives 16 mixed classes. In its
canonical D₄ frame the exchanged support pairs are `311111`/`2222+` and
`5111`/`44+`; `2222-(1)` and `2222-(z)` stay distinct and fixed. These names
refer to the provider's canonical partition frame. The lattice-selected vector
weight supplies the interpretation in the embedded eight-space. The nonsplit
rational involution has 14 connected labels, each fixed.

The ordinary Green selector uses the same paired-root frame. Split torus rows
retain both all-even Weyl classes; order-two Frobenius is transported to its
actual fork before reading the preferred-extension row. A root-fixed independent
factor with one rational class per stable geometric support has a certified
identity action. Multiple rational labels require their provider's certificate.
This also handles a D₄×SO₃ centralizer in SO₁₁ without changing product grouping.

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  semisimpleTorusIntersection,
  deligneLusztigContributionExpression,
  symbolicConstant,
} from 'tschevie';

const W = rootdatum('so', 9);
const splitting = rationalSemisimpleClasses(
  W,
  ss(
    W,
    Array.from({ length: 4 }, () => new Rational(1, 2)),
  ),
  3,
);
const mixed = mixedClasses(splitting, 0);
const T = subspets(W, [], [1, 2, 3]); // positive four-cycle
const match = semisimpleTorusIntersection(splitting, T, 0);
const formula = deligneLusztigContributionExpression(
  match,
  mixed.unipotentClasses,
  '11111111',
  match.points.map((point) => ({ point, argument: [symbolicConstant(-1)] })),
);
console.log(mixed.connectedClasses.length, mixed.classes.length);
console.log(formula.contributions.length, formula.terms[0].coefficient.toString());
```

```text
18 16
2 -2q^12 + 2q^10 + 2q^8 - 2q^4 - 2q^2 + 2
```

The two distinct component transports each contribute
`−(q²−1)(q⁴−1)(q⁶−1)θ(-1)`. The signed degree follows directly from
[the Deligne–Lusztig degree formula](https://encyclopediaofmath.org/wiki/Deligne-Lusztig_characters#Degree).
The nonsplit class meets the signed (3,1) torus and has degree
`(q⁴+1)(q³+1)(q⁴−1)(q−1)` per transport at identity unipotence. Both regular
rational unipotent labels give coefficient one per transport. Tests compare all
coefficients, preserve empty intersections with the other rational involution,
and replay 520 generalized Green polynomials against the committed Chevie.jl
oracle. Higher-rank D, reordered roots, paired lattice shears and an independent
SO₃ factor exercise the same rules.
