# The marked staircase GGGR for the pure symplectic cuspidal pair

Let $k\ge1$, $n=k^2$, and $q=p^f$ with $p$ odd. In $\mathrm{Sp}_{2n}(q)$
take positive symbol of rank zero, no free primary, and the two ordered
negative symbols

$$
 S=\{0,\ldots,2k-1\},\qquad A=(S,\varnothing),\qquad A^t=(\varnothing,S).
$$

We use the [ordered character convention](symplectic-character-formulas.md#ordered-symbols-and-split-traces).
This note proves a selection rule for this sequence of pairs at

$$
 \Lambda_k=(2k,(2k-2)^2,(2k-4)^2,\ldots,2^2),
$$

where each smaller positive even size occurs twice. The key step is a
simultaneous minimum for two families of sign-twisted Springer symbols.
It makes only the diagonal local systems enter the calculation.

The result is a deduction in the stated normalization.
The shared selector covers every $k$ with the field hypotheses below.
No identification with an external character-table numbering is assumed.

## Using the selector

Import `symplecticGelfandGraevSelector` from `tschevie` or
`tschevie/unipotent`. Supply the staircase parameter $k$, an odd
prime power, and every rational mark. The binary determinants are in
**increasing block size** $2,4,\ldots,2k-2$. For $k=1$ this list is empty.

```ts
import { symplecticGelfandGraevSelector } from 'tschevie';

const selection = symplecticGelfandGraevSelector(4, 9, {
  longSquareClass: 1,
  binaryDeterminantSquareClasses: [-1, -1, -1],
  additiveSquareClass: 1,
});
console.log(selection.rank, selection.partition.join(','));
console.log(selection.binaryWittSigns.join(','));
console.log(selection.multiplicities.join(','), selection.centralSign);
console.log(selection.selectedCharacter?.negative[1].join(','));
```

```text
16 8,6,6,4,4,2,2
-1,-1,-1
0,1 1
0,1,2,3,4,5,6,7
```

The result supplies both characters in the existing order $A,A^t$,
their multiplicities, field and Gauss-root metadata, and the copied
marks. All returned objects and arrays are frozen. Supply
`selectedCharacter` to
[`symplecticInvolutionSeriesExpression`](unipotent-mixed-values.md#individual-sp-and-psp-rows)
for an ordinary value at a supplied rational class.
If one binary form is split, `multiplicities` is `[0,0]` and
`selectedCharacter` is absent. This concerns the GGGR's support.

The API accepts positive integral $k$ with safe natural dimension
$2k^2$, and odd prime powers in the existing safe-integer field domain.
There is no numerical lower bound on $q$ or $p$. Small fields use the
[stated continuation hypotheses](#field-scope), including the cited
base-change inputs. The API does not verify those mathematical inputs
at runtime. Its character labels retain the ordinary evaluator's $G_0$
normalization. An independently numbered table needs a matching of its
row and additive-character conventions.

The existing [`sp8GelfandGraevSelector`](symplectic-gelfand-graev-ordering.md#using-the-selector)
and [`sp18GelfandGraevSelector`](sp18-gelfand-graev-ordering.md#using-the-selector)
delegate to the same implementation at $k=2,3$ and retain their
signatures, named fields and ordered labels.

## Datum and result

Use the alternating form $B$ and Cayley map $c(v)=(v-1)(v+1)^{-1}$.
Let $e$ be rational nilpotent of type $\Lambda_k$. A chain of length $d$
can be written with superdiagonal ones and antidiagonal form entries
$\gamma(-1)^i$, $0\le i<d$. Use orthogonal sums of such chains. For
an even size $d$ write $D_d(X)$ for the quadratic character of the
determinant of the primitive form

$$
 B(X^{d-1}x,y)\quad\text{on}\quad
 \ker X^d / (\ker X^{d-1}+X\ker X^{d+1}).
$$

Its diagonal entries on the chain generators are the corresponding
$\gamma$. Write $\eta$ for the quadratic character of $\mathbb F_q$,
$\epsilon=\eta(-1)$, $\beta=\eta(2)$, and put

$$
 \alpha=D_{2k}(e),\quad
 w_{2j}=\epsilon D_{2j}(e)\ (1\le j<k),\qquad
 P=\prod_{j=1}^{k-1}(1-w_{2j}).
$$

These signs distinguish the rational forms. In particular $w_{2j}=+1$
means the corresponding binary space is split.

The weights down each chain are $d-1,d-3,\ldots,1-d$. Write $U$ for
the rational unipotent subgroup on which $v-1$ strictly lowers weight.
As all grades are even, $c$ bijects $U$ with the negative grades, and
its degree $-2$ component is additive under multiplication. For
$a\in\mathbb F_q^\times$ let $m_a(L)$ be the multiplicity of the
ordinary character $\chi_L$ in the generalized Gelfand–Graev
representation (GGGR) induced from

$$
 v\longmapsto\psi(\operatorname{tr}(ae\,c(v))),\qquad
 \psi(t)=\exp(2\pi i\,\operatorname{Tr}_{\mathbb F_q/\mathbb F_p}(t)/p).
$$

Here $\operatorname{tr}$ is matrix trace. This is the opposition-free
convention of [Brunat–Dudas–Taylor, §6.2, Definition 6.6](https://arxiv.org/pdf/1910.08830v2#page=26)
with the pairing, scale and map specified above. Keep the two roots

$$
 G=\sum_{x\in\mathbb F_q}\psi(x^2)
   =(-1)^{f-1}\big(i^{[p\equiv3\bmod4]}\sqrt p\big)^f,\qquad
 G_0=i^{[q\equiv3\bmod4]}\sqrt q
$$

separate. Both square to $\epsilon q$. The first equality with the
prime-field power follows by diagonalizing the absolute trace form,
whose discriminant sign is $(-1)^{f-1}$ by Frobenius cycling a Moore
matrix's rows. See the [trace-form calculation and prime Gauss sum](symplectic-gelfand-graev-ordering.md#statement-and-conventions).

**Theorem.** Under the [ordinary character hypotheses below](#field-scope),
put $r=\epsilon^{1-k}\eta(a)\alpha$ and $\sigma=-r\beta G/G_0$. Then

$$
 \boxed{\displaystyle
 (m_a(A),m_a(A^t))=\frac{P}{2^k}(1+\sigma,1-\sigma).}                  \tag{1}
$$

Both multiplicities vanish if any binary form splits. If all are
anisotropic, exactly one row occurs, with multiplicity one. Scaling
$a$ by a nonsquare exchanges the two multiplicities. The central sign
of each ordinary row is $(-\epsilon)^k$ by
[Waldspurger, §4.10(iii)](https://www.numdam.org/item/10.24033/msmf.409.pdf)
with parameters $(0,\pm k)$. This is separate from the central action
on each local system used below.

## The two ordinary restriction blocks

In $\mathfrak g=\mathfrak{sp}_{2n}$ write $N=2n^2+n$. For a Springer
label $\rho$ with orbit $\mathcal O_\rho$ let $T_{h,\rho}$ be its
intersection cohomology trace supported on $\overline{\mathcal O_\rho}$,
restricting to the component character $Y_{h,\rho}$ normalized to one
at the split representative. Set

$$
 d_\rho=(N-n-\dim\mathcal O_\rho)/2,\qquad Z_{h,\rho}=q^{d_\rho}T_{h,\rho}.
$$

We need only the blocks of seed heights $h=0,1$, with relative Weyl
groups the signed permutation groups $W_{n-h}$ and Levis respectively
a torus and $\mathrm{Sp}_2\times\mathrm{GL}_1^{n-1}$.

For $I\subset S$ let $\lambda(I)$ be the partition obtained by
subtracting $0,1,\ldots$ from its increasing list, reversing and omitting
zeros. For $|I|=k-h$ put

$$
 \rho_I=(\lambda(I^c),\lambda(I)),\qquad
 s_I=(-1)^{kh+\#\{i\in I:\ i\text{ even}\}}.
$$

With upper sign for $A$ and lower for $A^t$ the ordinary restriction is

$$
 2^k\chi_L(c^{-1}X)=
 \sum_{|I|=k}s_I Z_{0,\rho_I}(X)
 \ \pm\ \epsilon\beta G_0\sum_{|I|=k-1}s_I Z_{1,\rho_I}(X).            \tag{2}
$$

We detail how the conventions enter (2).

1. In [Waldspurger, §§2.1–2.2, 5.1, 13.2](https://www.numdam.org/item/10.24033/msmf.409.pdf)
   the output upper row $I$ has half-defect $b=|I|-k$. Since the
   semisimple part is $1$, the negative seed needs
   $\max(b,-b-1)=0$. This leaves $b=0,-1$ with positive height $h=-b$.
   For the alternating set $J=\{1,3,\ldots,2k-1\}$ the Fourier exponent
   for $A$ is $k|I\triangle J|+|I\cap J^c|$, of the indicated parity.
   Transposition multiplies the coefficient by $(-1)^h$.
2. At $b=0$ the coordinate sign interchanges the two alphabets. At
   $b=-1$ the lower row comes first already and the coordinate sign
   in the global average cancels the local one. Indeed §§3.10 and 13.2
   give exponents $b+[b<0]+1$ and $h$ respectively. Thus the local
   label is $\rho_I$ in both cases. The shift
   $(\sum_{i=1}^h i-\sum_{i=1}^h i^2)/2$ vanishes. The height-one
   ordinary seed has factor $\epsilon G_0$ before the Cayley conversion,
   explicitly [§13.4, (1)–(2)](https://www.numdam.org/item/10.24033/msmf.409.pdf#page=155)
   with the sign character on the transvection class taking its
   primitive mark. This also follows from the
   [ordinary seed factor](symplectic-character-formulas.md#the-formula).
3. In decreasing partition order, positions starting at one, the
   Lie algebra split mark at $2j$ is
   $y_{2j}(X)=D_{2j}(X)\epsilon^{\sum_{i:\lambda_i=2j}(i-j)}$.
   This uses [Shoji, (2.9.1), §§3–4](https://arxiv.org/pdf/math/0611415v1)
   in the [square transvection frame](symplectic-character-formulas.md#the-normalization-of-a-local-trace).
   On $ae$, consecutive positions for each binary form give
   $y_{2j}=w_{2j}$ and position one gives $y_{2k}=r$.
   For $v=c^{-1}X$, $v-1=2X(1-X)^{-1}$ scales the primitive
   determinant sign at multiplicity $m_d$ by $\beta^{m_d}$.
   In a product of component signs with exponents $j_d$ this yields
   $\beta^{\sum m_d j_d}$. The parity is $h$ throughout the block.
   Indeed $-I$ acts on the multiplicity spaces by minus identity,
   fixes the inducing flags and acts on their coefficient system by
   the seed's central character $(-1)^h$. This also holds on the
   boundary stalks. Hence the Cayley factor in (2) is precisely
   $\beta$ in the second block.

## A simultaneous minimum for the sign mates

Tensoring $\rho=(\lambda,\mu)$ with the determinant of the signed
permutation representation gives $\widehat\rho=(\mu',\lambda')$.
The coordinate sign swaps the alphabets and the permutation sign
conjugates each partition. We will prove

$$
 d_{\widehat\rho_I}\ge d_*=\frac{k(k-1)(4k+1)}6,                     \tag{3}
$$

with equality exactly when $I$ contains one member of each pair
$\{1,2\},\{3,4\},\ldots,\{2k-3,2k-2\}$, omits $0$ and contains
$2k-1$ precisely for $h=0$. All equalities have orbit $\Lambda_k$.

### From the conjugate partitions to physical rows

Let $R(t)=2k-1-t$. The beta sets for the two entries of
$\widehat\rho_I$ are $C=R(I^c)$ and $D=R(I)$ with lengths $k+h,k-h$.
Indeed, if $g_j$ is the $j$th missing element of $I$ in increasing order,
starting at $j=0$, then $\lambda(I)'_{j+1}=\#\{t\in I:t>g_j\}$.
Adding the reversed staircase gives $2k-1-g_j$.

Use the type C Springer symbol with row steps two and offsets zero and
one. The physical upper and lower sources $(T,L)$ are $(C,D)$ at $h=0$
and **$(D,C)$ at $h=1$**. This odd-seed swap is the type C rule in
[Waldspurger, Astérisque 269, VIII.7, pp. 252–253](https://www.numdam.org/item/AST_2001__269__1_0/).
Add one zero part to the upper partition before applying the steps.
The upper and lower lengths become $k+1-h,k+h$. With
$i_H(t)=\#\{s\in H:s<t\}$, the entries consist of a padded upper zero
and one entry for each $t\in S$,

$$
 z(t)=t+i_H(t)+1+[H=T],\qquad t\in H,\quad H=T\text{ or }L.
$$

Indeed a beta entry already contains one copy of its within-row
index. The second copy and the two-step shift for the padded upper
row give this expression.

Write the sorted union as $0=z_0\le z_1\le\cdots\le z_{2k}$.
Then

$$
 d_{\widehat\rho_I}=\sum_{i=0}^{2k}(2k-i)(z_i-i).                   \tag{4}
$$

For clarity, the symbol inversion in
[Shoji, §§3.4–3.8](https://arxiv.org/pdf/math/0611415v1) gives
increasing parts $2(z_i-i)$, except that equal consecutive entries
give the two equal odd parts $2(z_i-i)-1$ at $i,i+1$. Pad with zeros.
For partition $\lambda$ the symplectic dimension formula is
$4d=\sum_j(\lambda'_j)^2+\#\{\text{odd parts}\}-2n$.
The column-square sum weights the increasing parts by $2(2k-i)+1$
by counting ordered pairs of rows meeting each column. Each replacement
of a provisional even pair by its odd mean decreases the weighted sum
by two and adds two odd parts. This proves (4).

### The prefix inequality

Equation (4) adds the proper prefix sums of $z_i-i$. Sorting can
change their order, so bound **any** choice of $m$ of the nonpadding
entries. If $u$ come from $T$ and $l=m-u$ from $L$, their sum is at least

$$
 \binom m2+m+\binom u2+\binom l2+u.                                 \tag{5}
$$

The $m$ distinct indices $t$ sum to at least $\binom m2$. In each
row the selected indices $i_H(t)$ are distinct nonnegative integers.
Equality for fixed $u,l$ requires $t=0,\ldots,m-1$ collectively, and
that initial segment automatically attains the two row bounds.
The difference in (5) on replacing $u$ by $u+1$ is $2u+2-m$.
For $m=2j+1$ the unique minimum is at $u=j$. For $m=2j$ the minima
are $j-1,j$.

Thus a sorted prefix attains the unrestricted bound exactly when the
initial segment of indices has a minimizing upper count. All odd
prefixes attain it together exactly when $0\in L$ and each of the
pairs $(1,2),\ldots,(2k-3,2k-2)$ has one index in each row. The even
prefixes then attain it too. The last index $2k-1$ must go to $T$ at
$h=0$ and $L$ at $h=1$ by the row lengths. Reflecting back gives exactly
the subsets in (3). Any violation increases at least one proper prefix
and no other prefix can compensate.

The common sorted list in the equality case is

$$
 0,1,\quad (3j,3j+1)_{1\le j<k},\quad 3k .
$$

Indeed before pair $j$ the row counts are $j-1,j$, so either order
gives the same two entries. Inversion gives $\Lambda_k$ with columns
$2k-1,2k-1,2k-3,2k-3,\ldots,1,1$. Hence
$d_*=(\sum_{j=1}^k(2j-1)^2-k^2)/2$, as claimed. There are $2^{k-1}$
minimizers in each block.

### Component characters at equality

In the distinguished symbol the first member of every displayed pair
is in the upper row, as is $3k$. The interval $(0,1)$ is initial and
inactive. The other pairs and the last singleton correspond to sizes
$2j$ and $2k$, respectively. A flip from the distinguished row inserts
the corresponding component character, by the interval rule of
[Waldspurger, VIII.7](https://www.numdam.org/item/AST_2001__269__1_0/)
and [Shoji, §§3.4–3.8](https://arxiv.org/pdf/math/0611415v1).

Let $E=\{j:1\le j<k,\ 2(k-j)\in I\}$. The index $2j-1$ reflects to
$2(k-j)$. It lies in the lower source exactly for $j\in E$ at $h=0$
and $j\notin E$ at $h=1$. The last singleton is flipped only for $h=1$.
Consequently the two signed diagonal contributions for a given $E$ are

$$
 (-1)^{|E|}\prod_{j\in E}w_{2j},\qquad
 (-1)^{k+|E|}r\prod_{j\notin E,\ 1\le j<k}w_{2j}.
$$

Every $E\subseteq\{1,\ldots,k-1\}$ occurs once in each block. Taking
the complement in the second sum gives $(-1)^{k+k-1}=-1$. The sums
for $A$ are therefore $P$ and $-rP$. Transposition reverses only the
second. In particular the minus sign is independent of $k$.

## Fourier normalization and the projector

Take the positive transform
$\mathcal F f(Y)=\sum_{X\in\mathfrak g^F}\psi(\operatorname{tr}(YX))f(X)$.
On nilpotent $Y$,

$$
 \mathcal F Z_{h,\rho}(Y)=K_h Z_{h,\widehat\rho}(Y),
 \qquad K_0=q^{n^2},\qquad K_1=q^{n^2}\epsilon G .                   \tag{6}
$$

**Block comparison.** [J. Taylor, Lemma 6.3, Corollary 9.7, Remark 10.7,
(10.11), (11.2) and Proposition 11.5](https://arxiv.org/pdf/1408.1643v2)
give proportionality with one phase per block. Here $p$ is very good,
the trace pairing is invariant and nondegenerate on skew-adjoint
endomorphisms by orthogonality of the adjoint eigenspaces, and split
Frobenius gives preferred extension sign one. The exponent for $T$ is
$(N-\dim Z^\circ(M)-\dim\mathcal O_{\widehat\rho}+\dim\mathcal O_\rho)/2$
for cuspidal Levi $M$. Adding $d_\rho-d_{\widehat\rho}$ leaves
$(N-\dim Z^\circ(M))/2$. We use
[Shoji, Theorem 4.2 and Corollary 4.4](https://arxiv.org/pdf/math/0611415v1)
for the split Frobenius structures. Transport from the group to the Lie
algebra by $2c$ preserves flags, projections to Levis and primitive forms.
A common scalar change of the seed structure cancels in this comparison.

**Calibration.** The sign label in block zero gives $q^{n^2}$ times the
delta function at zero. Its mate has value one at a regular nilpotent.
In block one the sign label $(\varnothing,1^{n-1})$ gives the orbit
$(2,1^{2n-2})$ with $Y=D_2$ and $d=n^2-n$. Its mate
$((n-1),\varnothing)$ gives the regular orbit with $Y=\epsilon^{1-n}D_{2n}$
and $d=0$. Use the empty partition for zero. These identifications also
follow directly from the physical row rule. The first has upper entries
$1,3,\ldots,2n-3$ and lower entries $1,3,\ldots,2n-1$.
The mate has just the lower entry $n$. In both cases the only active
interval is flipped. The rank-one trace vanishes at zero because the
stabilizer there is connected and the seed central action is nontrivial.

Write the rank-one maps as $X_{v,t}(x)=tB(v,x)v$, where $v\ne0$ and
$t$ runs over representatives of the two square classes. Each occurs
twice, since changing the generator of the image line by a scalar
changes the coefficient by its inverse square. Then $D_2(X_{v,t})=\eta(t)$.
For a regular nilpotent $Y$ with chain coefficient $\gamma$ the form
$\operatorname{tr}(X_{v,t}Y)=tB(v,Yv)$ pairs indices summing to $2n$.
It has one radical line, $n-1$ hyperbolic pairs and middle coefficient
$t(-1)^n\gamma$. The $v=0$ terms cancel between the two $t$. Thus at $Y$
the transform of the rank-one $Z$ equals

$$
 \frac{q^{n^2-n}}2
 \sum_t\eta(t)\,q\,q^{n-1}\eta(t(-1)^n\gamma)G
 =q^{n^2}\epsilon^n D_{2n}(Y)G .
$$

Dividing by $\epsilon^{1-n}D_{2n}(Y)$ proves (6). This calculation fixes
the phase even when $G/G_0=-1$.

**The affine slice.** Write $\mathfrak u$ for the negative grades.
The positive weight spaces of the natural module in decreasing weight
order have dimensions $1,3,\ldots,2k-1$. Thus the grade-zero algebra
has dimension $\sum_{j=1}^k(2j-1)^2$, equal to the centralizer dimension
of $e$. It follows that $\dim\mathfrak u=n^2-d_*=:D$.
Frobenius reciprocity and (6) give

$$
 q^{-D}\sum_{X\in\mathfrak u^F}
    \psi(-\operatorname{tr}(aeX))Z_{h,\rho}(X)
 =K_h^{-1}\sum_{Y\in ae+(\mathfrak u^\perp)^F}
    Z_{h,\widehat\rho}(Y).                                          \tag{7}
$$

Indeed apply (6) to the mate **at $X$**, which is nilpotent, and sum
the additive character in $X$. This fixes the positive sign of $ae$.
The annihilator consists of grades at most zero.

Here is the orbit argument in arbitrary rank.

- With $\lambda$ the chain grading, the contraction
  $t^2\operatorname{Ad}(\lambda(t)^{-1})Y$ tends to $ae$ as $t\to0$.
  For nilpotent $Y$ its nonzero scalar multiples are geometrically
  conjugate to it by its own grading. Thus $\mathcal O_e$ is contained
  in its orbit closure. Equality of dimensions forces the same orbit.
- The intersection of that orbit with the rational slice is one free
  $U$-orbit. A homogeneous endomorphism commuting with $e$ from a
  $d$-chain to a $d'$-chain sends the generator of weight $1-d$ into
  $\ker e^d$, whose lowest weight there is $d'+1-2\min(d,d')$.
  Its grade is at least $|d-d'|$, proving freeness.
  To see transitivity, let $Y_j$ be the highest nonzero correction
  to $ae$, in grade $j\le0$. It is the first nonconstant coefficient
  of the contraction, hence tangent to the orbit at $ae$ by applying
  its local defining equations. The centralizer is smooth since Cayley
  identifies a neighborhood of its identity with an open subset of the
  skew-adjoint commutant. Therefore this tangent space is
  $[\mathfrak g,ae]$. Solve $[H,ae]=-Y_j$ in grade $j-2$ over
  $\mathbb F_q$ by homogeneity and linear algebra. Conjugation by
  $(1+H/2)(1-H/2)^{-1}\in U$ removes the correction and changes only
  lower grades. Iteration proves the claim since $U$ preserves the slice.

By (3) no mate has an orbit larger than $\mathcal O_e$. For strict
inequality its support misses the slice. For equality only the diagonal
contributes, giving $q^{D+d_*}Y_{h,\widehat\rho}(ae)/K_h$ in (7).
Substitution in (2) gives

$$
 2^k m_a(A)=P-\frac{\epsilon\beta G_0}{\epsilon G}rP .
$$

As $G_0/G=G/G_0$, this proves (1), with the second term reversed for
$A^t$.

## Field scope

The minimum, component sums and Fourier projector work for every odd
characteristic, including $p\le 2k$. Equation (2) is the ordinary
character input. We use Waldspurger's Theorem 5.1 with its ordered
cuspidal choice for sufficiently large fields. We require its validity
over sufficiently large extensions of each fixed odd field, with no
specific numerical cutoff assumed. See
[Taylor–Tiep, §§1.12–1.13](https://arxiv.org/pdf/1809.00173v5#page=3)
on the size issue.

For small $q$ the conclusion uses the
[ordered continuation and its hypotheses](symplectic-character-formulas.md#continuation-to-all-odd-fields),
including the signed base-change inputs
[Cotner, Theorem 1.2](https://arxiv.org/pdf/2609.22331v1#page=2) and
[Geck, Lemma 2.2 and Proposition 3.3](https://arxiv.org/pdf/2612.10910v1#page=3).
These are preprint inputs. One can see directly why the marking in
(1) survives that continuation. Take the arbitrarily large primes
$\ell\equiv1\bmod M$ there, with $4p\mid M$, and $Q=q^\ell$.
All old determinant signs persist. The absolute-trace additive character
restricts to $\psi$ because $\ell\equiv1\bmod p$, and $G_Q/G_{0,Q}=G/G_0$
by the trace-form formula and $\ell\equiv1\bmod4$. On averaging the
ordinary row over $U(\mathbb F_Q)$, nonfixed field orbits contribute
multiples of $\ell$ because the row and inducing character are stable.
The denominator $Q^D$ reduces to the unit $q^D$ modulo $\ell$.
The positive ordered descent congruence on fixed elements therefore
gives the same multiplicity modulo every such sufficiently large
$\ell$. As the right side of (1) is the same integer upstairs for all
these primes, the equality holds downstairs. This argument uses the
specified ordering of the descended rows.

## Checks independent of the minimum argument

At $k=1$ [Waldspurger, §13.1](https://www.numdam.org/item/10.24033/msmf.409.pdf#page=153)
gives $\chi_A(v)=(-1-yq/G_0)/2$ at a regular unipotent of group mark
$y$. For the lower root coordinate $X_{21}=t\ne0$ in $X=c(v)$ the
mark is $y=\epsilon\beta\alpha\eta(t)$, and $\operatorname{tr}(aeX)=at$.
The identity has degree $(q-1)/2$. In the projector sum the constant
terms give $1/2$ and $\sum_{t\ne0}\eta(t)\psi(-at)=\epsilon\eta(a)G$
gives the correction $-\alpha\eta(a)\beta G/(2G_0)$, as in (1).
At $k=2$ the formula agrees with the
[direct Sp₈ calculation](symplectic-gelfand-graev-ordering.md#proof),
and at $k=3$ with the [35-term expansion](sp18-gelfand-graev-ordering.md#the-35-terms-and-the-order).

The finite replay in `test/symplectic-gggr-staircase.test.ts` starts
with the ordered Fourier coefficients, constructs each sign mate,
decodes its partition and computes $d$ from column lengths. It checks
the minimizing subsets and all coefficients of the two component
polynomials for both row orders. The last column counts equalities
**per block**.

| $k$ | terms at $h=0$ | terms at $h=1$ | $d_*$ | minima |
| --- | -------------- | -------------- | ----- | ------ |
| 1   | 2              | 1              | 0     | 1      |
| 2   | 6              | 4              | 3     | 2      |
| 3   | 20             | 15             | 13    | 4      |
| 4   | 70             | 56             | 34    | 8      |
| 5   | 252            | 210            | 70    | 16     |
| 6   | 924            | 792            | 125   | 32     |
| 7   | 3432           | 3003           | 203   | 64     |

For instance at $k=4$ the subsets choose one of each of $(1,2)$,
$(3,4)$, $(5,6)$, adding $7$ only at $h=0$. The long mark is
$\epsilon\eta(a)\alpha$. To reproduce these finite checks and the
rank-one public evaluator test, run
`npm run test:fast -- test/symplectic-gggr-staircase.test.ts`.
