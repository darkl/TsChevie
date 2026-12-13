# Symbolic Sp₄ and GSp₄ charts

`deligneLusztigExpression` accepts a `SymplecticExpressionParameter` for a
certified split Sp₄ or GSp₄ lattice. Use `rootdatum('sp',4)` or
`rootdatum('csp',4)`. Named charts cover repeated reciprocal pairs, self-dual
planes and scalar-times-unipotent classes, retaining their exact Green factors.
The [symbolic guide](symbolic-deligne-lusztig.md#field-and-norm-declarations)
introduces the shared element, norm and specialization records. Arbitrary-rank
regular classes use [signed cycles](symbolic-deligne-lusztig.md#regular-symplectic-signed-cycles),
and repeated non-self-dual eigenvalue blocks with arbitrary Jordan partitions use
[cycle multiplicities](symbolic-deligne-lusztig.md#repeated-non-self-dual-symplectic-cycles).
[Self-dual blocks](symbolic-deligne-lusztig.md#self-dual-symplectic-blocks)
provide higher-rank symplectic identity coefficients with the same element records.

Choose a stratum below, declare its parameters and construct the expression.
Read its `coordinates`, `coordinateWeights` and `conditions` before supplying
integral θ exponents to `specialize`. The chart coordinate order is part of
the API and preserves distinct formal character arguments.

## Supported rank-two strata

The parameter selects the class stratum; the Weyl word independently selects the torus.

| Parameter                                   | Symbolic semisimple data                                                                                    | Formal result and class conditions                                                                                                                                     |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `regular-split`                             | Independent parameters a,b in `F_q`, with multiplier μ in GSp₄ and μ=1 in Sp₄                               | Eight coefficient-one terms: permute the reciprocal pairs {a,μ/a} and {b,μ/b}. Conditions: a≠b, ab≠μ, a²≠μ and b²≠μ.                                                   |
| `regular-norm`                              | Independent a,b in `F_(q²)` with prescribed N(a)=N(b)=μ                                                     | Eight coefficient-one terms on the double-negative torus, with the same four disjointness conditions as the split regular case.                                        |
| `regular-split-norm`                        | Ordered a in `F_q` and b in `F_(q²)` with prescribed N(b)=μ                                                 | Four coefficient-one terms on the mixed torus. The same four disjointness conditions keep both reciprocal pairs nonfixed and distinct.                                 |
| `fixed-split`                               | A nonfixed a in `F_q` and a self-dual base-field b with b²=μ                                                | Four split-torus terms of coefficient q+1, or two mixed-torus terms of coefficient 1−q. Regular centralizer unipotence gives coefficient one.                          |
| `fixed-norm`                                | A quadratic norm element a and base-field variable or constant b with b²=μ and a²≠μ                         | Four double-negative terms of coefficient 1−q, or two mixed-torus terms of coefficient q+1. Regular centralizer unipotence has coefficient one.                        |
| `self-dual-pair`                            | Distinct a,−a with a²=μ in odd characteristic; degree one fixes the two factors, degree two selects F(a)=−a | Exact rational centralizer labels select identity or regular unipotence on each stable factor. The exchanged cycle uses Green polynomials at q².                       |
| `mixed-involution`                          | Multiplier one, with unipotent J₂ on the +1 plane and identity on the −1 plane                              | The two terms below; characteristic odd.                                                                                                                               |
| `quadratic`, free a                         | Hyperbolic quadratic input t(a,μ)=(a,μ/F(a)) over `F_(q^2)`                                                 | Four coefficient-one terms with a,F(a),μ/a,μ/F(a). Conditions: a≠F(a), a²≠μ and N(a)≠μ.                                                                                |
| `quadratic`, prescribed N(a)=μ              | The two eigenvalues in the displayed quadratic input coincide                                               | Two terms at a and μ/a, each with coefficient q+1 for the semisimple class, or coefficient 1 with `unipotent:'regular'`. Additional condition: a²≠μ.                   |
| `quadratic`, a in `F_q`                     | Supply `element: symbolicElement('a', {fieldDegree:1})`; `relation:'base-field'` is optional                | Two terms at a and μ/a, each with coefficient 1−q for the semisimple class, or 1 with `unipotent:'regular'`. Condition: a²≠μ.                                          |
| `quadratic`, `relation:'square-multiplier'` | In GSp₄, supply a in `F_(q^2)` and μ in `F_q`                                                               | Two terms at a and −a, each with coefficient q²+1 for the semisimple class, or 1 with `unipotent:'regular'`. Conditions: odd characteristic, a²=μ, a≠F(a), N(a)=−μ.    |
| `quadratic`, `relation:'scalar'`            | Supply a in `F_q`; the class condition is a²=μ                                                              | One term θ(a) in Sp₄ or θ(a,μ) in GSp₄. On the scalar semisimple class its coefficient is 1−q⁴. Named rational unipotent classes use the ambient exact Green provider. |
| `quartic`                                   | Supply a in `F_(q^4)` with prescribed N\_(4/2)(a)=μ                                                         | Four coefficient-one terms, one for each distinct Frobenius conjugate. All six pairwise inequalities remain class conditions.                                          |
| `quartic`, `relation:'scalar'`              | Keep the same intermediate norm and impose a²=μ, F(a)=a                                                     | One θ term with scalar semisimple coefficient (q²−1)²; named unipotent classes reuse the ambient Green provider.                                                       |
| `quartic`, `relation:'square-multiplier'`   | Odd characteristic, a²=μ and F(a)=−a with a outside `F_q`                                                   | Two distinct θ terms at a and −a, each with coefficient 1−q², or 1 with `unipotent:'regular'`.                                                                         |

For the quadratic chart, θ has one coordinate in Sp₄ and coordinates (z,μ)
in GSp₄. Thus the generic GSp sum is θ(a,μ)+θ(F(a),μ)+θ(μ/a,μ)+θ(μ/F(a),μ).
A prescribed norm changes the connected centralizer to type A₁. The torus is
split in its derived group, giving the existing rank-one Green polynomial q+1
at the identity and 1 at a regular unipotent element. The square condition
keeps a and μ/a distinct. Over `F_2` the free regular stratum has no points;
the norm-one stratum remains realizable.

If a belongs to `F_q` with a²≠μ, the connected centralizer is again A₁, but
the quadratic torus is anisotropic in that centralizer. Its identity Green
polynomial is 1−q. This is distinct from the norm stratum's split A₁ torus.

If a²=μ and a is outside `F_q` in odd characteristic, then F(a)=−a and
N(a)=−μ. The multiplier is necessarily nonsquare in `F_q`, so this branch
occurs in GSp₄. The two symplectic eigenspaces have A₁×A₁ connected derived
centralizer, with Frobenius exchanging its factors. The shared A₁ Green
polynomial is evaluated at q² and gives q²+1, rather than the degree-one
polynomial of either previous branch. The two distinct arguments are
θ(a,μ) and θ(−a,μ).

```js
import { rootdatum, symbolicElement, deligneLusztigExpression } from 'tschevie';

const G = rootdatum('csp', 4);
const mu = symbolicElement('mu', { fieldDegree: 1 });
const base = deligneLusztigExpression(G, [0, 1, 0], {
  kind: 'symplectic',
  stratum: 'quadratic',
  element: symbolicElement('a', { fieldDegree: 1 }),
  multiplier: mu,
});
const exchanged = deligneLusztigExpression(G, [0, 1, 0], {
  kind: 'symplectic',
  stratum: 'quadratic',
  element: symbolicElement('a', { fieldDegree: 2 }),
  multiplier: mu,
  relation: 'square-multiplier',
});
console.log(base.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(exchanged.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(exchanged.conditions.map((condition) => condition.kind).join(', '));
```

```text
-q + 1; -q + 1
q^2 + 1; q^2 + 1
characteristic-not, equal, not-equal, equal
```

The square-multiplier relations remain class conditions, separate from the
element's containing-field declaration. Construction reduces monomials by
a²=μ and F(a)=−a to identify Weyl points and centralizing roots; specialization
validates all equalities and inequalities before evaluating θ. Setting
`unipotent:'regular'` gives coefficient one in each of these three nonregular
quadratic branches. In the exchanged-factor case, the two regular rational
unipotent labels remain distinct and give the same ordinary Green value.

For `relation:'scalar'`, the connected centralizer is the ambient group.
The hyperbolic quadratic torus has order q²−1 in Sp₄, with signed degree
−(q²−1)(q⁴−1)/(q²−1)=1−q⁴. Its scalar Weyl orbit has one point. The formula
retains this single θ term before any field or character is chosen.

```js
import { rootdatum, symbolicElement, deligneLusztigExpression } from 'tschevie';

const G = rootdatum('csp', 4);
const a = symbolicElement('a', { fieldDegree: 1 });
const mu = symbolicElement('mu', { fieldDegree: 1 });
const scalar = deligneLusztigExpression(G, [0, 1, 0], {
  kind: 'symplectic',
  stratum: 'quadratic',
  relation: 'scalar',
  element: a,
  multiplier: mu,
});
const withUnipotence = deligneLusztigExpression(G, [0, 1, 0], {
  kind: 'symplectic',
  stratum: 'quadratic',
  relation: 'scalar',
  element: a,
  multiplier: mu,
  unipotentClass: { label: '(22)', characteristic: 2 },
});
console.log(scalar.terms.length, scalar.terms[0].coefficient.toString());
console.log(withUnipotence.terms[0].coefficient.toString());
console.log(withUnipotence.conditions.map((condition) => condition.kind).join(', '));
```

```text
1 -q^4 + 1
q^2 + 1
equal, characteristic-is
```

Omitting `unipotentClass` selects identity and permits every prime-power field.
A named class has an explicit symbolic characteristic branch: 0 means odd
characteristic, while 2 means q=2^f. Its exact rational label is selected before
specialization; component suffixes distinguish different classes. The complete
verified sets for this torus are:

| Group and branch                 | Rational unipotent labels                                       | Supported fields                                   |
| -------------------------------- | --------------------------------------------------------------- | -------------------------------------------------- |
| Sp₄, `characteristic:0`          | `22(11)`, `22(2)`, `1111`, `211(11)`, `211(2)`, `4(11)`, `4(2)` | Every odd prime power; exact phase checks at q=3,5 |
| GSp₄, `characteristic:0`         | `22(11)`, `22(2)`, `1111`, `211`, `4`                           | Every odd prime power; exact phase checks at q=3,5 |
| Sp₄ and GSp₄, `characteristic:2` | `1111`, `22`, `(22)`, `211`, `4(11)`, `4(2)`                    | Every q=2^f with f≥1; exact phase checks at q=2,4  |

The scalar equation a²=μ and characteristic conditions are validated at
specialization. Sp₄ fixes μ=1, so a=1 in characteristic two. Shared constants
1 and −1 also work; the primitive constant −1 retains its odd-characteristic
domain. All coefficients reuse the existing exact Green table on the caller's
integral lattice. The lookup transports simple roots to the certified C₂ order
and transports the torus word with them, preserving C₂ labels across the
accidental B₂ diagram identification. The expression retains the original
datum, Frobenius and torus.

For the split chart, θ arguments are (x,y) in Sp₄ and (x,y,μ) in GSp₄.
The eight Weyl terms use two independent reciprocal pairs, so their permutations
and independent inversions are retained individually.

For the mixed split/norm-one torus, the exact formulas are

- Sp₄: (1−q) θ(1,−1) + (q+1) θ(−1,1).
- GSp₄: (1−q) θ(1,1,−1) + (q+1) θ(−1,−1,1).

The GSp torus chart is (x,y,z) with x,y in `F_q`, z in `F_(q^2)`, and
xy=N(z). Its three displayed coordinates carry this coupled norm relation.
The two θ arguments and unequal Green coefficients remain distinct.

```js
import { rootdatum, deligneLusztigExpression } from 'tschevie';

const formula = deligneLusztigExpression(rootdatum('csp', 4), [0], {
  kind: 'symplectic',
  stratum: 'mixed-involution',
});
console.log(formula.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(formula.coordinates.map((coordinate) => coordinate.field.degree).join(', '));
console.log(formula.coordinates[2].constraints[0].kind);
```

```text
-q + 1; q + 1
1, 1, 2
norm
```

## Two negative one-cycles

The double-negative torus has signed cycles (−1,−1) and native word
`[0,1,0,1]`. Its coordinates x,y satisfy `N_(2/1)(x)=N_(2/1)(y)=μ`;
GSp₄ also retains the multiplier coordinate μ in `F_q`, while Sp₄ fixes μ=1.
The same signed-cycle construction gives a positive length-d coordinate in
`F_(q^d)` and a negative one in `F_(q^(2d))` with norm target degree d.

Use `stratum:'regular-norm'` for two disjoint nonfixed reciprocal pairs.
The eight θ arguments come from swapping the pairs and independently choosing
a or μ/a, and b or μ/b. The class conditions are a≠b, ab≠μ, a²≠μ and b²≠μ.
Both containing fields and norm constraints remain in the shared element records.

A repeated nonfixed pair uses the existing `stratum:'quadratic'` parameter
with prescribed `N(a)=μ`. On the double-negative torus its four arguments
are (a,a), (a,μ/a), (μ/a,a) and (μ/a,μ/a), with μ appended in GSp₄. Each
coefficient is the anisotropic A₁ Green polynomial 1−q. The same class on the
positive two-cycle has two arguments, a and μ/a, each with coefficient q+1.
Set `unipotent:'regular'` to obtain coefficient one at every argument in either
case. These computations share the existing signed root-line Green factors.

```js
import { rootdatum, symbolicElement, deligneLusztigExpression, Rational } from 'tschevie';

const G = rootdatum('csp', 4);
const mu = symbolicElement('mu', { fieldDegree: 1 });
const a = symbolicElement('a', { fieldDegree: 2, norm: mu });
const b = symbolicElement('b', { fieldDegree: 2, norm: mu });
const regular = deligneLusztigExpression(G, [0, 1, 0, 1], {
  kind: 'symplectic',
  stratum: 'regular-norm',
  eigenvalues: [a, b],
  multiplier: mu,
});
const repeated = deligneLusztigExpression(G, [0, 1, 0, 1], {
  kind: 'symplectic',
  stratum: 'quadratic',
  element: a,
  multiplier: mu,
});
const positive = deligneLusztigExpression(G, [0, 1, 0], repeated.parameter);
const noMatch = deligneLusztigExpression(G, [0, 1, 0], regular.parameter);
console.log(regular.terms.length);
console.log(repeated.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(positive.terms.map((term) => term.coefficient.toString()).join('; '));

// Exact phases specialize the formulas after their construction.
const values = { a: new Rational(1, 8), b: new Rational(5, 8), mu: new Rational(1, 2) };
const trivial = regular.specialize({ fieldSize: 3, eigenvalues: values });
const cancelled = regular.specialize({ fieldSize: 3, eigenvalues: values, character: [1, 0, 0] });
const empty = noMatch.specialize({ fieldSize: 3, eigenvalues: values });
console.log(trivial.value.toBigInt());
console.log(
  cancelled.terms.length,
  cancelled.value.toBigInt(),
  empty.terms.length,
  empty.value.toBigInt(),
);
```

```text
8
-q + 1; -q + 1; -q + 1; -q + 1
q + 1; q + 1
8n
8 0n 0 0n
```

At q=3 the norm-one fiber has four elements, two fixed by inversion and one
nonfixed reciprocal pair. It supplies no regular double-negative class in Sp₄
or in the multiplier-one branch of GSp₄. A nonsquare multiplier in GSp₄ has
no fixed points in its four-element norm fiber, so two disjoint pairs exist.
The example uses that branch.

Class existence, torus intersection and character cancellation have separate
outputs. A specialization that violates the class conditions raises an error. A valid
class with an empty exact torus intersection has no terms and value zero.
Cancellation retains its nonempty list of individual terms. Class conditions
are validated even for an empty formula. Regular norm-pair classes have empty
intersections with the positive two-cycle and quartic tori; repeated nonfixed
norm pairs also have empty intersections with the quartic torus. Nonzero
quartic/class combinations outside the verified Green scope remain explicit errors.

## A split pair with a norm pair or a fixed plane

`regular-split-norm` takes ordered `eigenvalues:[a,b]`: a lies in the base
field and b has prescribed quadratic norm μ. Both are variable elements.
The class conditions a≠b, ab≠μ, a²≠μ and b²≠μ keep their reciprocal pairs
disjoint and nonfixed. In particular b≠F(b). On the mixed torus, the four
arguments in Sp₄ are (a,b), (a,μ/b), (μ/a,b), (μ/a,μ/b), each of coefficient one.
GSp₄ uses (x,μ/x,z), keeping its norm relation N(z)=μ. The other four torus
classes have empty intersections with this regular class.

`fixed-split` takes `element:a` in the base field and `fixed:b` in the base
field, with separate class conditions b²=μ and a²≠μ. The fixed plane has an
A₁ connected-centralizer factor. The split torus has four arguments
(a,b), (μ/a,b), (b,a), (b,μ/a), with μ appended in GSp₄, each of coefficient q+1.
The mixed torus has two arguments (a,b), (μ/a,b) in Sp₄ and
(a,μ/a,b), (μ/a,a,b) in GSp₄, each of coefficient 1−q. Setting
`unipotent:'regular'` replaces the A₁ factor by one. Double-negative,
positive-two-cycle and quartic tori have empty intersections.

```js
import { rootdatum, symbolicElement, deligneLusztigExpression } from 'tschevie';

const G = rootdatum('csp', 4);
const mu = symbolicElement('mu', { fieldDegree: 1 });
const a = symbolicElement('a', { fieldDegree: 1 });
const b = symbolicElement('b', { fieldDegree: 2, norm: mu });
const regular = deligneLusztigExpression(G, [0], {
  kind: 'symplectic',
  stratum: 'regular-split-norm',
  eigenvalues: [a, b],
  multiplier: mu,
});
console.log(regular.elements.map((element) => element.field.degree).join(', '));
console.log(regular.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(deligneLusztigExpression(G, [], regular.parameter).terms.length);

const fixed = deligneLusztigExpression(rootdatum('sp', 4), [0], {
  kind: 'symplectic',
  stratum: 'fixed-split',
  element: a,
  fixed: symbolicElement('c', { fieldDegree: 1 }),
});
console.log(fixed.terms.map((term) => term.coefficient.toString()).join('; '));
```

```text
1, 2, 1
1; 1; 1; 1
0
-q + 1; -q + 1
```

The split pair carries base-field membership; the quadratic pair carries its
norm assumption and F(b)=μ/b. Class existence is checked when specializing the
formula, including when the torus intersection is empty. Over `F_3` the
split/norm regular stratum is empty in Sp₄, while a nonsquare multiplier gives
four matches in GSp₄. The fixed/split branch requires a base-field square root
of μ. Both strata have characteristic-two controls over `F_4`, with no odd-
characteristic restriction. Exact mixed-evaluator checks retain both rational
regular Sp₂ labels when they exist; their Green values agree.

## One fixed pair and one nonfixed norm pair

Use `stratum:'fixed-norm'`, `element:a` and `fixed:b`. The element a has the
prescribed quadratic norm μ; b is a base-field variable or the constant 1 or −1.
The separate class conditions impose b²=μ and a²≠μ. Thus b is self-dual while
F(a)=μ/a differs from a. The variable b remains in the output, with its square
relation used to identify duplicate torus points.

On the double-negative torus there are four arguments:
(a,b), (μ/a,b), (b,a), (b,μ/a), with μ appended in GSp₄. Each has coefficient
1−q at the identity of the rank-one centralizer factor, and coefficient one
at regular unipotence. The mixed split/norm torus has two arguments (b,a),
(b,μ/a) in Sp₄ and (b,b,a), (b,b,μ/a) in GSp₄, with coefficients q+1 or one.
Split, positive-two-cycle and quartic tori have empty intersections with this
class stratum; their zero formulas retain both class conditions.

```js
import {
  rootdatum,
  symbolicElement,
  symbolicConstant,
  deligneLusztigExpression,
  Rational,
} from 'tschevie';

const one = symbolicConstant(1);
const a = symbolicElement('a', { fieldDegree: 2, norm: one });
const b = symbolicElement('b', { fieldDegree: 1 });
const formula = deligneLusztigExpression(rootdatum('sp', 4), [0, 1, 0, 1], {
  kind: 'symplectic',
  stratum: 'fixed-norm',
  element: a,
  fixed: b,
});
console.log(formula.terms.length);
console.log(formula.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(formula.conditions.map((condition) => condition.kind).join(', '));

// Later choose the F9 phases z=g^2, 1, with chi(g)=zeta_8 and theta=chi(x)^-1 chi(y)^2.
const value = formula.specialize({
  fieldSize: 3,
  eigenvalues: { a: new Rational(1, 4), b: 0 },
  character: [-1, 2],
});
console.log(value.value.toBigInt());
```

```text
4
-q + 1; -q + 1; -q + 1; -q + 1
equal, not-equal
4n
```

For this specialization take `F_9=F_3[i]`, i²=−1 and g=1+i of order eight.
The four θ values are ζ₈⁶, ζ₈², −1 and −1, summing to −2. Multiplication
by 1−q gives 4; regular unipotence gives −2. Both regular rational Sp₄ labels
agree, and the GSp₄ control has the same values at multiplier one. A nonsquare
base-field multiplier in odd characteristic gives no assignment to b²=μ;
specialization reports that failed class equality, including on an empty formula.
Character cancellation retains four terms, separately from an empty intersection.

## Two distinct self-dual eigenspaces

`stratum:'self-dual-pair'` represents a,−a with a²=μ in odd characteristic.
A base-field variable or constant selects two Frobenius-fixed A₁ factors.
A degree-two variable selects the outside-field branch, with separate class
conditions a≠F(a) and N(a)=−μ, hence F(a)=−a. Its Frobenius exchanges the
two factors. The square-multiplier branch occurs in Sp₄ and GSp₄; the
nonsquare branch occurs in GSp₄.

For example, μ=−1 is nonsquare over `F_3` and square over `F_9`. The
outside-field formula applies over the first field and the fixed-factor
formula over the second. Specialization validates the chosen branch's class
conditions and retains the Frobenius recorded at construction.

The returned `connectedCentralizer` is the two-long-root reflection subcoset
in the caller's full integral lattices. `centralizerUnipotentClass` records the
exact rational label, geometric index, full component representative and rooted
factor partitions. Partition [1,1] selects identity on that factor; [2] selects
regular unipotence. These roots distinguish the two SO₄ supports that share the
same orthogonal partition. Every rational label remains separate when its values agree.

| Form and Frobenius      | Rational labels | Selections                                                               |
| ----------------------- | --------------- | ------------------------------------------------------------------------ |
| Sp₄, fixed factors      | 9               | Cartesian products of `11`, `2(11)` and `2(2)` on the a and −a factors   |
| GSp₄, fixed factors     | 5               | `11,11`, `11,2`, `2,11`, `2,2(11)`, `2,2(2)`                             |
| GSp₄, exchanged factors | 3               | `11,11`, `2,2(11)`, `2,2(2)`; factor selections must be Frobenius-stable |

Supply `unipotentClass:{label,characteristic:0}` to select the exact connected
centralizer column; zero denotes the odd-characteristic branch. Omission selects
identity in both factors. The class catalog comes from
`unipotentClasses(expression.connectedCentralizer,0).rationalClassNames` and
retains the coupled quotient in GSp₄.

```js
import { rootdatum, symbolicElement, deligneLusztigExpression, unipotentClasses } from 'tschevie';

const G = rootdatum('csp', 4);
const mu = symbolicElement('mu', { fieldDegree: 1 });
const a = symbolicElement('a', { fieldDegree: 2 });
const identity = deligneLusztigExpression(G, [0, 1], {
  kind: 'symplectic',
  stratum: 'self-dual-pair',
  element: a,
  multiplier: mu,
});
console.log(identity.connectedCentralizer.phi.slice(0, 2).join(', '));
console.log(unipotentClasses(identity.connectedCentralizer, 0).rationalClassNames.join('; '));
console.log(identity.terms.map((term) => term.coefficient.toString()).join('; '));

const regular = deligneLusztigExpression(G, [0, 1], {
  kind: 'symplectic',
  stratum: 'self-dual-pair',
  element: a,
  multiplier: mu,
  unipotentClass: { label: '2,2(2)', characteristic: 0 },
});
console.log(regular.centralizerUnipotentClass.label);
console.log(regular.terms.map((term) => term.coefficient.toString()).join('; '));
```

```text
1, 0
11,11; 2,2(11); 2,2(2)
-q^2 + 1; -q^2 + 1
2,2(2)
1; 1
```

Fixed factors meet split, mixed and double-negative tori in two points; their
Green factors are products of the corresponding A₁ polynomials q+1 or 1−q.
Regular unipotence replaces that factor by one. With regular unipotence on a
and identity on −a, the mixed torus gives
(q+1)θ(−a,a)+(1−q)θ(a,−a) in Sp₄. Reversing the selections reverses the two
coefficients. GSp₄ retains its coupled mixed coordinates (x,x,z).

Exchanged factors meet the positive two-cycle and quartic tori in two points.
The identity coefficients are q²+1 and 1−q², respectively; both regular labels
have coefficient one. This is one rank-one Green factor over q². The other
torus intersections are empty and keep the same class and rational-label metadata.
Characteristic-two assignments and nonstable factor selections give explicit errors.

## Regular quartic torus

The quartic chart uses the negative two-cycle torus, with native word `[0,1]`
or its inverse `[1,0]`. Its parameter is a nonzero a in `F_(q^4)` with
`N_(4/2)(a)=μ`, where μ belongs to `F_q`; Sp₄ fixes μ=1. The explicit norm target
is retained, giving F²(a)=μ/a and F³(a)=μ/F(a). The absolute norm `N_(4/1)(a)`
is μ², a different condition from N\_(4/2)(a)=μ.

```js
import { rootdatum, symbolicElement, symbolicFrobenius, deligneLusztigExpression } from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const a = symbolicElement('a', { fieldDegree: 4, norm: mu, normToDegree: 2 });
const formula = deligneLusztigExpression(rootdatum('csp', 4), [0, 1], {
  kind: 'symplectic',
  stratum: 'quartic',
  element: a,
  multiplier: mu,
});
console.log(formula.terms.map((term) => term.coefficient.toString()).join(', '));
const norm = formula.elements[0].constraints.find((constraint) => constraint.kind === 'norm');
console.log(formula.elements[0].field.degree, norm?.toDegree);
console.log(formula.conditions.length, symbolicFrobenius(a, 2).expression.kind);
```

```text
1, 1, 1, 1
4 2
6 product
```

The four formal arguments are a, F(a), μ/a and μ/F(a). In GSp₄ each θ
argument also includes the multiplier μ; in Sp₄ it has one coordinate. The
connected centralizer is a torus, so the shared Green coefficient is 1 for
each point. All six pairwise inequalities are checked at specialization,
before any θ value is computed. Shorter orbits use the explicit class relations
below. Construction chooses no field,
eigenvalue or torus character. A free quartic variable retains F²(a) until the
intermediate norm is supplied.

## Shorter quartic orbits

Under `N_(4/2)(a)=μ`, a shorter Frobenius orbit satisfies F²(a)=a and hence
a²=μ. Conversely that square relation and the prescribed norm imply F²(a)=a.
The scalar branch adds F(a)=a. In odd characteristic the remaining branch has
F(a)=−a and μ nonsquare in `F_q`; characteristic two has a unique square root
and contributes the scalar branch. Sp₄ fixes μ=1, so the outside-field branch
occurs in GSp₄. The API retains the original containing field `F_(q^4)` and
the norm target 2; the shorter orbit is expressed by separate class conditions.

For a scalar semisimple class, the signed degree is
`(q²−1)(q⁴−1)/(q²+1)=(q²−1)²`. The multiplier torus in GSp₄ cancels between
the two orders. For the outside-field branch, Frobenius exchanges the two
rank-one factors, and the quartic torus has anisotropic return over `F_(q²)`.
Its signed Green degree is `1−q²`. The two arguments remain θ(a,μ) and
θ(−a,μ), each with coefficient one at regular unipotence. This differs from
the hyperbolic quadratic chart's split return, which gives `q²+1`.

```js
import { rootdatum, symbolicElement, deligneLusztigExpression } from 'tschevie';

const G = rootdatum('csp', 4);
const mu = symbolicElement('mu', { fieldDegree: 1 });
const a = symbolicElement('a', { fieldDegree: 4, norm: mu, normToDegree: 2 });
const scalar = deligneLusztigExpression(G, [0, 1], {
  kind: 'symplectic',
  stratum: 'quartic',
  element: a,
  multiplier: mu,
  relation: 'scalar',
});
const exchanged = deligneLusztigExpression(G, [0, 1], {
  kind: 'symplectic',
  stratum: 'quartic',
  element: a,
  multiplier: mu,
  relation: 'square-multiplier',
});
const regularUnipotent = deligneLusztigExpression(G, [0, 1], {
  kind: 'symplectic',
  stratum: 'quartic',
  element: a,
  multiplier: mu,
  relation: 'square-multiplier',
  unipotent: 'regular',
});
console.log(scalar.terms[0].coefficient.toString());
console.log(exchanged.terms.map((term) => term.coefficient.toString()).join('; '));
console.log(regularUnipotent.terms.map((term) => term.coefficient.toString()).join('; '));
```

```text
q^4 - 2q^2 + 1
-q^2 + 1; -q^2 + 1
1; 1
```

Scalar-times-unipotent input uses `unipotentClass: {label, characteristic}` with
the same complete rational label sets and field domains listed above for the
quadratic chart. Both quartic orientations use their recorded ordinary Green
row. The exchanged-factor alias `unipotent:'regular'` covers both rational
labels `2,2(11)` and `2,2(2)`, whose ordinary Green values agree. Field and
norm assumptions, square equations, outside-field and characteristic guards
are all validated before any θ value is evaluated.

The library retains `group`, an optional identity `coset`, and the actual
embedded `torus`. `weightFrame` records the defining-weight basis and optional
multiplier character. Each row of `coordinateWeights` is a character of the
original full lattice, parallel to the θ arguments and `coordinates`.
`specialize` takes integral character exponents in that chart, validates every
field/norm assumption and class condition, and evaluates exact cyclotomic terms.

The provider enumerates the exact geometric Weyl orbit, tests qF-fixed points
symbolically, and computes each Green factor from its connected centralizer.
Sp₄ and GSp₄ have connected semisimple centralizers, so each matching point
contributes once. Integral basis changes and reordered paired roots are
certified before the calculation. The fourth `maximumTerms` argument also
bounds construction of the geometric orbit.

| Current scope                                                                     | Verified cases                                                                                                                                                                                            | Explicit gaps                                                                                                                               |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Sp₄ and GSp₄, split ambient Frobenius                                             | Complete formal formulas above, transported root frames, prescribed norms, base-field, exchanged-factor and scalar quadratic strata; named scalar-times-unipotent classes in both characteristic branches | Other isogenies, further non-scalar unipotent strata, nonidentity unipotence in general self-dual factors and nonidentity ambient Frobenius |
| Split, mixed split/norm-one, double-negative, positive two-cycle and quartic tori | Native words [], [0], [0,1,0,1], [0,1,0], [0,1] and [1,0]; regular, repeated, fixed/nonfixed and distinct self-dual pairs; exact empty intersections retain their class conditions                        | Other isogenies, nonidentity unipotence in general self-dual factors and remaining cross-chart quartic combinations                         |

## Published split-torus comparisons

Exact independent comparisons use Breeding, [§4.2, Table 8](https://arxiv.org/pdf/1104.0705v2#page=22),
arXiv:1104.0705v2 (24 April 2016), printed page 22. His split Borel torus is
`diag(a,b,c/b,c/a)` and its character is χ₁(a)χ₂(b)σ(c). For the empty Weyl
word, the public GSp₄ theta coordinates are (λ₁,λ₂,μ)=(a,b,c).
The split Deligne–Lusztig character is this Borel-induced character, with
positive sign. The multiplier character σ remains arbitrary throughout.

Write z=γ^k, r=γ^i and, for C6, s=γ^j. These names denote formal nonzero
base-field variables; no field size, eigenvalue or generator is chosen by the
test. Breeding's odd-characteristic parameter ranges specify distinct class
representatives. For C1/C3 and C4/C5 they imply r≠±1. For C6 they imply
r,s≠1, r≠s and rs≠1. The symbolic API retains its own collision and field
conditions separately from the sum.

| Table 8 row | Semisimple spectrum and multiplier | Public class input                                                      |
| ----------- | ---------------------------------- | ----------------------------------------------------------------------- |
| C1          | (z,z,zr,zr), μ=z²r                 | One positive primary x=z, multiplicity 2, partition [1,1] in GL₂        |
| C3          | Same semisimple part as C1         | The same primary with partition [2], regular unipotence in GL₂          |
| C5          | (zr,z,z,z/r), μ=z²                 | One primary x=zr and one self-dual rank-one block ρ=z at identity       |
| C4          | Same semisimple part as C5         | The self-dual block has regular Sp₂ label `2(11)` in odd characteristic |
| C6          | (z,zr,zs,zrs), μ=z²rs              | Two distinct positive multiplicity-one primaries x=z and y=zr           |

Table 1 on printed page 9 supplies the matrices used for this alignment.
The two regular Sp₂ labels belong to one GSp class; `2(11)` selects a
representative of that existing rational orbit for C4.

For C1 and C3, set
A=χ₁(z)χ₂(z)σ(z²r). The published values are respectively
(q+1)A and A times
`1 + χ₁(r)χ₂(r) + χ₁(r) + χ₂(r)`.
This public construction selects the same two classes before any specialization:

```ts
import { rootdatum, symbolicElement, deligneLusztigExpression } from 'tschevie';

const group = rootdatum('csp', 4);
const x = symbolicElement('x', { fieldDegree: 1 });
const mu = symbolicElement('mu', { fieldDegree: 1 });
for (const partition of [[1, 1], [2]]) {
  const formula = deligneLusztigExpression(group, [], {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier: mu,
    cycles: [{ length: 1, sign: 1, multiplicity: 2, element: x, unipotentPartition: partition }],
  });
  console.log(formula.terms.length);
  console.log(formula.terms.map((term) => term.coefficient.coefficients.map(String).join(',')));
}
```

```text
4
[ '1,1', '1,1', '1,1', '1,1' ]
4
[ '1', '1', '1', '1' ]
```

Substitute x=z and μ=z²r symbolically in the argument trees. The four terms
are all pairs (z,z), (zr,zr), (zr,z), (z,zr), each with third argument z²r.
No character has been evaluated: χ₁, χ₂ and σ act independently on those
three arguments. This also tests nonsquare multipliers without replacing σ
by the trivial character.

For C4 and C5, put B=χ₁(z)χ₂(z)σ(z²). Their common four-term bracket is
`χ₁(r) + χ₁(r⁻¹) + χ₂(r) + χ₂(r⁻¹)`; its coefficient is B for C4 and
(q+1)B for C5. C6 has coefficient χ₁(z)χ₂(z)σ(z²rs) multiplying
`χ₁(r)+χ₁(s)+χ₂(r)+χ₂(s)+χ₁(rs)(χ₂(r)+χ₂(s))+χ₂(rs)(χ₁(r)+χ₁(s))`.

`test/fixtures/BreedingTable8.ts` records these five expanded mathematical
rows, their source version, character order and eigenvalue basis. The verifier
reduces the typed argument trees to integer powers in (z,r,s), one row for
each formal character. Equal monomials collect exact q polynomials; zero terms
are omitted and the result is sorted before comparison. Both actual and
expected coefficients use the same exact valuation/coefficient schema.
A regression checks different product associations, negative powers and term
orders. Source and freshly installed-package tests run without Julia or any
numerical substitution for q or theta. Other Table 8 rows await their own
class-coordinate alignment.

## Published positive-two-cycle comparisons

Breeding's [§4.3, Table 9, D2/D5](https://arxiv.org/pdf/1104.0705v2#page=23)
gives Siegel-induced characters π ⋊ σ. The following comparisons derive
Deligne–Lusztig values from those published entries, with the GL₂ cuspidal
sign conversion stated explicitly. They apply in odd characteristic.

In §2, printed p.3, Breeding chooses κ primitive in F\_(q⁴), then
ϑ=κ^(q²+1) and γ=ϑ^(q+1). Here ϑ denotes the paper's generator θ,
keeping it separate from the torus character. Set

```text
a = γ^k ϑ^i,       a^q = γ^k ϑ^(qi),       μ = γ^(2k+i) = N(a).
```

The ranges i∈{1,…,(q−1)/2}, k∈{1,…,q−1} imply a∉Fq. Thus
a²≠μ and a^q=μ/a≠a. Table 1, printed p.9, identifies D2 as the
semisimple spectrum (a,a^q,a,a^q); D5 has a size-two Jordan block on
each eigenspace. The connected GSp centralizer is the unitary similitude
group of degree two, with order q(q²−1)² in the source table. Its
unipotent selections are identity and regular, respectively.

The positive two-cycle torus in the Siegel Levi has coordinates (z,m),
with z∈F\_(q²)× and m∈Fq×, and character Λ(z)σ(m). In Breeding's
diagonal frame it is (z,z^q,m/z^q,m/z). The public native word
`[0,1,0]` uses the Weyl-conjugate frame (z,m/z^q,z^q,m/z), obtained
by interchanging the second reciprocal pair. This leaves z and m
unchanged, so the two formal character arguments are (a,μ) and
(a^q,μ), in that order of coordinates.

For Λ^q≠Λ, the positive-degree cuspidal GL₂ character `π_Λ` has
`χ_π(diag(a,a^q))=−Λ(a)−Λ(a^q)`. Oï's
[Lemma 2.14(4)](https://masaooi.github.io/DL.pdf#page=14) and
[Exercise 8.9](https://masaooi.github.io/DL.pdf#page=56)
identify `R_S^GL₂(Λ)=−π_Λ`. Its degree is 1−q, fixing the negative
sign independently. [Proposition 11.14](https://masaooi.github.io/DL.pdf#page=80)
then gives `R_T^G(Λ⊗σ)=−(π_Λ ⋊ σ)`. Applying these two negative
signs to the printed rows gives

```text
D2: (q+1) [Λ(a)σ(μ) + Λ(a^q)σ(μ)]
D5:         Λ(a)σ(μ) + Λ(a^q)σ(μ).
```

The multiplier character σ remains arbitrary. Its factor appears once in
each summand; Λ(a) already contains the source's γ^k factor. These are
two distinct torus points, with no specialization of q, a, Λ or σ.

`test/fixtures/BreedingTable9.ts` stores literal coefficients for both
the Siegel-induced and Deligne–Lusztig normalizations. The verifier
checks the original torus lattice, prescribed norm and a²≠μ guard,
then reduces the full typed arguments using a^q=μ/a. Separate public
GL₂ checks pin the cuspidal sign at the identity and at an elliptic
element. Source and installed-package tests also ensure that collapsing
the two arguments or discarding σ changes the expected expression.

## Published even-characteristic quartic comparison

[Enomoto, Table IV-2, printed p.94](https://ir.library.osaka-u.ac.jp/repo/ouka/all/8596/ojm09_01_07.pdf#page=21)
gives χ₅(k) on B₅(i). This comparison uses even q≥4. In §1, pp.75–77,
κ generates F\_(q⁴)× and τ=κ^(q²−1) has order q²+1. Table IV-1, p.92,
represents B₅(i) by h(τⁱ,τ^(qi)), where h(x,y)=diag(x,y,y⁻¹,x⁻¹).
The nonzero parameters i and k are each taken modulo q²+1 and the action
of {1,q,−1,−q}. Section 4, p.85, calibrates the inducing character by
ρ(k)(h(τ,τ^q))=τ̃^k, with τ̃ the fixed complex image of τ.

Use the public quartic chart above with multiplier 1, a=τⁱ and
N\_(4/2)(a)=1, and calibrate θ(h(τ,τ^q))=τ̃^k. The printed entry becomes

```text
R_T(theta)(B5(i)) = theta(a) + theta(a^q) + theta(a^-1) + theta(a^-q).
```

Here T is the negative two-cycle torus, with native word `[0,1]` or `[1,0]`.
Its rational Weyl group has order four. Every nonzero k is regular because
q²+1 is odd and coprime to q−1 and q+1. Thus `R_T(theta)` is irreducible;
[Oï, Corollary 8.5, Theorem 9.13 and Proposition 11.17](https://masaooi.github.io/DL.pdf)
fix its positive sign and cuspidality. The degree is (q²−1)², identifying
the generic χ₅ family; the calibrated four-term entry identifies its k orbit.
The ordinary-row identification here is scoped to q≥4, where the degree
separates the family; the library's existing q=2 tests remain separate checks.

The same column gives (q²−1)² at A₁ and 1−q² at A₂. The root matrix
x\_(2a+b)(1) in §1, p.76, has a rank-one square-zero nilpotent part, so A₂
has natural-vector Jordan label `211`. The symbolic scalar chart imposes
a²=1 and a^q=a, hence a=1 in characteristic two, leaving θ(1)=1.

These three selected entries agree with Lübeck's corrected
[`Sp4.0` table](https://github.com/oscar-system/GenericCharacterTables.jl/blob/21f3c10e11ceca94b56d21a6aecfa2891a9abae8/data/Tables/C2/Sp4.0.jl):
character `chi5`, classes `B5`, `A1` and `A2`. The
[table documentation](https://oscar-system.github.io/GenericCharacterTables.jl/stable/tables_list/#Table-Sp4.0)
records misprints elsewhere in Enomoto; p.85 also prints R₂ where the final
table and corrected parameter list use R₃. This fixture asserts the selected
entries and their normalization. `test/fixtures/EnomotoSp4.ts` stores their
literal coefficients and full typed θ arguments independently of the
production Green helpers; source and installed-package tests replay both
Coxeter orientations without choosing q, eigenvalues or θ.
