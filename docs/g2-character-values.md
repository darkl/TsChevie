# Ordinary characters of split G₂

Use `splitG2Catalog` to select a dual Jordan label and a rational Jordan
class before choosing a field. Every ordinary row has an
`expression(column)` on every marked class. For the eight nonuniform
rows, `uniformExpression(column)` gives the torus projection separately.

## A mixed class

Take a semisimple element of order three with split A₂ centralizer and
unipotent part of partition 21. Pair it with a regular dual point of the
torus of order $q^2+q+1$.

```ts
import { splitG2Catalog } from 'tschevie';

const g = splitG2Catalog({ characteristic: 0, qMod3: 1 });
const row = g.characterFamily('T:A2', '1');
const column = g.classFamily('order3', '21');
const value = row.expression(column);

console.log(row.domain.moduli.map(String));
console.log(column.centralizerOrder.toString());
console.log(value.kind);
console.log(value.terms.map((t) => t.coefficient.toRationalPolynomial().toString()));
console.log(value.polynomialValue(13, [1]).toRationalPolynomial().toString());
console.log(value.specialize(13, [1]).toBigInt());
```

```text
[ 'q^2 + q + 1' ]
q^4 - q^3
irreducible
[ '-q + 1', '-q + 1' ]
q - 1
12n
```

Writing $e(t)=\exp(2\pi i t)$, the two terms give
$(1-q)(e(k/3)+e(-k/3))$. The allowed residues $k$ exclude multiples
of $(q^2+q+1)/3$. For $q\equiv-1\pmod 3$, choose `qMod3: 2` and
`T:G2` instead. The centralizer is unitary and the coefficient is $1+q$.

## Choosing a family

Set `characteristic` to `2`, `3`, or `0` for $p>3$. Specify `qMod3`
as `1` or `2` outside characteristic three. For odd fields, `qMod4`
can be `1` or `3`. Omit it to retain $e((q-1)/4)$ in involution pairs.
These choices include the powers of two and three down to the prime fields.

Inspect `g.classes` and `g.characters` for the labels on this branch.
Each family has a `series`, a local `label` and an orbit `multiplicity`.
A positive multiplicity is the field condition for existence.
For example, the `T:G2` family has multiplicity $(q^2-q-2)/6$ on the
branch containing $q=2$, so it contributes no rows or classes at two.

