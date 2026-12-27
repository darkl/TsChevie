# Ordinary characters of E₈ in odd characteristic

Use `oddE8Catalog({ qMod60 })` with the residue of the field size $q=p^f$
modulo sixty. The residue determines the characteristic case and the
rational returns. The catalogue keeps the indeterminate $q$ and the two
sets of integral torus parameters.

| Field           | Exponent $f$                     | `qMod60`           | Rational semisimple families |
| --------------- | -------------------------------- | ------------------ | ---------------------------- |
| $3^f$           | $1,2,3,0$ modulo 4, respectively | 3, 9, 27, 21       | 833                          |
| $5^f$           | odd, even, respectively          | 5, 25              | 849                          |
| $p^f$, $p\ge 7$ | any positive integer             | any unit modulo 60 | 850                          |

The sixteen good residues are $1,7,11,13,17,19,23,29,31,37,41,43,47,49,53,59$.
For example, `qMod60: 7` includes both 7 and 67. The two lifts to a
residue modulo 120 give the same intrinsic signs. At each sign comparison
the calculation clears denominators and checks all compatible lifts to
the required precision.

At five the involution on the $E_6(a_3)$ support of
$E_6 A_2$ distinguishes two ordinary values, even at the same cubic mark.

```ts
import { oddE8Catalog } from 'tschevie';

const t = oddE8Catalog({ qMod60: 5 });
const row = t.characters.find((r) => r.domain.record === 1 && r.label === 'χ68')!;
const pair = ['u20,3@1', 'u21,3@1'].map(
  (label) => t.classes.find((c) => c.domain.record === 3 && c.label === label)!,
);
const expressions = pair.map((c) => row.expression(c));
// Each sum has one term, with coefficients q − q² and q + q² respectively.
const coefficients = expressions.map((e) => [...e.terms][0].coefficient);
const values = expressions.map((e) => e.specialize(5));
console.log(values.map((x) => x.toBigInt()).join(', '));
```

```text
-20, 30
```

## A mixed fifth-root value

On the regular pair in $A_4^2$ (record 5), the component group has
order five. The rational return is split, simultaneous graph, or a
two-factor cycle according as $q$ is $1$, $4$, or $2,3$ modulo five.
The two cycles have different lattice maps, even though both return a
unitary factor over the quadratic extension.

```ts
import { oddE8Catalog, oddE8FromInverse } from 'tschevie';

const a = oddE8Catalog({ qMod60: 7 });
const origin = a.classes.find((c) => c.quintic === 0)!;
const column = oddE8FromInverse(origin, 1); // j = 2
const row = a.characters.find((r) => r.domain.record === 1 && r.label === 'χ163')!;
const formula = row.expression(column);
const terms = Array.from(formula.terms);
console.log(column.quintic, terms.length);
```

```text
2 1
```

Write $\zeta=\exp(2\pi i/5)$. The expression here is
$(q^4-1)/5+q^4\zeta^3$. More generally the almost row with index
$164-k$ has value $q^4\zeta^{kj}$, while the corresponding ordinary row
has constant part $(q^4-1)/5$ and an additional $q^4\zeta^{k j^{-1}}$
only for $j\ne0$. The inverse is multiplicative modulo five.
The exponent difference comes from the Fourier transform.

## Parameters

Select a class in `classes` and a row in `characters` from the same
catalogue. `oddE8Character(row, column)` and `row.expression(column)`
return the full symbolic sum. Each term carries a coefficient in half
powers of $q$ and a bilinear phase in turns. To inspect just the torus
contribution, use `{ projection: 'uniform' }`.

