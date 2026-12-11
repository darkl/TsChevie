# Symbolic Deligne–Lusztig formulas

`deligneLusztigExpression` constructs a sum of exact Green polynomials in q
multiplied by formal torus-character values θ(t). Construction uses symbolic
eigenvalues, their field/norm declarations and a rational torus Weyl word.
Specialization supplies q, multiplicative eigenvalue phases and a character later.
The function and its types are exported from `tschevie` and `tschevie/unipotent`.

| Workflow                                         | Parameter                      | Guide section                                      |
| ------------------------------------------------ | ------------------------------ | -------------------------------------------------- |
| Split GLₙ, arbitrary Jordan types                | Array of named primary factors | [GL primary parameters](#gl-primary-parameters)    |
| Split Sp₂ₙ/GSp₂ₙ, regular semisimple classes     | `stratum:'regular-cycles'`     | [Signed cycles](#regular-symplectic-signed-cycles) |
| Sp₄/GSp₄, repeated eigenvalues and mixed classes | Named rank-two stratum         | [Rank-two charts](symbolic-symplectic.md)          |

Inspect `terms`, `conditions` and the torus coordinates before calling
`specialize`. Class existence, an empty torus intersection and cancellation
of nonzero θ terms are separate outcomes. The [coverage inventory](coverage.md)
records supported lattices and Frobenius actions. For exact values on a supplied
rational mixed class, use the [finite-field evaluator](deligne-lusztig.md#exact-values-on-a-rational-mixed-class).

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
