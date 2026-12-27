# Ordinary characters of the small Ree groups

Use `reeG2Catalog()` for the full fixed group $^2G_2(Q)$ at
$Q=3^{2m+1}$, $m\geq 0$. Its coefficient variable is the **field size**
$Q$. Write $t=3^m$ and $s=\sqrt{3Q}=3t$. Both are exact half-power
polynomials, with $\sqrt3=\zeta_{12}+\zeta_{12}^{-1}$ positive.
The order is $Q^3(Q^3+1)(Q-1)$. At $Q=3$ this gives the group
$\mathrm{PSL}_2(8)\rtimes C_3$ of order 1512 and all eleven characters.

## Choosing a row and a class

```ts
import { CyclotomicNumber, reeG2Catalog } from 'tschevie';

const g = reeG2Catalog();
const row = g.characterFamily('etaS');
const atJ = row.expression(g.classFamily('J'));
const atS = row.expression(g.classFamily('S'));

console.log(atJ.terms.length, atS.terms.length);
console.log(atJ.specialize(27, [1, 0]).toBigInt());
console.log(atJ.specialize(27, [2, 0]).toBigInt());
```

```text
3 6
-26n
78n
```

Each term gives a coefficient and an exponent in turns
$k^\mathsf{T}Nj/d$, where $k$ is the character parameter, $j$ the class
parameter and `theta` supplies $N,d$. The term contributes its coefficient
times $\exp(2\pi i k^\mathsf{T}Nj/d)$. A fixed label takes the empty
tuple `[]`, treated as $[1]$ in this pairing. For example, the three
terms at $J$ in the example give
$(Q-1)((-1)^{k_1}+(-1)^{k_2}+(-1)^{k_1+k_2})$.

- `expression(column)` gives the full ordinary value on every family.
  `uniformExpression(column)` selects the torus projection. For the six
  rows with `uniform === false`, this projection omits the contrasts below.
- `polynomialValue(Q, k, j)` evaluates the phases and keeps the coefficients
  formal. `specialize(Q, k, j)` evaluates both. Both operations check the
  field and both domains, including for zero values. Keep the symbolic
  terms when the cyclotomic conductor would be expensive to expand.
- Read `multiplicity` on either family, `degree` on characters and
  `centralizerOrder` and `classSize` on classes. The two sums of
  multiplicities equal $Q+8$. At a chosen field omit families of
  multiplicity zero. For $Q=3$ only $W$ contributes a regular orbit.

The ten fixed character labels are `xi1` through `xi10` in Ward's notation.
The trivial and Steinberg characters are `xi1` and `xi3`. The involution
series is `xi2`, `xi4`. The ten fixed class labels are

| Semisimple part | Labels                                    |
| --------------- | ----------------------------------------- |
| Identity        | `1`, `X`, `T`, `T^-1`, `Y`, `YT`, `YT^-1` |
| Involution      | `J`, `JT`, `JT^-1`                        |

## Root coordinates and table labels

The unrestricted catalog uses the generic table orientation. To work
with the **actual root element** $T=B(1)$, supply the parity of $m$.
Use `0` for even $m$ and `1` for odd $m$. This selects a symbolic branch,
including its field condition at specialization.

```ts
import { CyclotomicNumber, reeG2Catalog } from 'tschevie';

const even = reeG2Catalog({ mParity: 0 });
const square = even.markedClass({ kind: 'T', sign: 1 });
const xi6 = even.characterFamily('xi6');
const value = xi6.expression(square);

console.log(square.label);
console.log(even.tableClass('T').label);
console.log(value.terms[0].coefficient.toCanonical(12));
console.log(value.specialize(3).a.equals(CyclotomicNumber.rootOfUnity(3, -1)));
```

```text
T
T^-1
[
  [ 1, [ '0', '-1/3', '0', '1/6' ] ],
  [ 2, [ '1/6', '0', '-1/3', '0' ] ]
]
true
```

Write $r=\sqrt Q$, $\epsilon=(-1)^{m+1}$ and
$\omega=\exp(2\pi i/3)$. On the marked catalog, `gauss` is
$g=-\epsilon i r$. The table columns `T` and `JT` use $T^\epsilon$
and $JT^\epsilon$, respectively. `tableClass` transports them and
their inverses together, leaving the character labels fixed. For example,
$\xi_6(T)=-t(1+g)/2$ on the root representative. The two conventions
coincide at $Q=27$.

| Mark for `markedClass`       | Root representative     | Rule                                                |
| ---------------------------- | ----------------------- | --------------------------------------------------- |
| `{ kind: 'T', sign: a }`     | $B(u)Z(v)$, $u\ne0$     | $a=1$ for square $u$, $-1$ otherwise                |
| `{ kind: 'JT', sign: a }`    | $JB(u)$, $u\ne0$        | Same square test                                    |
| `{ kind: 'Y', exponent: j }` | $A(x)B(u)Z(v)$, $x\ne0$ | $j=\operatorname{Tr}_{Q/3}(u/x^{s+1})-(2m+1)\bmod3$ |