As in [characteristic two](e8-even.md#choosing-a-family), each domain gives
the embedded roots, Frobenius, normalizer, integral charts, exclusions and
multiplicity. Use `characterChart` and `classChart` to select translates,
then `specialize(q, characterParameters, classParameters)` to check the
open conditions and evaluate. Multiplicities count rational orbits.
A symbolic family can be empty over a particular field.

`domain.record` is the first index of
[Lübeck's semisimple classification](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/CentSSClasses/SemisimpleClassInfo_E8.txt).
The dual isolated D₈ series uses all twenty signed-cycle coordinates.
At E₇A₁ the split induction orders coincident torus labels and the
nonsplit induction preserves 76 and 75 in that order. At E₆A₂ the
three-cycle induction distinguishes the pair 29 and 30.

## Rational marks

For the identity semisimple point, `oddE8Green` supplies the labelled
rational columns and the Green, almost and ordinary unipotent matrices.
In good characteristic the 166 almost rows consist of 112 principal
coordinates, 25 induced from D₄, 12 from E₆, four from E₇ and thirteen
individual cuspidals. Of the last thirteen only $A_{165}$ contributes
on pure columns, with $q^{20}$ times the sign of the $S_5$ mark on
$2A_4$. The $D_8(a_3)$ origin is the trivial Frobenius action on $S_3$.
Its three marks are identity, transposition, three-cycle. The sign
trace of almost row 84 changes by $-1$ when $q\equiv-1\pmod 3$.

At three the order-six mark on $E_7+A_1$ advances by the involution
times the unipotent component. Almost rows 159 and 158 have primitive
frequency here. The mixed regular six-element fibres use 156 and 155.

On a proper centralizer the class records its projected `columns` and
the following additional coordinates when they occur.

- `quadratic` is the signed D₄ trace in the returned frame, including the
  choice of lift. The E₇ factor uses the positive lift of
  [oddE7Green](e7-odd.md), with the sign at $D_6(a_1)+A_1$ determined
  by $q$ modulo four.
- `cubic` uses the real origin at three and the inversion-fixed lift
  in the other odd characteristics. `quintic` starts at the real class
  on the mixed support for $p\ne5$. On either semisimple cyclic quotient
  `oddE8FromInverse(column, displacement)` solves $-2j=\mathrm{displacement}$
  from a comparison with the returned inverse, retaining the independent
  quadratic mark. At three use the native unipotent cubic column.
  `sixth` counts powers of the product component from the rational
  Coxeter class. In the unitary A₅ factor the Frobenius permutation of the
  quadratic blocks has negative sign. The catalogue includes it when
  converting the signed trace to the parity of the six-element mark.
- `quartic` records the exponent of the primitive trace. In the E₇
  induction the reference is the returned Coxeter trace times the
  normalized open trace. On D₅(73) × A₃(4) the origin has positive
  real almost row 164. To compare another reference use
  `oddE8QuarticClass(sign, square, successorSquare)`. Supply the quadratic
  sign of the reference and the D₈(7531) images of it and its successor.
  Form the images by the spin block inclusion, carrying the displacement
  of the reference. The partial map is $(s,u)\mapsto(s^2,u)$.

The proofs and conventions are in `papers/exceptional/e8-odd-bad/` and
`papers/exceptional/e8-good/` in the source tree. A matrix representative or an external column number
needs a comparison with these marked representatives.

## Independent checks

For good primes the tests compare both branches in Lübeck’s
[GreenE8good.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenE8good.g),
including the differences at columns 87–89, and all twelve applicable
[degree and multiplicity files](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en).
The tests hash sorted pairs of coefficient vectors after clearing the
degree denominator by 120 and the multiplicity denominator by $|W|$.
The class counts, row counts and degree-square mass are polynomial
identities. In good characteristic the common count is

$q^8+q^7+2q^6+3q^5+10q^4+16q^3+40q^2+67q+112.$

At $q=7$ this gives 6,906,102. Separate comparisons at three and five
use three [Green files](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/)
and five degree files, with 12,825 and 519,071 classes at $q=3,5$.
Entry checks include the $D_8(a_3)$ and $2A_4$ columns, all four quintic
returns, mixed cubic and quartic phases and the E₇A₁ ordering.
A complete independent ordinary table comparison remains unavailable.
