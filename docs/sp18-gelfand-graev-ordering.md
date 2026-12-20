# The marked Gelfand–Graev pair in Sp₁₈

For the pure negative cuspidal pair on $(6,4,4,2,2)$, **both binary
multiplicity spaces must be anisotropic**. The six-chain mark and the
additive character then select one row, with multiplicity one. We
compute the order by Fourier transformation on the symplectic Lie algebra.
The calculation requires no enumeration of the inducing subgroup.
We also recover the [Sp₈ ordering](symplectic-gelfand-graev-ordering.md)
as a check on the phase. The [staircase argument](symplectic-gggr-staircase.md)
proves the minimum and component sums for every $k$ in symplectic
rank $k^2$.

## Using the selector

For every staircase parameter $k$, use the
[shared selector](symplectic-gggr-staircase.md#using-the-selector).
The following $k=3$ wrapper preserves the original named fields and
character order.

Import `sp18GelfandGraevSelector` from `tschevie` or `tschevie/unipotent`.
Supply the signs of the Cayley primitive forms and of the additive
scale defined below.

```ts
import { sp18GelfandGraevSelector } from 'tschevie';

const selection = sp18GelfandGraevSelector(9, {
  lengthSixSquareClass: 1,
  lengthFourDeterminantSquareClass: -1,
  lengthTwoDeterminantSquareClass: -1,
  additiveSquareClass: 1,
});
console.log(selection.multiplicities.join(','), selection.centralSign);
```

```text
0,1 -1
```

The returned `characters` are in the existing order $A,A^t$.
Pass `selectedCharacter` to `symplecticInvolutionSeriesExpression`
to evaluate that row symbolically. The choice uses the supplied field
and trace-compatible additive character. The ordinary expression retains
the evaluator's $G_0$ normalization. A split binary form returns
`[0,0]` and no `selectedCharacter`. Such rational classes still exist.
The `centralSign` is $-\eta(-1)$, so PSp descent of this pair is
available precisely for $q\equiv3\bmod4$. The selector covers this
pair and partition, in the safe-integer field domain and with the
[hypotheses below](#ordered-result-and-hypotheses).

## Ordered result and hypotheses

Let $q=p^f$ be odd. In $\mathrm{Sp}_{18}(q)$ use the
[ordered symbols](symplectic-character-formulas.md#ordered-symbols-and-split-traces)
with positive rank zero, no further primaries, and negative symbols

$$
 A=\begin{pmatrix}0&1&2&3&4&5\\ &&&&&\end{pmatrix},\qquad A^t
$$

in that order, where $t$ interchanges the rows. Let $\eta$ be the
quadratic character, $\epsilon=\eta(-1)$ and $\beta=\eta(2)$. Fix

$$
 \psi(x)=\exp(2\pi i\,\operatorname{Tr}_{\mathbb F_q/\mathbb F_p}(x)/p),
 \qquad G=\sum_x\psi(x^2),\qquad
 G_0=i^{[q\equiv3\bmod4]}\sqrt q .
$$

Thus $G_0$ is the ordered character formula's $D_q$. The
[trace-form calculation](symplectic-gelfand-graev-ordering.md#statement-and-conventions)
gives $G=(-1)^{f-1}(i^{[p\equiv3\bmod4]}\sqrt p)^f$ and
$G^2=G_0^2=\epsilon q$.

Use Cayley $c(v)=(v-1)(v+1)^{-1}$. On each chain of length $d$ take
$e$ with superdiagonal ones and $B$ alternating with antidiagonal
$\gamma(-1)^i$ in row $i$, starting at zero. Take the orthogonal sum
of chains of lengths $6,4,4,2,2$ with coefficients
$\gamma_6,1,\gamma_4,1,\gamma_2$. For a nilpotent $X$ write $D_d(X)$
for the determinant square class, as a sign, of the primitive form

$$
 B(X^{d-1}x,y)\quad\text{on}\quad
 \ker X^d/(\ker X^{d-1}+X\ker X^{d+1}) .
$$

On these generators the entries are precisely the indicated coefficients.
Put $\alpha=D_6(e)$, $\delta_d=D_d(e)$ and $w_d=\epsilon\delta_d$
for $d=4,2$. A binary form is isotropic exactly when its negative
determinant is a square, so $w_d=1$ means split.

Give a chain the weights $d-1,d-3,\ldots,1-d$, and let $U$ consist
of the rational isometries $v$ for which $v-1$ strictly lowers weight.
Use the opposition-free
generalized Gelfand–Graev representation (GGGR) of
[Brunat–Dudas–Taylor, §6.2, Definition 6.6](https://arxiv.org/pdf/1910.08830v2#page=26),
inducing from $U$ the character $v\mapsto\psi(\operatorname{tr}(ae\,c(v)))$
for $a\in\mathbb F_q^\times$. Here $\operatorname{tr}$ is matrix trace.
There is no grade $-1$, and the grade $-2$ term of Cayley is additive.
Write $m_a(L)$ for the multiplicity of the ordered row $\chi_L$.

**Result.** With $\sigma=-\eta(a)\alpha\beta\,G/G_0$,

$$
 \boxed{\displaystyle
 (m_a(A),m_a(A^t))=\frac{(1-w_2)(1-w_4)}8(1+\sigma,1-\sigma).}       \tag{1}
$$

For example when $\alpha=\eta(a)=1$ and $w_2=w_4=-1$ the selected
rows at $q=3,5,9,25$ are $A,A,A^t,A$ respectively. Changing just one
of the two square classes $\alpha,\eta(a)$ reverses this choice.
Negating the additive exponent multiplies $\sigma$ by $\epsilon$.

Equation (1) is a deduction from the ordered ordinary restrictions,
the split Springer correspondence and the Lie algebra Fourier theorem
specified below. The projector computation works in every odd
characteristic. For the ordinary restrictions we use
[Waldspurger, §§2, 3.9, 5.1 and 13.2–13.4](https://www.numdam.org/item/MSMF_2004_2_96__1_0/)
in its large-field range and the
[continuation with its stated hypotheses](symplectic-character-formulas.md#continuation-to-all-odd-fields)
for small fields. This uses the comparison over sufficiently large
extensions of each fixed field and the signed prime-degree base-change
inputs there. The order is relative to that convention.

The scalar of $-I$ is $(-\epsilon)^3=-\epsilon$ on both characters
by Waldspurger §4.10(iii) with $(h_1,h_2)=(0,\pm3)$, equivalently
§4.11(b)(iii) with rank nine and defect $\pm6$. All pairings here
are in Sp₁₈. No projective table or external row numbering is used.

## The two blocks on the nilpotent cone

Let $\mathfrak g=\mathfrak{sp}_{18}$, of dimension 171. In a generalized
Springer block index an orbit and local system by $\rho$. Write $T_\rho$
for its intersection cohomology (IC) trace on the Lie algebra, extended
by zero off the nilpotent cone, with restriction $Y_\rho$ on its own
orbit $\mathcal O_\rho$. This restriction is the component character
with value one at the split representative. Put

$$
 d_\rho=(171-9-\dim\mathcal O_\rho)/2,\qquad
 Z_\rho=q^{d_\rho}T_\rho .
$$

Only the two blocks $h=0,1$ enter. Their cuspidal Levis are the torus
and $\mathrm{Sp}_2\times\mathrm{GL}_1^8$, and their relative Weyl groups
are the signed permutation groups $W_9,W_8$. We use
[Shoji, (2.9.1), §§3.3–3.8 and Theorem 4.2](https://arxiv.org/pdf/math/0611415v1)
for the split normalization. In particular, the preferred Frobenius
structures within each block give the split component characters
after removal of the indicated powers of $q$. A common change of seed
scalar in a block cancels in its Fourier comparison.

For $d=2i$ the split **Lie algebra** mark is

$$
 y_d(X)=D_d(X)\epsilon^{\sum_{k:\lambda_k=d}(k-i)}
$$

with parts in decreasing order, $k$ starting at one. This is the
[split chain origin](symplectic-character-formulas.md#the-normalization-of-a-local-trace).
At $ae$ the marks $(y_2,y_4,y_6)$ are $(w_2,w_4,\eta(a)\alpha)$.
For $v=c^{-1}(X)$ the corresponding **group** mark acquires
$\beta^{m_d}$ for multiplicity $m_d$, since $v-1=2X(1-X)^{-1}$.
Thus the native group marks of $c^{-1}(e)$ in increasing size order
are $(w_2,w_4,\beta\alpha)$. The supporting labels start with two
negative marks, with the final mark positive exactly for $\alpha=\beta$.
The additive scale changes the projector and leaves this input label fixed.

In a product of component signs with exponents $j_d$ the change is
$\beta^{\sum m_d j_d}$. The parity is constant throughout a Springer
block. Indeed the central element $-I$ has determinant $(-1)^{m_d}$
on each multiplicity space. Its action on the induced complex equals
its action on the cuspidal seed, since it fixes the flags and acts on
the coefficient system through the Levi. Hence it acts that way on
every summand. The two seed actions are trivial and nontrivial
respectively. This gives exactly one factor $\beta$ for $h=1$ and
none for $h=0$, including on smaller orbits in an IC trace.

Here is the resulting specialization of the
[ordinary Fourier rule](symplectic-character-formulas.md#the-formula).
For $I\subset\{0,\ldots,5\}$ let $\lambda(I)$ be the partition obtained
by subtracting $0,1,\ldots$ from its increasing list, reversing and
dropping zeros. Set

$$
 \rho_I=(\lambda(I^c),\lambda(I)),\qquad
 s_I=(-1)^{|I|-3+|I\cap\{0,2,4\}|}.
$$

With upper sign for $L=A$ and lower for $L=A^t$,

$$
 8\chi_L(c^{-1}X)=
 \sum_{|I|=3}s_I Z_{\rho_I}(X)
 \ \pm\ \epsilon\beta G_0\sum_{|I|=2}s_I Z_{\rho_I}(X).             \tag{2}
$$

Indeed the output half-defect $b=|I|-3$ requires negative seed height
$\max(b,-b-1)=0$ at semisimple part $1$. This leaves $b=0,-1$, with
positive seed heights $0,1$. The alternating upper set is $J=\{1,3,5\}$,
so the Fourier exponent is $3|I\triangle J|+|I\cap J^c|$, of the
stated parity. Transposition multiplies
the coefficient by $(-1)^b$. For $b=0$ the coordinate-sign twist
interchanges the two partitions. For $b=-1$ the bottom row already
comes first and the two coordinate signs cancel. The two IC shifts
$(t_h-e_h)/2$ are zero since $t_h=\sum_{i=1}^h i$ and
$e_h=\sum_{i=1}^h i^2$ coincide here. The height-one ordinary seed contributes
$\epsilon G_0$ before the Cayley conversion.

## A Fourier comparison with fixed phase

Use the positive transform
$\mathcal F(f)(Y)=\sum_{X\in\mathfrak g^F}\psi(\operatorname{tr}(YX))f(X)$.
For $\rho=(\lambda,\mu)$ put $\widehat\rho=(\mu',\lambda')$,
where the prime is partition transpose. This tensors with the
determinant of the signed permutation representation. The coordinate
sign interchanges the alphabets and the permutation sign transposes
both partitions.

For nilpotent $Y$ we use

$$
 \mathcal F(Z_\rho)(Y)=K_h Z_{\widehat\rho}(Y).                     \tag{3}
$$

This is [J. Taylor, Corollary 9.7, Remark 10.7, (10.11), (11.2) and
Proposition 11.5](https://www.cambridge.org/core/journals/nagoya-mathematical-journal/article/generalized-gelfandgraev-representations-in-small-characteristics/30CF82303FBF8837A0535A2A93074C71).
Indeed $p$ is very good for type C, hence acceptable by
[Lemma 6.3](https://arxiv.org/pdf/1408.1643#page=23). Matrix trace is
invariant and nondegenerate on the skew-adjoint summand, since it is
nondegenerate on endomorphisms and the two adjoint eigenspaces are
orthogonal in odd characteristic. Frobenius is split, so the preferred
extension sign is one. On $T_\rho$ the power of $q$ in the comparison is
$(171-\dim Z^\circ(L)-\dim\mathcal O_{\widehat\rho}+\dim\mathcal O_\rho)/2$.
Adding $d_\rho-d_{\widehat\rho}$ leaves $(171-\dim Z^\circ(L))/2$,
constant on the block. The unipotent and nilpotent conventions agree
under the equivariant isomorphism $v\mapsto 2c(v)$, which preserves
stable flags, Levi projections and the primitive forms. The choice
of $c$ in (2) was accounted for separately.

We determine the constants directly in this frame.

- In the torus block the sign label is the zero orbit with
  $Z=q^{81}\mathbf1_{\{0\}}$. Its mate restricts to one on the
  regular orbit. Thus $K_0=q^{81}$.
- In the second block the label $(\varnothing,1^8)$ has partition
  $(2,1^{16})$, nontrivial component character $D_2$, and $d=72$.
  Its trace vanishes at zero because $-I$ acts nontrivially and the
  stabilizer there is connected. Its mate $((8),\varnothing)$ has
  partition $(18)$ with $d=0$ and $Y=D_{18}$, since $1-9$ is even.
  These labels also follow from the symbol rule below.

Write the rank-one endomorphisms as $X_{v,t}(x)=tB(v,x)v$ with
$v\ne0$ and $t$ ranging over representatives of the two square classes.
The image line determines $v$ up to a scalar, so each map occurs twice.
Here $D_2=\eta(t)$ and $\operatorname{tr}(X_{v,t}Y)=t B(v,Yv)$.
Take a regular $Y$ with chain coefficient $\gamma$. The form
$B(v,Yv)$ has a radical line, eight hyperbolic pairs and the middle
entry $-\gamma$, by pairing indices summing to 18. We can include
$v=0$ since $\sum_t\eta(t)=0$. The transform of the rank-one $Z$ at
$Y$ therefore equals

$$
 \frac{q^{72}}2\sum_t\eta(t)\,q\,q^8\eta(-t\gamma)G
    = q^{81}\epsilon G D_{18}(Y),\qquad
 K_1=q^{81}\epsilon G .                                             \tag{4}
$$

This calibration uses the Fourier kernel in (3) and fixes its phase
before the GGGR pairing.

## The affine slice

Write $\mathfrak u$ for the negative grades, identified with $U$ by
Cayley. The natural positive weight spaces have dimensions $1,3,5$
at weights $5,3,1$. Hence the grade-zero algebra has dimension
$1+9+25=35$ and $\dim\mathfrak u=68$. The columns of the partition
of $e$ are $5,5,3,3,1,1$. Its centralizer has dimension 35 by the
symplectic partition formula, so $\dim\mathcal O_e=136$ and $d_e=13$.

For a term $Z_\rho$ in (2), Frobenius reciprocity requires

$$
 q^{-68}\sum_{X\in\mathfrak u^F}
 \psi(-\operatorname{tr}(aeX))Z_\rho(X)
 = K_h^{-1}\sum_{Y\in ae+(\mathfrak u^\perp)^F}Z_{\widehat\rho}(Y). \tag{5}
$$

To see this, apply (3) to $Z_{\widehat\rho}$ **at $X$**, which is
nilpotent. Interchange the two finite sums. Orthogonality on
$\mathfrak u^F$ leaves exactly the indicated affine space, with a
positive $ae$ from the conjugate inducing character. We only need
(3) on the nilpotent cone.

Here $\mathfrak u^\perp$ consists of grades at most zero. Two facts
about this slice suffice.

1. Every nilpotent $Y$ in it has orbit dimension at least 136. Indeed
   $t^2\operatorname{Ad}(\lambda(t)^{-1})Y$ tends to $ae$ at zero,
   where $\lambda$ gives the indicated weights. Over the algebraic
   closure nonzero scalar multiples of a nilpotent are conjugate by
   its chain grading. Thus $ae$ lies in the closure of the orbit of $Y$,
   and equality of dimensions forces the same geometric orbit.
2. The intersection with that orbit consists over $\mathbb F_q$ of a
   single free $U$-orbit of size $q^{68}$. To see freeness, a homogeneous
   map commuting with $e$ from a $d$-chain to a $k$-chain sends the
   generator of weight $1-d$ into $\ker e^d$, of minimum weight
   $k+1-2\min(k,d)$. Its grade is at least $|k-d|$. Hence no nonzero
   lowering endomorphism commutes with $e$.

   For transitivity take the highest nonzero correction $Y_j$ to
   $ae$ in grade $j\le0$. In the contraction above it is the first
   nonconstant coefficient, at order $2-j$. It belongs to the tangent
   space of the orbit at $ae$, by taking this coefficient in every
   local defining equation. The orbit is separable in very good
   characteristic, so the tangent space is $[\mathfrak g,ae]$.
   Solve $[N,ae]=-Y_j$ in grade $j-2$ over the base field, possible
   by homogeneity and linear algebra. Conjugation by
   $(1+N/2)(1-N/2)^{-1}\in U$ removes $Y_j$ and changes only lower
   grades thereafter. Iterating sends $Y$ to $ae$. Conversely $U$
   preserves the slice.

Consequently a term with $d_{\widehat\rho}>13$ has support too small
to meet the slice. At $d_{\widehat\rho}=13$ only the orbit of $e$ can
contribute, and its contribution in (5) is
$q^{68+13}Y_{\widehat\rho}(ae)/K_h$.

## The 35 terms and the order

Here is the full dimension count for the sign-twisted labels.

| $h$ | $d=13$ | 14  | 15  | 16  | 17  | 18  | 21  |
| --- | ------ | --- | --- | --- | --- | --- | --- |
| 0   | 4      | 6   | 3   | 3   | 2   | 1   | 1   |
| 1   | 4      | 6   | 3   | 2   | 0   | 0   | 0   |

The eight labels at dimension 13 all have partition $(6,4,4,2,2)$.
The table writes $r=\eta(a)\alpha$ and uses a dot between partitions.
Digits in $I$ denote elements of a set.

| $h$ | $I$ | $s_I$ | $\rho_I$ | $\widehat\rho_I$ | $Y_{\widehat\rho_I}(ae)$ |
| --- | --- | ----- | -------- | ---------------- | ------------------------ |
| 0   | 135 | $+$   | 21.321   | 321.21           | $1$                      |
| 0   | 145 | $-$   | 11.331   | 322.2            | $w_2$                    |
| 0   | 235 | $-$   | 2.322    | 331.11           | $w_4$                    |
| 0   | 245 | $+$   | 1.332    | 332.1            | $w_2w_4$                 |
| 1   | 13  | $-$   | 221.21   | 21.32            | $r w_2w_4$               |
| 1   | 14  | $+$   | 211.31   | 211.31           | $r w_4$                  |
| 1   | 23  | $+$   | 22.22    | 22.22            | $r w_2$                  |
| 1   | 24  | $-$   | 21.32    | 221.21           | $r$                      |

For reproducibility, the following arithmetic implements Shoji's
$(1,1)$ symbols, (3.3.3) and the interval rule.

1. For each $I$ of size $3-h$, form $\widehat\rho_I$ as above. Pad
   the two partitions by trailing zeros to lengths $m+1,m$ for the
   least possible $m$. Put the longer row on top for $h=0$ and on
   the bottom for $h=1$. Reverse both lists. Add $0,2,4,\ldots$ on
   top and $1,3,5,\ldots$ on the bottom.
2. Sort the union with repetitions as $x_0,\ldots,x_{2m}$. At index $i$
   take a part $2(x_i-i)$ for a single entry. For an equal consecutive
   pair take two parts $2(x_i-i)-1$ and advance twice. Drop zeros.
   With resulting partition $\lambda$, the dimension is
   $(\sum_j(\lambda'_j)^2+\#\{\text{odd parts}\}-18)/4$.
3. At $(6,4,4,2,2)$ the distinguished symbol has rows $(1,4,7)$
   and $(2,5)$ after removing common shifts. A shift prefixes $0,1$
   to the respective rows and raises the old entries by two.
   Relative to the distinguished symbol, exchanging the intervals
   $[1,2],[4,5],[7,7]$ contributes $y_2,y_4,y_6$ respectively.
   For example $I=13$ gives $\widehat\rho=21.32$ and rows $(2,5)$
   and $(1,4,7)$, exchanging all three intervals.

There are no terms with $d_{\widehat\rho}<13$. Thus (5) needs no
off-diagonal IC coefficients. The signed sums of the last column
are $P=(1-w_2)(1-w_4)$ and $-rP$. Equations (2), (4) and (5) give

$$
 8m_a(A)=P-\epsilon\beta G_0\,rP/(\epsilon G)
        =P(1-r\beta G/G_0).
$$

The transposed row reverses the second summand. This proves (1).
In particular, support comes from cancellation in **both** blocks.

### Phase check at the preceding source

For Sp₈ at $(4,2,2)$ the inducing group has dimension 13 and the Springer
fibre has dimension three. In the rank-one calibration the primitive
mark on the regular orbit is $\epsilon D_8$. The middle coefficient
of $B(v,Yv)$ is now $+\gamma$. The same rank-one sum gives
$q^{12}q^4\eta(\gamma)G$, hence $K_1=q^{16}\epsilon G$ after division
by $\epsilon D_8$.
The four-singleton symbol rule leaves the signed mates
$+(21.1)-(22.\varnothing)$ and
$+(1.2)-(11.1)$ at dimension three. Their component sums are
$1-w_2$ and $y_4(w_2-1)$ respectively. With
$y_4=\epsilon\eta(a)D_4(e)$ this gives the ratio
$-\epsilon\eta(a)D_4(e)\beta G/G_0$ on the supporting fibre, as in
the direct [Sp₈ projector](symplectic-gelfand-graev-ordering.md#proof).

## Independent checks on the input marks

For $u=c^{-1}(e)$ and $p=3,5$ one has $u^p-1=2e^p$ since $e^6=0$.

- In characteristic five the image has rank one and the intrinsic
  transvection sign is $\beta\alpha$.
- In characteristic three the image has rank $3+1+1=5$ and square
  zero, giving $(2^5,1^8)$. On the last three vectors of the six-chain
  the form $B(e^3x,y)$ has antidiagonal
  $(\gamma_6,-\gamma_6,\gamma_6)$ of determinant $\gamma_6^3$.
  The two four-chains contribute $1,\gamma_4$. The sign of the
  determinant for $B((u^3-1)x,y)$ on the quotient is therefore
  $\beta\alpha\delta_4$.

Using $c(u^p)$ in place of $u^p-1$ removes the factor $\beta$.
These power maps check the input classes alone. The exact checks in
`sp18-gelfand-graev.test.ts` also reproduce the two dimension counts,
the eight component characters, the rank-one Gauss phase and the
ordered projectors in the four example fields. This is a comparison
for this specific pair. It introduces no selector for other sources.