| Series                            | Class labels                                                                        | Character labels           | Cyclic moduli                           |
| --------------------------------- | ----------------------------------------------------------------------------------- | -------------------------- | --------------------------------------- |
| `G2`                              | [Native unipotent classes](green-values.md#split-g₂-in-good-characteristic) for $p$ | Ten native unipotent rows  | None                                    |
| `involution`, odd $q$             | `11,11`, `11,2`, `2,11`, `2,2(11)`, `2,2(2)`                                        | Ordered pairs of `2`, `11` | None                                    |
| `order3`, $p\ne 3$                | `111`, `21`, `3(1)`, `3(E3)`, `3(E3^2)`                                             | `3`, `21`, `111`           | None                                    |
| `long-split`, `short-split`       | `11`, `2`                                                                           | `2`, `11`                  | $q-1$                                   |
| `long-nonsplit`, `short-nonsplit` | `11`, `2`                                                                           | `2`, `11`                  | $q+1$                                   |
| `T:A0`, `T:A1+~A1`                | `1`                                                                                 | `1`                        | Two copies of $q-1$, respectively $q+1$ |
| `T:A1`, `T:~A1`                   | `1`                                                                                 | `1`                        | $q^2-1$                                 |
| `T:A2`, `T:G2`                    | `1`                                                                                 | `1`                        | $q^2+q+1$, respectively $q^2-q+1$       |

`long` and `short` refer to the root on the selected side. Duality
interchanges lengths. The involution axes follow the same pinned
reflections on both sides, with positive root indices 0 and 3 in
`g.group`. In type A the one-part character partition is trivial.
The three regular A₂ marks distinguish the rational classes even
when the ordinary Green coefficients agree. Comparing them with a
separately numbered table requires a compatible component generator.

Each `domain` describes a point in turns. Multiply `numerator` by the
residue column, using $[1]$ for a fixed point, and divide by
`denominator`. Each residue lies between zero inclusive and its modulus
exclusive. The dot product with each vector in `exclusions` must be
nonintegral. The matrices in `actions` identify equivalent points
modulo the integral lattice. `domain.coordinates(q, residues)` checks
the field, ranges and exclusions, then returns the two reduced coordinates.

In `value.terms` a coefficient multiplies $e(k^t N j/d)$ where $N,d$
are `theta.numerator` and `theta.denominator`. Supply the character tuple
$k$ first and the class tuple $j$ second to `polynomialValue` or
`specialize`. Use `[]` for no parameters. Both methods validate both
domains even if the sum is empty.

## Rational marks

Use `g.markedClass` to select a cyclic mark directly. It returns the same
object as the corresponding `g.classFamily` call. For example, the two
regular classes over an involution give opposite signs on the cuspidal
Green row of SO₄.

```ts
import { splitG2Catalog } from 'tschevie';

const g = splitG2Catalog({ characteristic: 0, qMod3: 1 });
const phi = g.characterFamily('G2', 'phi2,1');
const plus = g.markedClass({ kind: 'involution', productSign: 1 });
const minus = g.markedClass({ kind: 'involution', productSign: -1 });

console.log(plus.label);
console.log(minus.label);
console.log(phi.expression(plus).specialize(13).toBigInt());
console.log(phi.expression(minus).specialize(13).toBigInt());
```

```text
2,2(11)
2,2(2)
7n
-6n
```

The two symbolic values are $(1+q)/2$ and $(1-q)/2$. The Lang mark is
$h^{-1}F(h)$ for the conjugate $h g_0 h^{-1}$. Use the short simple root
$\alpha$ and long $\beta$ with the signs in [the root-coordinate formulas](https://github.com/darkl/TsChevie/blob/657aa03e1b6fcfaf246ad6621e40804a78a955b1/papers/exceptional/g2/marks.tex).

| Input kind   | Meaning                                                         | Native labels in increasing exponent or positive sign first |
| ------------ | --------------------------------------------------------------- | ----------------------------------------------------------- |
| `involution` | $p\ne2$, `productSign` is $\chi_2(AB)$ on $\beta,2\alpha+\beta$ | `2,2(11)`, `2,2(2)`                                         |
| `subregular` | $p=3$, same sign on the unipotent support                       | `G2(a1)`, `G2(a1)_(2)`                                      |
| `order3`     | $p\ne3$, `exponent` is $j$ in the long A₂                       | `3(1)`, `3(E3)`, `3(E3^2)`                                  |
| `regular`    | $p=2$, `trace` is $0,1$                                         | `G2`, `G2_(2)`                                              |
| `regular`    | $p=3$, `trace` is $0,1,2$                                       | `G2`, `G2_(zeta3^2)`, `G2_(zeta3)`                          |

For the long A₂ let $\epsilon=\pm1$ satisfy $q\equiv\epsilon\pmod3$.
With $s=\lambda I_3$, $\lambda=\alpha(s)$ and upper entries
$A=u_{12}, B=u_{23}$, use
$\lambda^j=(B/A)^{(\epsilon q-1)/3}$. In the unitary case $B=A^q$
and the exponent is negative. For a generator $\delta$ of order
$q-\epsilon$ set `scalarPower` to $r$ with
$\lambda=\delta^{r(q-\epsilon)/3}$. The following inputs work symbolically.

- `{ kind: 'ratio', power: v, scalarPower: r }` uses $B/A=\delta^v$ and
  $j=\epsilon r v\bmod 3$.
- `{ kind: 'determinant', power: t, scalarPower: r, origin: j0 }` uses
  conjugation by determinant $\delta^t$ from the reference mark $j_0$.
  Then $j=j_0-\epsilon r t\bmod 3$.

With actual root entries, `g.classFromRoots(q, arithmetic, coordinates)`
computes the same class using a `G2RootArithmetic<T>` field adapter. Supply
`A,B` for the signs, `A,B,lambda` for order three, or `Z,P` for a regular
trace. For the trace, scale both simple coordinates to one and factor
as $N X_\alpha$. Read $Z,P$ on $\beta+\alpha,\beta+p\alpha$ in the
divided-power basis. The mark is $\operatorname{Tr}_{q/p}(P-Z)$.
This makes the characteristic-three traces **0, 2, 1** in native column order.

### Comparing cubic generators

`g.cubicLabels(first)` returns the three classes in order $0,f,-f$
and the two complex unipotent characters in order $f,-f$, where $f$
is the supplied first nonreal exponent `1` or `2`. Reversing the
generator reverses both pairs. The intrinsic row `G2[zeta3]` uses
$\omega=\exp(2\pi i/3)$. Use `'enomoto-yamada'` in characteristic
two for the printed $B_2(i)$ representatives with $j=\epsilon i$.
For Enomoto's $A_{52}$ supply $\operatorname{Tr}(\zeta)$.
Hiss leaves the first nonreal class free, so an external comparison
requires that choice.

## Calculation and normalization

Use the long-first simple root basis of `rootdatum('G2')`. The group and
its dual have connected semisimple centralizers. A point has the roots
pairing integrally with it, or the coroots on the dual side.
The six mirrors meet at the origin, the three nonzero points of order
two and the two long A₂ points of order three, omitting torsion in the
defining characteristic. This follows by taking the pairwise determinants
of the six positive roots. On a mirror away from these intersections,
Frobenius must preserve that mirror. Its action is $q$ or $-q$, and
inversion identifies the two representatives. On a regular torus with
Weyl action $F$, remove the returning intersections and open mirrors
from $|\det(qF-I)|$, then divide by $|C_W(F)|$. The latter action is
free since a regular point has trivial Weyl stabilizer. This gives
the multiplicities on both sides of the catalog.

For $F=\pm I$ the two axes give independent generators. The other four
chosen matrices have $|F_{21}|=1$. The first column and the last row
of $(qF-I)^{-1}$ each contain $\pm q/|T^F|$, so they generate the
cyclic point and weight groups. The choices specify a pairing for the
library and leave comparison with an external generator explicit.

Write $H$ for the Weyl group of the dual centralizer at $x$, $K$ for
that of the centralizer at $y$, and $F_x,F_y$ for their return actions.
For $D=hF_x$, $h\in H$, the torus weight is $x^t(qD-I)$. The
Deligne–Lusztig character formula sums over $A K\in W/K$ satisfying
$u=A^{-1}DA F_y^{-1}\in K$. The summand on a marked unipotent part $v$ is

$$
 Q^{C(y)}_{u F_y}(v)\,e\big(x^t(qD-I)A y\big).
$$

Indeed, the cosets give the distinct conjugates of the point in that
torus and the return test retains precisely the rational ones. Each
rational point accounts for one centralizer factor in the character
formula. The connected centralizer ensures rational conjugacy. The
Green row uses the transported word of $u$ in its own simple roots.

For a proper dual centralizer, average over $H$ with the corresponding
symmetric-group character, taking the product on the two involution
axes. In the unitary case use the cycle partition of the returning
permutation. The positive degree fixes the overall sign. These are the
type A uniform Jordan decomposition formulas. For the identity dual
point the six principal Fourier rows give the uniform projection.

## The torus projection and the individual values

When `row.uniform` is true, both methods agree on every class. On
a mixed class the torus projection of any row gives the class-size
weighted mean over rational marks on its geometric support.

To see this, fix a nonidentity semisimple point $s$ and a rational
maximal torus $T$ of its connected centralizer $C$. In the character
formula, form the uniform function

$$
 |T^F|^{-1}\sum_{\theta\in\widehat{T^F}}
 \overline{\theta(s)} R_T^G(\theta).
$$

Orthogonality of the torus characters retains precisely the conjugators
taking the semisimple part to $s$. At $sv$ they form $C^F$, so the sum
equals $Q_T^C(v)$ and vanishes off this semisimple series of classes.
The ordinary local Green rows span the functions constant on each
geometric unipotent support. Indeed, retain one column per support.
For a torus the matrix is $(1)$, for A₁ its determinant has magnitude
$2q$, and the two A₁ factors give their tensor product with determinant
$(2q)^4$. In A₂ subtract the middle torus row from each of the other
two. Expansion in the regular column gives determinant of magnitude
$6q^4$ in both the split and unitary cases. These are precisely the
proper centralizers. Hence the indicator of each support in this
semisimple series is uniform. Pairing with the indicator recovers the
class-size weighted mean of any row over its rational marks.

For a singleton this mean is the desired value. On each of the two
remaining mixed supports the class sizes agree. The mean omits the
quadratic contrast $D=q\chi_2(AB)$ over an involution and the cubic
contrasts $C_i=q\omega^{ij}$ for $i=1,2$ over a long A₂ point.
Both types of contrast vanish outside their indicated regular support.

For native unipotent row $a$ and the zero-based integer Fourier matrix
$F$ of the [split provider](https://github.com/darkl/TsChevie/blob/657aa03e1b6fcfaf246ad6621e40804a78a955b1/src/unipotent/exceptional/G2Provider.ts),
`expression` adds $(F_{a,6}D+F_{a,8}C_1+F_{a,9}C_2)/6$ on mixed classes.
These terms come from the SO₄ and cyclic type A Green functions.
On pure unipotent classes the [native values](green-values.md) already
include all four nonprincipal terms, including the subregular one.

## References and checks

- [_Rational Jordan classes and the four cuspidal almost characters of split G₂(q)_](https://github.com/darkl/TsChevie/blob/657aa03e1b6fcfaf246ad6621e40804a78a955b1/papers/exceptional/g2/g2.pdf),
  §§2–5, gives the marks, Fourier normalization and [comparison conventions](https://github.com/darkl/TsChevie/blob/657aa03e1b6fcfaf246ad6621e40804a78a955b1/docs/exceptional-theory/split-g2.md).

- P. Deligne and G. Lusztig, _Representations of reductive groups over
  finite fields_, Ann. of Math. 103 (1976), Theorem 4.2.
- G. Lusztig, _Characters of Reductive Groups over a Finite Field_,
  Annals of Mathematics Studies 107 (1984), Jordan decomposition and
  Fourier transforms. See also the [Green data sources](provenance.md).
- [GenericCharacterTables.jl, split G₂](https://oscar-system.github.io/GenericCharacterTables.jl/stable/tables_list/#table-type-g_2)
  and the [eight reference sources](https://github.com/oscar-system/GenericCharacterTables.jl/tree/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables/G2).
  The degree and class-length multisets, mixed coefficients and torus
  phase orbits give checks independent of absolute row numbering.
  The eight-row Fourier transform agrees on all 234 class-type
  columns, including all 936 nonprincipal coefficients. Full ordinary
  Gram matrices are checked exactly at $q=2,3,4,5$.
