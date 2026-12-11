# Deligne–Lusztig class functions

Three public interfaces compute Deligne–Lusztig characters using exact Green
functions. They are exported from `tschevie/unipotent` and `tschevie`:

| API                        | Inputs                                                                            | Result                                                                                   |
| -------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `deligneLusztigCharacter`  | Split GLₙ datum and a Weyl word for T                                             | Symbolic R_T(1) on all primary class types, with exact specialization                    |
| `deligneLusztigExpression` | GLₙ primary parameters, regular Sp₂ₙ/GSp₂ₙ signed cycles or constrained C₂ strata | q-free sum of exact Green coefficients times formal θ(t), with separate class conditions |
| `deligneLusztigMixedValue` | Rational mixed-class catalog, embedded T, class selection and optional integral θ | Exact cyclotomic R_T(θ)(su), retaining each point, transport and symbolic Green term     |

The mixed-class interface uses the existing connected-centralizer providers;
its [scope table](#coverage-and-dependencies) records the current return-family
and Frobenius requirements.

`deligneLusztigCharacter(G, word)` and `new DeligneLusztigCharacter(G, word)`
compute the full class function R_T^GLₙ(1) for a split GLₙ datum. `word` is a
zero-based Weyl word defining the rational maximal torus; `[]` selects the split
torus. The torus character is trivial. The signed Deligne–Lusztig normalization
permits negative degrees.

```js
import { rootdatum, deligneLusztigCharacter } from 'tschevie';

const G = rootdatum('gl', 2);
const split = deligneLusztigCharacter(G);
const elliptic = deligneLusztigCharacter(G, [0]);
const distinctEigenvalues = [
  { degree: 1, partition: [1] },
  { degree: 1, partition: [1] },
];
const irreducibleQuadratic = [{ degree: 2, partition: [1] }];
console.log(split.value(distinctEigenvalues).toString());
console.log(elliptic.value(irreducibleQuadratic).toString());
console.log(elliptic.degree.toString());
console.log(split.scalarProduct(elliptic), elliptic.scalarProduct(elliptic));
```

```text
2
2
-q + 1
0n 2n
```

## Symbolic formulas in eigenvalue parameters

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

### Regular symplectic signed cycles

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
orbit enumeration. Nonregular strata in higher rank and nonidentity ambient
Frobenius remain coverage gaps.

### Constrained Sp4 and GSp4 expressions

The same public function accepts a `SymplecticExpressionParameter` for a
certified Sp₄ or GSp₄ lattice. Construct GSp₄ with `rootdatum('csp', 4)`.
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
variable retains F(a) as a `frobenius` node. None of these operations selects q
or a finite-field generator.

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

The supported strata are:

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

#### Two negative one-cycles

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

#### A split pair with a norm pair or a fixed plane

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

#### One fixed pair and one nonfixed norm pair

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

#### Two distinct self-dual eigenspaces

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

#### Regular quartic torus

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

#### Shorter quartic orbits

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

| Current scope                                                                     | Verified cases                                                                                                                                                                                            | Explicit gaps                                                                                                   |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Sp₄ and GSp₄, split ambient Frobenius                                             | Complete formal formulas above, transported root frames, prescribed norms, base-field, exchanged-factor and scalar quadratic strata; named scalar-times-unipotent classes in both characteristic branches | Other isogenies, further non-scalar unipotent strata, higher symplectic ranks and nonidentity ambient Frobenius |
| Split, mixed split/norm-one, double-negative, positive two-cycle and quartic tori | Native words [], [0], [0,1,0,1], [0,1,0], [0,1] and [1,0]; regular, repeated, fixed/nonfixed and distinct self-dual pairs; exact empty intersections retain their class conditions                        | Other isogenies, nonregular higher-rank strata and remaining cross-chart quartic combinations                   |

## Primary types and exact values

A `GeneralLinearClassType` is an array of `{ degree, partition }` entries.
Each entry denotes a **distinct nonzero monic irreducible polynomial** over
`F_q`. Its degree is `degree`, and `partition` gives the Jordan block sizes
over `F_(q^degree)`. Thus the sum of `degree * sum(partition)` equals n.
Repeated identical entries stand for different irreducible polynomials.
Input entry order and partition order are normalized.

The trivial torus character makes R_T(1) constant on all actual classes with
the same primary type. This catalog therefore gives the full class function,
including non-unipotent classes. A single degree-one primary entry describes
a central scalar times a unipotent element; its value is the corresponding
ordinary Green function. Degree-one entries with partition `[1,1]` and two
separate entries with partition `[1]` describe different semisimple parts.

`value(type)` returns an exact `LaurentPolynomial` in q. `classInfo(type)`
returns a canonical label and frozen primary parameters, the centralizer
order, the size of each individual class, and `classMultiplicity`, the number
of actual classes with that type. The multiplicity is a
`RationalLaurentPolynomial`; its finite-field evaluations are nonnegative
integers. `classTypes` enumerates the complete q-independent catalog lazily,
and `values` follows that order, caching its frozen array on first access.
Each numeric specialization also caches its realizable catalog and values.
Prefer `value(type)` for individual queries
in larger dimensions, where the full catalog grows quickly.

## Specialization and scalar products

`specialize(q)` validates a prime power and returns exact `bigint` values and
cardinalities. Its `classTypes` contains the realizable types at that field;
`values` is parallel to it. Types requiring too many distinct irreducible
polynomials have multiplicity zero and are omitted. A numeric query on such
a type raises `RangeError`.

```js
import { rootdatum, deligneLusztigCharacter } from 'tschevie';

const f = deligneLusztigCharacter(rootdatum('gl', 2)).specialize(3);
console.log(f.classTypes.reduce((sum, c) => sum + c.classMultiplicity, 0n));
console.log(f.classTypes.reduce((sum, c) => sum + c.classMultiplicity * c.classSize, 0n));
console.log(f.values.join(', '));
```

```text
8n
48n
2, 4, 1, 0
```

`decomposition` gives the signed coefficients in the orthonormal unipotent
character basis, parallel to `characterNames`. It reuses exact torus
[Lusztig induction](harish-chandra.md). `degree` and `groupOrder` are symbolic
polynomials. `scalarProduct(other)` uses that decomposition, independently
of class-value construction; distinct torus partitions are orthogonal and
the self-product equals the symmetric-group centralizer order of the torus
partition. Tests also compute the full weighted class sums directly.

The original `group`, explicit identity `coset`, `torus`, `torusCoset` and
`twistWord` retain the caller's integral paired lattices and root frame.
`naturalWeights` certifies a unimodular natural GL basis. Reordered paired
roots and integral changes of ambient basis are supported. A different
isogeny lattice or nonidentity full Frobenius raises `RangeError`.

## Torus and semisimple class matching

`semisimpleTorusIntersection` supplies the exact rational-class matching step
for an embedded torus. It reuses the semisimple splitting and retains each
connected-centralizer torus transport separately. The [matching guide](torus-intersection.md)
gives a PGL₄ example where one torus point has two different transports.

The current GL class function exposes its ambient datum and `twistWord`.
These reconstruct the same embedded torus for matching:

```js
import {
  rootdatum,
  deligneLusztigCharacter,
  Rational,
  ss,
  rationalSemisimpleClasses,
  subspets,
  semisimpleTorusIntersection,
} from 'tschevie';

const character = deligneLusztigCharacter(rootdatum('gl', 3), [0]);
const ambient = character.coset ?? character.group;
const T = subspets(ambient, [], character.twistWord);
const splitting = rationalSemisimpleClasses(
  ambient,
  ss(character.group, [0, 0, new Rational(1, 2)]),
  3,
);
const intersection = semisimpleTorusIntersection(splitting, T);
console.log(JSON.stringify(T.F) === JSON.stringify(character.torusCoset.F));
console.log(intersection.points.length, intersection.points[0].transports.length);
```

```text
true
1 1
```

The matching result carries exact point coordinates and full lattice/Frobenius
transports. Broader class-function providers can combine these with torus
characters and verified centralizer Green data. The GL primary-type evaluator
continues to use its cycle-allocation formula.

## Character formula and validation

For a class with primary factors (dᵢ, μᵢ), its semisimple centralizer is
a product of groups GLₘ(qᵈ), with m equal to the size of μᵢ in factor i. The
[Deligne–Lusztig character formula, Theorem 4.2](https://publications.ias.edu/node/372)
sums the ordinary Green values of these factors over all torus-cycle
allocations. An allocation νᵢ contributes when the union of the scaled
partitions dᵢνᵢ is the ambient torus partition λ. Its exact integer weight is
`z_λ / ∏ᵢ z_νᵢ`, where `z_λ` is the symmetric-group centralizer order. Each factor
uses the existing shared type-A Green computation with q replaced by q^dᵢ.
Class-only queries and the character decomposition keep Green matrices lazy.

The committed exact oracles use a separate construction: pinned Chevie.jl
Lusztig restriction to the rational semisimple centralizer, followed by its
unipotent-character values. Complete primary catalogs cover dimensions 1–5;
selected mixed types cover dimensions 6 and 8. Every torus partition is
checked in each recorded dimension. All coefficients, degrees, centralizer
orders, class sizes and multiplicities are compared in the same canonical
exact schema. Julia is an explicit fixture-generation dependency; ordinary
tests and CI read the stored data. See the
[oracle methodology](oracles.md#full-gl-delignelusztig-class-functions).

## Exact values on a rational mixed class

`deligneLusztigMixedValue(mixed, torus, selected=0, options={})` computes
R_T(theta)(su) for one owned rational mixed class. Import it from `tschevie`
or `tschevie/unipotent`. The existing `deligneLusztigCharacter` API supplies
q-polynomial GL class-type catalogs independently of this finite-field operation.

Construct `mixed` with `mixedClasses(rationalSemisimpleClasses(...))` and use a
root-free `subspets` of that same ambient datum and full Frobenius as `torus`.
`selected` is a zero-based mixed-class index or its actual record. The field
size comes from the splitting. `options.character` is an integral row in the
original ambient character lattice, with
`theta(t) = exp(2*pi*i*point.evaluate(character))`; omission selects the zero
row and hence the trivial character. Adding a row of qF_T−I leaves the finite
torus character unchanged. Coordinates, phases and values remain exact.

For the split PGL₄(F₃) involution, choose the connected label (J,I). Its two
component transports in a (2,1,1) torus give Green polynomials q+1 and 1−q:

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  deligneLusztigMixedValue,
} from 'tschevie';

const G = rootdatum('pgl', 4);
const splitting = rationalSemisimpleClasses(G, ss(G, [0, new Rational(1, 2), 0]), 3);
const mixed = mixedClasses(splitting, 0);
const representative = mixed.connectedClasses.find((c) => c.name === '2,11');
if (representative === undefined) {
  throw new Error('Expected the connected (J,I) label');
}
const torus = subspets(G, [], [0]);
const trivial = deligneLusztigMixedValue(mixed, torus, 1, { representative });
const signed = deligneLusztigMixedValue(mixed, torus, 1, {
  representative,
  character: [0, 1, 0],
});
const nonsplit = deligneLusztigMixedValue(mixedClasses(splitting, 1), torus);
console.log(trivial.value.toBigInt(), signed.value.toBigInt(), nonsplit.value.toBigInt());
console.log(trivial.terms.map((t) => t.green.toRationalPolynomial().toString()).join('; '));
console.log(trivial.terms.map((t) => t.weight.toString()).join(', '));
```

```text
2n -2n 0n
q + 1; -q + 1
1, 1
```

Each result retains `mixed`, `mixedClass`, the actual connected `representative`,
`torus`, integral `character`, `fieldSize`, complete `intersection`, `terms`
and exact cyclotomic `value`. A term holds its original `point` and individual
`transport`, Green row and column, symbolic `green`, specialized `greenValue`,
`theta`, `weight` and `contribution`. Arrays and records are immutable.
`options.representative` accepts another actual member of the selected mixed
class; its individual Green terms can differ, while the summed class value agrees.

The [Deligne–Lusztig character formula, equation (7.1)](https://londmathsoc.onlinelibrary.wiley.com/doi/full/10.1112/blms.12899)
divides the rational conjugator sum by |C_G(s)^0F|. Our matching records already
represent the connected-centralizer cosets in that sum, so each transport has
weight one. Equal torus matrices and equal Green values retain separate terms.
For (J,J) in this example both terms are 1, giving 2. At the semisimple class
both are 1−q², giving −16 at q=3. The C₃-component PGL₃(F₄) control has six
separate terms, including repeated torus matrices.

A nonreal character pins the positive phase convention even on a torus:

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  deligneLusztigMixedValue,
} from 'tschevie';

const G = rootdatum('gl', 1);
const mixed = mixedClasses(rationalSemisimpleClasses(G, ss(G, [new Rational(1, 3)]), 4));
const result = deligneLusztigMixedValue(mixed, subspets(G, []), 0, { character: [1] });
console.log(JSON.stringify(result.value.toCanonical(3)));
```

```text
["0","1"]
```

The value is ζ₃ in basis (1,ζ₃). Ordinary Green-row lookup is a family
capability: split B/C signed cycles, split-return type-A factor orbits, products
and supported coupled central tori reuse their existing tables. A length-d factor orbit uses its ordered return
word over F\_(q^d); intermediate root reversals are absorbed by the transported
factor frame. Native twisted-D₂ rows keep their actual isogeny and rational
component columns while matching their ordinary Weyl-coset labels. Root-free connected centralizers retain any
finite central Frobenius. A certified empty intersection returns zero before
requesting Green data. Within-factor return twists, such as a unitary A₂ return, and other
centralizers require a corresponding ordinary-row provider and otherwise raise
`RangeError`. Factor permutation itself is supported when the independent
lattice blocks or the native coupled provider certify the reduction.
`maximumPoints` and `maximumElements` have the same complete-enumeration
contract as [torus intersection](torus-intersection.md). There is no partial sum
when a limit is exceeded. These bounds apply before any value is returned.

## Nonempty Frobenius-permuted centralizers

The nonsplit rational projective involution has its two A₁ factors exchanged
by Frobenius. The ordinary Green provider returns the A₁ table over F₉ at q=3,
with formal entries q²+1 and 1−q². Both rational torus points and each component
transport retain weight one. This gives nonempty evaluations:

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  deligneLusztigMixedValue,
} from 'tschevie';

const G = rootdatum('pgl', 4);
const splitting = rationalSemisimpleClasses(G, ss(G, [0, new Rational(1, 2), 0]), 3);
const mixed = mixedClasses(splitting, 1);
const pairs = subspets(G, [], [0, 2]);
const quartic = subspets(G, [], [0, 1, 2]);
console.log(
  [0, 1].map((i) => deligneLusztigMixedValue(mixed, pairs, i).value.toBigInt()).join(', '),
);
console.log(
  [0, 1]
    .map((i) =>
      deligneLusztigMixedValue(mixed, pairs, i, {
        character: [1, 1, 0],
      }).value.toBigInt(),
    )
    .join(', '),
);
console.log(
  [0, 1].map((i) => deligneLusztigMixedValue(mixed, quartic, i).value.toBigInt()).join(', '),
);
const result = deligneLusztigMixedValue(mixed, pairs);
console.log(result.intersection.points.length, result.terms.length);
console.log(result.terms[0].green.toRationalPolynomial().toString());
```

```text
40, 4
0, 0
-16, 2
2 4
q^2 + 1
```

The two mixed labels are s and sJ, with connected unipotent labels `11,11`
and `2,2`. There are ten lines over F₉ at identity and one fixed line for a
regular unipotent norm. The (2,2) torus has two projective matches and two
component transports each; the ratio character has opposite signs on the two
matches. The (4) torus has one match and two elliptic-return contributions.

This reduction applies to arbitrary certified factor-cycle lengths. The
ordered return word is shared with the Levi-map implementation and uses the
inverse root action phi⁻ᵏ in its k-th pass. The existing provider performs the
exact substitution q→q^d. Its family operation rejects unsupported actions
remaining inside a returned factor. A connected central-torus quotient can
supply this reduction while the public mixed record and all transports retain
the caller's original lattices and full Frobenius. The
[oracle guide](oracles.md#nonempty-factor-cycle-mixed-values) separates the
complete PGL₄ fixtures from higher-cycle and isogeny regression controls.

## Symplectic transvections and central multiples

The B/C provider resolves ordinary torus words by signed cycle type in every
rank, using the caller's paired Cartan frame. This includes the two distinct
reflection classes in rank two. For Sp₄ in odd characteristic, the independent
fixtures evaluate a transvection and its product with −I on both rational
component labels.

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  deligneLusztigMixedValue,
} from 'tschevie';

const G = rootdatum('sp', 4);
const center = ss(G, [new Rational(1, 2), new Rational(1, 2)]);
const mixed = mixedClasses(rationalSemisimpleClasses(G, center, 3));
const transvections = mixed.classes.filter((cl) => cl.representative.name.startsWith('211('));
for (const word of [[], [0], [1]]) {
  const T = subspets(G, [], word);
  console.log(
    transvections.map((cl) => deligneLusztigMixedValue(mixed, T, cl).value.toString()).join(', '),
  );
}
console.log(
  deligneLusztigMixedValue(mixed, subspets(G, []), transvections[0], {
    character: [1, 0],
  }).value.toString(),
);
```

```text
16, 16
10, 10
-8, -8
-16
```

The native Sp₄ frame has long root 2e₀ at index 0 and short root e₁−e₀ at
index 1. The center has phase coordinates (1/2,1/2), so the first natural
weight evaluates to −1. Each selected mixed class has one torus point and
one component transport of weight one. The two transvection labels stay
distinct even though these values agree.

For a transvection u=I+vφ, a stable Lagrangian contains v, and u acts trivially
on it. In dimension four there are q+1 such planes, each containing q+1
lines, giving R₁(u)=(q+1)². Multiplication by −I preserves exactly the same
flags. More generally, the split transvection value in Sp₂ₙ is

```text
product(i=1..n-1)(q^i+1) * product(i=1..n)(1+q+...+q^(i-1)).
```

The two nonsplit reflection values also follow from flag counts. Fixed
isotropic lines number q²+q+1; fixed Lagrangians number q+1. For a rank-one
standard parabolic P_s, its permutation character is (R₁+R_s)/2, hence:

| Word  | Rational torus                 | Signed R_T(1) at u | Hogan Table 4 row |
| ----- | ------------------------------ | ------------------ | ----------------- |
| `[]`  | Split, order (q−1)²            | (q+1)²             | H₃, same sign     |
| `[0]` | Mixed one-cycles, order q²−1   | q²+1               | H₅, opposite sign |
| `[1]` | Positive two-cycle, order q²−1 | 1−q²               | H₂, opposite sign |

[Hogan, Tables 2 and 4, pp. 10–11](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=kent1489766963453771&disposition=inline)
uses positive-degree generalized characters. H₂ and H₅ therefore require a
minus sign to obtain the signed Deligne–Lusztig normalization used by this
API. The expected values above are derived from complete and partial flags;
the [oracle guide](oracles.md#symplectic-mixed-values-from-isotropic-flags)
records the exact coefficient format and field controls.

## Coverage and dependencies

| Scope                                                | Status                                                                                                                      |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| R_T^GLₙ(1), every rational Jordan type               | Rank-general exact implementation; natural GL lattices and identity cosets                                                  |
| Symbolic oracle coverage                             | Complete dimensions 1–5; mixed types in dimensions 6 and 8, every torus partition                                           |
| Independent full-group checks                        | Class mass and weighted scalar products in dimensions 2–5 at q=2,3,4                                                        |
| Given rational mixed class, integral torus character | Exact cyclotomic values through the B/C signed-cycle provider, type-A split-return cycles, native permuted-A₁ axes and tori |
| Further nonempty centralizers                        | Ordinary-row lookup is explicit per return family; within-factor twists and other Green-row providers remain separate       |
| Independent symplectic mixed coverage                | Sp₄ split at q=3,5,9 and reflection tori at q=3,5, both central parts and rational labels; split Sp₆ at q=3,5               |
| Further ordinary-table cross-checks                  | Corrected Srinivasan/Przygocki recomposition and Shinoda CSp₄ comparisons are separate reference gaps                       |
| General class-function arithmetic                    | A broader shared domain is needed for functions that distinguish primary polynomials                                        |
