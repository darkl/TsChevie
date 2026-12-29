# G₂ and F₄ generator formulas

`await heckeRepresentation(H, row, options)` selects native rows of
the [ordered table](hecke.md). G₂ and unequal-parameter F₄ use direct
formulas from [pinned Chevie.jl](provenance.md#direct-g₂-and-f₄-matrices).
The returned model has `kind === 'explicit'`. Its `parameter.family`
is `'G2'` or `'F4'`, and `rootProduct` records a resolved G₂ root when
one was needed.

The matrices use target rows and source columns. `column`, `matrix`
and `trace` all compute the action. `character()` traces every native
class lift and checks the resulting row against the independent table.
It gives generic constituent labels. At singular parameters these labels
continue to identify the specialized models, whose irreducibility may fail.

All selections preserve the identified generator frame and combine with
[other factors](hecke-representations.md#factor-order-and-splitting-choices).
The formula modules and F₄ coefficients load on demand.

## G₂ with independent parameters

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { heckeRepresentation } from 'tschevie/hecke/representation';

const u = P.variable('u');
const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('G', 2), [
  [u.pow(2), -1],
  [v.pow(2), -1],
]);
const R = await heckeRepresentation(H, 4, { rootProduct: u.mul(v) });
console.log(R.kind, R.label, R.dimension);
console.log(R.character().values.map(String).join(', '));
```

```text
explicit \phi_{2,1} 2
2, v^2 - 1, u^2 - 1, -u*v, -u^2*v^2, 2*u^3*v^3
```

For the two ordered pairs $(x,y),(z,t)$, rows zero through three take
the scalar pairs $(x,z),(y,t),(y,z),(x,t)$. These rows require no
splitting root. For row four choose $r^2=xyzt$ and take

$$
 S=\begin{pmatrix}y&-1\\0&x\end{pmatrix},\qquad
 T=\begin{pmatrix}z&0\\r+yz+xt&t\end{pmatrix}.
$$

Row five replaces $r$ by $-r$. The shared
[root convention](hecke.md#g₂-character-tables) first handles equal
determinant products, then the two cubic cases, then an explicit
`rootProduct` or the positive rational-coefficient monomial root.
The native equal and cubic choices precede a hint. A supplied hint
must still square to $xyzt$.

For general independent roots a square root may require a coefficient
extension outside the rational Laurent ring. The four scalar models
remain available. The two-dimensional models require the root in the
current ring. A polynomial hint is accepted after its square is checked.
Zero and repeated roots are allowed whenever this condition holds.

The triangular matrices satisfy their quadratics directly. Put $W=ST$.
Its trace is $-r$ and its determinant is $r^2$. Cayley–Hamilton gives
$W^2+rW+r^2I=0$ and then $W^3=r^3I$. The same calculation for $TS$
proves the six-braid without dividing by a parameter. It also gives
the rotation traces $-r,-r^2,2r^3$ used by the table.

## All 25 F₄ rows

Use independent ordered pairs $(a,b)$ on the first two generators in
the native frame and $(c,d)$ on the last two.

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { heckeRepresentation } from 'tschevie/hecke/representation';

const u = P.variable('u');
const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('F', 4), [
  [u.add(1), -1],
  [u.add(1), -1],
  [v.add(1), -1],
  [v.add(1), -1],
]);
const R = await heckeRepresentation(H, 15);
console.log(R.kind, R.label, R.dimension);
console.log(String(R.trace([0, 1, 2, 3, 2, 1])));
```

```text
explicit \phi_{12,4} 12
2*u^2*v^2 + 2*u*v^2 + 2*u^2*v + 2*u*v
```

The source gives nine models of degrees $1,2,4,9,6,12,4,8,16$.
Substituting inverse ratios, taking one-dimensional sign twists and
reversing the four generators produces all 25 rows, with the native
prime labels unchanged. These models work at equal ratios as well.
An existing common-root W-graph selection remains available when
its root is supplied or recognized. Without such a root the dispatcher
uses the direct formulas, including at $(q,-1)$.

All 25 direct models have entries in $\mathbb Z[a,b,c,d]$. Each root can
therefore be any element of the rational Laurent ring, including zero,
a nonunit sum or a repeated value. The matrices use no splitting root.
The [Schur elements](hecke-schur.md#f₄-ordered-root-factor-models) have their
own unit requirements. Specialized matrices need not be irreducible.

## Transporting the F₄ lattice

Work first in the fraction field, with $B=-b$, $D=-d$, $U=a/B$ and
$V=c/D$. The normalized source matrices have ordered roots $(U,-1)$
and $(V,-1)$. Scaling the long generators by $B$ and the short ones by
$D$ gives the prescribed quadratic relations. Both sides of each braid
have the same long and short counts.

### Two changes of basis

A diagonal scaling suffices for twenty source rows. Two source models
produce the remaining five. In this subsection number generators and
basis vectors from one as in the source. Write $u,v$ for the model's
first and second arguments **before** substitution.

In degree 12 the path $4\to11\to4$ on basis indices has coefficients
$-v/u$ and $-1$ in generators 4 and 3. In degree 8 the path
$5\to7\to6\to5$ has coefficients $-1/v,(v-1)/u,u$ in generators
3, 3 and 2. Each cycle has a negative total exponent in one parameter,
unchanged by any diagonal scaling. To remove these obstructions,
change only the indicated column of the identity to form $S$.

| Source model             | New basis vector                       | Zero-based rows in the public table |
| ------------------------ | -------------------------------------- | ----------------------------------- |
| Degree 12, source row 16 | $e_4+e_6+u^{-1}e_9+e_{10}$ in column 4 | 15                                  |
| Degree 8, $f_{21}$       | $e_7+u^{-2}e_8$ in column 7            | 20, 21, 22, 23                      |

In degree 12 the contributions from $e_4$ and $e_{10}$ to $e_{11}$
in generator 4 now sum to $-v$. In generator 3 the terms of the
$e_{11}$ column on coordinates $4,6,9,10$ are exactly the negative
of the new vector. In degree 8 every residue at $v=0$ has image in
the line spanned by the new seventh vector. These cancellations
motivate the choices. The full exponent check follows below.

In both cases $S=I+xe_j^{\mathsf T}$ with $x_j=0$, so
$S^{-1}=I-xe_j^{\mathsf T}$. The data generator computes $S^{-1}MS$
by adding $Mx$ to column $j$ and then subtracting $x$ times the
updated row $j$. This retains the cross term. All calculations use
integer Laurent coefficients. The stored matrices already include
these two changes of basis.

### Clearing all four exponents

Each normalized term $ku^i v^j$ in the base model at $(u,v)=(U,V)$
becomes, for zero-based generator $s$,

$$
 k\,a^i B^{\mathbf1_{s<2}-i}c^j D^{\mathbf1_{s\ge2}-j}.
$$

For each of the four coordinates $r=(a,B,c,D)$ in turn, take every
term going from column $j$ to row $i$ with exponent $e$ in that
coordinate. Scaling basis vector $j$ by the power $h_j$ changes
the exponent to $e+h_j-h_i$. Thus the constraints are exactly

$$
 h_i\le h_j+e.
$$

Starting from zero, relax these bounds until no height changes.
This is the shortest-path algorithm with an extra zero source.
A change on the pass numbered by the dimension would imply a
negative cycle. All 25 models pass this check in each coordinate.

Here are explicit certificates for the two changed source models.
Each tuple lists $-h$ in basis order, so the diagonal multiplier
at position $j$ is $\prod_k r_k^{h_{kj}}$. Subtract the column's
listed number and add the row's to each exponent above. The
result is nonnegative for every nonzero term after collection.

| Coordinate | Degree 12                   | Degree 8            |
| ---------- | --------------------------- | ------------------- |
| $a$        | $(0,1,1,1,2,0,2,2,1,0,1,1)$ | $(0,0,0,0,0,1,0,2)$ |
| $B$        | $(1,1,1,0,1,1,1,1,0,0,0,1)$ | $(0,1,1,1,1,1,2,0)$ |
| $c$        | $(0,0,0,0,0,0,0,0,0,0,0,0)$ | $(0,0,0,0,0,0,1,0)$ |
| $D$        | $(2,2,2,0,2,1,1,2,2,1,1,1)$ | $(0,0,0,0,0,0,0,1)$ |

For rows 20 through 23 respectively, use the degree-8 certificate
with coordinates $(a,B,c,D)$, $(B,a,D,c)$, $(c,D,a,B)$ and $(D,c,B,a)$.
Swapping within both pairs inverts the normalized ratios. The source
twist contributes $-U$ on long and $-V$ on short generators, so after
scaling this is the swapped formula with an overall minus on each
generator. Exchanging the two pairs also reverses the diagram.
Thus all four substitutions preserve nonnegativity and the native
prime labels.

The transported matrices are similar to the scaled source matrices
over the fraction field. Their entries belong to the polynomial
ring, so the generator identities and all word traces agree there
by injectivity. Every substitution into the coefficient ring now
preserves these identities, including when the original change of
basis is undefined. No division is performed on the supplied roots.

### Compatibility with the single-unit models

The five direct rows use new matrix coordinates even on their earlier
domains. The underlying modules agree wherever the earlier formulas
were defined. To see this, let $L$ be the diagonal multiplier from
the certificate with the formerly inverted coordinate omitted
($a$ in degree 12 and $c$ in degree 8). This is the original diagonal
transport. Conjugating the shear to these coordinates gives
$L^{-1}SL$. Its only off-diagonal entries in degree 12 are
$BD,BD^2/a,D$ in rows $6,9,10$ of column 4. In degree 8 the sole
entry is $D$ in row 8 of column 7. Both shears and their inverses
are defined over the previous ring. The remaining diagonal factor
uses only powers of the previous unit. This proves the isomorphism
even if other roots vanish, with the coordinate permutations above
for the other degree-8 rows.

## Source checks and validation

Run the source comparison with a checkout at
`a0a6890387c924be4e12cf6857c9ede87456be10`.

```sh
npm run build
npm run test:hecke-f4-matrices-source -- /path/to/Chevie.jl
```

Adding `--write` regenerates `F4Data.ts` in the bases above. The restricted reader checks
the source digests, exact arithmetic and the column-major encoding
whose generator index varies fastest. It executes no Julia code.

The [validation inventory](oracles.md#indexed-g₂-and-f₄-formulas)
distinguishes this source extraction from comparisons with the
independently computed character fixtures and direct algebra checks.
