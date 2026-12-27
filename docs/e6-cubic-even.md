# Central forms of E₆ and ²E₆ in characteristic two

Choose a graph form and the residue of the power of two modulo three.
The labels and character expressions are symbolic in the field size.

| Group               | Catalog                                               | Twisted at 2 | Split at 4 |
| ------------------- | ----------------------------------------------------- | -----------: | ---------: |
| Simple image P      | `cubicE6Catalog(field, 'simple')`                     |          126 |      2,060 |
| Simply connected S  | `cubicE6Catalog(field, 'simply-connected')`           |          346 |      6,116 |
| Adjoint A           | [`adjointE6JordanCatalog(field)`](e6-adjoint-even.md) |          266 |      5,940 |
| Regular embedding C | `cubicE6Catalog(field, 'regular')`                    |          702 |     17,628 |

The numbers are class counts. At two the first three twisted groups
are ²E₆(2), 3.²E₆(2) and ²E₆(2).3. The simply connected form uses
the algebraic covering kernel of order three. Extra Schur multipliers
of 2-power order are outside this construction.

## Select a marked character and class

```ts
import { cubicE6Catalog, translateE6Class } from 'tschevie';

const field = { form: 'twisted', qMod3: 2 } as const;
const S = cubicE6Catalog(field, 'simply-connected');
const row = S.characters.find(
  (r) =>
    r.domain.type === 'D4' &&
    r.domain.armOrder === 3 &&
    r.indices[0] === 0 &&
    r.centralExponent === 1 &&
    r.constituent === 0,
)!;
const column = S.classes.find((c) => c.projected.determinant === 1 && c.translation === 2)!;
const entry = row.expression(column, { classChart: 1 });
console.log(entry.polynomialValue(2).toCanonical(3));
console.log(entry.specialize(2).a.toString());
const next = translateE6Class(column, 1, 1);
console.log(row.expression(next, { classChart: 1 }).specialize(2).a.toString());
```

```text
[ [ 4, [ '-1', '-1' ] ] ]
Cyclotomic(3; -4, -4)
4
```

Use `multiplicity` on each row or class for the number of admissible
orbits. Each row's `degree` and each class's `classSize` and
`centralizerOrder` refer to an individual member. A family can be
empty at a particular field size. On S and P, `constituent` distinguishes
three rows over one invariant parent. An unsplit row has
`constituent === undefined`. A parent over a disconnected point can
also have its three local labels **permuted**. Such an orbit gives
one irreducible restriction.

## Coordinates and central phases

Write $δ=1$ in the split form and $δ=-1$ in the twisted form,
$N=q-δ$ and $d=\gcd(3,N)$. The catalog's `centreOrder` is $d$.
If $d=1$, the three semisimple groups are isomorphic. Use the
[adjoint charts](e6-adjoint-even.md#coordinates-and-phases) and, on
$C=S\times Z(C)$, append independent cyclic coordinates $k,l$
modulo $N$ on the row and class. Their phase is $kl/N$ in turns.

For $d=3$ use the adjoint point charts on **both** sides. Start with
one representative of each semisimple orbit in the chosen frame.
Retain the open-root exclusions and normalizer actions of `domain`.
In chart $a$ the additional linear condition is
$\mathtt{congruences}[a]\cdot(1,k)=\mathtt{residue}\pmod 3$ on
the free parameters. The default is `defaultChart`. Use
`label.validate(q, coordinates, chart)` to check a particular choice.
In changing frame carry the local label and central lift with the
point. The chosen chart specifies a lift before reducing turns modulo
one, so use the same integer representative throughout a calculation.

For the Cartan matrix $K$ put $v=(1,0,-1,0,1,-1)^t$. Since
$3K^{-1}\equiv vv^t\pmod 3$, the obstruction on a point $x$ is
$e_x=v^t(qF_x-I)x\pmod 3$. On characters this is
`centralExponent` on $z=(v/3,0)$. P keeps $e_x=0$.
Classes of S and P have $e_y=0$. A simply connected class uses
$K^{-1}y+\mathtt{lift}\,v/3$. When the stabilizer has order three
one semisimple lift suffices, with every connected unipotent label
retained. `translateE6Class` implements the resulting arm rotation
or triality as well as translation of the isolated marks.

On C append one coordinate to each tuple. Enumerate the integers
from zero up to `centralLength` exclusive, once for each connected
local label. This length is $N$ divided by the component order.
Crossing the end of this range can transport the local label.
The central weight and quotient coordinate are
$b=-e_x+3k$ and $ν=(δe_y+3l)/N$. In particular the phase of the
linear twist $k\mapsto k+1$ changes by $ν$. In the full
`CE6` or `2CE6` pairing put $3r=x^tv+δb/N$ and take the
primal lift $(K^{-1}(y-νv),ν)$. The phase for transporter $A$
and primal torus return $D$ simplifies to

$$
x^t K^{-1}(qD-I)Ay + bν/3 .
$$

The same weight applies to the nonprincipal D₄ and D₅ terms.

## Ordering and checks

Let $t$ have quotient coordinate $1/N$. The origin in a split restriction
is fixed by pinned graph after inversion, and constituent $i$ takes the
origin's value at $t^{-i}gt^i$. The column's `translation` counts
conjugations by $t$, which add $z^δ$ to the Lang cocycle.
On the isolated all-regular support, `projected.determinant` is the
independent exponent $j$. The lift of the origin has cocycle $js$
in additive notation. Opposition negates both marks and preserves
the semisimple phase. Multiplication by $z^a$ changes the translation
by $-δaj$ when returning to this frame. In the simple group the
nonzero $j$ triples fuse.

The [cubic descent paper](https://github.com/darkl/TsChevie/blob/5cbe1e6c16e831f761b13d4c6508d70f3a7e64fa/papers/exceptional/e6-cubic-even/cubic.pdf)
gives the folded induction, Green coefficients and ordered residual
differences. The tests compare all four [Lübeck degree distributions](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en)
as polynomials for S and P with $d=3$. Class equations and degree
masses hold symbolically for all three catalogs in all four branches.

Direct GAP CTblLib 1.3.11 checks at twisted $q=2$ cover 2,016 entries
on pure triples and six mixed differences for each of the eight D labels
in the simple and one faithful sector. In the ordered projective
comparison at columns 81 and 82 take the third scalar axis (chart 1).
Column 82 uses the central translate by $z^{-1}$ of the opposition
mate of 81. These are choices of projective section. The comparison
at split $q=4$ uses degrees, counts and Fourier coefficients.
Conversion of a matrix or external numbering still needs the rational
frame, central lift and Lang comparison.
