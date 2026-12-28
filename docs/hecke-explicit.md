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
  [u, -1],
  [u, -1],
  [v, -1],
  [v, -1],
]);
const R = await heckeRepresentation(H, 24);
console.log(R.kind, R.label, R.dimension);
console.log(String(R.trace([])));
console.log(R.character().constituents.join(', '));
```

```text
explicit \phi_{16,5} 16
16
24
```

The source gives nine models of degrees $1,2,4,9,6,12,4,8,16$.
Substituting inverse ratios, taking one-dimensional sign twists and
reversing the four generators produces all 25 rows, with the native
prime labels unchanged. These models work at equal ratios as well.
An existing common-root W-graph selection remains available when
its root is supplied or recognized. Without such a root the dispatcher
uses the direct formulas, including at $(q,-1)$.

Twenty rows have polynomial matrices in all four roots after a diagonal
basis change. For the other five the implementation retains one unit
condition. Each required root must be a nonzero Laurent monomial.

| Zero-based row | Native label   | Root required to be a unit |
| -------------- | -------------- | -------------------------- |
| 15             | $\phi_{12,4}$  | $a$                        |
| 20             | $\phi_{8,3}''$ | $c$                        |
| 21             | $\phi_{8,9}'$  | $d$                        |
| 22             | $\phi_{8,3}'$  | $a$                        |
| 23             | $\phi_{8,9}''$ | $b$                        |

Every other root may vanish or be polynomial. The guard applies to the
selected direct model. A common-pair W-graph can cover additional
specializations, including the all-zero case. A different integral basis
may extend these five direct models further. This implementation retains
the displayed domains. The [character table](hecke-f4.md) has polynomial
values for all 25 rows at arbitrary roots, independently of this
matrix-domain restriction.

## Transporting the F₄ lattice

Write $U=a/(-b)$ and $V=c/(-d)$ temporarily in the fraction field.
The source matrices at $(U,-1),(V,-1)$ have Laurent-polynomial entries
in $U,V$. Multiplying the long matrices by $-b$ and the short ones by
$-d$ gives the specified quadratic roots. This preserves each braid.
The odd braids join equal parameter pairs, and both sides of the
even braid contain the same number of generators from each pair.

A normalized term $kU^iV^j$ in generator $s$ becomes

$$
 k\,a^i(-b)^{\mathbf1_{s<2}-i}
      c^j(-d)^{\mathbf1_{s\ge2}-j}.
$$

Negative powers can occur in this source basis. For each of the four
roots separately, consider all matrix terms from source column $j$
to target row $i$. If a term has root exponent $e$, a basis scaling
by root powers $h_j$ changes that exponent to $e+h_j-h_i$.
Thus clearing all negative powers in that root is exactly the system

$$
 h_i\le h_j+e.
$$

Start each height at zero and relax these integer bounds. This is the
usual shortest-path algorithm with an extra zero source. If a full
pass changes no height, the bounds hold. If changes continue for the
number of vertices, there is a negative cycle and no diagonal monomial
scaling clears that root. In that case keep its original powers.
Applying the successful scalings for the other roots is independent.

This transports the source matrices by a diagonal similarity on the
open set where the roots are invertible. The resulting entries lie
in the polynomial ring localized only at the roots retained in the
table above. The defining identities hold on the fraction field, hence
in this subring by injectivity. They therefore remain valid at zero
or repeated values of every root that is not inverted. No invertible
basis change at a zero root is needed to specialize the transported
matrices. Character traces are unchanged by the similarity and extend
by the same argument.

## Source checks and validation

Run the source comparison with a checkout at
`a0a6890387c924be4e12cf6857c9ede87456be10`.

```sh
npm run test:hecke-f4-matrices-source -- /path/to/Chevie.jl
```

Adding `--write` regenerates `F4Data.ts`. The restricted reader checks
the source digests, exact arithmetic and the column-major encoding
whose generator index varies fastest. It executes no Julia code.

The [validation inventory](oracles.md#indexed-g₂-and-f₄-formulas)
distinguishes this source extraction from comparisons with the
independently computed character fixtures and direct algebra checks.
