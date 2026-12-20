# The marked Gelfand–Graev pair in Sp₈

For the cuspidal pair with pure negative symbol of defect $\pm4$, **only
the anisotropic length-two multiplicity space supports the pair**. On
that fibre the square length-four mark selects one symbol. The choice
depends on the ratio of two Gauss roots. This note computes both
multiplicities directly for all odd prime powers. It uses the library's
ordered ordinary characters as inputs and leaves their ordering unchanged.

## Using the selector

For every staircase parameter $k$, use the
[shared selector](symplectic-gggr-staircase.md#using-the-selector).
The following $k=2$ wrapper preserves the original named fields and
character order.

Import `sp8GelfandGraevSelector` from `tschevie` or `tschevie/unipotent`.
Supply an odd prime power in the library's safe-integer field domain
and all three square-class signs from the conventions below.

```ts
import { sp8GelfandGraevSelector } from 'tschevie';

const selection = sp8GelfandGraevSelector(25, {
  lengthFourSquareClass: 1,
  lengthTwoDeterminantSquareClass: -1,
  additiveSquareClass: 1,
});
console.log(selection.multiplicities.join(','), selection.gaussRootRatio);
```

```text
1,0 -1
```

The returned `characters` are in the fixed order $A,A^t$.
Pass `selectedCharacter` to `symplecticInvolutionSeriesExpression`
for a symbolic value at any supplied Sp₈ class. Selection is tied to the
specified field and additive datum. The ordinary expression retains the
existing $G_0$ normalization. A split length-two form gives multiplicities
`[0,0]` and no `selectedCharacter`. This records the GGGR support of
the pair, independently of the ordinary value at an evaluation class.
The adapter uses the [small-field continuation hypotheses](#inputs-and-scope)
and covers precisely this pair and partition.

## Statement and conventions

Let $q=p^f$ be odd, $\eta$ the quadratic character with $\eta(0)=0$,
$\epsilon=\eta(-1)$ and $\beta=\eta(2)$. Fix

$$
 \psi(x)=\exp(2\pi i\,\operatorname{Tr}_{\mathbb F_q/\mathbb F_p}(x)/p),
 \qquad G=\sum_{x\in\mathbb F_q}\psi(x^2),\qquad
 G_0=\begin{cases}\sqrt q & q\equiv1\pmod4,\\
                  i\sqrt q & q\equiv3\pmod4.
     \end{cases}
$$

Here $G_0$ is the $D_q$ in the [ordered-symbol formula](symplectic-character-formulas.md#ordered-symbols-and-split-traces).
Take the two Sp₈ characters with positive rank zero, no other dual
primaries and ordered negative symbols

$$
 A=\begin{pmatrix}0&1&2&3\\ &&&\end{pmatrix},\qquad A^t.
$$

The connected dual centralizer has type $D_4$. Write $c(v)=(v-1)(v+1)^{-1}$
and use the alternating form $B$. For each $d=4,2,2$ take the nilpotent
$E_d$ with ones just above the diagonal and the antidiagonal form with
entries $\gamma_d(-1)^i$ for $i=0,\ldots,d-1$, using $\gamma'_2$
for the second short chain. The last basis vector
generates the chain. On their orthogonal sum put $e=\bigoplus E_d$.
The primitive form $b_d(x,y)=B(e^{d-1}x,y)$ on
$\ker e^d/(\ker e^{d-1}+e\ker e^{d+1})$ is diagonal on the generators,
with the corresponding $\gamma_d$ as entries. Put

$$
 \eta(\gamma_4)=\alpha,\qquad
 \gamma_2=1,\qquad \eta(\gamma'_2)=\delta .
$$

These signs classify the rational orbits in this partition. A binary
nondegenerate symmetric form is determined by its determinant square
class and has Witt sign $\epsilon\delta$. A nonsquare similitude changes
$\alpha$ alone.

Use the opposition-free generalized Gelfand–Graev representation (GGGR)
of [Brunat–Dudas–Taylor, §6.2 and Definition 6.6](https://arxiv.org/html/1910.08830v2#S6.SS2)
with trace pairing and Cayley map. The Dynkin weights down each chain
are $d-1,d-3,\ldots,1-d$. Thus $e$ has weight two, all root grades are
even and the inducing group $U=U(\lambda,-2)^F$ is the strictly
weight-lowering unipotent subgroup. Its character is
$v\mapsto\psi(\operatorname{tr}(e\,c(v)))$. Lower-case $\operatorname{tr}$
denotes matrix trace. Let $m(L)$ denote the multiplicity of $\chi_L$
in the induced representation. Frobenius reciprocity gives

$$
 m(L)=|U|^{-1}\sum_{v\in U}\psi(-\operatorname{tr}(e\,c(v)))\,\chi_L(v).
$$

**Ordered multiplicities.** Set $\sigma=-\alpha\eta(-2)G/G_0$. Then

$$
 \boxed{\quad(m(A),m(A^t))=
   \frac{1-\epsilon\delta}{4}\,(1+\sigma,1-\sigma).\quad}                 \tag{1}
$$

In particular $\alpha=1$ gives the square-$b_4$ selector. Replacing
$\psi(x)$ by $\psi(ax)$ sends $e$ to $ae$ and multiplies $\sigma$ by
$\eta(a)$. The same change occurs if one negates the exponent with
$a=-1$. The opposition convention discussed after Definition 6.6 needs
its own rational-orbit transport.

For the specified embedding,

$$
 G=(-1)^{f-1}\left(i^{[p\equiv3\bmod4]}\sqrt p\right)^f,\qquad
 G^2=G_0^2=\epsilon q .
$$

Indeed take a basis $u_j$ of the extension and the matrix
$M=(u_j^{p^i})_{0\le i<f,\,1\le j\le f}$. The trace form has nonsingular
Gram matrix $M^tM$. Frobenius cycles the rows of $M$, so the quadratic
character over $\mathbb F_p$ of $(\det M)^2$ is $(-1)^{f-1}$.
Diagonalize this form and use the
[prime Gauss sum, Murty–Pathak, Theorem 1.1](https://ncatlab.org/nlab/files/RamMurtyPathak-GaussSum.pdf).
Thus $G/G_0$ is a sign, including on square fields. For example with
$\alpha=1$ and the supporting $\delta$, the selected symbol is $A^t$
at $q=3,9$ and $A$ at $q=5,25$.

### Inputs and scope

[Taylor, Lemma 14.3, Proposition 14.4 and Theorem 14.6](https://arxiv.org/pdf/1612.03138v1#page=24)
identify the cuspidal family and its wave front $(4,2,2)$, with $e=0,f=2$
in that paper's notation, and give the multiplicity-one argument.
[Arote–Mishra v3, Proposition 16.1, Lemma 16.3 and §17.3](https://arxiv.org/html/2605.03036v3#S17.SS3)
select the square determinant at the least even size of odd multiplicity
in the supporting fibre, here size four. Their standing bound is $p\ge5$.
Neither result supplies (1) in the ordered-symbol frame. We derive
(1) below without using a mass or selector theorem.

The character inputs are cuspidality and the two unipotent restrictions
from the [symplectic formula guide](symplectic-character-formulas.md#ordered-symbols-and-split-traces).
They use [Waldspurger, §§1.8, 2.1–2.2, 3.9, 4.10, 5.1 and 13.2–13.4](https://www.numdam.org/item/MSMF_2004_2_96__1_0/)
with the chosen square root, the split Springer data and the
[continuation to all odd fields](symplectic-character-formulas.md#continuation-to-all-odd-fields).
Waldspurger's Theorem 5.1 states a large-field result. For small fields
we use the guide's ordered continuation with its stated base-change
hypotheses. The finite sum only needs odd characteristic, including
characteristic three. The [Sp₁₈ comparison](sp18-gelfand-graev-ordering.md)
uses Lie algebra Fourier transformation at $(6,4,4,2,2)$.

## Proof

It suffices to take $\gamma_4=1$. Conjugation by a nonsquare similitude
interchanges the two characters and transports the inducing character
by equivariance of Cayley and matrix trace. This gives the other mark.

### The unipotent inputs

Write $t=1-q$ and normalize the sum and difference on a unipotent $v$ by

$$
 P=\frac{2(\chi_A+\chi_{A^t})}{q^3},\qquad
 M=\frac{2(\chi_A-\chi_{A^t})}{\epsilon G_0 q^3}.
$$

Let $a_d$ be the determinant sign at even size $d$ relative to the split
IC origin. The native marks `11` and `2` mean $+1$ and $-1$ respectively,
in increasing order of distinct even sizes. For $X=c(v)$ write $D_d$
for the determinant sign of $B(X^{d-1}x,y)$ on the primitive quotient.
For $d=2i$ of multiplicity $m_d$ the conversion is

$$
 a_d = D_d\,\beta^{m_d}\epsilon^{\sum_{k:\lambda_k=d}(k-i)} .            \tag{2}
$$

Indeed $v-1=2X(1-X)^{-1}$, so the primitive forms for $v-1$ gain a
factor $2^{d-1}$ per chain. The reference chain in position $k$ counted
from the largest, starting at one, has primitive value $(-1)^{k-i}$
in the [split IC frame](symplectic-character-formulas.md#the-normalization-of-a-local-trace)
from [Shoji, (2.9.1)](https://arxiv.org/pdf/math/0611415v1#page=14).
In particular (2) uses $X$ before the additional factor $(-1)^{i-1}$
in Waldspurger's own form.

Here are all the character inputs needed after the cuspidal cancellation
below. A partition is written as a string of parts.

| Partition           | $P$                   | $M$          |
| ------------------- | --------------------- | ------------ |
| 41111               | $t^2$                 | $a_4t^2$     |
| 4211                | $t$                   | $a_4t$       |
| 422                 | $1-a_2$               | $a_4(1-a_2)$ |
| 3311                | $t^2$                 | $0$          |
| 332                 | $t$                   | $-a_2t$      |
| 221111 with $a_2=1$ | $t^3$                 | $0$          |
| 22211               | $t^3$                 | $-a_2qt^2$   |
| 2222                | $t^3+(1-a_2)q^2(q-1)$ | $0$          |

For reproducibility, the following is a finite calculation of the table
from the ordered Fourier and IC inputs. With positive rank zero, a
negative half-defect $b$ needs a negative eigenspace of rank at least
$h(h+1)/2$ for $h=\max(b,-b-1)$. Thus only $b=0,-1$ contribute
in §13.2 at semisimple part $1$. Transposing the input multiplies
the Fourier coefficient by $(-1)^b$, so these give
the sum and difference respectively. For $0$ the coordinate sign
interchanges the two partitions of the relative Weyl character. For
$-1$ the seed contributes $\epsilon G_0$, as in §13.4(1), and the two
coordinate signs cancel. The factors $1/4$ in the four-singleton
Fourier transform become $1/2$ in the sum or difference. Write
$\lambda.\mu$ for a bipartition, with a dash for the empty partition.
After extracting these factors the signed row lists are

$$
\begin{aligned}
 W_4:\quad &+(21.1)+(1.21)-(11.2)-(2.11)-(22.-)-(-.22),\\
 W_3:\quad &+(11.1)+(-.3)-(111.-)-(1.2).
\end{aligned}
$$

Indeed the upper alternating set is $\{1,3\}$, so the sign of an output
with upper set $I$ is $(-1)^{|I\cap\{0,2\}|}$. Subtract staircases,
taking the bottom first for negative defect, and make the indicated
coordinate swap for defect zero. To check the IC multiplication by hand,
the following are the axes grouped by decreasing Springer fibre dimension.
Only dimensions at least three enter the relevant columns.
Eliminate from the large-dimension end.

```text
dim     W4                                        W3
16      -.1111
12      1111.-                                    -.111
 9      1.111  -.211
 7      111.1                                     -.21
 6      11.11  211.-  -.22                        1.11
 5      1.21
 4      11.2   2.11   -.31                        111.-  -.3
 3      21.1   22.-                               11.1   1.2
```

In the [Green pairing](green-algorithm.md#pairing-and-normalization) one
may drop the common scalar, using
$K_{ij}=\sum_{[w]}\rho_i(w)\rho_j(w)/(|C(w)|\det(qI-w))$.
A signed cycle of length $l$ and sign $s$ contributes $q^l-s$ in the
determinant. Successively for each displayed block $I$ of dimension $d$,
put $X_{*,I}=q^d K_{*,I}K_{I,I}^{-1}$ on the remaining rows, subtract
$K_{*,I}K_{I,I}^{-1}K_{I,*}$ and delete $I$. Earlier rows of those
columns are zero. This is block elimination of $K=XYX^t$ with the
prescribed diagonal. Multiply the two signed lists by their respective
$X$ and divide by $q^3$. For example, on the dimension-three blocks
one gets $(1,-1)$ in each case, against components $(1,a_2)$ and
$(a_4,a_2a_4)$. At dimension four one gets $(t,-t)$ in the second
list with components $(a_4,a_2)$ on 4211 and 332. For the other
columns the corresponding Springer data, in the displayed order, are

```text
dim     W4                                            W3
 9      221111:1  221111:a2
 7      22211:1                                       22211:a2
 6      2222:1    41111:1  2222:a2                    41111:a4
 5      3311:1
 4      332:1     4211:1   4211:a2 a4                 4211:a4   332:a2
 3      422:1     422:a2                              422:a4    422:a2 a4
```

In particular the GGGR calculation uses character values obtained
independently of the GGGR pairing.

### Reducing the inducing group

Take a symplectic basis ordered as $z,W,W^*,z^*$ by weight, with
$\dim W=3$, $B(z,z^*)=1$ and $B(x,\xi)=\xi(x)$ for $x\in W$.
Use the first two vectors of the four-chain as $z$ and the first
basis vector of $W$. The first dual vector is the negative of the
third chain vector. The other two vectors of $W$ start the two short
chains. Put $a=(1,0,0)^t$, $D_2=\operatorname{diag}(1,1/\gamma'_2)$
and $D=\operatorname{diag}(-1,D_2)$. Then

$$
 e=\begin{pmatrix}0&a^t&0&0\\0&0&D&0\\0&0&0&-a\\0&0&0&0\end{pmatrix},
 \qquad
 X=c(v)=\begin{pmatrix}0&0&0&0\\b&0&0&0\\y&S&0&0\\r&y^t&-b^t&0\end{pmatrix}.
$$

The inverse Cayley map gives a bijection from these matrices to $U$,
as the skew-adjoint equation is equivalent to the isometry equation.
Here $S$ is symmetric of size three, $b,y$ are three-vectors and $r$
is a scalar. Thus $|U|=q^{13}$ and
$\operatorname{tr}(eX)=2a^tb+\operatorname{tr}(DS)$.

For fixed $S$ the matrices $v$ form a coset of the unipotent radical of the
parabolic stabilizing the last line. Indeed their action on its
perpendicular quotient is the lower shear $2S$, and the $q^7$ choices
of $b,y,r$ give the entire kernel fibre. Averaging either cuspidal
character over this radical gives zero, by projecting to radical
invariants. Thus in the sum we may replace $\psi(-2a^tb)$ by
$\psi(-2a^tb)-1$. This kills $b=0$.

For $b\ne0$ put $n=\operatorname{rank}S$, $\pi=\eta(\det S_{\rm nd})$
on the nondegenerate quotient (empty determinant one), and $s=b^tSb$.
Direct multiplication gives $\operatorname{rank}X=n+2$,
$X^2z=Sb\in W^*$, $X^2x=-b^tSx\,z^*$ for $x\in W$, and
$X^3z=-s z^*$. In detail, $Xz$ contributes one pivot in $W$, the
image of $W^*$ spans the last line and the remaining pivots come from $S$.
The rational signs follow as well.

- If $s\ne0$, there is one four-chain and $n-1$ two-chains. The
  size-four form has value $s$. The size-two form is $-S$ on the perpendicular
  of $b$ modulo the radical, since the vectors of $W$ in $\ker X^2$
  satisfy $b^tSx=0$. Its determinant sign is
  $\epsilon^{n-1}\pi\eta(s)$.
- If $s=0$ and $Sb\ne0$, there are two three-chains and $n-2$
  two-chains. The same perpendicular quotient now also removes the
  isotropic line of $b$. This removes a hyperbolic plane of determinant
  sign $\epsilon$ from the nondegenerate part of $S$. For $n=3$
  the remaining size-two form therefore has sign $\pi$ after negating.
- If $Sb=0$, the partition has $n+2$ two-chains. The form $B(X\cdot,\cdot)$
  modulo its radical splits as a hyperbolic plane and $-S_{\rm nd}$.
  Indeed $z$ pairs with a vector of $W^*$ nonzero on $b$, an isotropic
  vector for this form. Subtract multiples of that vector from $W$ to
  make $W$ perpendicular to the plane.

Consequently the character is independent of $y,r$ and unchanged by
scaling $b$ by a nonzero scalar. Summing the modified phase on each
punctured line gives $-q$ when $a^tb\ne0$, otherwise zero. Write
$b=(1,v_0)^t$, with $v_0$ a column of length two. For either character,

$$
 m=-q^{-8}\sum_{v_0,S}\psi(-\operatorname{tr}(DS))\,\chi(S,b).           \tag{3}
$$

### Two small Fourier sums

Put $V=(P,M/(\epsilon\beta))$. The class calculation and (2) give
this short list.

| Condition              | $V$                                                                   |
| ---------------------- | --------------------------------------------------------------------- |
| $s\ne0$                | $p_n(1,\eta(s))$, with $p_1=t^2$, $p_2=t$, $p_3=1-\epsilon\pi\eta(s)$ |
| $s=0$, $Sb\ne0$, $n=2$ | $(t^2,0)$                                                             |
| $s=0$, $Sb\ne0$, $n=3$ | $(t,-\epsilon\pi t)$                                                  |
| $Sb=0$, $n=0$          | $(t^3,0)$                                                             |
| $Sb=0$, $n=1$          | $(t^3,-\pi qt^2)$                                                     |
| $Sb=0$, $n=2$          | $(t^3+(1-\epsilon\pi)q^2(q-1),0)$                                     |

For example on 422 the two native signs are
$a_2=\epsilon\pi\eta(s)$ and $a_4=\epsilon\beta\eta(s)$.
On 22211 the three blocks of size two give
$a_2=\epsilon\beta\pi$.

Change basis in $W$ by the matrix with columns $b,e_2,e_3$. Write
the new matrix of $S$ as $\left(\begin{smallmatrix}s&h^t\\h&R\end{smallmatrix}\right)$.
In these coordinates the first basis vector represents $b$. For fixed
$s,h,R$ all the invariants in the list are independent of $v_0$. Only
the exponent in (3) varies, as

$$
 s-2v_0^th+v_0^t R v_0-\operatorname{tr}(D_2R).
$$

Write $j=\operatorname{rank}R$ and $\rho=\eta(\det R_{\rm nd})$.
Summing over $v_0$ gives zero unless $h=Rw$, by translating in
$\ker R$. In the surviving terms $w$ ranges once over the quotient
by $\ker R$. Completing the square gives the factor
$q^{2-j}G^j\rho$ and leaves the exponent
$\ell-\operatorname{tr}(D_2R)$, where $\ell=s-w^tRw$.
The form is now congruent to $\operatorname{diag}(\ell,R)$. Thus

$$
 n=j+[\ell\ne0],\qquad
 \pi=\begin{cases}\rho&\ell=0,\\\rho\eta(\ell)&\ell\ne0,\end{cases}
 \qquad Sb=0\ \Longleftrightarrow\ (\ell,w)=(0,0).
$$

For fixed $\ell,R$ sum $V$ over $w$ with $s=\ell+w^tRw$.
Put $L=\eta(\ell)$ and $d=q-1$. The sums are

| $j$ | $\ell=0$                 | $\ell\ne0$                |
| --- | ------------------------ | ------------------------- |
| 0   | $(t^3,0)$                | $t^2(1,L)$                |
| 1   | $(0,-\rho t^2)$          | $\rho d(\epsilon Lq,1)$   |
| 2   | $q(1-\epsilon\rho)(d,0)$ | $-q(1-\epsilon\rho)(1,L)$ |

Here are explicit counts for this step. Rank zero has a single $w$.
In rank one the number with $w^tRw=z$ is $1+\rho\eta(z)$.
For $\ell=0$ the nonzero vectors all have sign $\rho$. For
$\ell\ne0$ the zero of $s$ occurs $1+\epsilon\rho L$ times, and
$\sum_w\eta(s)=-\rho$. The latter follows by counting
$y^2=x^2+c$ with $c\ne0$ via $(y-x)(y+x)=c$.
In rank two the count at $z$ is $q-\epsilon\rho+\epsilon\rho q[z=0]$,
by the hyperbolic product or the anisotropic norm map. For $\ell=0$
separate the zero vector from the other isotropic vectors. For
$\ell\ne0$ there are $q-\epsilon\rho$ zeros of $s$ and the sign sum
is $\epsilon\rho qL$. Substitution in the preceding list gives the table.

Weight these sums by $\psi(\ell)$ and include the factor $q^{2-j}G^j\rho$.
Since $\sum_{\ell\ne0}\psi(\ell)=-1$ and
$\sum_\ell\eta(\ell)\psi(\ell)=G$, the result is always
$q^2(q,-G)$ times $K_{j,\rho}$, where

$$
 K_{0,1}=-d^2,\qquad K_{1,\rho}=d,\qquad
 K_{2,\rho}=-(1-\epsilon\rho).
$$

It remains to sum $\psi(-\operatorname{tr}(D_2R))$ on symmetric
two-by-two matrices of rank $j$ and determinant sign $\rho$. The sums are

$$
 F_{0,1}=1,\qquad F_{1,\rho}=(\epsilon\delta q-1)/2,\qquad
 F_{2,\rho}=-\epsilon q(\delta+\rho)/2 .
$$

For rank one write $R=cxx^t$ with $\eta(c)=\rho$ fixed. Each nonzero
matrix is counted twice, and the complete two-variable Gauss sum is
$\delta G^2$. The sum over all matrices vanishes, giving
$F_{2,+}+F_{2,-}=-\epsilon\delta q$. For the difference write
$D_2=\operatorname{diag}(1,a')$ and sum
$\eta(xz-y^2)\psi(-x-a'z)$ over the entries of $R$.
The terms with $x=0$ cancel. For $x\ne0$ replace $z$ by
$z'+y^2/x$. The $z'$ and $y$ sums both give
$\eta(-a'/x)G$ including the determinant factor, so the difference
is $-G^2$.

Finally $\sum_{j,\rho}K_{j,\rho}F_{j,\rho}=-q^2(1-\epsilon\delta)$.
Thus the sum in (3) before the factor $-q^{-8}$, with $\chi$ replaced
by $V$, is $-q^4(1-\epsilon\delta)(q,-G)$. Undoing the normalization
multiplies the coordinates by $q^3/2$ and $\beta G_0q^3/2$ respectively.
This gives $m(A)+m(A^t)=(1-\epsilon\delta)/2$ and the ratio of the
difference to the sum on its support is
$-\beta G_0G/q=-\eta(-2)G/G_0$. This proves (1).

## Checks and label interpretation

The mixed involution discriminator with positive label `42(11,11)`
and negative label `2(2)` has values in order $A,A^t$

$$
 -\epsilon(q^3+q)/4 \mp qG_0/2.
$$

Thus on the supporting fibre the constituent selected by the GGGR has
value $-\epsilon(q^3+q)/4+\alpha\eta(-2)qG/2$ there.
At $q=9$ and $25$ the exact trace-square sums are $+3$ and $-5$.
For example with $x=a+bt$, $t^2=2$ over $\mathbb F_5$, the five
values of $\operatorname{Tr}(x^2)=2a^2+4b^2$ occur with multiplicities
$(1,6,6,6,6)$. Rescaling by $t$ gives trace $8ab$ and multiplicities
$(9,4,4,4,4)$. These give opposite roots even though the two rows
are rational-valued on the discriminator.

### A relative table check at q = 3

Use [CTblLib, S8(3)](https://www.math.rwth-aachen.de/homes/sam/ctbllib/ctbltoc/data/S8%283%29.html),
data version 1.3.11, `ctosymp2.tbl`. Both cuspidal rows descend to
the projective group. Assign row 2 to the even Weil character with
upper shear action $\psi(ax_1^2/2)$. This assignment fixes the
simultaneous diagonal ambiguity. On a transvection of square parameter
the full trace is $3^3\sum_x\psi(x^2/2)=-27\sqrt{-3}$ and the even
projection is $(1-27\sqrt{-3})/2$, identifying column 5. The opposite
mark gives column 6. In this frame $A$ is row 32 by degree $115128$
and value $1404-6318\sqrt{-3}$ on column 5. Row 33 is its conjugate.
The table numbers are relative to the Weil assignment.

For $u=c^{-1}(e)$ on 422, $u^3=1+2e^3$ in characteristic three.
The transvection sign is $\eta(2\gamma_4)=-\alpha$ in our basis.
In a forward chain $e x_i=x_{i+1}$ with $B(x_0,x_3)=b$, the primitive
value is $B(x_3,x_0)=-b$. Thus the same cube has parameter $-2b=b$.
The other sign is read from the projective centralizer order
$2\cdot 3^{9}(3-\epsilon\delta)$. Indeed the symplectic centralizer
has dimension $(3^2+3^2+1^2+1^2)/2=10$, reductive quotient
$O_1\times O_2^{\epsilon\delta}$ and unipotent radical dimension nine.
The quotient by the centre halves its order, since a unipotent lift
cannot be conjugate to its negative in odd characteristic.

Writing $\zeta=\exp(2\pi i/3)$ gives these ordered data.

| Column | Cube | Centralizer order | Native label | Row 32       | Row 33       |
| ------ | ---- | ----------------- | ------------ | ------------ | ------------ |
| 76     | 5    | 157464            | `422(2,2)`   | $-27\zeta^2$ | $-27\zeta$   |
| 77     | 6    | 157464            | `422(2,11)`  | $-27\zeta$   | $-27\zeta^2$ |
| 78     | 5    | 78732             | `422(11,2)`  | $0$          | $0$          |
| 79     | 6    | 78732             | `422(11,11)` | $0$          | $0$          |

For the square length-four mark the original projector at $q=3$ gives
numerators $(0,3^{13})$ for $\delta=1$ and $(0,0)$ for $\delta=-1$.
The tests check the unipotent inputs with $q$ formal, the table marks
and the finite sum. The proof of (1) uses none of these numerical checks.
