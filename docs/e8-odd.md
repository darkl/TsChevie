# Ordinary characters of E₈ in characteristics three and five

Choose the characteristic and the residue of the field size. The catalogue
keeps the indeterminate $q$ and the two sets of integral torus parameters.

| Field | Exponent $f$                     | `qMod60`     | Rational semisimple families |
| ----- | -------------------------------- | ------------ | ---------------------------- |
| $3^f$ | $1,2,3,0$ modulo 4, respectively | 3, 9, 27, 21 | 833                          |
| $5^f$ | odd, even, respectively          | 5, 25        | 849                          |

For example, at five the involution on the $E_6(a_3)$ support of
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
const values = expressions.map((e) => e.specialize(5)); // −20 and 30
```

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
  at five. `quintic` starts at the real class on the mixed support at
  three. `sixth` counts powers of the product component from the rational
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

The proof and conventions are in `papers/exceptional/e8-odd-bad/` in
the source tree. A matrix representative or an external column number
needs a comparison with these marked representatives.

## Independent checks

The tests compare the coefficients of all three
[Green files](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/)
and all five [degree and multiplicity files](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en)
for these residues. The degree-square sum and the class and row counts
are polynomial identities. At 3 and 5 the counts give 12,825 and 519,071.
Entry tests cover the selected mixed discriminators in §§5–7 of the
paper. A complete independent ordinary table comparison remains unavailable.
