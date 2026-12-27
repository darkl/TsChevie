# Ordinary characters of the Ree groups of type F₄

`reeF4Catalog({ mParity })` describes the full fixed group $^2F_4(Q)$ with
$Q=2^{2m+1}$ and $m\geq 0$. Select `0` for even $m$ (including $Q=2,32$)
or `1` for odd $m$ (including $Q=8,128$). This fixes the cubic charts.
The formulas retain $Q$, $t=2^m$ and $r=\sqrt{2Q}=2t$ symbolically.

## Choosing a row and a class

The following example selects a cuspidal row in a Suzuki series and a
mixed class with a specified regular unipotent part.

```ts
import { CyclotomicNumber, reeF4Catalog } from 'tschevie';

const G = reeF4Catalog({ mParity: 1 });
const row = G.characterFamily(8, '+');
const column = G.classFamily(8, '+');
const value = row.expression(column);
const mean = row.uniformExpression(column);

const polynomial = value.polynomialValue(8, [1], [1]);
const z = value.specialize(8, [1], [1]);
console.log(z.a.equals(CyclotomicNumber.rootOfUnity(4).mul(-2)));
console.log(mean.specialize(8, [1], [1]).toBigInt());
```

```text
true
0n
```

The first tuple gives the character digits, the second the class digits.
An empty tuple represents a fixed parameter. Both evaluation methods check
the field, ranges and exclusions. `polynomialValue` evaluates the phases
alone. `specialize` also evaluates the coefficients, returning an exact
cyclotomic radical value.

Use `G.classes` and `G.characters` for the 51 families on each side.
Each family has a `domain` with a multiplicity polynomial. A family exists
when this polynomial is positive. Class sizes and centralizers describe
one class, and degrees describe one character. The sum of multiplicities
on either side is $Q^2+4Q+17$. The underlying 18 semisimple types in
`G.semisimple` and `G.series` each account for $Q^2$ orbits in total.

## Local labels

