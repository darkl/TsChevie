# Ordinary characters of the small Ree groups

Use `reeG2Catalog()` for the full fixed group $^2G_2(Q)$ at
$Q=3^{2m+1}$, $m\geq 0$. Its coefficient variable is the **field size**
$Q$. Write $t=3^m$ and $s=\sqrt{3Q}=3t$. Both are exact half-power
polynomials, with $\sqrt3=\zeta_{12}+\zeta_{12}^{-1}$ positive.
The order is $Q^3(Q^3+1)(Q-1)$. At $Q=3$ this gives the group
$\mathrm{PSL}_2(8)\rtimes C_3$ of order 1512 and all eleven characters.

## Choosing a row and a class

```ts
import { reeG2Catalog } from 'tschevie';

const g = reeG2Catalog();
const row = g.characterFamily('etaS');
const atJ = row.expression(g.classFamily('J'));
const atS = row.expression(g.classFamily('S'));

console.log(atJ.terms.length, atS.terms.length); // 3 6
console.log(atJ.specialize(27, [1, 0]).toBigInt()); // -26n
console.log(atJ.specialize(27, [2, 0]).toBigInt()); // 78n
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

Here `YT^-1` means $YT^{-1}$. The two mixed classes inherit the
orientation of $T$, with $(JT)^2=T^{-1}$. The three order-nine marks
are ordered as $Y,YT,YT^{-1}$. Comparing a matrix model or an external
table requires the same choice of generators. The catalog works with
these rational labels directly.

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
For the remaining pairs the first label has $e=1$, its conjugate
$e=-1$. The following is Ward's formula grouped by rational support.

| Labels        | $d$  | Torus projection |
| ------------- | ---- | ---------------- |
| `xi5`, `xi7`  | $1$  | $(R_S-R_V)/6$    |
| `xi6`, `xi8`  | $-1$ | $(R_W-R_S)/6$    |
| `xi9`, `xi10` | $0$  | $(R_W-R_V)/6$    |

Let $z=\exp(2\pi i/3)$ and $b=z-z^{-1}$. Add the following terms to
the projection, with $a=\pm1$ and $r=0,1,-1$.

| Class  | Correction          |
| ------ | ------------------- |
| $T^a$  | $ea b t^2(2-d^2)/2$ |
| $JT^a$ | $-d ea b t/2$       |
| $YT^r$ | $(2d^2-1)t z^{-er}$ |

The corrections vanish elsewhere. Each sum over a set of rational
marks is zero. The centralizer orders agree within each set and
every torus character is constant there, so these corrections are
orthogonal to the uniform space.

## References and checks

- H. N. Ward, _On Ree's series of simple groups_, Trans. Amer. Math. Soc.
  **121** (1966), 62–89. See also O. Brunat,
  [_On the extension of G₂ by the exceptional graph automorphism_](https://ir.library.osaka-u.ac.jp/repo/ouka/all/11746/ojm44_04_13.pdf#page=50),
  Osaka J. Math. **44** (2007), §7.2, Table 15.
- GenericCharacterTables.jl,
  [ordinary characters](https://github.com/oscar-system/GenericCharacterTables.jl/blob/406ba0d0bc69f8738a03e81a145b96335608d47f/data/Tables/2G2/2G2.jl)
  and [Green functions](https://github.com/oscar-system/GenericCharacterTables.jl/blob/406ba0d0bc69f8738a03e81a145b96335608d47f/data/Greenfunctions/2G2/2G2.jl).
  The ordinary source uses $q_0=t$ with $t\equiv-1\pmod4$ and the
  Green source uses $q=\sqrt Q$. The ordinary source attributes the
  regular Deligne–Lusztig formulas to F. Lübeck. For $W$ use the
  actual modulus $Q+1+s$ also for its exclusion, where the cited
  parameter lists repeat the $V$ denominator.
- The ATLAS tables in CTblLib 1.3.11, `L2(8).3` and `R(27)`,
  independently check the full small group and the signs and periods
  at $Q=27$. For `xi9` and `xi10` the values on $YT^{\pm1}$ have
  real part $t/2$, fixed by the zero sum with the value $-t$ on $Y$.
  The Steinberg sign on regular $S$ is negative throughout.
