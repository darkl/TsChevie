# Symbolic Deligne–Lusztig formulas

Construct a character formula from a class profile and a rational maximal
torus before choosing q. The result is a sum of exact Green-polynomial
coefficients times formal values θ(t), with eigenvalues, Frobenius conjugates
and norm maps kept as typed records. The dependency-free ESM API works in a
browser through `tschevie` or `tschevie/unipotent`.

Actual split type-A irreducibles use the [ordinary-character guide](type-a-character-values.md),
with determinant-coset labels and explicit scalar descent conditions.

## Choose a class and torus

1. Select a [class catalog](#supplied-classes-and-class-catalogs) for the group.
   Read the normalized profile, Jordan partitions and rational labels from its
   class record. [Mixed-class metadata](#inspect-mixed-class-metadata) shows how
   to inspect equal geometric partitions with distinct rational labels.
2. Select a rational torus with `subspets(G, [], word)`. The zero-based Weyl
   word specifies w in the full Frobenius wF, in the caller's root frame.
3. Build the formula from the same word and selected class. U, SL, SU, PGL,
   PGU and SO catalogs provide `expression(word, entry.profile)`. For Sp/GSp,
   pass `entry.parameter` to `deligneLusztigExpression`. Both PGSp catalog scopes
   provide the same `expression` route in the original adjoint torus lattice.
4. Select formal [character parameters](#select-a-torus-and-character-parameters),
   then inspect each `term.coefficient` and `term.theta.argument`. Keep the
   [class availability condition](#select-a-class-family-before-q) beside
   the formula. Choose a numerical field and character only when specializing.

This complete U₄ workflow selects a repeated eigenvalue orbit, its four-cycle
torus and one formal character residue. The rational centralizer is GL₂(q²),
whose nonsplit Green coefficient at identity is 1−q²:

```ts
import {
  rootdatum,
  unitaryClassTypes,
  subspets,
  cyclicTorusCharacterParameters,
  type CyclicTorusCharacterParameter,
} from 'tschevie';

const group = rootdatum('u', 4);
const catalog = unitaryClassTypes(group);
const selected = catalog.classInfo({ primary: [{ degree: 2, partition: [1, 1] }] });
const torus = subspets(group, [], [0]);
const formula = catalog.expression(torus.twistWord, selected.profile);
const character: readonly CyclicTorusCharacterParameter[] = cyclicTorusCharacterParameters(
  formula,
  ['r'],
);

const capacity = selected.conditions[0];
const [r] = character;
console.log(capacity.kind, capacity.degree, capacity.required);
console.log(r.name, r.coordinate, r.modulus.degree, r.modulus.coefficient(0));
for (const { coefficient, theta } of formula.terms) {
  console.log(coefficient.coefficient(0), coefficient.coefficient(2), theta.argument[0].kind);
}
const transported = formula.terms[1].theta.argument[0];
if (transported.kind === 'power' && transported.value.kind === 'frobenius') {
  console.log(transported.exponent, transported.value.power);
}

// Availability can be checked later, independently of the formal sum.
console.log(selected.classExists(2), selected.classExists(3));
```

```text
orbit-capacity 2 1
r 0 4 -1n
1n -1n eigenvalue
1n -1n power
-1 1
false true
```

The formal expression is **(1−q²)(θ(x₁)+θ(x₁^(−q)))**. The second argument
retains inversion and Frobenius as separate nodes, and r has modulus q⁴−1.
Every field-independent object is constructed before the final availability
check. An unavailable class, a valid class missed by the torus, and a nonempty
sum that cancels under θ remain [separate outcomes](#congruences-characteristics-and-zero-values).

| Record                                        | What a consumer reads                                                           |
| --------------------------------------------- | ------------------------------------------------------------------------------- |
| `selected.profile`                            | The normalized combinatorial data and rational label.                           |
| `selected.parameter`                          | Marked symbolic input, including field and norm data where applicable.          |
| `selected.conditions` and `classMultiplicity` | Availability of the selected family at a field size.                            |
| `formula.conditions`                          | Conditions on the marked class, including equalities and characteristic guards. |
| `term.coefficient` and `term.theta.argument`  | Exact polynomial coefficients and ordered expression trees.                     |

Use the [family map](#supplied-classes-and-class-catalogs) for constructors and
scopes. Focused routes cover [full GL](#select-a-torus-and-character-parameters),
[full U](#full-unitary-torus-sums), [SL/SU](#determinant-one-class-formulas),
[PGL](#projective-linear-torus-sums), [PGU](#projective-unitary-torus-sums),
[Sp/GSp](#q-free-symplectic-primary-catalogs),
[PGSp formulas](projective-symplectic-classes.md#regular-character-formulas) and
[SO](#even-orthogonal-jordan-families). To evaluate an individual class after
choosing its field, use the [exact mixed-class evaluator](deligne-lusztig.md#exact-values-on-a-rational-mixed-class).

## Select a class family before q

A catalog entry describes a rational class family with varying eigenvalues.
Choose its primary profile and scalar stratum first. The type-A projective catalogs
expose the same selection workflow:

- `entry.profile` is the normalized input to `catalog.expression(word, profile)`.
- `entry.conditions` records orbit-capacity requirements and the rational
  scalar-stabilizer order.
- `entry.classMultiplicity` is the exact q-free class count. The family is
  available precisely when this count is positive at a prime power q.

Each count exposes `divisibilitySign`: +1 in PGL and −1 in PGU.
A term of order r is active when r divides q−`divisibilitySign`.
Sum the active rational polynomials before testing
positivity. Primary orbit capacity alone can hold while the requested
scalar stratum is empty. These count conditions stay separate from the
eigenvalue conditions in `formula.conditions` and the Green sum in
`formula.terms`.

This example selects two regular families and constructs their formulas
without a field size, concrete eigenvalues or a character:

```ts
import {
  rootdatum,
  projectiveLinearClassTypes,
  projectiveUnitaryClassTypes,
  type ProjectiveLinearClassProfile,
} from 'tschevie';

const pair: ProjectiveLinearClassProfile = {
  primary: [
    { degree: 1, partition: [1] },
    { degree: 1, partition: [1] },
  ],
  scalarOrder: 1,
};
const choices = [
  {
    name: 'PGL2',
    catalog: projectiveLinearClassTypes(rootdatum('pgl', 2)),
    profile: pair,
    word: [],
  },
  {
    name: 'PGU2',
    catalog: projectiveUnitaryClassTypes(rootdatum('psu', 2)),
    profile: { ...pair, scalarOrder: 2 },
    word: [0],
  },
];
for (const { name, catalog, profile, word } of choices) {
  const entry = catalog.classInfo(profile);
  const formula = catalog.expression(word, entry.profile);
  console.log(name, entry.conditions.map((condition) => condition.kind).join(','));
  console.log(
    JSON.stringify(
      entry.classMultiplicity.terms.map(({ order, polynomial }) => [
        order,
        polynomial.numerator.toString(),
        polynomial.denominator.toString(),
      ]),
    ),
  );
  console.log(formula.terms.map((term) => term.coefficient.toString()).join('; '));
}
```

```text
PGL2 orbit-capacity,rational-scalar-order
[[1,"q - 2","2"],[2,"-1","2"]]
1; 1
PGU2 orbit-capacity,rational-scalar-order
[[2,"1","1"]]
1; 1
```

The PGL₂ family has no classes at q=3 and one at q=5. Its two required
degree-one orbits are already available at q=3, but every such pair then
has scalar stabilizer order two. The selected PGU₂ stratum has one class
at odd q and none at even q. `entry.classExists(q)` and
`formula.classExists(q)` evaluate the complete count predicate when a field
size becomes available.

Availability and the character value answer different questions. On the
existing PGL₂ family, word `[0]` has no matching points; on the existing
PGU₂ family, word `[]` has none. Their formulas have empty `terms` and
specialize to zero while `classExists(q)` remains true. A nonempty sum
can also cancel after choosing theta, as in the
[full-unitary example](#full-unitary-torus-sums). Retain the selected
profile and its count condition alongside either kind of zero.

### Congruences, characteristics and zero values

Read `classMultiplicity.divisibilitySign` together with each term's `order`
to inspect a congruence before choosing q. In the scalar-order-three stratum
below, the sole active polynomial is exactly one: the PGL₃ family exists when
q ≡ 1 mod 3, while the PGU₃ family exists when q ≡ 2 mod 3. The formulas
are constructed before any field-size check.

```ts
import { rootdatum, projectiveLinearClassTypes, projectiveUnitaryClassTypes } from 'tschevie';

const profile = {
  primary: Array.from({ length: 3 }, () => ({ degree: 1, partition: [1] })),
  scalarOrder: 3,
};
const choices = [
  { name: 'PGL3', catalog: projectiveLinearClassTypes(rootdatum('pgl', 3)), word: [] },
  { name: 'PGU3', catalog: projectiveUnitaryClassTypes(rootdatum('psu', 3)), word: [0, 1, 0] },
];
for (const { name, catalog, word } of choices) {
  const entry = catalog.classInfo(profile);
  const formula = catalog.expression(word, entry.profile);
  const count = entry.classMultiplicity;
  const sign: 1 | -1 = count.divisibilitySign;
  const modulus = count.terms[0].order;
  const residue = ((sign % modulus) + modulus) % modulus;
  console.log(name, modulus, residue, formula.terms.length);
  console.log(entry.classExists(2), entry.classExists(4));
}
```

```text
PGL3 3 1 6
false true
PGU3 3 2 6
true false
```

These are conditions on the selected rational scalar stratum. The same typed
count representation also includes congruence corrections in SL and SU counts.
For general profiles, sum every active term and use `classExists(q)` for the
complete availability test, including small-field orbit capacities.

Characteristic-dependent Green branches already carry typed predicates in
`formula.conditions`. For example, the Sp₄ two-cycle torus gives coefficients
1+q on the odd-characteristic label `22(11)` and 1+q² on the characteristic-two
label `(22)`. Their Jordan partition is (2,2), with the rational/refinement
labels selected in their respective characteristic branches:

```ts
import { rootdatum, deligneLusztigExpression, symbolicElement } from 'tschevie';

const labels = [
  { label: '22(11)', characteristic: 0 },
  { label: '(22)', characteristic: 2 },
] as const;
for (const unipotentClass of labels) {
  const formula = deligneLusztigExpression(rootdatum('sp', 4), [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    relation: 'scalar',
    element: symbolicElement('a', { fieldDegree: 1 }),
    unipotentClass,
  });
  const guard = formula.conditions.find((condition) => 'prime' in condition);
  if (guard !== undefined) {
    console.log(
      unipotentClass.label,
      guard.kind,
      guard.prime,
      formula.terms[0].coefficient.coefficients,
    );
  }
}
```

```text
22(11) characteristic-not 2 [ 1n, 1n ]
(22) characteristic-is 2 [ 1n, 0n, 1n ]
```

Use the count predicate for family availability and the characteristic guard
for the selected class/Green branch. A valid class can still have an empty
torus intersection, or a nonempty sum can cancel under theta. For the existing
PGL₂ family above at q=5, the split-torus sum has two terms and value 2 for
trivial theta, but value zero for the exponent-one character at the reciprocal
marked ratios i and i⁻¹.
The class remains available in both evaluations. Specialization validates
field, norm and characteristic guards before evaluating even an empty sum.

## Select a torus and character parameters

For GL, U, SL, SU, split Sp/GSp, split odd SO or either even-SO vector form,
choose a rational maximal torus with `subspets(G, [], word)`.
Its full lattice and written wF remain available on the resulting subcoset.
Pass that same word to `deligneLusztigExpression` to form a q-free character sum.

`cyclicTorusCharacterParameters(formula, names)` labels the character residues
in the formula's ordered torus chart. Its modulus comes from the signed
Frobenius return: q^d−1 for GL, q^d−(−1)^d for U, and q^d−epsilon
for a signed Sp or SO cycle of sign epsilon. The returned
`coordinate` is its position in
`term.theta.argument` and in the later `specialize({ character })` tuple.
Keep the named parameters beside the formula: theta represents the arbitrary
character with those residues until a specialization is supplied.

Cyclic `coordinate` indexes a theta argument and the eventual `character`
tuple. In a [full presentation](#similitude-character-presentations), generator
`index` instead indexes the primitive-weight exponent tuple. Rows of
`argumentWeights` follow theta coordinates and columns follow generator
indices; `argumentExponents` performs that transport after specializing q.
This distinction matters for long cycles and the shared GSp multiplier.

In GL₆, take the six-cycle torus and an eigenvalue a of exact degree two
with partition (2,1). The rational centralizer is GL₃(q²), and its Coxeter
Green coefficient is 1−q². The two torus points give
**(1−q²)(θ(a) + θ(a^q))**. This consumer reads exact coefficients and typed
argument nodes directly:

```ts
import {
  rootdatum,
  subspets,
  deligneLusztigExpression,
  cyclicTorusCharacterParameters,
} from 'tschevie';

const group = rootdatum('gl', 6);
const torus = subspets(group, [], [0, 1, 2, 3, 4]);
const formula = deligneLusztigExpression(group, torus.twistWord, [
  { eigenvalue: 'a', degree: 2, partition: [2, 1] },
]);
const [r] = cyclicTorusCharacterParameters(formula, ['r']);
console.log(r.name, r.coordinate, r.modulus.coefficient(6), r.modulus.coefficient(0));
console.log(
  formula.terms.map(({ coefficient }) => [coefficient.coefficient(0), coefficient.coefficient(2)]),
);
console.log(formula.terms.map(({ theta }) => theta.argument[0].kind).join(', '));
const conjugate = formula.terms[1].theta.argument[0];
if (conjugate.kind === 'frobenius' && conjugate.value.kind === 'eigenvalue') {
  console.log(conjugate.value.name, conjugate.value.degree, conjugate.power);
}
```

```text
r 0 1n -1n
[ [ 1n, -1n ], [ 1n, -1n ] ]
eigenvalue, frobenius
a 2 1
```

The formal parameter r has modulus q⁶−1. Later assign its integral residue
in `character[r.coordinate]`, together with a field size and exact eigenvalue
phases. `formula.determinant` separately retains three explicit
Norm\_(2/1)(a) factors. The `EigenvalueExpression` union also represents
powers, products and norm maps; inspect its `kind` rather than parsing a
display string.

This parameter helper covers independent cyclic factors in full GL, U, split Sp
and SO vector torus charts in arbitrary rank, including split and nonsplit even SO.
For GSp, use the
[full character presentation](#similitude-character-presentations) below.
`torusCharacterPresentation` handles SL/SU determinant coupling, PGL/PGU scalar descent, the original adjoint PGSp lattice, and the shared GSp multiplier.
The [PGSp picker walkthrough](projective-symplectic-classes.md#choose-torus-character-parameters)
combines its scalar-trivial covering weights and q-dependent relation domain
with a marked mixed class. Parameter selection preserves the class's rational
label independently of the resulting character value.

### Unitary odd and even cycles

Use the same helper and parameter records for full U(n). A length-d torus
cycle has modulus q^d−1 when d is even and q^d+1 when d is odd. In the odd
case the coordinate lies in F*(q^(2d)) with norm one to F*(q^d); its ambient
field degree is therefore twice the degree of its character modulus.

For the marked (2,3) torus in U₅, the six terms independently select the
two inverse-Frobenius phases of x1 and the three phases of x2. The primary
transport is tau(x)=x^(−q): the tree retains an inverse q-power, while
tau²(x)=x^(q²). These returns and the torus lattice determine the metadata
before any field size or residue is chosen.

```ts
import { rootdatum, unitaryClassTypes, cyclicTorusCharacterParameters } from 'tschevie';

const formula = unitaryClassTypes(rootdatum('u', 5)).expression([1], {
  primary: [
    { degree: 2, partition: [1] },
    { degree: 3, partition: [1] },
  ],
});
const parameters = cyclicTorusCharacterParameters(formula, ['r', 's']);
for (const parameter of parameters) {
  console.log(
    parameter.name,
    parameter.coordinate,
    parameter.modulus.degree,
    parameter.modulus.coefficient(0),
  );
}
console.log(formula.coordinates.map((coordinate) => coordinate.field.degree).join(', '));
const inverse = formula.terms[1].theta.argument[1];
if (inverse.kind === 'power' && inverse.value.kind === 'frobenius') {
  console.log(inverse.exponent, inverse.value.power);
}
```

```text
r 0 2 -1n
s 1 3 1n
2, 6
-1 1
```

Word `[0,1,0]` gives the marked (3,2) torus instead. The same two parameters
then have moduli q³+1 and q²−1 in that order, alongside the swapped theta
arguments. The helper follows `torus.F` and the actual character-weight
rows, including after an integral change of root frame.

### Symplectic signed cycles

For split Sp(2n), a positive length-d cycle has modulus q^d−1 and a negative
one has q^d+1. A negative coordinate lies in F*(q^(2d)) with norm one to
F*(q^d). Its ordinary Frobenius phase and its reciprocal are distinct theta
arguments until that norm return applies. This differs from the inverse-q
transport of a unitary primary.

The marked (+1,−2) torus in Sp₆ has eight points: independently choose a or
a⁻¹ and b, b⁻¹, b^q or b^(−q). Each Green coefficient is one for these regular
semisimple classes. The formula keeps its eigenvalue-distinctness conditions
separate from the character residues.

```ts
import {
  rootdatum,
  subspets,
  deligneLusztigExpression,
  symbolicElement,
  symbolicConstant,
  cyclicTorusCharacterParameters,
} from 'tschevie';

const group = rootdatum('sp', 6);
const torus = subspets(group, [], [2, 1, 0, 1]);
const formula = deligneLusztigExpression(group, torus.twistWord, {
  kind: 'symplectic',
  stratum: 'regular-cycles',
  cycles: [
    { length: 1, sign: 1, element: symbolicElement('a', { fieldDegree: 1 }) },
    {
      length: 2,
      sign: -1,
      element: symbolicElement('b', {
        fieldDegree: 4,
        norm: symbolicConstant(1),
        normToDegree: 2,
      }),
    },
  ],
});
const parameters = cyclicTorusCharacterParameters(formula, ['r', 's']);
console.log(parameters.map(({ modulus }) => modulus.coefficients));
const ordinary = formula.terms[2].theta.argument[1];
const reciprocal = formula.terms[1].theta.argument[1];
console.log(formula.terms.length, ordinary.kind, reciprocal.kind);
```

```text
[ [ -1n, 1n ], [ 1n, 0n, 1n ] ]
8 frobenius power
```

The residues r and s have periods q−1 and q²+1 in that coordinate order.
At specialization the tuple `character: [r, s]` supplies their integral values.
The same metadata works with nonidentity unipotence whenever the expression's
Green provider supports the selected centralizer label; it depends on the
torus chart rather than the class value.

### Odd special orthogonal characters

Split SO₂ₙ₊₁ uses the same signed-cycle moduli q^d−1 and q^d+1 in its
certified primitive vector-weight lattice. Both character helpers retain the
written torus Frobenius and the caller's integral root frame. The symbolic
class formulas carry their odd-characteristic conditions separately.

This mixed SO₇ class has a regular unipotent in a U₂ block and identity in
the +1 SO₃ block. On the (+1,−1,−1) torus the four arguments are
(1,x,x), (1,x,x⁻¹), (1,x⁻¹,x), (1,x⁻¹,x⁻¹), each of coefficient q+1.
Their character residues have independent moduli q−1, q+1, q+1.

```ts
import { rootdatum, oddOrthogonalClassTypes, cyclicTorusCharacterParameters } from 'tschevie';

const catalog = oddOrthogonalClassTypes(rootdatum('so', 7), { scope: 'all' });
const formula = catalog.expression([1, 0, 1, 2, 1, 0, 1, 2], {
  primary: [{ degree: 1, sign: -1, partition: [2] }],
  plusOne: { rank: 1, unipotentLabel: '11' },
});
const parameters = cyclicTorusCharacterParameters(formula, ['r', 's', 't']);
console.log(parameters.map(({ modulus }) => modulus.coefficients));
console.log(formula.terms.length);
const inverse = formula.terms[1].theta.argument[2];
if (inverse.kind === 'power') {
  console.log(inverse.exponent, inverse.value.kind);
}
for (const { coefficient } of formula.terms) {
  console.log(coefficient.coefficient(0), coefficient.coefficient(1));
}
```

```text
[ [ -1n, 1n ], [ 1n, 1n ], [ 1n, 1n ] ]
4
-1 eigenvalue
1n 1n
1n 1n
1n 1n
1n 1n
```

At q=5, x a primitive sixth root and character exponents (0,1,0) give the
exact value 12. Tests compare the generic coefficients and typed arguments
before specializing, and compare generator evaluations with the independent
finite torus lattice at q=3,5. The (+1,−2) and (+2,−2) controls distinguish
ordinary Frobenius phases from inversion. SO₃, reordered roots and sheared
integral bases are covered. The input lattice remains the SO vector form.

### Even special orthogonal characters

Both SO⁺₂ₙ and SO⁻₂ₙ use the primitive vector-weight chart. The return
is computed from the full `formula.torus.F`, including the outer sign
in SO⁻₂ₙ. Positive and negative length-d cycles have moduli q^d−1 and
q^d+1. Keep the SO orientation in the class parameter: two orientations
can meet the same torus with different Frobenius phases. These class formulas
retain their odd-characteristic condition separately.

```ts
import {
  rootdatum,
  evenOrthogonalClassTypes,
  deligneLusztigExpression,
  cyclicTorusCharacterParameters,
  torusCharacterPresentation,
} from 'tschevie';

const input = rootdatum('so-', 4);
const catalog = evenOrthogonalClassTypes(input);
for (const orientation of ['even', 'odd'] as const) {
  const info = catalog.classInfo({
    primary: [{ degree: 2, sign: -1 }],
    plusOne: 'absent',
    minusOne: 'absent',
    orientation,
  });
  const formula = deligneLusztigExpression(input, [0], info.parameter);
  console.log(cyclicTorusCharacterParameters(formula, ['r'])[0].modulus.coefficients);
  console.log(formula.terms.map(({ theta }) => theta.argument[0].kind));
  console.log(torusCharacterPresentation(formula).generators.length);
}
```

```text
[ 1n, 0n, 1n ]
[ 'eigenvalue', 'power' ]
2
[ 1n, 0n, 1n ]
[ 'frobenius', 'power' ]
2
```

The coordinate x has modulus q²+1. The two sums are θ(x)+θ(x⁻¹) and
θ(x^q)+θ(x⁻q), with coefficient one on each term. The presentation keeps
two primitive lattice generators and transports them to this one cyclic
coordinate. At q=3 with x a primitive tenth root, primitive theta gives
(1+√5)/2 and (1−√5)/2; trivial theta gives 2 on both orientations.

Mixed Jordan formulas use the same character chart. A nonsplit SO₆ control
retains its reciprocal norm-one argument alongside unequal coefficients
1+q and 1−q. Exact tests compare both Witt forms through rank five with
the finite torus lattice and preserve the original Frobenius under integral
basis changes. The SO₂ boundary uses the split or norm-one rank-one torus.

### Determinant-one character presentations

For SL and SU, use `torusCharacterPresentation(formula, names)`. The n
natural weights sum to zero; the first n−1 give its primitive character
generators in the original lattice. Their relation matrix already incorporates
determinant one. `argumentWeights` maps the ordered theta coordinates to
this basis, and `determinantRelation` records equivalence of extending
GL or U characters in theta-coordinate order.

On a length-d torus cycle the determinant exponent is
1+q+…+q^(d−1) for SL and 1−q+…+(−q)^(d−1) for SU.
Adding any integer multiple of this row to the extending character exponents
gives the same restricted character. The determinant groups have orders
q−1 and q+1 respectively. The same signed natural-weight cycle calculation
works in the SL₂/SU₂ boundary, where opposite natural weights are dependent.

```ts
import { rootdatum, specialUnitaryClassTypes, torusCharacterPresentation } from 'tschevie';

const formula = specialUnitaryClassTypes(rootdatum('su', 5)).expression([1], {
  primary: [
    { degree: 2, partition: [1] },
    { degree: 3, partition: [1] },
  ],
});
const presentation = torusCharacterPresentation(formula, ['r', 's', 't', 'u']);
console.log(presentation.generators.length);
console.log(presentation.argumentWeights.length);
console.log(presentation.determinantRelation?.map(({ coefficients }) => coefficients));
```

```text
4
2
[ [ 1n, -1n ], [ 1n, -1n, 1n ] ]
```

This record keeps q, eigenvalues and character residues symbolic.
After choosing q, `presentation.specialize(q).argumentExponents(generators)`
transports a tuple on the n−1 primitive generators to the formula's theta
coordinates. Supply that tuple to `formula.specialize({ character, ... })`.
Alternatively, choose extending GL/U exponents in theta-coordinate order and
use `determinantRelation` to identify their restrictions.

For this SU (2,3) chart the relation is (1−q,1−q+q²); in split SL it is
(1+q,1+q+q²). At q=3, adding (−2,7) to a U character gives the same SU
character on every torus point. Exact tests compare both presentations with
the finite torus lattice at q=2,3,5, check the signed symbolic coefficients,
and retain ordinary or inverse Frobenius nodes in the arguments.

Mixed class formulas keep their `classInfo`, existence conditions and
relative rational labels. On the mixed (2,4) torus, take SL₆ at q=7 with
g a generator of F₄₉×, a=g⁻⁸, b=g and character exponents (0,6). Both
labels have value √2. In SU₆ at q=3, take a=1, b=i and exponents (0,1);
both labels have value 4i. Determinant twists agree term by term on each label.
See [determinant-one class formulas](#determinant-one-class-formulas) for the
class-side splitting and its relation to the full GL/U catalog.

### Projective character presentations

Use `torusCharacterPresentation` for PGL and PGU formulas. The n−1
primitive generators are the natural ratios λᵢ/λₙ in the caller's adjoint
character lattice. `relations` records the full qF−I action in this basis;
`argumentWeights` transports it to the formula's ordered theta arguments.
The relation matrix retains the coupling between torus cycles.

`scalarPullback` describes the same character on the covering GL or U torus.
Its `weights` are the rows eᵢ−eₙ, and `character(generators)` returns an exact
natural-weight tuple with sum zero before choosing q. The `frobenius` matrix
is the unscaled covering action, including inverse Frobenius for U.
`scalarModulus` is q−1 for PGL and q+1 for PGU: the pullback is trivial on
split scalar matrices or norm-one scalar matrices, respectively. Here PGU
means the full rational adjoint unitary group represented by `rootdatum('psu', n)`;
its character lattice is retained independently of the image of SU.

```ts
import {
  rootdatum,
  projectiveUnitaryClassTypes,
  torusCharacterPresentation,
  Rational,
} from 'tschevie';

const catalog = projectiveUnitaryClassTypes(rootdatum('psu', 4), { scope: 'all' });
const selected = catalog.classInfo({
  primary: [
    { degree: 1, partition: [2] },
    { degree: 1, partition: [2] },
  ],
  scalarOrder: 2,
});
const formula = catalog.expression([1], selected.profile);
const presentation = torusCharacterPresentation(formula, ['r', 's', 't']);
const pullback = presentation.scalarPullback;
console.log(pullback?.scalarModulus.coefficients);
console.log(pullback?.character([1, -1, 0]));

// Choose a field and marks later; the class availability and formula stay separate.
const finite = presentation.specialize(3);
const value = formula.specialize({
  fieldSize: 3,
  eigenvalues: { x1: new Rational(0), x2: new Rational(1, 2) },
  character: finite.argumentExponents([1, -1, 0]),
});
console.log(selected.classExists(3), finite.order, value.value.toString());
```

```text
[ 1n, 1n ]
[ 1n, -1n, 0n, 0n ]
true 32n -2
```

This class has a Jordan-preserving scalar stabilizer of order two. Its two
covering contributions combine at the same projective torus point once.
Common scalar changes preserve `value.rationalKey`. The same workflow applies
to split PGL, with `projectiveLinearClassTypes` and scalar modulus q−1.
See the [PGL](#projective-linear-torus-sums) and [PGU](#projective-unitary-torus-sums)
class formulas for rational labels and class-existence conditions.

### Similitude character presentations

`torusCharacterPresentation(formula, names)` gives the exact q-symbolic
presentation for GL, U, SL, SU, PGL, PGU, Sp, GSp or supported SO vector forms. Its generators are a primitive
defining-weight basis in the caller's lattice; `relations` contains qA−I
with A the torus Frobenius in that basis. For GSp the final generator is
the common multiplier m, marked by `similitudeCoordinate`.

A negative length-d cycle gives (q^d+1)x=q^d m, or equivalently
(q^d+1)x=m after imposing (q−1)m=0. All negative cycles share this m.
For example, the negative torus in GSp₂ has character group C₈ at q=3.
Retaining the multiplier relation is essential to its character values.

```ts
import {
  rootdatum,
  deligneLusztigExpression,
  symbolicElement,
  torusCharacterPresentation,
  Rational,
  CyclotomicNumber,
} from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const formula = deligneLusztigExpression(rootdatum('csp', 2), [0], {
  kind: 'symplectic',
  stratum: 'regular-cycles',
  multiplier: mu,
  cycles: [
    {
      length: 1,
      sign: -1,
      element: symbolicElement('a', {
        fieldDegree: 2,
        norm: mu,
      }),
    },
  ],
});
const presentation = torusCharacterPresentation(formula, ['r', 'm']);
console.log(presentation.generators.map(({ name }) => name).join(', '));
console.log(presentation.relations[0].map((entry) => [entry.coefficient(0), entry.coefficient(1)]));

const finite = presentation.specialize(3);
console.log(finite.order, finite.invariantFactors);
const character = finite.argumentExponents([1n, 0n]);
const value = formula.specialize({
  fieldSize: 3,
  eigenvalues: { a: new Rational(1, 8), mu: new Rational(1, 2) },
  character,
}).value;
const z = CyclotomicNumber.rootOfUnity(8);
console.log(value.equals(z.add(z.pow(3))));
```

```text
r, m
[ [ -1n, -1n ], [ 0n, 1n ] ]
8n [ 8n ]
true
```

The formula and its presentation are constructed before selecting q. Generator
`index` refers to the formal character tuple, while theta arguments retain the
expression's existing chart and its eigenvalue transports. `argumentWeights`
expresses those chart weights in the generator basis. Once q is chosen,
`argumentExponents` converts integral generator exponents to the tuple accepted
by `formula.specialize`; `ambientCharacter` returns the same character in the
original X lattice. Equivalent tuples differ by specialized relation rows.
This also handles the coupled GSp chart (x,y,z) with multiplier xy.

Names, relations and character specialization describe the torus character;
class-existence conditions remain on the formula. Empty torus intersections
and cancellation of theta terms keep their existing meanings.

## From a class label to a formula

In SO₅ over a field of odd characteristic, let −1 act on a split four-space
and +1 on the remaining line.
The connected SO₄ factor has two unipotent labels for vector partition
(2,2). Starting with the native label `'2,11'`, select its orbit in the
full centralizer and evaluate the positive two-cycle torus (word `[1]`).

```js
import { rootdatum, unipotentClasses, oddOrthogonalClassTypes } from 'tschevie';

const label = '2,11';
const block = unipotentClasses(rootdatum('so', 4));
console.log(block.rationalClassNames.includes(label));

const catalog = oddOrthogonalClassTypes(rootdatum('so', 5), { scope: 'all' });
for (const entry of catalog.classTypes) {
  if (entry.minusOne?.form !== 'split' || !entry.minusOne.labels.includes(label)) {
    continue;
  }
  const formula = catalog.expression([1], entry.profile);
  console.log(entry.minusOne.labels.join(' / '));
  console.log(formula.terms.map((term) => term.coefficient.toString()).join(', '));
  console.log(formula.specialize({ fieldSize: 3, eigenvalues: {} }).value.toString());
}
```

```text
true
11,2 / 2,11
2
2
```

Both labels lead to the same family. The two component transports give
`(q+1) + (1−q) = 2` at one point, so the formula is **2θ(−1)**.
Specializing with the trivial character gives 2. The [SO₇ example](#odd-orthogonal-jordan-families)
shows direct lookup when you already know both eigenspaces.

Keep the three kinds of data separate.

| What you have                                                                                 | How to use it                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Connected label from [`rationalClassNames`](unipotent-data.md#class-and-springer-conventions) | Match the eigenspace, Witt form and label. The same label can occur in several families.                                                                                                          |
| Catalog entry                                                                                 | Use `entry.name` as a family key within the catalog. Save `entry.profile` for `catalog.classInfo(profile)` or `catalog.expression(word, entry.profile)` in SL, U, SU and both SO Jordan catalogs. |
| Evaluator input                                                                               | For SL, U, SU, Sp/GSp and both SO forms, use `deligneLusztigExpression(G, word, entry.parameter)` with the original group or coset to preserve the frame and Frobenius.                           |

A family's `classMultiplicity` counts individual classes at a compatible q.
[Class existence, an empty intersection and character cancellation](#existence-and-vanishing-in-so₅)
answer different questions.

## Start with a supplied class

This Sp₄ class has a quadratic norm-one eigenvalue z repeated twice. The
partition `[1,1]` selects identity unipotence in its U₂ centralizer. The
positive two-cycle torus is word `[1]` in the native paired-root frame.

```js
import {
  rootdatum,
  symbolicElement,
  symbolicConstant,
  deligneLusztigExpression,
  Rational,
} from 'tschevie';

const G = rootdatum('sp', 4);
const torusWord = [1];
const z = symbolicElement('z', { fieldDegree: 2, norm: symbolicConstant(1) });
const formula = deligneLusztigExpression(G, torusWord, {
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [{ length: 1, sign: -1, element: z, multiplicity: 2, unipotentPartition: [1, 1] }],
});

console.log(formula.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(formula.terms.map((term) => term.theta.argument[0].kind).join('; '));
console.log(formula.conditions.length);

// Choose a field, eigenvalue phase and torus character after constructing the formula.
const value = formula.specialize({
  fieldSize: 5,
  eigenvalues: { z: new Rational(1, 6) },
  character: [1],
});
console.log(value.value.toString());
```

```text
q + 1; q + 1
eigenvalue; power
1
6
```

The formal result is `(q+1)θ(z) + (q+1)θ(z⁻¹)`. The element declaration retains
N\_(2/1)(z)=1, while `conditions` separately requires z²≠1. Those assumptions
hold for the chosen phase 1/6 at q=5. Changing the partition to `[2]` selects
regular unipotence and gives coefficient one at both torus points.

For each term, read `coefficient` together with `theta.argument`. Keep the
torus coordinates in the order returned by the formula. Check `conditions`
when assigning eigenvalues, including when the torus misses the class and
`terms` is empty.

## Supplied classes and class catalogs

A symbolic parameter describes one chosen class family. The unitary, symplectic and
orthogonal catalogs supply these parameters before you choose q.
Finite-field enumeration supplies individual classes at a specified q.

| Starting data                                                       | Operation                                                                                | Result                                                                                                                                                                                                        |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Group, torus word and eigenvalue class description                  | `deligneLusztigExpression(G, word, parameter)`                                           | Formal terms and class conditions; exact specialization is a later step                                                                                                                                       |
| Split or nonsplit SO(2n) in odd characteristic                      | [`evenOrthogonalClassTypes(G)`](#regular-even-orthogonal-class-families)                 | Regular families by default, [semisimple and mixed scopes](#even-orthogonal-jordan-families) with joint SO labels                                                                                             |
| Split or nonsplit SO(2n) in characteristic two                      | `evenOrthogonalClassTypes(G, options)`                                                   | Set `characteristic: 2` and `scope: 'all'` for GL and unitary primaries and [connected SO labels](orthogonal-character-values.md#even-so-in-characteristic-two) on the single fixed space                     |
| Dickson-odd O, GO or PGO in characteristic two                      | [`evenOrthogonalOuterClassTypes(G, target)`](even-outer-classes.md)                      | Reciprocal primaries, rational refinements of the 1-primary and ordinary values                                                                                                                               |
| Split SO(2n+1) in odd characteristic                                | [`oddOrthogonalClassTypes(G)`](#regular-odd-orthogonal-class-families)                   | Regular families by default, [semisimple and mixed scopes](#odd-orthogonal-jordan-families) with rational labels                                                                                              |
| Split Sp/GSp and a multiplier square class                          | [`symplecticClassTypes(G, options)`](#q-free-symplectic-primary-catalogs)                | Lazy q-free primary profiles, exact multiplicities and symbolic parameters                                                                                                                                    |
| Full Uₙ in any characteristic                                       | [`unitaryClassTypes(G)`](mixed-classes.md#full-unitary-jordan-families)                  | Jordan profiles, class counts and [symbolic torus sums](#full-unitary-torus-sums)                                                                                                                             |
| Split PGLₙ in any characteristic                                    | [`projectiveLinearClassTypes(G)`](mixed-classes.md#regular-projective-linear-families)   | Regular and [mixed class catalogs](mixed-classes.md#projective-jordan-families) with [projective torus sums](#projective-linear-torus-sums) and rational scalar labels                                        |
| Adjoint unitary PGUₙ                                                | [`projectiveUnitaryClassTypes(G)`](mixed-classes.md#regular-projective-unitary-families) | Regular and [mixed class catalogs](mixed-classes.md#projective-unitary-jordan-families) with [projective torus sums](#projective-unitary-torus-sums), norm-one scalar labels and rational Frobenius transport |
| Split SLₙ in any characteristic                                     | [`specialLinearClassTypes(G)`](mixed-classes.md#regular-special-linear-families)         | Regular and mixed families with [determinant-one torus sums and SL labels](#special-linear-torus-sums)                                                                                                        |
| Special unitary SUₙ in any characteristic                           | [`specialUnitaryClassTypes(G)`](mixed-classes.md#regular-special-unitary-families)       | Regular and mixed families with [determinant-one torus sums and SU labels](#special-unitary-torus-sums)                                                                                                       |
| Group and field size                                                | `semisimpleClasses(G, q)`                                                                | Semisimple class catalog with rational labels                                                                                                                                                                 |
| One rational semisimple class                                       | `mixedClasses(splitting, i)`                                                             | Rational mixed labels above that semisimple part, including certified component fusion                                                                                                                        |
| Chosen mixed label and torus at that field                          | `deligneLusztigMixedValue(mixed, T, j)`                                                  | Exact cyclotomic value on the supplied entry                                                                                                                                                                  |
| Owned rational torus intersection, connected label and formal chart | `deligneLusztigContributionExpression(match, uc, label, charts)`                         | Formal Green terms for that supplied certificate, retaining every component transport                                                                                                                         |

`rationalSemisimpleClasses` also splits a supplied geometric orbit at q. Select
one of its rational labels before calling `mixedClasses(splitting, i)`; the latter enumerates
the unipotent classes above that chosen semisimple part. The
[mixed-class guide](mixed-classes.md) gives a complete example. The
[finite-field evaluator](deligne-lusztig.md#exact-values-on-a-rational-mixed-class)
consumes a selected mixed entry. The
[contribution adapter](#component-transport-contribution-expressions) retains
formal coefficients from an existing reference-field matching certificate;
validity across other field branches requires its own certificate and chart.

## Projective linear torus sums

Both scopes of `projectiveLinearClassTypes` provide `expression(word, profile)`.
The class remains a Jordan-decorated GL lift modulo one common F_q scalar.
The formula uses the original PGL character lattice: there is one theta
argument per ambient X basis vector, and `coordinateWeights` is the identity.

```js
import { Rational, rootdatum, projectiveLinearClassTypes } from 'tschevie';

const catalog = projectiveLinearClassTypes(rootdatum('pgl', 4), { scope: 'all' });
const formula = catalog.expression([0, 2], {
  primary: [
    { degree: 1, partition: [2] },
    { degree: 1, partition: [2] },
  ],
  scalarOrder: 2,
});
console.log(formula.terms.map((term) => term.coefficient.toString()));
console.log(formula.classExists(2), formula.classExists(3));
const value = formula.specialize({
  fieldSize: 3,
  eigenvalues: { x1: 0, x2: new Rational(1, 2) },
  character: [0, 1, 0],
});
console.log(value.value.toString());
```

```text
[ '1', '1' ]
false true
-2
```

Write a = x1 and b = x2. The two formal arguments are
`(1,a/b,1)` and `(1,b/a,1)`. Each has coefficient one.
At the opposite eigenvalues above they agree, and their two component
contributions give `2 theta(1,-1,1)`. A marked parameter supplied directly
to `deligneLusztigExpression` can use `symbolicConstant(1)` and
`symbolicConstant(-1)`; known equal arguments are then combined before
specialization.

The map GLₙ → PGLₙ has connected kernel G_m and identifies their flag
varieties. A projective torus character pulls back to a GL character trivial
on that kernel, so its Deligne–Lusztig value is the value of the pulled-back
GL character. The shared GL formula can therefore be projected directly: it sums matches
for **one fixed lift**, then adds the Green coefficients at equal projected
arguments. There is no second sum over scalar lifts or scalar average.
For a size-two regular block and a size-two identity block on a (2,1,1)
torus, the two contributions are q+1 and 1−q. At opposite eigenvalues their
sum is two, preserving the unequal component weights.

`conditions` records the primary periods and disjointness;
`scalarCondition` records the exact Jordan-preserving rational scalar order.
`classExists(q)` tests profile availability, while `specialize` validates
the actual marks even when the torus sum is empty. Distinct rational labels
are retained as `rationalKey` on specialized values. A valid missed class
and a nonempty sum cancelled by theta both have value zero; their terms and
existence conditions retain that distinction.

The original embedded torus supplies its full Frobenius. `coordinates`
are chart placeholders in a common splitting field, and `torusConditions`
records their coupled qF_T(t)=t equations separately from the class.
Character exponents use the original X basis, including after a basis change.
`determinant` is one, since a defining determinant of a GL lift is not a
PGL character. `maximumTerms` bounds lifted GL matches before projection.

## Projective unitary torus sums

Both scopes of `projectiveUnitaryClassTypes` provide `expression(word, profile)`.
Use the [PGU class catalog](mixed-classes.md#projective-unitary-jordan-families)
to select the Jordan partitions and their rational norm-one scalar order.
The formula keeps the original adjoint lattice and full unitary Frobenius.

```ts
import {
  Rational,
  rootdatum,
  projectiveUnitaryClassTypes,
  type ProjectiveUnitaryClassProfile,
} from 'tschevie';

const catalog = projectiveUnitaryClassTypes(rootdatum('psu', 4), { scope: 'all' });
const profile: ProjectiveUnitaryClassProfile = {
  primary: [
    { degree: 1, partition: [2] },
    { degree: 1, partition: [1, 1] },
  ],
  scalarOrder: 1,
};
const selectedClass = catalog.classInfo(profile);
const formula = catalog.expression([1], selectedClass.profile);
console.log(selectedClass.isSemisimple, formula.terms.length);
console.log(formula.terms.map((t) => t.coefficient.toString()).sort());
console.log(
  formula
    .specialize({
      fieldSize: 3,
      eigenvalues: { x1: 0, x2: new Rational(1, 2) },
      character: [1, 0, 0],
    })
    .value.toString(),
);
```

```text
false 2
[ '-q + 1', 'q + 1' ]
-2
```

The typed profile selects a class family; `classInfo` supplies its normalized
partitions, scalar conditions and exact counts. Passing that selected profile
to `expression` forms the q-symbolic character sum. Choosing a field and
character happens afterward, in `specialize`.

In the native adjacent-root coordinates, write a = x2 for the regular
block and b = x1 for the identity block. The (2,1,1) torus has arguments
`(a/b,1,b/a)` and `(b/a,1,a/b)`, with coefficients 1−q and q+1
respectively. At a=−1, b=1 these give `2 theta(-1,1,-1)`.

The projection Uₙ → PGUₙ has a connected central kernel. Pulling back a
projective torus character therefore gives the same Deligne–Lusztig value
on a unitary lift. The shared projection uses **one fixed U lift** and
adds Green contributions at equal projected arguments. A rational scalar
stabilizer is retained as a class condition; it supplies no further
multiplicity or division in the formula. Direct marked parameters can
specify constants in the primary's declared containing field, combining
known equal arguments before specialization.

For any rank, primary phases follow τ(a)=a^(−q). A repeated degree-d
primary uses the existing GL or unitary Green factor over q^d according
to its return Frobenius. Every labeled torus cycle chooses a phase
independently, then the natural eigenvalue tuple is projected into the
original X basis. `coordinateWeights` is the identity: character exponents
have length n−1 and descend through the norm-one scalar quotient.

`torusConditions` records the coupled qF_T(t)=t equations. The chart
placeholders lie in a common splitting field, while `elements` retains
the primary fields and intermediate norm constraints. `conditions` and
`scalarCondition` describe the chosen class; `classExists(q)` tests its
profile and scalar stratum independently of the torus. `specialize`
validates the actual marks even on an empty sum, and returns their
decorated norm-one scalar-orbit `rationalKey`. A valid torus miss and a
nonempty theta sum cancelling to zero remain distinguishable.

The native `psu` datum supplies the full PGU fixed-point group, as in the
[catalog conventions](mixed-classes.md#regular-projective-unitary-families).
`maximumTerms` bounds lifted torus matches before projection.

## Full unitary torus sums

Start with a [unitary Jordan profile](mixed-classes.md#full-unitary-jordan-families).
The catalog's `expression(word, profile)` keeps the profile, class counts
and symbolic eigenvalues alongside the formula. For a marked record
`entry`, the equivalent direct call is
`deligneLusztigExpression(G, word, entry.parameter)`.

In U₆ take a primary of period two with partition (2,1). The word
`[1, 0]` gives one cycle of length six after including the reversing
Frobenius. The connected centralizer is GL₃(q²), where this torus has
cycle type (3). Its Green coefficient on (2,1) is 1−q² at each of the
two matching points. For a representative a the formula is
**(1−q²)(θ(a) + θ(a^(−q)))**.

```js
import { Rational, rootdatum, unitaryClassTypes } from 'tschevie';

const catalog = unitaryClassTypes(rootdatum('u', 6));
const profile = { primary: [{ degree: 2, partition: [2, 1] }] };
const f = catalog.expression([1, 0], profile);
console.log(f.terms.map((t) => t.coefficient.toString()).join(', '));
console.log(f.classExists(2), f.classExists(3));
console.log(catalog.expression([0, 1, 2], profile).terms.length);

const point = { fieldSize: 3, eigenvalues: { x1: new Rational(1, 8) } };
console.log(f.specialize(point).value.toString());
console.log(f.specialize({ ...point, character: [1] }).value.toString());
```

```text
-q^2 + 1, -q^2 + 1
false true
0
-16
0
```

At q = 2 there is no primary of period two. At q = 3 it exists, but
a torus with an odd cycle misses this family. The six-cycle torus meets
it twice. Its two terms cancel for the chosen exponent one.

For any n, let τ(x) = x^(−q). Each torus cycle starts at its least
natural-weight index. `coordinateWeights` gives these characters in the
original lattice. A cycle of length ℓ can use a degree-d primary
when d divides ℓ and the block has room for ℓ/d copies. Its θ argument is one
of the d phases τʲ(a), embedded in the cycle field. Each labeled cycle
chooses its phase independently. For odd ℓ the coordinate has norm one
from 𝔽(q^(2ℓ)) to 𝔽(q^ℓ). For even ℓ it lies in 𝔽(q^ℓ)×.

| Primary period d | Rational factor for multiplicity m | Product of the d eigenvalues                           |
| ---------------- | ---------------------------------- | ------------------------------------------------------ |
| Odd              | Uₘ(q^d)                            | Norm of a from 𝔽(q^(2d)) to 𝔽(q²)                      |
| Even             | GLₘ(q^d)                           | b / b^q, where b is the norm of a from 𝔽(q^d) to 𝔽(q²) |

The determinant uses each product to power m. The
[character formula](https://publications.ias.edu/node/372) assigns the
ordinary Green value of each rational factor at the supplied partition,
with relative cycle lengths ℓ/d. Multiply these values for a given point.
The [unitary centralizer description](https://arxiv.org/pdf/0902.2238#page=37)
explains the two return groups. Specialization checks exact periods,
disjointness of marked orbits, and prescribed norms even for an empty sum.

### Two allocations on one unitary torus

In U₈ take a period-one eigenvalue a with partition (1,1,1,1) and a
period-two orbit {b, b^(−q)} with partition (2). The centralizer of the
semisimple part is U₄(q) × GL₂(q²). Word `[0]` marks the cycles in order
(4,2,2). The regular unipotent in GL₂ contributes 1 in either allocation,
so the two Green coefficients come from the identity in U₄.

| θ argument  | Cycles assigned to U₄ | Coefficient at each point |
| ----------- | --------------------- | ------------------------- |
| (bᵢ, a, a)  | (2,2)                 | (q+1)(q³+1)(q²+1)         |
| (a, bᵢ, bⱼ) | (4)                   | (q+1)(q³+1)(1−q²)         |

Each bᵢ or bⱼ ranges independently over the two phases. At q = 3 set
a = 1 and choose a primitive b in 𝔽₉×. Exponent two on the first short
cycle sends both phases to i. The sum is 2·1120 − 4·896i.

```js
import { Rational, rootdatum, unitaryClassTypes } from 'tschevie';

const catalog = unitaryClassTypes(rootdatum('u', 8));
const formula = catalog.expression([0], {
  primary: [
    { degree: 1, partition: [1, 1, 1, 1] },
    { degree: 2, partition: [2] },
  ],
});
console.log(formula.terms.length);
const { value } = formula.specialize({
  fieldSize: 3,
  eigenvalues: { x1: 0, x2: new Rational(1, 8) },
  character: [0, 2, 0],
});
console.log(value.toCanonical(4).join(', ')); // coefficients of 1 and i
```

```text
6
2240, -3584
```

## Determinant-one class formulas

SL and SU share the catalog-to-formula workflow in the original rank n−1 lattice.

| Group     | Catalog                                        | Orbit step | Determinant scalars            |
| --------- | ---------------------------------------------- | ---------- | ------------------------------ |
| Split SLₙ | `specialLinearClassTypes(rootdatum('sl', n))`  | x ↦ x^q    | F_q×, of order q−1             |
| SUₙ       | `specialUnitaryClassTypes(rootdatum('su', n))` | x ↦ x^(−q) | Norm-one scalars, of order q+1 |

The default scope gives regular semisimple profiles. `{ scope: 'all' }` includes
arbitrary Jordan partitions. Select an entry with `catalog.classInfo(profile)`,
then form `catalog.expression(word, entry.profile)`. Its `parameter` records
the orbit conditions and one global determinant equation. Passing that record
to `deligneLusztigExpression(G, word, entry.parameter)` gives the same terms.

Use `formula.classExists(q)` for profile availability, `specialize(options)`
for the common uniform value, and `specializeLabels(options)` to retain each
relative class label. Labels use generator powers relative to a chosen ambient
GL or U representative and determinant generator. The extending rational torus
realizes every determinant and fixes its determinant-one subtorus pointwise,
so its conjugation reaches all those labels and preserves theta.

### Special linear torus sums

The [SL Jordan catalog](mixed-classes.md#special-linear-jordan-families)
uses q-power primaries with one product-of-norms equation.

Take a scalar a and a quadratic eigenvalue b, each with one Jordan block
of size two. The SL₆ condition is (a·N(b))² = 1. The word [0, 2, 4]
gives three marked quadratic slots. One receives a and the other two
independently receive b or b^q. Both centralizer blocks have regular
unipotence, so each of the 12 terms has Green coefficient one.

```js
import { Rational, rootdatum, specialLinearClassTypes } from 'tschevie';

const catalog = specialLinearClassTypes(rootdatum('sl', 6), { scope: 'all' });
const f = catalog.expression([0, 2, 4], {
  primary: [
    { degree: 1, partition: [2] },
    { degree: 2, partition: [2] },
  ],
});
console.log(f.terms.length);
const at = {
  fieldSize: 7,
  eigenvalues: { x1: new Rational(-1, 6), x2: new Rational(1, 48) },
};
const twisted = f.specialize({ ...at, character: [14, 8, 8] });
for (const { label, value } of f.specializeLabels({ ...at, character: [6, 0, 0] })) {
  console.log(label.name, value.toCanonical(8).join(', '), value.equals(twisted.value));
}
```

```text
12
11 4, 4, 0, -4 true
2 4, 4, 0, -4 true
```

Here g generates F₄₉×, a = g⁻⁸ and b = g. The character sends g in
the first slot to ζ₈. The printed coefficients in the basis
1, ζ₈, ζ₈², ζ₈³ give 4(1 + √2). Adding 8 to every exponent multiplies
the character by a power of the determinant, trivial on this torus.

Each cycle of length l assigned to an orbit of degree d gives a cycle
of length l/d for the GL Green calculation over F\_(q^d). The marked
arguments satisfy one global determinant equation. Each cyclic factor's
norm surjects onto F_q×, as required by the shared label argument.

### Special unitary torus sums

The [SU Jordan catalog](mixed-classes.md#special-unitary-jordan-families)
uses inverse-Frobenius primaries with one determinant equation.

In SU₆ let x and y be distinct norm-one eigenvalues with partitions (2)
and (2,2). The determinant condition is x²y⁴ = 1. For the empty word
the reversing Frobenius gives three two-cycles. Exactly one receives x.
Each placement has coefficient 1+q+2q², the product of the regular U₂
Green value and the U₄ value for (2,2) on a torus of type (2,2).

```js
import { Rational, rootdatum, specialUnitaryClassTypes } from 'tschevie';

const catalog = specialUnitaryClassTypes(rootdatum('su', 6), { scope: 'all' });
const f = catalog.expression([], {
  primary: [
    { degree: 1, partition: [2] },
    { degree: 1, partition: [2, 2] },
  ],
});
console.log(f.classExists(2), f.classExists(3));
for (const term of f.terms) {
  const names = term.theta.argument.map((x) => {
    if (x.kind !== 'eigenvalue') {
      throw new Error('Expected a period-one eigenvalue');
    }
    return x.name;
  });
  console.log(names.join(', '));
}
const values = f.specializeLabels({
  fieldSize: 3,
  eigenvalues: { x1: 0, x2: new Rational(1, 4) },
  character: [1, 0, 0],
});
for (const { label, value } of values) {
  console.log(label.power, value.toCanonical(4).join(', '));
}
```

```text
false true
x1, x2, x2
x2, x1, x2
x2, x2, x1
0 22, 44
1 22, 44
```

At q = 2 the determinant condition forces x = y. At q = 3 the choice
x = 1, y = i gives two SU classes. The first coordinate takes values
1, i, i, so the uniform value on each label is 22 + 44i.

The n rows of `weightFrame` sum to zero in the supplied rank n−1 lattice.
`coordinateWeights` selects the first weight in each cycle. A cycle of
length ℓ with coordinate z contributes z^D to the determinant, where
D = 1 − q + q² − ⋯ + (−q)^(ℓ−1). The product over all cycles is one.
Adding the same multiple of the vector of these D values to `character`
therefore preserves every θ value.

Each cyclic factor of the extending U torus has order (q+1)|D|. Its
D-th powers therefore have order q+1, which gives determinant surjectivity
onto the norm-one scalars for the shared label argument.

### Published SL₃ nonsplit comparisons

For `rootdatum('sl', 3)`, Weyl word `[0]` selects the rational torus of type
(2,1), in its original determinant-one lattice:

```text
t(b) = diag(b, b^q, N(b)^(-1)),   b ∈ F_(q²)×.
```

[Simpson–Frame](https://doi.org/10.4153/CJM-1973-049-7), Table 1a (printed
p.487), Table 1b (p.488), and §7 (p.493), use δ = +1, r = q−1, s = q+1
and t = q²+q+1. Take their admissible character subfamily `χ_rt^((q−1)v)`.
If σ generates F\_(q²)×, write ρ = σ^(q+1), ε = η^(q+1), and
βᵥ(σ) = η^((q−1)v). The corresponding torus character is
θᵥ(t(b)) = βᵥ(b). It is trivial on Fq× and has parameter v modulo q+1.
Retain the table's admissibility `(q+1) ∤ (q−1)v`; equivalently `2v ≠ 0`
modulo q+1. For odd q, this excludes both v = 0 and v = (q+1)/2.
The Weyl action identifies v with −v.

The library returns the signed Deligne–Lusztig character `R_T(θᵥ) = −χ_rt^((q−1)v)`.
Its degree is 1−q³, whereas the printed irreducible degree is
rt = (q−1)(q²+q+1) = q³−1. The split ranks are 2 for SL₃ and 1 for T;
[Oï, Corollary 8.5 and Theorem 9.13](https://masaooi.github.io/DL.pdf#page=63)
give the irreducibility qualification and this degree sign.

| Class | Semisimple eigenvalues  | Repeated-block unipotence | Class condition | Full torus expression | Printed `χ_rt` entry in this subfamily |
| ----- | ----------------------- | ------------------------- | --------------- | --------------------- | -------------------------------------- |
| C4ᵏ   | (a,a,a⁻²), a = ρᵏ       | Identity in GL₂           | a³ ≠ 1          | (1−q) θᵥ(t(a))        | q−1                                    |
| C5ᵏ   | (a,a,a⁻²), a = ρᵏ       | Regular in GL₂            | a³ ≠ 1          | θᵥ(t(a))              | −1                                     |
| C7ᵏ   | (b,b^q,N(b)⁻¹), b = σ⁻ᵏ | Identity in the torus     | b^q ≠ b         | θᵥ(t(b)) + θᵥ(t(b^q)) | −(η^((q−1)vk) + η^(q(q−1)vk))          |

The centralizer orders are q(q−1)²(q+1), q(q−1) and q²−1, respectively.
On C4/C5, θᵥ(t(a)) = 1 follows algebraically from a ∈ Fq×. On C7, the
source uses b = σ⁻ᵏ. The two formal character powers are therefore −1 and
−q; modulo q+1 they are q and 1, matching the unordered printed powers.
This phase reduction applies to character exponents alone. Every Green
coefficient remains an exact polynomial in q.

The full theta chart keeps both coordinates `(b,N(b)⁻¹)` before applying the
subfamily. Its original SL presentation has relation rows (−1,q), (q,−1)
and argument weights (1,0), (−1,−1). Thus the first generator is primitive
of order q²−1 and the determinant-twist vector is (q+1,1).
The full chart distinguishes b^q from b⁻¹ until N(b) = 1 is imposed,
even though βᵥ has the same value on them. The exact tests compare both coordinates first,
then apply the printed character restriction.

```ts
import { rootdatum, specialLinearClassTypes } from 'tschevie';

const catalog = specialLinearClassTypes(rootdatum('sl', 3), { scope: 'all' });
for (const partition of [[1, 1], [2]]) {
  const formula = catalog.expression(
    [0],
    [
      { degree: 1, partition: [1] },
      { degree: 1, partition },
    ],
  );
  console.log(formula.terms[0].coefficient.coefficients.map(String).join(', '));
}
```

```text
1, -1
1
```

Here the catalog marks the repeated eigenvalue x₂ and the singleton x₁;
align x₂ = a and x₁ = a⁻². For C7 the marking is x₂ = b and
x₁ = N(b)⁻¹. The catalog retains the class inequalities and determinant
condition separately from the expression and from `classExists(q)`.
The comparison covers the stated admissible subfamily; a general `χ_rt` index
requires its own source-generator calibration.

#### Frobenius-fixed elliptic character

For the elliptic word `[0,1]`, the norm-one torus has order N = q²+q+1.
When q ≡ 1 modulo 3, choose the nontrivial character of exponent N/3 on
its generator h. The source convention is h = τ in Table 1a's C8 class,
with eigenvalues hᵏ, h^(qk), h^(q²k). Section 7 gives γ = γ₁^(q−1), a
primitive N-th character root and prints ω³ = 1. The fixture fixes the
primitive-root alignment by θ(h) = ω = γ^(N/3).

The public regular SL catalog returns three distinct points, with coefficient
one on each: θ(hᵏ) + θ(h^(qk)) + θ(h^(q²k)). Frobenius fixes this θ, so
the expression becomes **3 θ(hᵏ)**. This preserves the multiplicity of
three even though the character values coincide. The norm-one and regularity
conditions remain class conditions; q ≡ 1 modulo 3 qualifies this choice
of character.

In Table 1b, printed p.488, use the **unprimed** column labelled
`χ_(r²s')^(u)`, with u = 0,1,2. Its C8 entry is δ ωᵏ on each constituent,
independent of u. Here δ = +1 and d = 3, so the three entries sum to
3 ωᵏ, matching the positive Deligne–Lusztig sum. The test verifies the
full argument trees first and proves the fixed-character relation over the
indeterminate m with q = 3m+1, N/3 = 3m²+3m+1. It chooses neither a
numerical field size nor a value of θ and uses no ordinary-character API.

### Published SU₃ Borel comparisons

For `rootdatum('su', 3)`, the empty Weyl word gives the rational Borel torus

```text
t(a) = diag(a, a^(q−1), a^(−q)),   a ∈ F_(q²)×.
```

Its character αᵛ has period q²−1. The relative Weyl action sends a to a^(−q)
and v to −qv. [Hoyer–Nebe, equations (3)–(4) and Proposition 4.6](https://www.math.rwth-aachen.de/~Gabriele.Nebe/papers/ODSL3SU3.pdf#page=7)
identify this Borel induction with the generic character family used in
[Simpson–Frame, Table 1b](https://doi.org/10.4153/CJM-1973-049-7).
The following comparisons retain q and the torus character formally.

Simpson–Frame write SU(3,q²) for the group here denoted SU₃(q): q is the
fixed-field size. Set their δ = −1, r = q+1 and s = q−1. Hoyer–Nebe's τ is
Simpson–Frame's σ, a primitive element of F\_(q²)×. With α(σ) = η, their
norm-one generators are ρ = σˢ and ε = ηˢ. Simpson–Frame's own τ has order
q²−q+1 and plays no role in this Borel chart.

Table 1a (printed p.487) supplies the classes; Table 1b (p.488), column χ_rt^(u),
supplies these character values. We write that character parameter as v below,
keeping it separate from Hoyer–Nebe's subfamily index u. Section 7 (p.493) fixes
the generators.

| Class | Semisimple eigenvalues     | Repeated-block unipotence | Eigenvalue condition | Borel-torus formula           |
| ----- | -------------------------- | ------------------------- | -------------------- | ----------------------------- |
| C4ᵏ   | (a,a,a⁻²), a = ρᵏ          | Identity in U₂            | a³ ≠ 1               | (q+1) θᵥ(t(a)) = (q+1) ε^(kv) |
| C5ᵏ   | (a,a,a⁻²), a = ρᵏ          | Regular in U₂             | a³ ≠ 1               | θᵥ(t(a)) = ε^(kv)             |
| C7ᵏ   | (a,a^(q−1),a^(−q)), a = σᵏ | Identity in the torus     | a^(q+1) ≠ 1          | θᵥ(t(a)) + θᵥ(t(a^(−q)))      |

The corresponding SU centralizer orders are q(q+1)²(q−1), q(q+1) and q²−1.
C7 calibrates the full q²−1 generator and the inverse-q transport, beyond
the norm-one subgroup sampled by C4 and C5.

This TypeScript example constructs the repeated-eigenvalue pair before
selecting q, eigenvalues or a character:

```ts
import { rootdatum, specialUnitaryClassTypes } from 'tschevie';

const catalog = specialUnitaryClassTypes(rootdatum('su', 3), { scope: 'all' });
for (const partition of [[1, 1], [2]]) {
  const f = catalog.expression([], {
    primary: [
      { degree: 1, partition: [1] },
      { degree: 1, partition },
    ],
  });
  console.log(f.terms[0].coefficient.coefficients.map(String).join(', '));
  console.log(
    f.terms[0].theta.argument
      .map((argument) => {
        if (argument.kind !== 'eigenvalue') {
          throw new Error('Expected the two marked primary eigenvalues');
        }
        return argument.name;
      })
      .join(', '),
  );
}
```

```text
1, 1
x2, x1
1
x2, x1
```

These are ascending q coefficients, with valuation zero. The determinant
equation is x₁x₂² = 1; align x₂ = a and x₁ = a⁻² to obtain C4 and C5.
The typed inequality x₂ ≠ x₁ becomes a³ ≠ 1. `classExists(q)` concerns
profile availability, while these eigenvalue conditions select a class
within the profile.

The two displayed theta coordinates use the first and second natural weights
λ₁, λ₂ in the original SU lattice. Their presentation has relation rows
(q−1,q) and (0,−q−1). Their sum gives λ₂ = (q−1)λ₁, and the combination
(q+1)row₁ + q row₂ gives (q²−1)λ₁ = 0. Thus λ₁ is a full cyclic generator;
the extending character exponents (v,0) realize αᵛ. Adding a multiple of
the determinant-twist vector (1−q,1) preserves every theta argument.

For the irreducible identification with χ_rt^(v), retain Simpson–Frame's
admissibility q−1 ∤ v, with v modulo q²−1 and v ∼ −qv. Hoyer–Nebe
Proposition 4.6(b) selects the real subfamily v = (q+1)u. Its printed
range 1 ≤ u < q+1 includes Weyl-fixed parameters, so apply the admissibility
condition as well: for instance u = q−1 gives v = q²−1 and the reducible
trivial Borel induction 1+St from Proposition 4.6(a). For admissible members,
C4/C5's norm-one relation forces αᵛ(a) = 1 algebraically. The tests first
retain the full generic θᵥ, then check this reduction separately.

All these comparisons use SU₃ itself. If d = gcd(3,q+1), αᵛ is central-trivial
exactly when d divides v; those characters descend to the finite group
PSU₃(q) = SU₃(q)/Z(SU₃(q)). The rational points of the adjoint algebraic
datum `rootdatum('psu', 3)` give PGU₃(q), which also contains the diagonal
outer cosets when d > 1. These tables retain the original SU lattice and
its class labels.

## Regular even orthogonal class families

For odd q, `evenOrthogonalClassTypes(G)` takes the vector datum
`rootdatum('so', 2*n)` or its nonsplit form `rootdatum('so-', 2*n)` for n ≥ 2.
The rank-one forms SO₂⁺ and SO₂⁻ use `rootdatum('gl', 1)` and `rootdatum('u', 1)`.
Use `classTypes` for a lazy sequence of profiles or `classInfo` for one choice.

In SO₄⁺ a positive two-cycle has two torus classes. The same trace
polynomial gives two SO classes that fuse in O. Each orientation meets
one of the two tori. The example counts the formal θ arguments on each.

```js
import { rootdatum, evenOrthogonalClassTypes, deligneLusztigExpression } from 'tschevie';

const G = rootdatum('so', 4);
const catalog = evenOrthogonalClassTypes(G);
const even = catalog.classInfo({
  primary: [{ degree: 2, sign: 1 }],
  plusOne: 'absent',
  minusOne: 'absent',
  orientation: 'even',
});
const odd = catalog.classInfo({ ...even.profile, orientation: 'odd' });
console.log(even.name === odd.name, even.orthogonalName === odd.orthogonalName);
for (const info of [even, odd]) {
  const first = deligneLusztigExpression(G, [0], info.parameter);
  const second = deligneLusztigExpression(G, [1], info.parameter);
  console.log(info.profile.orientation, first.terms.length, second.terms.length);
}
console.log(catalog.classCount(3).toString());
```

```text
false true
even 0 4
odd 4 0
6
```

Each `primary` entry selects a distinct degree-d trace orbit y = x + 1/x
away from ±2. A positive sign gives x in the degree-d field, a negative
sign gives x with x^(qᵈ) = 1/x. Each of `plusOne` and `minusOne` is
`'absent'`, `'split'` or `'nonsplit'`. A present plane contributes one
to the rank. The product of primary and plane signs must be +1 in SO⁺
and −1 in SO⁻. The connected centralizer has a factor of order qᵈ − sign
for each primary and q − sign for each plane.

- With neither plane, mark each orbit by x and take x, x^q, …, x^(q^(d−1))
  as its reference list in `catalog.weightFrame`. The SO label records
  whether the number of entries replaced by reciprocals is even or odd.
  Replacing the mark by its reciprocal changes this parity for odd d.
  Moving the mark forward by one Frobenius step changes it for a negative
  cycle. Adjust the orientation accordingly to describe the same class.
- With either plane, use `'unique'`. An inversion on a plane fixes the
  eigenvalues and absorbs an orientation change. With both planes,
  simultaneous inversion gives a second rational centralizer component.
  Each matching point then has coefficient two.

The polynomial `classMultiplicity` counts SO classes for **one** label.
`conditions` records the available trace pools. `specialize(q)` lists
the families present at q, independently of the chosen torus. The count
and fusion rules follow [Fulman and Guralnick, §5.1](https://arxiv.org/pdf/1209.3345#page=10).

## Even orthogonal Jordan families

For either vector form at odd q, select `{ scope: 'semisimple' }` to include
repeated eigenvalues or `{ scope: 'all' }` to include every unipotent part.
Call `catalog.expression(word, profile)` to compute a Green sum and keep
the class record alongside it. If you already have a record, pass
`entry.parameter` to `deligneLusztigExpression(G, word, entry.parameter)`
with the original group or coset.

In split SO₈ take two hyperbolic four-spaces with eigenvalues +1 and −1.
On each space the partition (2,2) has two connected SO₄ labels. An element
of the semisimple centralizer can reverse both orientations together.
The four connected tuples therefore give two SO₈ classes. Here is the
class with opposite orientations.

```js
import { rootdatum, evenOrthogonalClassTypes } from 'tschevie';

const catalog = evenOrthogonalClassTypes(rootdatum('so', 8), { scope: 'all' });
const info = catalog.classInfo({
  primary: [],
  plusOne: { rank: 2, form: 'split', unipotentLabel: '11,2' },
  minusOne: { rank: 2, form: 'split', unipotentLabel: '2,11' },
});
console.log(info.profile.orientation);
for (const pair of info.connectedLabels) {
  console.log(pair.plusOne, pair.minusOne);
}
const formula = catalog.expression([1, 3], info.profile);
console.log(formula.terms.map((term) => term.coefficient.toString()).join(', '));
console.log(formula.terms.length, formula.classExists(3));
console.log(formula.specialize({ fieldSize: 3, eigenvalues: {} }).value.toString());
```

```text
odd
11,2 2,11
2,11 11,2
-2q^2 + 2, -2q^2 + 2
2 true
-32
```

The word `[1, 3]` gives two positive two-cycles. At each of the two
points (1, −1) and (−1, 1), opposite orientations give the coefficient
`(1+q)(1−q) + (1−q)(1+q) = 2(1−q²)`. Reversing both labels preserves
the result. Reversing just one gives `(1+q)² + (1−q)² = 2(1+q²)`.
The other fork word `[0, 3]` interchanges these coefficients. At q = 3
the character `[1, 0]` cancels the two terms in either case.

For SO₈⁻, keep the split +1 block and take `minusOne: { rank: 2, form:
'nonsplit' }` with identity unipotence. Word `[3]` gives one point
(−1, −1, 1) with coefficient `2(1+q²)`. Word `[1, 2, 3]` misses this
class, so its terms are empty even though `classExists(3)` is true.
Choosing two split blocks here contradicts the ambient Witt form and
raises a `RangeError`.

- Use one `{ degree, sign, partition }` in `primary` per distinct trace
  orbit away from ±2. Each copy of a negative cycle reverses the Witt sign,
  so its contribution is (−1) raised to the sum of the parts. Multiply
  those signs by the signs of the two occupied spaces to get the ambient form.
- Omit an absent eigenspace. For each occupied space give half its
  dimension as `rank`, the Witt `form` and a connected SO label. Omitting
  `unipotentLabel` selects the identity. Use `info.connectedLabels` for the
  joint tuples and `info.profile` to look up the same SO family again.
- One `orthogonalName` gives two SO names exactly when neither ±1 partition
  has an odd part. An absent space counts as empty. With both absent,
  supply `orientation: 'even'` or `'odd'` in the marked weight frame.
  Otherwise the connected labels determine the orientation. An odd part
  on either space gives `'unique'`.

Each record counts one SO family. The polynomial `centralizerOrderPolynomial`
includes the rational components stabilizing its connected tuple.
The splitting rule and total class counts follow
[Fulman–Guralnick, Lemma 3.15 and Theorem 3.16](https://arxiv.org/pdf/0902.2238#page=20).

## Regular odd orthogonal class families

For split SO(2n+1) over odd fields, `oddOrthogonalClassTypes(G)` describes the
regular semisimple classes. Use `classTypes` to iterate profiles lazily or
`classInfo` to choose one. Each profile supplies a parameter for the symbolic
evaluator, a polynomial counting its classes and exact centralizer orders.

The +1 eigenspace must be a line. A larger one contains another pair of
+1 eigenvalues, so a short root takes value 1. A single −1 plane
is allowed since the corresponding short root takes value −1.
A second −1 pair would make a long root take value 1. Set `minusOne` to
`'absent'`, `'split'` for a hyperbolic plane, or `'nonsplit'` for an
anisotropic plane. The two planes have the same eigenvalues and different
rational torus types.

Here the nonsplit plane matches the negative one-cycle in the first torus
coordinate. Inversion on that plane contributes a second transport to each
of the two points (−1, x₁) and (−1, x₁⁻¹). The split torus misses this class.

```js
import { rootdatum, oddOrthogonalClassTypes, deligneLusztigExpression, Rational } from 'tschevie';

const G = rootdatum('so', 5);
const catalog = oddOrthogonalClassTypes(G);
const info = catalog.classInfo({
  primary: [{ degree: 1, sign: 1 }],
  minusOne: 'nonsplit',
});
const formula = deligneLusztigExpression(G, [0], info.parameter);
console.log(formula.terms.map((term) => term.coefficient.toString()).join(', '));
console.log(deligneLusztigExpression(G, [], info.parameter).terms.length);
console.log(catalog.classCount(5).toString(), info.classMultiplicity.evaluate(5).toString());
const value = formula.specialize({
  fieldSize: 5,
  eigenvalues: { x1: new Rational(1, 4) },
  character: [1, 0],
});
console.log(value.value.toString());
```

```text
2, 2
0
19 1
-4
```

Each `primary` entry selects a distinct irreducible trace orbit y = x + 1/x away
from ±2. Degree d records the Frobenius orbit length of y. Sign +1 means that
x² − yx + 1 splits over the degree-d field. Sign −1 gives a norm-one pair
in its quadratic extension. Degrees sum to n, counting a −1 plane as one.
The corresponding connected torus factors have orders qᵈ − sign, including
q − 1 or q + 1 for a split or nonsplit plane. The full centralizer has two
components exactly when a −1 plane occurs.

`info.conditions` records the characteristic and how many distinct traces
each pool must supply. `catalog.specialize(q)` keeps the profiles with positive
multiplicity. The formula checks its eigenvalue conditions even for an empty
torus intersection. The class counts follow
[Fulman and Guralnick, Section 5.1](https://arxiv.org/pdf/1209.3345#page=10).
The tests sum the profile polynomials through rank eight and compare every
coefficient with Theorem 5.6(1).

## Odd orthogonal Jordan families

For split SO(2n+1) in odd characteristic, select the scope when you construct
the catalog. The default [regular catalog](#regular-odd-orthogonal-class-families)
keeps its short input format. Use `{ scope: 'semisimple' }` for all semisimple
classes, including repeated eigenvalues, or `{ scope: 'all' }` for all Jordan
classes. Both accept the following profile format.

- `primary` has one entry per distinct trace orbit away from ±2. A partition
  of m adds md to the rank and selects a unipotent class in GLₘ(qᵈ) for sign
  +1 or Uₘ(qᵈ) for sign −1. Identity unipotence uses m parts of size one.
- `plusOne` of rank r specifies a (2r+1)-space. Rank zero gives the forced
  line. The other blocks determine its discriminant relative to the ambient
  form. Each unitary copy and each nonsplit −1 space reverses this sign.
- `minusOne` of rank s specifies a 2s-space with form `'split'` or `'nonsplit'`.
  Omit it when −1 is absent. The sign product of the torus cycles assigned
  to this space must equal its Witt sign.

Both orthogonal blocks accept a [connected label](#from-a-class-label-to-a-formula)
from `unipotentClasses(G).rationalClassNames` for the corresponding factor.
Omission selects the identity. The record retains the vector partition and
connected labels even when a low-rank isomorphism gives the group type-A names.

Use `catalog.expression(word, profile)` for either Jordan scope. The
zero-based Weyl word specifies the torus in the catalog's root frame.
The result combines `deligneLusztigExpression` with the canonical record
`formula.classInfo`. An entry from `catalog.classTypes` supplies `entry.profile`.

Here the −1 space is split of dimension four. Its vector partition (2,2) has
two connected labels. A determinant −1 isometry interchanges them. Pairing
that isometry with −I on the odd +1 space preserves the total determinant
and fixes every +1 label. Either orientation therefore selects the same
mixed class.

```js
import { rootdatum, oddOrthogonalClassTypes } from 'tschevie';

const G = rootdatum('so', 7);
const catalog = oddOrthogonalClassTypes(G, { scope: 'all' });
const formula = catalog.expression([0, 2], {
  primary: [],
  plusOne: { rank: 1, unipotentLabel: '11' },
  minusOne: { rank: 2, form: 'split', unipotentLabel: '2,11' },
});
const info = formula.classInfo;
console.log(info.minusOne?.labels.join(' / '));
console.log(info.componentGroupOrder.toString(), info.componentStabilizerOrder.toString());
console.log(formula.terms[0].coefficient.toString());
console.log(catalog.classCount(3).toString());
```

```text
11,2 / 2,11
2 1
-2q + 2
98
```

The semisimple centralizer has two components whenever −1 occurs. The
component stabilizer has order one for a fused very-even pair and two for
the other −1 labels. `connectedOrderPolynomial` gives the rational order of
the connected semisimple centralizer. `centralizerOrderPolynomial` uses
the stabilizer and the unipotent centralizer orders for the full element.
Both component transports still contribute to the Green sum.

`classMultiplicity` counts the available trace choices subject to
`conditions`. Specializing the catalog keeps realizable classes even if
the chosen torus misses them. The tests check the orthogonal fusion rule of
[Gonshaw, Liebeck and O’Brien, Proposition 2.4](https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf#page=6)
and compare total counts with the generating function in
[Fulman and Guralnick, proof of Theorem 3.17](https://arxiv.org/pdf/0902.2238#page=23).

### Existence and vanishing in SO₅

For a split reciprocal pair x, x⁻¹ away from ±1 there are (q − 3)/2
choices of trace. `classExists(q)` checks the supply of traces before you
choose any eigenvalues. Over F₅ the family exists, but the positive
two-cycle `[1]` misses it. The torus `[0]` meets the semisimple class at
two points. Regular unipotence in the +1 space gives coefficient one at
each point, so the sum is θ(1,x) + θ(1,x⁻¹). These terms cancel for the
character below.

```js
import { rootdatum, oddOrthogonalClassTypes, Rational } from 'tschevie';

const catalog = oddOrthogonalClassTypes(rootdatum('so', 5), { scope: 'all' });
const { profile } = catalog.classInfo({
  primary: [{ degree: 1, sign: 1, partition: [1] }],
  plusOne: { rank: 1, unipotentLabel: '2' },
});
const hit = catalog.expression([0], profile);
const miss = catalog.expression([1], profile);
console.log(hit.classExists(3), hit.classExists(5));
console.log(miss.classExists(5), miss.terms.length);
const value = hit.specialize({
  fieldSize: 5,
  eigenvalues: { x1: new Rational(1, 4) },
  character: [0, 1],
});
console.log(value.terms.length, value.value.toString());
```

```text
false true
true 0
2 0
```

`formula.classInfo.conditions` records the field and trace capacities.
`formula.conditions` constrains the eigenvalues themselves. Specialization
checks the assignment even when `terms` is empty.

### Literature-derived SO₅ comparison

An independent orthogonal comparison uses Breeding's
[Table 9, D2/D5](https://arxiv.org/pdf/1104.0705v2#page=23) through the
algebraic vector representation in [Zinoviev, I.2, equation (3) and
Lemma 1.2](https://arxiv.org/pdf/0711.3849v1#page=9). This is a derived
SO₅ formula from published symplectic entries. The full GSp₄ scalar
quotient realizes the full SO₅ group of rational points in odd characteristic.

For the source diagonal (A,B,m/B,m/A), Zinoviev's ordered vector weights
are (AB/m,B/A,1,A/B,m/(AB)). Write X=AB/m and Y=B/A. The test certifies
the actual integral pullback in the public native lattices:

```text
P = [ 1 -1 -1 ]       scalar cocharacter = (2,1,1).
    [ 0  1 -1 ]
```

Its rows annihilate the scalars, a unit minor proves primitiveness, and
all paired roots and coroots match. The total torus action satisfies
`P F_GSp = diag(-1,1) P`: the source positive two-cycle `[0,1,0]`
becomes SO₅ word `[0]`, with a negative singleton followed by a positive
singleton. On source torus coordinates (z,m), the target coordinates are
(z/z^q,m/N(z)). Thus a formal SO₅ character ψ(X)χ(Y) pulls back to

```text
Λ(z)σ(m),     Λ(z) = ψ(z/z^q) χ(N(z))^(-1),     σ(m) = χ(m).
```

This character is trivial on scalar matrices. The source's cuspidal
domain Λ^q≠Λ becomes ψ²≠1; χ remains arbitrary. Scalar lifts contribute
through the quotient once. The connected scalar kernel leaves the flag
varieties unchanged, so inflation preserves the Deligne–Lusztig normalization.
Both groups have signed degree 1−q⁴ for these tori, also checked independently
using the [Deligne–Lusztig degree formula](https://masaooi.github.io/DL.pdf#page=63).

In Breeding's notation, a=γ^kϑ^i, μ=N(a), and x=a/a^q. His ranges give
N(x)=1 and x≠±1. D2 maps to spectrum (x,1,1,1,x⁻¹). D5 has the same
semisimple part and regular unipotence on the +1 three-space:
`Sym²(J₂)` has partition [3] in every odd characteristic. The matching
class profiles in the public catalog are:

| Source class | Primary profile                       | +1 block                        |
| ------------ | ------------------------------------- | ------------------------------- |
| D2           | `degree: 1, sign: -1, partition: [1]` | `rank: 1, unipotentLabel: '11'` |
| D5           | The same negative primary             | `rank: 1, unipotentLabel: '2'`  |

Their full rational centralizer orders are q(q−1)(q+1)² and q(q+1),
respectively, obtained from Table 1 by dividing the source orders by q−1.
For `catalog.expression([0], profile)`, the literal independent expectations are

```text
D2 image: (q+1) [θ(x,1) + θ(x⁻¹,1)]
D5 image:         θ(x,1) + θ(x⁻¹,1).
```

The arguments use the ordered fields F\_(q²), Fq and retain the norm-one
constraint. Their exact Green coefficients and the class labels are checked
before choosing q or a character. `test/fixtures/SO5Literature.ts` stores
the source alignment and literal values; the verifier uses the SO₅ public
catalog directly. The same checks run against a fresh installed package.

## Q-free symplectic primary catalogs

`symplecticClassTypes(G, options)` covers split Sp₂ₙ and GSp₂ₙ in characteristic
two and odd characteristic in their certified defining lattices. It follows
the primary-type model of GL's `classTypes`: each record groups actual classes with one collection of
Jordan decorations. Its `classTypes` property is a fresh lazy iterable; `classInfo`
queries one profile, and `specialize(q)` filters by exact multiplicity while
keeping eigenvalues formal.

This profile produces the [same Sp₄ formula](#start-with-a-supplied-class) with the catalog's eigenvalue name `x1`.

```js
import { rootdatum, symplecticClassTypes, deligneLusztigExpression } from 'tschevie';

const catalog = symplecticClassTypes(rootdatum('sp', 4));
const info = catalog.classInfo({
  primary: [{ degree: 1, sign: -1, partition: [1, 1] }],
  selfDual: [],
});
const formula = deligneLusztigExpression(catalog.group, [1], info.parameter);
console.log(info.classMultiplicity.toString());
console.log(info.parameter.cycles[0].element.field.degree);
console.log(formula.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(info.classMultiplicity.evaluate(3).toString());
```

```text
(q - 1)/2
2
q + 1; q + 1
1
```

Here `degree` is the Frobenius degree of the trace y=x+μ/x. The sign records
whether x²−yx+μ splits over F\_(q^degree): +1 gives GL and −1 gives a unitary
centralizer block. `partition` gives its Jordan sizes. Repeated primary entries
denote distinct trace polynomials, including when their partitions agree.
`traceOrbits` records the additive keys as two summands `[x, μ/x]`, parallel to
`parameter.cycles`; θ coordinates remain multiplicative expressions.

The multiplicity counts distinct polynomial choices from each signed degree
pool by a falling factorial, divided by factorials of identical decorations.
`info.conditions` records the chosen characteristic branch, the multiplier square class and
required pool capacities. The evaluator adds the exact eigenvalue-orbit
separation conditions. Keep both condition lists with the formula: class
existence, torus nonintersection and cancellation of nonempty θ sums are
separate questions.

### Inspect mixed-class metadata

A consumer can read Jordan data and rational labels directly from the class
record. `profile.primary` pairs each trace degree and sign with its partition;
`parameter.cycles` adds the formal eigenvalue and its field/norm constraints.
`selfDualClasses` records each rooted symplectic factor's partition, return
field degree and geometric/component indices. Treat `name` and
`unipotentLabel` as opaque identifiers.

For example, these GSp₈ families have a repeated norm-pair eigenvalue and the
same Jordan partitions on the two self-dual factors. Their relative rational
labels differ. The two tuples in each `selfDualUnipotentOrbit` are identified
by the single common similitude; the two displayed families remain distinct.

```ts
import { rootdatum, symplecticClassTypes, deligneLusztigCharacter } from 'tschevie';

const catalog = symplecticClassTypes(rootdatum('csp', 8));
for (const label of ['2(11)', '2(2)']) {
  const entry = catalog.classInfo({
    primary: [{ degree: 1, sign: -1, partition: [2] }],
    selfDual: [
      { root: 'plus', rank: 1, unipotentLabel: '2(11)' },
      { root: 'minus', rank: 1, unipotentLabel: label },
    ],
  });
  const [primary] = entry.parameter.cycles;
  console.log(
    primary.element.field.degree,
    primary.multiplicity,
    primary.element.constraints[0].kind,
  );
  console.log(
    JSON.stringify(
      entry.selfDualClasses.map((block) => ({
        partition: block.partition,
        component: block.componentRepresentative,
      })),
    ),
  );
}
const gl = deligneLusztigCharacter(rootdatum('gl', 6)).classInfo([
  { degree: 1, partition: [2] },
  { degree: 2, partition: [2] },
]);
console.log(JSON.stringify(gl.parameter));
```

```text
2 2 norm
[{"partition":[2],"component":0},{"partition":[2],"component":0}]
2 2 norm
[{"partition":[2],"component":0},{"partition":[2],"component":1}]
[{"degree":1,"partition":[2]},{"degree":2,"partition":[2]}]
```

The GSp domain records odd characteristic, a square multiplier μ with the
catalog's chosen root ρ²=μ, and enough distinct trace orbits. Its primary
variable has N\_(q²/q)(x₁)=μ; the self-dual eigenvalues are ρ and −ρ. Read these
relations from `conditions`, `parameter` and `traceOrbits`. Each family's
`classMultiplicity` is (q−1)/2 on that domain. The GL primary entries specify
distinct nonzero irreducible orbits, with exact Frobenius degrees one and two;
their repeated Jordan sizes are already structured arrays. Its availability
condition is positivity of the exact count q(q−1)²/2. These records choose
neither q nor concrete eigenvalues, and reading them builds no Green/value
tables. A consumer can use them as input to its own presentation.

`projectiveSymplecticClassTypes` supplies the [regular and mixed PGSp catalogs](projective-symplectic-classes.md)
from the adjoint PSp root datum. It retains both odd-characteristic multiplier
square classes and the common scalar stabilizer. Its `lift` metadata refers
explicitly to the covering GSp group. In either scope, use
`catalog.expression(word, profile)` for a formula in the original adjoint torus
lattice. The [PGSp example](projective-symplectic-classes.md#regular-character-formulas)
shows a nonsquare multiplier and a scalar-stabilized lift, where projected
contributions combine without an extra scalar factor. The
[mixed workflow](projective-symplectic-classes.md#mixed-character-formulas) retains
rational Sp labels and the Jordan-preserving scalar subgroup. Its
[marked-class operation](projective-symplectic-classes.md#mark-a-mixed-class)
resolves exact phases and connected Frobenius at a chosen field size while
retaining the q-free parameter for formula reuse.

GSp counts refer to **one fixed multiplier**. The default characteristic
branch is odd (`characteristic: 0`), with a formal square multiplier; select
`nonsquare` explicitly for its other branch:

```js
import { rootdatum, symplecticClassTypes } from 'tschevie';

const G = rootdatum('csp', 6);
const square = symplecticClassTypes(G);
const nonsquare = symplecticClassTypes(G, { multiplierSquareClass: 'nonsquare' });
for (const q of [3, 5]) {
  console.log(square.classCount(q).toString(), nonsquare.classCount(q).toString());
}
```

```text
93 45
257 165
```

In odd characteristic the catalog fixes one square root ρ of μ for all profiles.
Square multipliers have distinct `plus` and `minus` roots ρ and −ρ in F_q.
Changing the chosen orientation permutes profiles. A nonsquare multiplier gives one `exchanged`
orbit over F\_(q²); a rank-r block contributes 2r to the defining rank and
returns the Sp₂r(q²) labels. Self-dual entries specify `root`, `rank` and
`unipotentLabel`. `selfDualClasses` exposes the exact Jordan partition,
geometric/component indices, return degree and similitude partner.

GSp takes the **one simultaneous** nonsquare-similitude action on all fixed
blocks. `selfDualUnipotentOrbit` retains every tuple representative. In
particular, two regular Sp₂ factors retain the equal-sign and opposite-sign
orbits as distinct classes. Over the quadratic return field the action is
trivial. These operations reuse the symbolic evaluator's existing Sp labels
and joint descent.

### Characteristic two

Select `characteristic: 2` to use the unique square root ρ of μ in F_q. Its
self-dual block has `root: 'unique'` and an exact characteristic-two Sp label.
The same rational labels apply to Sp and GSp at a fixed multiplier: every
similitude multiplier is a square, so the simultaneous action fixes them.

```js
import { rootdatum, symplecticClassTypes, deligneLusztigExpression } from 'tschevie';

const catalog = symplecticClassTypes(rootdatum('csp', 4), { characteristic: 2 });
const info = catalog.classInfo({
  primary: [],
  selfDual: [{ root: 'unique', rank: 2, unipotentLabel: '4(11)' }],
});
const formula = deligneLusztigExpression(catalog.group, [], info.parameter);
console.log(formula.terms[0].coefficient.toString());
console.log(catalog.classCount(4).toString());
```

```text
1
27
```

The formula retains formal μ and ρ, the relation ρ²=μ, and the characteristic
condition. Constructing it chooses neither q nor a concrete multiplier. The
`classInfo` record carries finite-pool existence conditions independently of
torus nonintersection or character cancellation. Numeric `specialize(q)` and
`classCount(q)` then require q to be a power of two. Counts for the whole GSp
group multiply the fixed-multiplier count by q−1.

### Trace-pool calculation and verification

The primary classification follows
[Taylor's conformal symplectic classification](https://www.maths.usyd.edu.au/u/don/code/Magma/CSpConjugacy.pdf).
In odd characteristic, for e dividing d, let z_e be 2 if μ is square in
F\_(q^e), and 0 otherwise.
If d/e is odd, the numbers of y in that subfield with positive/negative
quadratic discriminant are `(q^e-z_e-1)/2` and `(q^e-z_e+1)/2`. If d/e is
even, all `q^e-z_e` nonzero discriminants become squares in F\_(q^d).
Möbius inversion removes proper subfields; division by d counts trace
Frobenius orbits. The reciprocal identification is already present in y.

Tests compare every coefficient of the resulting rational polynomials,
including the lowest degree-three exponent, with committed exact expectations. A
separate small-field oracle factors trace polynomials and tests the quadratic
in each quotient field. Signed-partition enumeration and a Burnside average
for the common action independently check full counts, including the rank-three
controls above and ranks four/five. The iterator's rank-twenty prefix is checked
with field selection and Green/value-data construction blocked.

In characteristic two, exclude y=0. The Artin–Schreier trace of μ/y² gives
`(q^e−2)/2` positive and `q^e/2` negative values for an odd extension index;
an even index makes all `q^e−1` values positive. Apply the same Möbius inversion
and division by d. Tests compare full class-count polynomials through rank six
with [Fulman–Guralnick, Theorem 3.13(1)](https://arxiv.org/pdf/0902.2238v1#page=17),
independently extract the trace pools over F₂, and check Sp₂(2) ≅ S₃ and
Sp₄(2) ≅ S₆. Every ordinary Green coefficient at ranks two and three is replayed
from the committed Chevie.jl fixtures through the catalog's symbolic parameters.

| Scope                               | Support                                                                                                            | Further layers                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Primary profiles and multiplicities | Arbitrary-rank split Sp/GSp in characteristic two and odd characteristic; identity cosets and transported lattices | Other isogenies and ambient twists                                                         |
| Class parameters                    | GL/unitary Jordan blocks; fixed/exchanged odd blocks or the unique characteristic-two block; exact rational labels | Concrete finite-field eigenvalues, matrix representatives and individual class enumeration |
| Cardinalities                       | Exact conditional number of classes per profile                                                                    | Class sizes and full centralizer orders                                                    |

## Choose the class parameters

| Workflow                                                   | Parameter                                | Guide section                                                        |
| ---------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------- |
| Full Uₙ, arbitrary Jordan types                            | `entry.profile` for `catalog.expression` | [Unitary orbits and torus cycles](#full-unitary-torus-sums)          |
| Split SLₙ, arbitrary Jordan types                          | `entry.profile` for `catalog.expression` | [Norm products and relative labels](#special-linear-torus-sums)      |
| SUₙ, arbitrary Jordan types                                | `entry.profile` for `catalog.expression` | [Determinant and relative labels](#special-unitary-torus-sums)       |
| Split GLₙ, arbitrary Jordan types                          | Array of named primary factors           | [GL primary parameters](#gl-primary-parameters)                      |
| Split Sp₂ₙ/GSp₂ₙ, regular semisimple classes               | `stratum:'regular-cycles'`               | [Signed cycles](#regular-symplectic-signed-cycles)                   |
| Split Sp₂ₙ/GSp₂ₙ, repeated non-self-dual eigenvalue orbits | `stratum:'semisimple-cycles'`            | [Repeated cycles](#repeated-non-self-dual-symplectic-cycles)         |
| Split Sp₂ₙ/GSp₂ₙ, self-dual symplectic blocks              | `stratum:'semisimple-cycles'`            | [Symplectic blocks](#self-dual-symplectic-blocks)                    |
| Split SO(2n+1), regular semisimple                         | `entry.parameter`                        | [Odd SO planes](#regular-odd-orthogonal-class-families)              |
| Split SO(2n+1), semisimple or mixed                        | `entry.profile` for `catalog.expression` | [Jordan profiles](#odd-orthogonal-jordan-families)                   |
| Split and nonsplit SO(2n), regular semisimple              | `entry.parameter`                        | [Even SO orientations](#regular-even-orthogonal-class-families)      |
| Split and nonsplit SO(2n), semisimple or mixed             | `entry.profile` for `catalog.expression` | [Jordan profiles and orientations](#even-orthogonal-jordan-families) |
| Sp₄/GSp₄, repeated eigenvalues and mixed classes           | Named rank-two stratum                   | [Rank-two charts](symbolic-symplectic.md)                            |

The [coverage inventory](coverage.md) records supported lattices, Frobenius
actions and remaining certification gaps. The following sections explain the
parameter conventions used by the same input-to-formula workflow.

## GL primary parameters

`deligneLusztigExpression(G, word, parameter)` constructs a formula before a
field, eigenvalues or torus character is chosen. For GLₙ, each primary parameter is
`{ eigenvalue, degree, partition }`: a named representative of a nonzero
Frobenius orbit, its exact orbit length, and its Jordan block sizes. The total
`sum(degree * sum(partition))` is the natural dimension. Names distinguish
orbits even when their degrees and partitions agree.

Each `terms` entry is `coefficient * theta(argument)`. Its coefficient is an
exact integer `LaurentPolynomial` in q. The formal argument has one coordinate
per entry of `torusCycles`, whose lengths are `torusDegrees`. Coordinates are
structured `eigenvalue` and `frobenius` nodes; F(x) denotes x^q. A degree-d
parameter used in a length-l torus coordinate uses the natural subfield
inclusion F*(q^d) → F*(q^l). Distinct arguments stay separate when their
coefficients happen to agree.

For GL₂ the complete formulas are:

| Class stratum               | Split torus F_q× × F_q× | Nonsplit torus F\_(q²)\* |
| --------------------------- | ----------------------- | ------------------------ |
| aI                          | (q+1) θ(a,a)            | (1−q) θ(a)               |
| aJ₂                         | θ(a,a)                  | θ(a)                     |
| diag(a,b), a ≠ b            | θ(a,b) + θ(b,a)         | 0                        |
| eigenvalues x,F(x), x ∉ F_q | 0                       | θ(x) + θ(F(x))           |

These use signed Deligne–Lusztig normalization. The split formulas follow by
counting stable lines with their character weights. The nonsplit formulas are
the negative of the positive-degree cuspidal row in
[Etingof et al., §5.25](https://math.mit.edu/~etingof/reprbook.pdf).
They include every torus character, including the trivial character.

```js
import { rootdatum, deligneLusztigExpression, Rational } from 'tschevie';

const formula = deligneLusztigExpression(
  rootdatum('gl', 2),
  [0],
  [{ eigenvalue: 'x', degree: 2, partition: [1] }],
);
console.log(formula.terms.map((term) => term.coefficient.toString()).join(', '));
console.log(formula.terms.map((term) => term.theta.argument[0].kind).join(', '));
console.log(formula.determinant.kind);

// Specialization is a later operation. At q=3, exponent 4 pulls a base-field
// character back along Norm_(2/1); the primitive eigenvalue has phase 1/8.
const result = formula.specialize({
  fieldSize: 3,
  eigenvalues: { x: new Rational(1, 8) },
  character: [4],
});
console.log(result.value.toString());
```

```text
1, 1
eigenvalue, frobenius
norm
-2
```

`conditions` records nonzero parameters, exact Frobenius orbit lengths and
pairwise disjoint orbits of equal degree. The formula itself is independent of
whether these conditions can be realized at a particular q. `specialize`
validates them even for an empty sum. An exact phase r in Q/Z denotes a nonzero
multiplicative eigenvalue exp(2πir); phase zero denotes 1. A missing parameter,
a wrong orbit length or two parameters in the same orbit raises `RangeError`.

`naturalWeights` gives the certified weight basis in the original integral
lattice. `torusCycles[i]` lists its weight indices in the order
x,F(x),F²(x),…; its first index defines coordinate i of θ. The optional
`character` array supplies one integral exponent per coordinate and defaults
to zero. Its corresponding ambient character is the sum of
`character[i] * naturalWeights[torusCycles[i][0]]`. This convention also applies
after an integral change of lattice basis.

The separate `determinant` expression retains `norm` nodes: a degree-d
primary contributes `Norm_(d/1)(x)` once per Jordan dimension. For a torus factor
of degree l, a character pulled back along `Norm_(l/1)` has exponent
1+q+⋯+q^(l−1) at specialization. Frobenius and norm nodes remain symbolic during
formula construction. The specialized record retains every coefficient, θ
value and contribution, along with the determinant and total.

The algorithm allocates labeled torus cycles to primary factors, divides a
cycle length by the primary degree, and reuses the existing Green coefficient
at q^degree. Each Frobenius phase gives its own argument. This expands the
normalizer multiplicities of `deligneLusztigCharacter` into individual terms.
The optional fourth argument `maximumTerms` defaults to 100,000; exceeding it
raises `RangeError` and returns no partial expression.

## Field and norm declarations

`symbolicElement(name, { fieldDegree, norm?, normToDegree? })` declares a nonzero variable in
`F_(q^fieldDegree)`; the degree specifies a containing field. The optional norm
is another `SymbolicElement`, such as `symbolicConstant(1)` or a variable μ in
`F_q`. These are shared immutable plain records, with `field`, `variables` and
`constraints`. A prescribed norm along a quadratic extension has target degree
`normToDegree`, defaulting to 1. Set it to 2 for N\_(4/2), even when the
prescribed value lies in `F_q`. Class regularity appears separately in the
expression's `conditions` array.

`symbolicFrobenius(a)` uses those assumptions. For a quadratic element with
`N(a)=μ`, it returns the formal expression μ/a, retaining the norm constraint;
for norm one it returns a⁻¹. Field membership gives F²(a)=a. A free quadratic
variable retains F(a) as a `frobenius` node. These operations act on formal
records before a field size or finite-field generator is chosen.

```js
import {
  rootdatum,
  symbolicElement,
  symbolicConstant,
  symbolicFrobenius,
  deligneLusztigExpression,
  Rational,
} from 'tschevie';

const a = symbolicElement('a', { fieldDegree: 2, norm: symbolicConstant(1) });
console.log(symbolicFrobenius(a).expression.kind);

const formula = deligneLusztigExpression(rootdatum('sp', 4), [0, 1, 0], {
  kind: 'symplectic',
  stratum: 'quadratic',
  element: a,
});
console.log(formula.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(formula.elements.includes(a), formula.conditions.length);

// Field and character specialization happens after the formal formula exists.
console.log(
  formula
    .specialize({
      fieldSize: 5,
      eigenvalues: { a: new Rational(1, 6) },
      character: [1],
    })
    .value.toString(),
);
```

```text
power
q + 1; q + 1
true 1
6
```

## Regular symplectic signed cycles

`stratum:'regular-cycles'` constructs exact formulas for regular semisimple
classes in split Sp₂ₙ and GSp₂ₙ. Use `rootdatum('sp',2*n)` or
`rootdatum('csp',2*n)` and supply a fixed multiplier μ in the base field;
Sp fixes μ=1. Each `SymplecticRegularCycle` has a positive integer `length:d`,
a `sign` and a shared symbolic `element`:

| Sign | Domain of a                                 | Frobenius return |
| ---- | ------------------------------------------- | ---------------- |
| `1`  | `F_(q^d)`                                   | Fᵈ(a)=a          |
| `-1` | `F_(q^(2d))` with prescribed N\_(2d/d)(a)=μ | Fᵈ(a)=μ/a        |

Lengths sum to n. The formula separately records n² inequalities: for the n
half-orbit representatives xᵢ, require xᵢ²≠μ, xᵢ≠xⱼ and xᵢxⱼ≠μ for i<j.
They keep all 2n defining eigenvalues distinct, including at specialization
where a containing field may have shorter orbits. A structurally known
collision is rejected at construction.

The actual torus Frobenius is decomposed into signed cycles in the certified
defining-weight frame. Equal class and torus types are matched directly;
different types have an empty intersection. Each matched length-d cycle has
2d choices of phase and reciprocal orientation, and equal-type cycles may be
permuted. Every term has Green coefficient one, since a regular connected
centralizer is a torus. The number of terms is ∏(2d)^m m! over signed cycle
types with multiplicity m. `maximumTerms` bounds the distinct returned matches.

One θ coordinate represents each torus cycle. Cycles are ordered by their
least defining-weight position; `coordinateWeights` records those exact
characters in the caller's integral lattice. GSp appends μ, and its
`determinant` is μⁿ. The established C₂ charts retain their coordinate order:
on the mixed torus their (x,z) and (x,y,z) become (z,x) and (z,x,μ) in the cycle
chart, respectively, with μ=xy in GSp. A negative cycle retains its intermediate
norm target d even when μ belongs to `F_q`. Chart placeholders receive fresh
names; θ arguments keep the caller's original variables.

Construct a Deligne–Lusztig expression before choosing q, eigenvalues or a
torus character. This Sp₆ class has one positive cycle and one negative cycle
with prescribed intermediate norm N₄/₂(b) = 1.

```js
import { rootdatum, symbolicElement, symbolicConstant, deligneLusztigExpression } from 'tschevie';

const a = symbolicElement('a', { fieldDegree: 1 });
const b = symbolicElement('b', {
  fieldDegree: 4,
  norm: symbolicConstant(1),
  normToDegree: 2,
});
const formula = deligneLusztigExpression(rootdatum('sp', 6), [2, 1, 0, 1], {
  kind: 'symplectic',
  stratum: 'regular-cycles',
  cycles: [
    { length: 1, sign: 1, element: a },
    { length: 2, sign: -1, element: b },
  ],
});
console.log(formula.terms.length, formula.conditions.length);
console.log(formula.terms.every((term) => term.coefficient.toString() === '1'));
```

```text
8 9
true
```

The eight formal θ arguments retain their Frobenius and reciprocal phases.
The nine conditions test regularity. For GSp₆ the multiplier μ becomes the
norm target and an additional torus coordinate.

```js
import { rootdatum, symbolicElement, deligneLusztigExpression } from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const a = symbolicElement('a', { fieldDegree: 1 });
const b = symbolicElement('b', { fieldDegree: 4, norm: mu, normToDegree: 2 });
const G = rootdatum('csp', 6);
const formula = deligneLusztigExpression(G, [2, 1, 0, 1], {
  kind: 'symplectic',
  stratum: 'regular-cycles',
  multiplier: mu,
  cycles: [
    { length: 1, sign: 1, element: a },
    { length: 2, sign: -1, element: b },
  ],
});
console.log(formula.terms.length, formula.conditions.length);
console.log(formula.coordinates.map((element) => element.field.degree).join(', '));
for (const constraint of formula.coordinates[1].constraints) {
  if (constraint.kind === 'norm') {
    console.log(constraint.toDegree);
  }
}
console.log(deligneLusztigExpression(G, [], formula.parameter).terms.length);
```

```text
8 9
1, 4, 1
2
0
```

The eight terms have first argument a or μ/a and second argument b, F(b), μ/b
or μ/F(b), followed by μ. Class existence, empty intersection and θ cancellation
are separate outcomes. Exact tests include rank-three formulas, all signed types
in ranks one through three at q=2,3,5, transported paired roots and integral bases,
and rank-ten cycles constructed without a finite field, Green table or Weyl-group
orbit enumeration. Repeated non-self-dual orbits use the semisimple-cycle
workflow below, including arbitrary Jordan partitions in their GL and unitary
centralizer blocks. Self-dual eigenspaces use the symplectic blocks described
next, including named rational unipotent classes in those factors. Nonidentity
ambient Frobenius is tracked separately in the coverage table.

## Repeated non-self-dual symplectic cycles

`stratum:'semisimple-cycles'` extends signed-cycle matching to repeated
semisimple eigenvalues in split Sp₂ₙ and GSp₂ₙ. Each cycle has the same
`length`, `sign` and `element` domain as a regular cycle, together with a
positive integer `multiplicity`. The rank is `sum(length * multiplicity)`.
An optional `unipotentPartition` selects the Jordan block sizes in that
orbit's rational centralizer block. Its positive integer parts sum to
`multiplicity`; omission means the identity partition `[1,...,1]`, preserving
semisimple input. Here non-self-dual means x²≠μ for each eigenvalue; a negative
Frobenius orbit still contains its reciprocal partner.

Equal reciprocal Frobenius orbits merge by adding multiplicities and taking the
direct sum of their Jordan blocks: concatenate the partitions, then sort their
parts in decreasing order. This includes supplying a, F(a), or μ/a as different
representatives of the same orbit. The
first representative remains in the immutable normalized `parameter`. Its
domains retain every original field and norm assumption. Independent named
orbits have separate disjointness conditions; choosing coincident values later
raises `RangeError` at specialization.

For a signed cycle with `length:d` and multiplicity m:

| Orbit    | Rational centralizer block | Compatible torus cycle of length L=d·k |
| -------- | -------------------------- | -------------------------------------- |
| Positive | GLₘ(qᵈ)                    | Positive, consuming k copies           |
| Negative | Uₘ(qᵈ)                     | Sign (−1)ᵏ, consuming k copies         |

Every compatible torus coordinate has 2d reciprocal Frobenius phases. Matching
uses multiplicity capacities, with each distinct torus point emitted once.
Equal copies contribute no factorial weight. The exact coefficient at each
point is the product of the blocks' ordinary Green values. At identity
unipotence these have the signed Deligne–Lusztig degree formulas:

```text
r = q^d; rho = the consumed cycle lengths k in one block
GL_m: (-1)^(m-length(rho)) * product_(i=1..m)(r^i-1) / product_(k in rho)(r^k-1)
U_m:  (-1)^(floor(m/2)+number of even parts of rho)
      * product_(i=1..m)(r^i-(-1)^i) / product_(k in rho)(r^k-(-1)^k)
```

These are ε_C ε_T times the prime-to-p order quotient, computed by exact
polynomial division. The unitary formula also equals the GL formula with
r replaced by −r. The rank signs refer to each rational centralizer block,
including its Frobenius return degree. The common GSp multiplier torus cancels
from this quotient, and remains an explicit final θ coordinate.
See the [degree formula](https://encyclopediaofmath.org/wiki/Deligne-Lusztig_characters#Degree)
and the conformal symplectic centralizer calculation in
[Feng–Li–Zhang, Lemma 3.1](https://arxiv.org/pdf/2011.08476v2#page=8).

For example, a norm-one orbit repeated three times has a U₃(q) centralizer.
A positive two-cycle and negative one-cycle give its rational Borel torus;
each of the four points has coefficient q³+1:

```js
import { rootdatum, symbolicElement, symbolicConstant, deligneLusztigExpression } from 'tschevie';

const a = symbolicElement('a', { fieldDegree: 2, norm: symbolicConstant(1) });
const formula = deligneLusztigExpression(rootdatum('sp', 6), [1, 2, 1, 0, 1, 2], {
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [{ length: 1, sign: -1, element: a, multiplicity: 3 }],
});
console.log(formula.terms.length, formula.conditions.length);
console.log(formula.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(formula.coordinates.map((coordinate) => coordinate.field.degree).join(', '));
```

```text
4 1
q^3 + 1; q^3 + 1; q^3 + 1; q^3 + 1
2, 2
```

For mixed classes, give a Jordan partition on each nonidentity block.
The coefficient is `Q_rho^lambda(r)` for a positive block and
`Q_rho^lambda(-r)` for a negative block, where `r=q^d`. The shared ordinary
type-A Green factors supply these polynomials. Apply the unitary return twist
before substituting `r=q^d`: a U₃(q²) block at partition `(2,1)` on three
negative relative one-cycles has coefficient `1-2q²`, including when d is even.
The torus partition rho consists of the consumed lengths k, not the ambient
lengths d·k. This is the Green-function Ennola convention described by
[Thiem–Vinroot, §4](https://arxiv.org/pdf/math/0511220).

For U₃(q) at unipotent partition `(2,1)` and the three-negative-cycle torus,
each of the eight distinct character arguments has coefficient `1-2q`:

```js
import { rootdatum, symbolicElement, symbolicConstant, deligneLusztigExpression } from 'tschevie';

const a = symbolicElement('a', { fieldDegree: 2, norm: symbolicConstant(1) });
const mixed = deligneLusztigExpression(rootdatum('sp', 6), [0, 1, 0, 1, 2, 1, 0, 1, 2], {
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [{ length: 1, sign: -1, element: a, multiplicity: 3, unipotentPartition: [2, 1] }],
});
console.log(mixed.terms.length, mixed.conditions.length);
console.log(mixed.terms[0].coefficient.coefficients.map(String).join(', '));
```

```text
8 1
1, -2
```

GL and unitary unipotent partitions give a unique rational class within each
block, in every characteristic. The input partition is copied, sorted and frozen;
invalid parts are rejected even when the torus intersection is empty. Partitions
in independent blocks remain separate, so different allocations of the same
torus cycles can have different Green coefficients. Identity partitions retain
the direct order-quotient calculation and avoid constructing a full Green table.

The separate conditions require primitive, disjoint, non-self-dual orbits before
multiplicity is applied. They are checked even for an empty intersection.
A nonempty character-weighted sum may also cancel to zero. Exact tests cover
both phenomena, positive and negative blocks over extension fields, multiple
block assignments, root-frame changes and large multiplicities. Independent
order-quotient fixtures and committed Julia Green coefficients compare exactly
through both source and installed public imports, without Julia or a chosen q
at construction.

| Scope                                      | Supported workflow                                                                                          | Remaining gap                                             |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Split Sp₂ₙ/GSp₂ₙ with non-self-dual orbits | Arbitrary multiplicities and Jordan partitions in GL/unitary blocks, with exact Green values over q^d       | Other central isogenies and nonidentity ambient Frobenius |
| Torus and class domains                    | The regular-cycle field/norm rules, unchanged lattice and full torus Frobenius; duplicate orbits are merged | Other central isogenies and nonidentity ambient Frobenius |

## Self-dual symplectic blocks

Add `selfDualBlocks` to the same `semisimple-cycles` parameter for eigenvalues
with a²=μ. Each entry is `{rank, element}`: `rank:r` means that each eigenspace
has dimension 2r and symplectic factor Sp₂r. The total defining rank is
`sum(cycle.length * cycle.multiplicity) + sum(block.element.field.degree * block.rank)`.
Use `cycles:[]` for classes consisting entirely of these blocks.

| Element domain      | Rational derived centralizer factor            | Rank contribution | Class conditions                             |
| ------------------- | ---------------------------------------------- | ----------------- | -------------------------------------------- |
| a in Fq             | Sp₂r(q)                                        | r                 | a²=μ                                         |
| a in Fq² outside Fq | Sp₂r(q²), from two exchanged geometric factors | 2r                | Odd characteristic, a²=μ, F(a)≠a and N(a)=−μ |

The second row exists for nonsquare GSp multipliers. Sp has μ=1 and supports
the first row. In characteristic two there is one self-dual eigenvalue, since
squaring is bijective in a finite field. Two distinct fixed eigenspaces and an
exchanged pair retain an explicit odd-characteristic condition.

A degree-two entry describes the whole orbit {a,−a}, with equal rank on its two
geometric factors. It retains F(a)=−a and the q² return field, rather than
replacing them by split factors over q. Distinct base-field eigenvalues remain
separate entries, even when their centralizer types and Green degrees agree.
At identity, identical orbit entries merge by adding ranks; Frobenius and
reciprocal aliases are normalized under the declared square-root relations.
Named unipotent classes use one complete block per eigenvalue orbit. The
parameter keeps the first representative and all original field/norm domains.

Each torus cycle of length L must be divisible by the orbit degree d. It consumes
L/d units of symplectic rank and retains its sign. A fixed block has one phase;
an exchanged block has the two distinct phases a and −a. No reciprocal duplicate
is emitted when a²=μ. At identity unipotence its coefficient is the exact
symplectic order quotient, with relative signed cycles `(k,epsilon)`:

```text
r = block rank; t = q^d
(-1)^(r - number of positive cycles)
  * product_(i=1..r)(t^(2i)-1) / product_(k,epsilon)(t^k-epsilon)
```

These are symplectic factors. The common central multiplier torus in GSp cancels
from the order quotient and remains an explicit theta coordinate. See
[Feng–Li–Zhang, Lemma 3.1](https://arxiv.org/pdf/2011.08476v2#page=8)
for the fixed and exchanged centralizers.

For example, two exchanged Sp₄ factors over Fq give Sp₄(q²). An ambient positive
four-cycle becomes a positive two-cycle in that return field. Both character
arguments have coefficient `1-q^8`:

```js
import { rootdatum, symbolicElement, deligneLusztigExpression } from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const a = symbolicElement('a', { fieldDegree: 2 });
const formula = deligneLusztigExpression(rootdatum('csp', 8), [1, 2, 3], {
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [],
  selfDualBlocks: [{ rank: 2, element: a }],
  multiplier: mu,
});
console.log(formula.terms.length, formula.conditions.length);
console.log(formula.terms.map((term) => term.coefficient.toString()).join('; '));
```

```text
2 4
-q^8 + 1; -q^8 + 1
```

Class-existence conditions remain separate from the expression. A valid class
may have an empty intersection with another torus, and a nonempty theta sum may
cancel; invalid specializations still raise `RangeError` in either situation.
The result retains the original lattice, ambient Frobenius, torus and character
weights. GL/unitary blocks keep their arbitrary Jordan partitions, and the named
rank-two charts retain their existing rational unipotent labels.

### Rational unipotence in symplectic blocks

Set `unipotentClass:{label,characteristic}` on each self-dual block to select an
exact rational Sp₂r column over its return field. Use `characteristic:0` for odd
characteristic or `2` for characteristic two; all named blocks share that branch.
Omitted selections mean identity. The expression adds the corresponding field
condition and takes its ordinary Green entry from the cached symplectic solver,
then substitutes q→q^d while keeping q formal.

In Sp, each tuple of labels specifies an independent rational class. In GSp,
one common base-field similitude acts simultaneously on every fixed block.
The immutable `selfDualUnipotentOrbit.representatives` lists the equivalent
Sp-label tuples, parallel to `parameter.selfDualBlocks`. For example, two regular
Sp₂ factors give the two distinct GSp classes

```text
[["2(11)","2(11)"], ["2(2)","2(2)"]]
[["2(11)","2(2)"],  ["2(2)","2(11)"]]
```

Both have the same ordinary Green values. Quotienting the blocks separately
would lose this distinction. The common action is trivial in characteristic two
and on exchanged factors over q²: every base-field multiplier is a square in
that return field. This follows the common centralizer extension in
[Feng–Li–Zhang, Lemma 3.3](https://arxiv.org/pdf/2011.08476v2#page=9).
The component translation is recovered from the existing Springer characters
trivial on Z(Sp), retaining their exact provider indices.

The two `(2,2)` labels in Sp₄ remain distinct under similitudes and have unequal
Green polynomials. This GSp₆ example combines one of them with regular Sp₂
unipotence on the other eigenspace:

```js
import { rootdatum, symbolicElement, deligneLusztigExpression } from 'tschevie';

const a = symbolicElement('a', { fieldDegree: 1 });
const b = symbolicElement('b', { fieldDegree: 1 });
const mu = symbolicElement('mu', { fieldDegree: 1 });
const formula = deligneLusztigExpression(rootdatum('csp', 6), [], {
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [],
  selfDualBlocks: [
    { rank: 2, element: a, unipotentClass: { label: '22(11)', characteristic: 0 } },
    { rank: 1, element: b, unipotentClass: { label: '2(11)', characteristic: 0 } },
  ],
  multiplier: mu,
});
console.log(formula.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(JSON.stringify(formula.selfDualUnipotentOrbit?.representatives));
```

```text
3q + 1; 3q + 1; 3q + 1
[["22(11)","2(11)"],["22(11)","2(2)"]]
```

The three theta arguments place b in each of the three split torus coordinates,
with a in the other two and μ last. Changing `22(11)` to `22(2)` changes each
coefficient to `q+1` and retains a different rational-class orbit.

| Scope                         | Verified symbolic behavior                                                                                                              | Remaining gap                                                             |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Split Sp/GSp self-dual blocks | Arbitrary rank and exact rational unipotent labels in odd/even characteristic; q² return fields for exchanged blocks; joint GSp descent | Other central isogenies and nonidentity ambient Frobenius                 |
| Rational metadata             | Canonical Sp-label tuples for the selected symplectic orbit, including unequal and equal Green columns                                  | A general explicit embedded connected-centralizer datum for the cycle API |

## Component-transport contribution expressions

Use `deligneLusztigContributionExpression` when a rational class is already
selected at a reference field and the Green coefficients should stay formal.

1. Build a [torus intersection](torus-intersection.md) for the selected
   rational semisimple class. Retain its connected centralizer and Frobenius.
2. Choose a connected unipotent label by name or by its
   `{geometricIndex, componentIndex}` pair. A member returned by
   [`mixedClasses`](mixed-classes.md#records-and-indexing) supplies both indices.
3. Assign a formal θ argument to each record in `intersection.points`. Use
   the original point objects in any order. Each argument retains the fields
   and norm assumptions on its elements.

`contributions` lists the separate transports, each with its Green polynomial
and weight one. `terms` sums those coefficients at each point in intersection
order. Distinct points with equal arguments keep separate terms. A torus that
misses the selected class yields an empty sum after label validation.

For split SO₅ in odd characteristic, let s act by −1 on a split four-space and
by +1 on its perpendicular line. The positive two-cycle torus contains one
matching point. Its two component transports give `q+1` and `1-q` at a regular
unipotent in one A₁ factor and identity in the other. Their sum is `2θ(-1)`.
At identity they both give `1-q²`, so the result is `2(1-q²)θ(-1)`.

```js
import {
  rootdatum,
  ss,
  Rational,
  rationalSemisimpleClasses,
  subspets,
  semisimpleTorusIntersection,
  unipotentClasses,
  symbolicConstant,
  deligneLusztigContributionExpression,
} from 'tschevie';

const G = rootdatum('so', 5);
const s = ss(G, [new Rational(1, 2), new Rational(1, 2)]);
const splitting = rationalSemisimpleClasses(G, s, 3);
const T = subspets(G, [], [1]);
const match = semisimpleTorusIntersection(splitting, T, 0);
const classes = unipotentClasses(splitting.classes[0].connectedFrobenius, 0);
const argumentsByPoint = match.points.map((point) => ({
  point,
  argument: [symbolicConstant(-1)],
}));
const mixed = deligneLusztigContributionExpression(match, classes, '2,11', argumentsByPoint);
const identity = deligneLusztigContributionExpression(match, classes, '11,11', argumentsByPoint);
console.log(
  mixed.contributions.length,
  mixed.contributions.map((c) => c.weight.toString()).join(','),
);
console.log(mixed.terms[0].coefficient.toString());
console.log(JSON.stringify(mixed.terms[0].theta.argument));
console.log(identity.terms[0].coefficient.toString());

const missed = semisimpleTorusIntersection(splitting, T, 1);
const nonsplit = unipotentClasses(splitting.classes[1].connectedFrobenius, 0);
console.log(
  nonsplit.rationalClassNamesAt(3).includes('11,11'),
  deligneLusztigContributionExpression(missed, nonsplit, '11,11', []).terms.length,
);
```

```text
2 1,1
2
[{"kind":"constant","value":-1}]
-2q^2 + 2
true 0
```

The reference field fixes the rational branch and matching certificate.
The Green coefficients still depend on the indeterminate q. Here the independent A₁
calculation proves the formula for every odd q, and exact tests repeat the
same symbolic comparison at reference fields 3,5,7,9. For general inputs the
adapter combines the supplied certificate and chart; generic validity over
other fields requires its own branch and chart verification.

| Path                        | Scope                                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Contribution expressions    | Existing rational matching certificate, exact connected label, integral ordinary Green polynomials, explicit formal theta chart |
| Full mixed catalog for SO₅  | Four split and three nonsplit classes in odd characteristic; the two regular SO₄ rational labels stay distinct                  |
| General eigenvalue families | Use the family-specific symbolic parameter API; this adapter retains a supplied discrete certificate                            |

The [orthogonal mixed-class example](mixed-classes.md#odd-characteristic-orthogonal-components)
uses the signed one-cycle torus on the nonsplit label: at t=(−1,−1) its two
weight-one transports give `2(q²+1)θ(t)` at identity and `2θ(t)` at either
regular rational label. This complements the unequal q+1 and 1−q split case.

The [embedded orthogonal D example](mixed-classes.md#embedded-orthogonal-d-frames)
uses the same contribution workflow for the SO₉ involution. Its integral vector
weight and weighted diagrams transport the component action through the
canonical D₄ class frame. The positive four-cycle gives two distinct transports
at one torus point, each with coefficient `−(q²−1)(q⁴−1)(q⁶−1)` at identity
unipotence. Canonical labels and geometric/component indices remain on the
returned mixed record; the example also checks the nonsplit rational label and
regular unipotence.

## G₂ supplied-class literature comparisons

The contribution API accepts the order-three semisimple class in split G₂
with its embedded long-root A₂ centralizer. For characteristic p > 3, the
unipotent partition (2,1) in that centralizer gives the following exact formulas.
Here z denotes an order-three torus point, and θ remains unevaluated.

| Field branch | Ambient word in the native paired frame | Torus order | Mixed value        |
| ------------ | --------------------------------------- | ----------- | ------------------ |
| q ≡ 1 mod 3  | `[0,1,0,1]`                             | q²+q+1      | (1−q)(θ(z)+θ(z⁻¹)) |
| q ≡ −1 mod 3 | `[0,1]`                                 | q²−q+1      | (1+q)(θ(z)+θ(z⁻¹)) |

The other rotation torus misses this valid mixed class in each branch.
[Geck, Example 2.6 and Lemmas 2.5, 3.1–3.2](https://arxiv.org/pdf/2105.00722v2#page=7)
give the torus fusion and the ambient/centralizer rational Weyl orders 6 and 3.
Their two cosets give the distinct points z and z⁻¹, each with weight one.
The A₂ Green value is Q\_(3)^((2,1))(q) = 1−q: use p₃ = s₍₃₎−s₍₂,₁₎+s₍₁,₁,₁₎
and the (2,1) Hall–Littlewood coefficient t−1 in
[Thiem–Vinroot (4.3)](https://www.math.wm.edu/~vinroot/charunitary.pdf#page=8).
Their Theorem 4.1 gives the unitary value 1+q by replacing q with −q.
These are literature-derived mixed fixtures, rather than quoted generic-table rows.

The native simple roots are Geck's long α₁ and short α₂, indexed 0 and 1.
The exact point with X-dual phases (0,1/3) has connected roots
α₁ and α₁+3α₂. In the negative branch the short reflection exchanges
these A₂ simple roots; it retains the original ambient lattice. The two
formal theta arguments are `[1,z]` and `[1,z^-1]` in that lattice.

This TypeScript example uses reference field 7 to certify the split branch.
Its output retains the polynomial in q, so 7 is not substituted in the Green
coefficient. The chart variable z represents the supplied order-three point;
z³ = 1 and z ≠ 1 are part of that class choice.

```ts
import {
  rootdatum,
  ss,
  Rational,
  rationalSemisimpleClasses,
  subspets,
  semisimpleTorusIntersection,
  unipotentClasses,
  symbolicElement,
  symbolicConstant,
  deligneLusztigContributionExpression,
} from 'tschevie';
import type { SymbolicElement } from 'tschevie';

const G = rootdatum('G2');
const s = ss(G, [0, new Rational(1, 3)]);
const splitting = rationalSemisimpleClasses(G, s, 7);
const torus = subspets(G, [], [0, 1, 0, 1]);
const intersection = semisimpleTorusIntersection(splitting, torus, 0);
const classes = unipotentClasses(splitting.classes[0].connectedFrobenius, 0);
const z = symbolicElement('z', { fieldDegree: 1 });
const inverse: SymbolicElement = {
  ...z,
  expression: { kind: 'power', value: z.expression, exponent: -1 },
};
const charts = intersection.points.map((point) => {
  if (point.point.equals(s)) {
    return { point, argument: [symbolicConstant(1), z] };
  }
  if (!point.point.equals(s.inverse())) {
    throw new Error('Expected one of the two order-three torus points');
  }
  return { point, argument: [symbolicConstant(1), inverse] };
});
const f = deligneLusztigContributionExpression(intersection, classes, '21', charts);
console.log(f.terms.length, f.terms[0].coefficient.coefficients.map(String).join(', '));
console.log(f.contributions.map((term) => term.weight.toString()).join(', '));
```

```text
2 1, -1
1, 1
```

The independent generic-row control uses the selected entry `X_3` on `k_{3,1}`
of [GenericCharacterTables `G2.111`](https://github.com/oscar-system/GenericCharacterTables.jl/blob/406ba0d0bc69f8738a03e81a145b96335608d47f/data/Tables/G2/G2.111.jl),
which records Chang–Ree's table for q ≡ 1 mod 12. The class has order-three
semisimple part, A₂ partition (2,1) and centralizer order q³(q−1).
`X_3` has degree (q−1)(q²−1)(q³+1), identifying the order-three torus family
with the positive Deligne–Lusztig sign. The primitive character λ₂ of that torus
has period M = q²+q+1 and λ₁ = −(q+2)λ₂. Align its dual generator a so that
z = a^(M/3); the source parameter k then gives θₖ(z) = exp(2πik/3).
For the irreducible row retain its domain: k is modulo M, excluding multiples
of M/3, with the six ±q-power identifications. The tests compare the two
formal terms, exact degree and class centralizer order; they cover a selected
entry and its normalization, rather than the entire generic row.

The separate [Oï Coxeter-torus check](https://masaooi.github.io/DL.pdf#page=95)
uses the order q²−q+1 and rational Weyl order six from Table 3, together with
his p.95 degree and transport calculation. In the native `[0,1]` lattice,
λ₁ = −(q+1)λ₂. The inverse Coxeter word acts on its primitive coordinate by
a ↦ a^q. Modulo q²−q+1, its six powers are 1, q, q−1, −1, −q, 1−q.
This is a q-free transport check, kept distinct from the generic-row fixture.
Oï's finite q=3 Xₙ numbering is separate from the Chang–Ree generic family labels.

| Available workflow      | Verified scope                                                                                                                                                       |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supplied G₂ mixed class | Reference-field rational certificate, full original X lattice, formal Green coefficients and separate θ arguments; both q residues and paired-root reversal          |
| Literature scope        | p > 3; the long-root A₂ partition (2,1), two matched points and the valid empty intersection                                                                         |
| G₂ family selection     | A q-free G₂ class catalog and torus-character picker remain outside the current public family APIs; the contribution adapter retains a supplied discrete certificate |

The source tests repeat the same polynomial comparison at reference fields
7,13 and 5,11. These fields certify the two matching patterns. The expected
polynomials and character monomials come from the stated formulas, with no
numerical character or field evaluation used as the oracle.