The type numbers follow [Himstedt–Huang, Appendix B](https://arxiv.org/abs/1003.1337),
where $q^2=Q$. The class label defaults to `'1'`. The character label is
required. Local orders in this guide refer to the connected centralizer
of the semisimple parameter.

| Type           | Local factor | Class labels                                               | Character labels      |
| -------------- | ------------ | ---------------------------------------------------------- | --------------------- |
| 1              | Full group   | Native rational columns                                    | Native unipotent rows |
| 2, 8, 10       | Suzuki       | `1`, `involution`, `+`, `-`                                | `1`, `+`, `-`, `St`   |
| 3, 6           | SL₂          | `1`, `regular`                                             | `1`, `St`             |
| 5              | SU₃          | `1`, `transvection`, `regular:0`, `regular:1`, `regular:2` | `1`, `lambda`, `St`   |
| 4, 7, 9, 11–18 | Torus        | `1`                                                        | `1`                   |

Type 1 uses the [unipotent value table](green-values.md#ree-f4-unipotent-values)
directly on pure classes. The other columns use the eleven rational Green
rows and the native Fourier blocks. `G.almostValue(i, column)` exposes the
individual almost characters in zero-based provider order.

The two Suzuki regular marks distinguish fusion of the unipotent part
to `(B2)2` and `(B2)2_(2)`, respectively. The positive character has
positive imaginary difference from its partner on `(B2)2`. Their
pure difference uses generalized Green rows 12, 13 and 14 for types
2, 8 and 10. On a matching mixed class the sign follows its fusion mark.
In both GenericCharacterTables.jl branches the local $u_2$ is positive.
With Himstedt's Table A.1 and $\varepsilon_4=i$, the representative
$c_{2,2}$ of Himstedt–Huang Table B.8 has the negative fusion mark.

For type 5 the real regular mixed class has mark zero. The other marks
use the ambient Lang cocycle $s^j$, with return exponent $2j$ on one
unitary factor. Thus almost slots 5 and 17 on `regular:j` are
$Q\zeta_3^j$ and $Q\zeta_3^{-j}$. Positive displacement takes $j$ to
$j+1$ modulo three. In both Julia tables the local $u_2,u_3,u_4$ here
have marks $0,1,2$. To compare a unitary matrix convention, let $n$
carry $s^{-1}$ to $s$. In one factor take the determinant $D'$ of a
full unitary conjugator taking $u$ to $nu^{-1}n^{-1}$. The image $s_1$
of the semisimple element determines $j$ by
$s_1^{2j}=(D')^{(Q+1)/3}I$. Inverting the cubic generator interchanges
both the nonreal marks and the conjugate character labels.

## Torus coordinates and phases

Write $d_0=Q-1$, $d_\pm=Q\pm r+1$, $b=Q+1$, $c=Q^2-Q+1$ and
$e_\pm=Q^2+Q+1\pm r(Q+1)$. Each digit is an integer from zero up to
the indicated modulus, with the upper bound excluded.

| Type          | Moduli                                                        | Conditions and orbit action                           |
| ------------- | ------------------------------------------------------------- | ----------------------------------------------------- |
| 1, 5          | None                                                          | One fixed representative on each side                 |
| 2, 3          | $d_0$                                                         | Nonzero, modulo inversion                             |
| 6             | $b$                                                           | Exclude the subgroup of order three, modulo inversion |
| 8, 10         | $d_-,d_+$ respectively                                        | Nonzero, modulo the four powers of $Q$                |
| 4, 13, 14, 15 | Two digits with the same modulus $d_0,d_-,d_+,b$ respectively | Regular, modulo the rational Weyl group               |
| 7, 9, 11, 12  | One digit modulo $d_0 b,d_0 d_-,d_0 d_+,d_-d_+$ respectively  | Regular, modulo the rational Weyl group               |
| 16, 17, 18    | One digit modulo $c,e_-,e_+$ respectively                     | Regular, modulo the rational Weyl group               |

The [Ree isogeny](root-data.md#ree-f4-isogeny) uses the long-first paired
basis. `domain.charts` embeds the same parameter into each incident torus.
A chart uses integral polynomials in **t**. Multiply its numerator by the
digit column and divide by its denominator to get coordinates in turns,
modulo integers. Use $[1]$ in this multiplication for a fixed label.
In the first chart every vector in `domain.exclusions` must have
nonintegral pairing with the point. These are roots for classes and
coroots for characters. `coordinates(Q, digits)` returns that point and
`orbit(Q, digits)` gives the equivalent points in the same chart.

Orders, moduli, multiplicities and character expressions use **Q** with
half-integral powers. A term of `value.terms` with coefficient $a$ and
`theta` numerator $N$ and denominator $d$ contributes
$a\exp(2\pi i k^\mathsf{T}Nj/d)$. The digits are $k,j$ as above.
In a common torus the exponent is the pairing $x(twJ-I)Ay$ for
a rational Weyl action $A$. The denominator in the type 5 diagonal can
retain $t$ modulo nine even after fixing the parity of $m$.

The regular cyclic generators come from integral vectors whose return
translates span with index a power of two. This index is coprime to
the odd torus order, so the vectors generate the full finite quotient.
For two equal moduli the quadratic return relation kills both generators
by that modulus, and the order proves independence. To count regular
orbits the catalog subtracts the singular orbits from each torus with
weight $|W(T)^F|/|W_H(T)^F|$, then divides by $|W(T)^F|$.

### Comparing Suzuki generators

The intrinsic basic exponents in the three cuspidal differences have
numerators $2(t+1),2(t-1),-2(t+1)$ in type order 2, 8, 10. To compare
with the split difference in GenericCharacterTables.jl and the other two
in Himstedt–Huang Table B.11, multiply the **published product** of the
two digits by $-2(t-1)^2,-t^2,t^2$ respectively to get the native
product modulo $d_0,d_-,d_+$. The resulting exponent orbits have
numerators $\pm(2t-2)$, $\{\pm t,\pm(t-1)\}$ and
$\{\pm t,\pm(t+1)\}$. These comparisons fix the product only.
An external generator for either lattice needs its own comparison.
A fourth-root convention also needs the class fusion above.

## The boundary at Q = 2

```ts
import { reeF4Boundary } from 'tschevie';

const { full, tits } = reeF4Boundary();
console.log(full.characters.length);
console.log(tits.characters.length);
const pair = tits.characters.filter((row) => row.parents[0].degree === 52n);
const lifts = tits.classes.filter((c) => c.full.family.label === 'F4_(-1)');
console.log(pair[0].value(lifts[0]).toString());
```

```text
29
22
Cyclotomic(8; 0, -1, 0, -1)
```

Only types 1, 5, 10 and 18 survive. The full group has order 35,942,400.
Its derived Tits group has index two. The nontrivial linear twist gives
twelve pairs restricting irreducibly and five fixed characters whose
restrictions split. `constituent` orders the two summands, and `lift`
distinguishes the classes above each split full-group class. A zero mark
indicates an unsplit restriction or class. The positive lifts over
`F4_(-1)` and `F4_(E4^3)` are inverse. The remaining positive lifts are
independent choices. Section 4 of the
[Ree F₄ paper](https://github.com/darkl/TsChevie/blob/dbb40ab1fce107b2911c68ce8622a304c6b6a42b/papers/exceptional/ree-f4/ree-f4.pdf)
gives the five differences and the comparison with the ATLAS conventions.

See the [independent checks](oracles.md#ree-f4-ordinary-families) for
the two generic branches, their character coverage and both boundary tables.