For entries in a concrete field, `classFromRoots(Q, arithmetic, input)`
accepts a [field adapter](g2-character-values.md#rational-marks) and either
`{ kind: 'unipotent', t: x, u, v }` or `{ kind: 'involution', u }`.
This includes $1$, $X=Z(1)$ and $J$. Use the [pinned root factors](https://github.com/darkl/TsChevie/blob/b6aab9443312f49d2167795ffa60a4edaef45003/papers/exceptional/ree-g2/ree.tex)
of Proposition 1.1. The inputs are coordinates after conjugation.

The three labels `Y`, `YT`, `YT^-1` denote $Y_0,Y_1,Y_2$ in both
catalogs. Multiplying a normalized representative of $Y_0$ by $T$
gives mark $2m+1\bmod3$, which is **zero at 27**.
`splitMark(mark)` supplies the argument to
`splitG2Catalog({ characteristic: 3 }).markedClass`. The split
trace is $2j\bmod3$, and each inverse pair fuses to its negative
split mark.

## Regular parameters

Choose one orbit of the rational Weyl group for each regular class
or character. The same coordinates work on both sides. Write $M$
for the corresponding torus order. Each coordinate starts at zero
and lies strictly below its modulus.

| Class | Character | $M$     | Moduli  | Exclude first coordinate divisible by | Orbit size |
| ----- | --------- | ------- | ------- | ------------------------------------- | ---------- |
| `R`   | `etaR`    | $Q-1$   | $M$     | $M/2$                                 | 2          |
| `V`   | `etaV`    | $Q+1-s$ | $M$     | $M$                                   | 6          |
| `S`   | `etaS`    | $Q+1$   | $M/2,2$ | $M/4$                                 | 6          |
| `W`   | `etaW`    | $Q+1+s$ | $M$     | $M$                                   | 6          |

`g.torus(name)` exposes `moduli`, `excludedStep` and the matrices
`actions[i].residues` symbolically. Multiply by a residue column and
reduce each coordinate modulo its own modulus. After choosing $Q$,
`orbit(Q, coordinates)` gives all equivalent tuples. For example the
parameter $19$ on $W$ at $Q=27$ is regular, since $M=37$ on that torus.
The excluded points are exactly the identity and any involutions.
On the complement the action is free. Subtracting the excluded points
from $M$ and dividing by the orbit size gives each multiplicity.

### Lattice convention

In the long-first simple-root frame let $J_0$ be the
[Ree isogeny](root-data.md#ree-g2-isogeny). Write $F=wJ_0$ using the
words $(),(0),(010),(01010)$ in the displayed order. The point
equation is $(tF-I)y=0$ modulo the cocharacter lattice. The absolute
determinant gives $M$, and the commutant of $F$ in the Weyl group
gives the rational actions. Use the column and row

$$
y_0=(tF-I)^{-1}(1,0)^\mathsf{T},\qquad
\lambda_0=(0,s-\mathrm{tr}(F)).
$$

For $S$ put $L=M/4$ and adjoin $y_1=(1/2,0)^\mathsf{T}$ and
$\lambda_1=(L,L(s-1)/2)$. Here $L$ is odd. Direct multiplication gives
$\lambda_0y_0=1/M$ modulo one for the cyclic tori and $2/M$ for $S$.
On $S$, $\lambda_1 y_1=1/2$ and both cross terms are integral.
Thus the displayed generators and dual generators give the full
determinant in each case. `point` and `weight` give these lifts in the
input basis, also for a transported `ReeG2Frobenius`.

For a commuting Weyl matrix $A$ with second row $(a,b)$, the first
numerator $M\lambda_0 A y_0$ reduces modulo $M$ to
$F_{21} b+(F_{11}-s)a$ in one-based indexing. This follows by replacing
$Q$ with $1$ on $R$ and $t\,\mathrm{tr}(F)-1$ on the other tori.
On $S$ both off-diagonal entries reduce to $aM/2$. The final entry
is $(A_{11}+a(s-1)/2)M/2$. Retaining the last factor accounts for both
residues of $t$ modulo four. Symmetry gives the same orbit relation on
dual parameters, since inversion permutes the commuting matrices.
In a comparison with the generic six-term sum, replace $s$ by
$\epsilon s$ only in the $S$ phases. The lattice action already
accounts for the parity of the binary term. The orders always use
positive $s$.

## Green factors and rational contrasts

Write $R_D$ for the Deligne–Lusztig character of torus $D$ with
trivial parameter. `greenValue(D, label)` gives its value on any of
the seven unipotent classes. At a regular semisimple element the
matching torus contributes the sum of the translated phases. At
$J$ only $R,S$ contribute, with local factors $1+Q,1-Q$, respectively.
Either mixed class has local factor one. These factors multiply the
sum over the involutions of that torus, one in $R$ and three in $S$.
The positive-degree sign for a regular dual orbit is positive on $R$
and negative on the other three tori.

The trivial and Steinberg rows are
$R_R/2\pm(R_V+R_S+R_W)/6$. With nontrivial quadratic parameters on
$R,S$, the half-sum and half-difference give `xi2` and `xi4`.
For the remaining six rows `fourier.matrix` maps the ordered ordinary
characters to almost characters. Its transpose gives the individual
ordinary values. The first two almost characters are
$V_1=(R_W-R_V)/(2\sqrt3)$ and $V_2=(2R_S-R_W-R_V)/6$.
On a marked branch use `almostValue(label, column)` for these or
one of the four local terms below. Each local term vanishes off
its indicated support.

| Label | Support | Value          |
| ----- | ------- | -------------- |
| `C-`  | $Y_j$   | $r\omega^{-j}$ |
| `D`   | $JT^a$  | $a g$          |
| `C+`  | $Y_j$   | $-r\omega^j$   |
| `U0`  | $T^a$   | $-a r g$       |

## Ordered Shintani correspondence

With $G=\mathbf G^F$, $K=\mathbf G^{F^2}$ and $\sigma=F|_K$,
the norm correspondence $N$ sends a Ree class to an outer class in
$K\sigma$. On the seven cyclic marks, `shintaniMark` returns the outer
representative and `classFromShintani` inverts the map.

$$
T^a\mapsto T^a\sigma,\qquad
Y_j\mapsto Y_{j-1}\sigma,\qquad
JT^a\mapsto\eta^{\epsilon a}h_0\sigma.
$$

```ts
import { reeG2Catalog } from 'tschevie';

const even = reeG2Catalog({ mParity: 0 });
const mixed = even.markedClass({ kind: 'JT', sign: 1 });
console.log(even.shintaniMark({ kind: 'JT', sign: 1 }));
console.log(even.shintaniValue('theta2', mixed).toCanonical(1));
```

```text
{ kind: 'eta-h0', sign: -1 }
[ [ 1, [ '-1' ] ] ]
```

Use `shintaniValue(extension, column)` for the extension at the outer class
corresponding to any Ree class family. The entries in `fourier.eigenvalues` act on
the ordinary constituents before the extension phase is applied.
The trivial and Steinberg extensions descend to their namesakes.
The other labels are `theta1`, `theta2`, `theta10`, `theta11`,
`theta12[1]` and `theta12[-1]` in [equations (12)–(14)](https://github.com/darkl/TsChevie/blob/b6aab9443312f49d2167795ffa60a4edaef45003/papers/exceptional/ree-g2/extensions.tex).
For `theta10` the reference value $i t r$ at $T\sigma$ gives the factor
$-\epsilon$ on $\Lambda U_0$. Pass `'table-T'` as the third argument
to put that value at $T^\epsilon\sigma$, giving factor $-1$.
These phases apply only to the extensions.

## References and checks

- [_Rational marks and ordered characters of the small Ree groups_](https://github.com/darkl/TsChevie/blob/b6aab9443312f49d2167795ffa60a4edaef45003/papers/exceptional/ree-g2/ree.pdf)
  gives the root signs, Fourier transform and ordered norm. See also the
  [table conventions](https://github.com/darkl/TsChevie/blob/b6aab9443312f49d2167795ffa60a4edaef45003/papers/exceptional/ree-g2/handoff.md) and [Chevie.jl twisted dihedral symbols](https://github.com/jmichel7/Chevie.jl/blob/dfbb4cef4f148d6c271613a22cc807833ea45f34/src/tbl/cox2i.jl#L129).
  The 36 Fourier entries and 28 principal Green entries are checked exactly.
- H. N. Ward, _On Ree's series of simple groups_, Trans. Amer. Math. Soc.
  **121** (1966), 62–89. See also O. Brunat,
  [_On the extension of G₂ by the exceptional graph automorphism_](https://ir.library.osaka-u.ac.jp/repo/ouka/all/11746/ojm44_04_13.pdf#page=50),
  Osaka J. Math. **44** (2007), §7.2, Table 15.
- GenericCharacterTables.jl,
  [ordinary characters](https://github.com/oscar-system/GenericCharacterTables.jl/blob/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables/2G2/2G2.jl)
  and [Green functions](https://github.com/oscar-system/GenericCharacterTables.jl/blob/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Greenfunctions/2G2/2G2.jl).
  The ordinary source uses $q_0=t$ with $t\equiv-1\pmod4$ and the
  Green source uses $q=\sqrt Q$. The ordinary source attributes the
  regular Deligne–Lusztig formulas to F. Lübeck. For $W$ use the
  actual modulus $Q+1+s$ also for its exclusion, where the cited
  parameter lists repeat the $V$ denominator. All 196 expressions are
  compared symbolically on both branches after transporting the labels.
- The ATLAS tables in CTblLib 1.3.11, `L2(8).3` and `R(27)`,
  independently check the full small group and the signs and periods
  at $Q=27$. For `xi9` and `xi10` the values on $Y_1,Y_2$ have
  real part $t/2$, fixed by the zero sum with the value $-t$ on $Y$.
  The Steinberg sign on regular $S$ is negative throughout. Class-weighted
  row products give the identity in dimensions 11 and 35 at $Q=3,27$.
