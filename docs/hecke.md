# Standard-basis Hecke algebras

`HeckeAlgebra` provides exact standard-basis arithmetic for every finite
crystallographic group supported by `Coxeter`. Its coefficients are rational
multivariate Laurent polynomials, so independent unequal parameters remain
symbolic. Import from `tschevie` or `tschevie/hecke`.

## Quadratic and braid conventions

A pair `(a_s,b_s)` defines `(T_s-a_s)(T_s-b_s)=0`, with the usual Coxeter braid
relations. The default pair is `(q,-1)` at every generator. A scalar constructor
argument replaces q uniformly; an array supplies one ordered pair per generator.
The two entries must agree componentwise across every odd Coxeter edge, as in
[CHEVIE's Hecke algebra conventions](https://jmichel7.github.io/Chevie.jl/stable/hecke/).
In the current crystallographic Coxeter systems, these are the edges of braid
length three. Even edges allow independent parameter pairs.

```js
import { Coxeter, HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie';

const a = P.variable('a');
const b = P.variable('b');
const H = new HeckeAlgebra(new Coxeter('A', 1), [[a, b]]);
const T = H.generator(0);
console.log(T.sub(a).mul(T.sub(b)).isZero);
console.log(T.mul(T).coefficient([0]).toString());
console.log(T.mul(T).coefficient([]).toString());
```

```text
true
a + b
-a*b
```

Parameters may specialize to zero. `new HeckeAlgebra(W, 0)` is the normalized
zero-Hecke specialization, with `T_s²=-T_s`. Taking every pair to `(0,0)` gives
the nil-Coxeter quadratic relation. General pairs also cover the normalization
`(v,-v^-1)` by using v as a named Laurent variable.

## Group words and written products

Generators are **zero based** and multiply in written order, matching the
existing Coxeter row-action convention. `H.generator(s)` gives `T_s`.
`H.basis(word)` gives `T_w` at the group element represented by word; it reduces
the group word first. `H.T(word)` multiplies the written generators, retaining
quadratic reductions when the word is nonreduced. It corresponds to CHEVIE's
`Tbasis(H)(word)`, with its one-based indices converted to zero-based indices.

```js
import { Coxeter, HeckeAlgebra } from 'tschevie';

const H = new HeckeAlgebra(new Coxeter('A', 2));
console.log(H.basis([0, 0]).equals(H.one));
console.log(H.T([0, 0]).equals(H.one));
console.log(H.T([0, 0]).coefficient([0]).toString());
console.log(H.T([]).equals(H.one));
```

```text
true
false
q - 1
true
```

`H.element([{ word, coefficient }, ...])` constructs a linear combination of
**group-element basis terms**, with the same word convention as `H.basis`.
Like terms are collected and zero coefficients disappear. `H.scalar(c)` embeds
a central coefficient at the identity. `H.zero` and `H.one` retain the parent.

Elements support `add`, `sub`, `neg`, `scale`, `mul`, nonnegative integer `pow`,
`equals` and `coefficient(word)`. Scalar arguments are lifted exactly. The
`terms` array is immutable, with canonical reduced words sorted by length then
word. Arithmetic between elements requires the same parent object; mismatched
parents raise `RangeError`, while `equals` returns false. Invalid generator
indices and negative, fractional or unsafe element powers raise `RangeError`.

## Exact coefficient arithmetic

`MultivariateLaurentPolynomial` represents a sparse sum of named monomials over
Q. Rational coefficients use the existing `Rational` class. Number arguments
must be safe integers; use `Rational` for fractions and `bigint` for large integers.
Variable names are ASCII identifiers starting with a letter, and exponents are
safe integers. Repeated variables and monomials are combined; fractions have
positive denominators and zero terms are omitted.

```js
import { MultivariateLaurentPolynomial as P, Rational } from 'tschevie';

const x = P.variable('x');
const y = P.variable('y');
const f = x.pow(-1).mul(y.pow(2)).mul(new Rational(1, 2));
console.log(f.toString());
console.log(f.evaluate({ x: 2, y: 3 }).toString());
console.log(JSON.stringify(f.toCanonical(['x', 'y'])));
```

```text
1/2*x^-1*y^2
9/4
[[[-1,2],"1/2"]]
```

Coefficient operations include `add`, `sub`, `neg`, `mul`, integer `pow`, exact
`equals` and rational `evaluate`. Negative powers are defined for a single
nonzero monomial, the units of this rational Laurent ring. Missing evaluation
variables, a zero value at a negative exponent, and a nonunit negative power
raise `RangeError`. Exponentiation uses integer division and supports exponents
beyond 32 bits.

`toCanonical(variableOrder)` returns sorted `[exponentVector, rationalString]`
pairs. The supplied basis must contain every occurring variable exactly once;
extra unused variables contribute zero coordinates. `toJSON()` records an
alphabetical variable basis and the same exact terms. Oracle comparisons use
this canonical representation in both Julia and TypeScript.

## Multiplication and verification

The shared kernel multiplies by a simple generator on the right. An ascent gives
`T_w T_s = T_ws`; a descent gives
`T_w T_s = (a_s+b_s)T_w - a_s*b_s*T_ws`. It obtains lengths and products from
the existing Coxeter root permutations. Reduced words and right transitions
are cached as they are encountered, allowing short calculations in large
ambient groups without enumerating the group.

The [stored oracle inventory](oracles.md#standard-basis-hecke-algebras) uses
pinned MIT Chevie.jl `Tbasis` products. Complete multiplication tables cover
A₁, A₂, B₂, G₂ and A₃; selected B₃ products cover the identity, generators and
longest element on either side. Independent checks exercise the defining
relations, associativity, group-algebra and zero/nil specializations,
transported unequal parameters and short E₈ calculations. Routine tests and
installed consumers read committed exact fixtures without Julia.

| Capability                | Scope                                                                                                                                                                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Standard-basis arithmetic | All current finite crystallographic Coxeter inputs, including reducible and trivial groups                                                                                                                                   |
| Parameters                | Exact ordered root pairs, independent variables, rational/Laurent coefficients and singular specializations                                                                                                                  |
| Reference comparisons     | 1,479 stored products and 50 written-word products across ten pinned cases                                                                                                                                                   |
| Further layers            | Canonical/Kazhdan–Lusztig bases, character tables, Schur elements, basis inversion, cyclotomic coefficient extensions and complex reflection groups, and infinite or noncrystallographic Coxeter inputs remain separate work |
