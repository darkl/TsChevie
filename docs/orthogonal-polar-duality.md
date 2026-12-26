# Ordered Alvis–Curtis partners of the polar characters

For odd $q$ let $G=\mathrm{GO}_{2n}^{\epsilon}(q)$, $H=\mathrm{GSO}_{2n}^{\epsilon}(q)$ and
$\nu=\det/\mu^n$, where $\mu$ is the multiplier. Both Witt signs $\epsilon$ are allowed. Assume
$n\ge3$, so the singular-line action has rank three in both forms. Write $R,S$ for its two
nonconstant summands, in the
[nonperpendicular adjacency order](orthogonal-similitudes.md#the-two-polar-constituents-on-nonsquare-outer-classes).
Their eigenvalues are $\epsilon q^{n-2}$ and $-\epsilon q^{n-1}$ respectively. We start with the
actual permutation extensions to G.

Write V for the vector space. Let P stabilize a rational singular line L and put $W=L^\perp/L$.
Inflate the canonical positive Steinberg module of $\mathrm{GO}(W)$ to P, with **trivial** line
character. Then

$$
 \boxed{\displaystyle
 M=\operatorname{Ind}_P^G\operatorname{St}_W^+
   =\operatorname{St}_V^+ + R^\star + S^\star .}
$$

Here we identify modules with their characters. The star denotes Alvis–Curtis duality in the
normalization below. Each summand occurs once and restricts irreducibly to H. **The Steinberg
sign is positive** in both forms. The order and signs of the two other summands are fixed
globally by this construction. This guide proves their values and gives an
[implementation specification](#implementation-and-further-fibres). The
[weighted Steinberg row](orthogonal-line-steinberg.md) requires a nontrivial line character.

The unweighted selectors are `row: 'polar-r-dual'` and `row: 'polar-s-dual'` in
`GONonsquareOuterCharacter`. Both `goNonsquareOuterCharacterExpression` and
`projectiveOrthogonalOuterCharacterExpression` accept them with one multiplier
character coordinate, either extension sign and arbitrary supplied Jordan data.
The rank condition is $n\ge3$, with no lower bound on odd q.

`extension: 1` selects the summand of M specified above. Its trace can be negative.
For example a norm singleton of multiplicity two gives the following three
values in either Witt form.

```ts
import { goNonsquareOuterCharacterExpression, rootdatum, symbolicElement } from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const c = symbolicElement('c', { fieldDegree: 2 });
const z = symbolicElement('z', { fieldDegree: 2, norm: mu });
for (const row of ['polar-r-dual', 'polar-s-dual', 'steinberg'] as const) {
  const value = goNonsquareOuterCharacterExpression(
    rootdatum('so-', 6),
    { row, extension: 1, multiplierCharacter: 'omega' },
    {
      multiplier: mu,
      scalarRoot: c,
      exchanged: { rank: 0 },
      cycles: [{ length: 1, sign: -1, element: z, multiplicity: 2 }],
    },
  );
  console.log(row, String(value.terms[0].coefficient));
}
```

```text
polar-r-dual q - 1
polar-s-dual 1
steinberg -q
```

## Formula on the nonsquare outer component

Write $g=su$ for the commuting Jordan decomposition with $\nu(g)=-1$ and nonsquare multiplier
$\mu(g)$. Use the [marked primaries](orthogonal-similitudes.md#nonsquare-class-marks) of s on the
original vector space. The exchanged odd return has dimension $2r+1$ over $\mathbb F_{q^2}$. A
free primary i has length $d_i$, sign $\tau_i$, multiplicity $m_i$ and partition $\alpha_i$ on
one half. Thus $n=2r+1+\sum_i d_i m_i$. Use each distinct primary once, after merging repeated
slots. Write

$$
 \begin{aligned}
 b&=r+\sum_{\tau_i=+1}m_i+\sum_{\tau_i=-1}\lfloor m_i/2\rfloor,
 & E&=2r^2+\sum_i d_i\binom{m_i}{2},\\
 \sigma&=(-1)^{n-1-b},
 & Z&=\sigma q^E\,\mathbf 1_{u=1}.
 \end{aligned}
$$

For a singleton $d_i=1$ set $t_i=\tau_i q$, $[m]_t=\sum_{j=0}^{m-1}t^j$ and

$$
 A_i=\begin{cases}
 [m_i]_{t_i} & u=1,\\
 1 & \alpha_i=(2,1^{m_i-2})\text{ and every other factor is trivial on }u,\\
 0 & \text{otherwise}.
 \end{cases}
$$

The second case requires $m_i\ge2$. In both nonzero cases the exchanged return must have the
identity unipotent label. Form the signed sums

$$
 X=\sigma\sum_{(d_i,\tau_i)=(1,+1)} q^{E-m_i+1} A_i,\qquad
 Y=\sigma\sum_{(d_i,\tau_i)=(1,-1)} (-1)^{m_i-1}q^{E-m_i+1} A_i.
$$

Then the **individual** values are

$$
 \boxed{\operatorname{St}_V^+(g)=Z,\qquad
 R^\star(g)=X-Y,\qquad S^\star(g)=X+Y-Z.}
$$

The contribution from primary i to $E-m_i+1$ is $\binom{m_i-1}{2}$. All powers are nonnegative.
Longer cycles and the exchanged return enter through $b,E$ and the support test. In particular
every nonidentity unipotent on one of these factors kills all three traces.

The ordinary fixed-line sum gives $M(g)=2X$, precisely the two eigenspaces in the
[Steinberg quotient calculation](orthogonal-line-steinberg.md#exact-nonsquare-outer-trace). Even
with Z known this determines only $R^\star+S^\star$. A single transvection on a norm singleton
can give $X=Z=0$ and $Y\ne0$. The missing information comes from dualizing the **ordered** polar
characters on the unipotent classes of the centralizer.

## Why these are the actual summands

Write $\mathcal D$ for the operator of Digne and Michel on each rational component, using the
semisimple rank of the folded Levi in the alternating sum. We use
[DM94, §3](https://www.numdam.org/article/ASENS_1994_4_27_3_345_0.pdf#page=32) and the identical
convention in
[DM15, Definition 2.11 and (2.12)](https://msp.org/pjm/2015/279-1/pjm-v279-n1-p10-p.pdf#page=11).
On the identity component this is ordinary duality with $\mathcal D1=\operatorname{St}$. On the
other component we take $\mathcal D1=\operatorname{St}^+$, the
[existing normalization](orthogonal-similitudes.md#nonsquare-outer-go).

The hypotheses of DM94 hold. A rational reflection $\gamma$ acting in the orthogonal complement
of a hyperbolic plane through L gives a splitting $G=H\rtimes\langle\gamma\rangle$, and
the same splitting in the line Levi. It is quasi-central. Indeed over the closure it swaps the
two singular lines of one hyperbolic plane and fixes its perpendicular, normalizing a Borel pair.
After removing scalars, any semisimple improper isometry has odd-dimensional $+1$ and $-1$ spaces
and reciprocal pairs. The centralizer dimension in SO is the sum of $\binom{a}{2}$ for each
such dimension a and $m^2$ for each paired dimension $2m$. Since $m^2\le\binom{2m}{2}$,
this is at most $\binom{2n-1}{2}$, attained at a reflection. The common scalar adds one dimension
throughout. This gives
[DM94, 1.15(i)](https://www.numdam.org/article/ASENS_1994_4_27_3_345_0.pdf#page=9) and works also
on the quotient.

By DM94, Theorem 3.11, duality commutes with induction from this rational parabolic on each
component. The line Levi is $\mathrm{GL}_1\times\mathrm{GO}(W)$. Duality fixes the torus factor.
On the outer component the folded ranks of G and the Levi agree, namely $1+(n-1)=1+1+(n-2)$ with
the scalar and line tori. Component induction here agrees with the trace of ordinary induction.
Indeed $G=HP$ because $\gamma\in P$, and the same rational lines index the fibres on both
components. Thus

$$
 \mathcal D(1+R+S)=\mathcal D(\operatorname{Ind}_P^G1)=M.
$$

[DM94, Corollary 3.12 and Proposition 3.13](https://www.numdam.org/article/ASENS_1994_4_27_3_345_0.pdf#page=33)
give an isometric involution and glue the two component duals of each extension with irreducible
restriction into a signed irreducible of G. The restrictions of $1,R,S$ to H are distinct
irreducibles and their connected duals remain distinct up to sign. Since M is an actual character, no negative summand
is possible. This proves the decomposition with $R^\star=\mathcal D R$, $S^\star=\mathcal D S$,
including the signs.

Restriction of M to H is Harish–Chandra induction of unipotent characters, so all three connected
rows are unipotent.

The operator of $\gamma$ on each summand is the restriction of its action on M and squares to the
identity. Replacing it by its negative tensors the summand by $\nu$. Squaring to one alone allows
both choices. With the given choices $\mathcal D^2=1$ recovers the original permutation
extensions. Multiplier and component twists commute with duality since they are trivial on all
parabolic unipotent radicals.

## Duality on a semisimple section

Let $\mathbf C=C_{\mathbf{GSO}}(s)^\circ$ and $C=\mathbf C^F$. For an H-class function f on the
nonsquare outer branch put $f_s(v)=f(sv)$ for unipotent $v\in C$. Extend f by zero to the rest of
the outer component if necessary. The key identity is

$$
 \boxed{\displaystyle
 (\mathcal D f)(su)=\sigma\,(\mathcal D_C f_s)(u).}
 \tag{1}
$$

Here $\mathcal D_C$ is connected Alvis–Curtis duality. The input on the right may be
extended arbitrarily as a class function away from the unipotent set. Indeed each parabolic
summand at u averages over the coset of its unipotent radical through u, entirely unipotent.

To prove (1), over the algebraic closure the two eigenspaces at $c,-c$, $c^2=\mu(g)$, have equal
odd dimension. In the isometry centralizer take SO on each of them and GL on one half of each
other pair. Adjoining scalars gives $\mathbf C$. The scalar intersection is trivial since $-I$
has determinant $-1$ on an odd space. Frobenius exchanges the two odd factors. On a free primary it
cycles the slots, returning by field Frobenius for a split pair and by field Frobenius composed
with inverse transpose for a norm pair. Hence

$$
 C\simeq \mathbb F_q^\times\times\mathrm{SO}_{2r+1}(q^2)
 \times\prod_{\tau_i=+1}\mathrm{GL}_{m_i}(q^{d_i})
 \times\prod_{\tau_i=-1}\mathrm U_{m_i}(q^{d_i}).
$$

Here U denotes the full unitary isometry group. The unipotent part belongs to C since it
preserves the blocks and has determinant one on each. In
[DM94, Proposition 3.14](https://www.numdam.org/article/ASENS_1994_4_27_3_345_0.pdf#page=35) the
local component $\mathbf C\,su=\mathbf C\,s$ is therefore a central translate. Translation by s
identifies its parabolics and unipotent averages with those of C. The rank signs in that
proposition are $(-1)^n$ for the reflection centralizer and $(-1)^{1+b}$ for $\mathbf C$. The
split scalar cancels, giving (1). This also explains why the odd factor contributes rank r but
p-part $q^{2r^2}$.

Equation (1) is useful for any ordered extension with known sections. On a product, duality acts
factor by factor by its parabolic definition. A constant factor 1 becomes Steinberg, supported on
the identity among unipotents and equal there to the p-part of the group order. For a Green
function of a rational torus T of a connected factor J, the local multiplier is
$(-1)^{\operatorname{rank}_{\mathbb F_q}J-\operatorname{rank}_{\mathbb F_q}T}$ by
[DM94, Corollary 4.6](https://www.numdam.org/article/ASENS_1994_4_27_3_345_0.pdf#page=42). Thus a
known sum of tensor products can be transformed termwise. For a general signed dual, its sign on
the connected character must still be fixed when passing to a positive-degree character.

## The split and unitary singleton calculation

Write $k=\ell(\alpha)$ for the number of blocks on a unipotent class of partition
$\alpha\vdash m$. Let $F_+(\alpha)=[k]_q$ on $\mathrm{GL}_m(q)$ and $F_-(\alpha)=[k]_{-q}$ on
$\mathrm U_m(q)$. Define

$$
 B_\alpha(t)=
 \begin{cases}
 [m]_t & \alpha=(1^m),\\
 1 & \alpha=(2,1^{m-2}),\ m\ge2,\\
 0 & \text{otherwise}.
 \end{cases}
$$

For $\tau=\pm1$ the corresponding local dual is

$$
 \boxed{\displaystyle
 (\mathcal D F_\tau)(\alpha)=
 \tau^{m-1} q^{\binom{m-1}{2}} B_\alpha(\tau q).}
 \tag{2}
$$

For GL the function $F_+$ is the fixed-line character on unipotents. Duality gives induction from
the line parabolic with Steinberg on the quotient of dimension $m-1$. For a fixed line L the
quotient unipotent is trivial precisely when $\operatorname{im}(u-I)\subseteq L$. This gives
every line, just the image line, or none, in the three cases of $B_\alpha$. The Steinberg degree
gives the power of q. For $m=1$ the factor is already a torus.

For the unitary calculation, index tori by the cycle partition of $w\in S_m$ and let $a_1(w)$
count its fixed letters. Write $Q_w^\alpha(t)$ for the classical Green polynomial in this
convention. The GL torus averages are

$$
 \begin{aligned}
 \frac1{m!}\sum_w a_1(w) Q_w^\alpha(t)&=[k]_t,\\
 \frac1{m!}\sum_w a_1(w)\operatorname{sgn}(w)Q_w^\alpha(t)
 &=t^{\binom{m-1}{2}} B_\alpha(t).
 \end{aligned}
$$

Indeed marking a fixed letter reduces the first average to the $S_{m-1}$ average with one
singleton appended. The trivial character is the unweighted torus average, so transitivity gives
rational line induction. Applying torus duality multiplies each term by $\operatorname{sgn}(w)$
in GL. The split calculation proves the second identity. These are polynomial identities since
they hold at every prime power.

The unitary Green value for this cycle type is $Q_w^\alpha(-q)$ by
[Hotta–Springer and Kawanaka, as stated in Thiem–Vinroot, Theorem 4.1](https://arxiv.org/pdf/math/0511220#page=14),
valid without a characteristic bound. Thus the first average at $-q$ is $F_-$. The unitary group
has split rank $\lfloor m/2\rfloor$. The torus has one split dimension per **even** cycle since
the Frobenius action on the character lattice, with q removed, is $-w$. Its rank sign is
$\operatorname{sgn}(w)$. Consequently the local dual is the second average at $-q$ times
$(-1)^{\lfloor m/2\rfloor}$. The parity identity

$$
 \lfloor m/2\rfloor+\binom{m-1}{2}\equiv m-1\pmod 2
$$

proves (2). Substitution inside the geometric sum alone would lose the extra sign for even m.

Finally the
[mixed polar theorem](orthogonal-similitudes.md#polar-traces-on-mixed-nonsquare-outer-classes)
gives on this entire section

$$
 R_s=\sum_{i\in I_+}F_{+,i}-\sum_{i\in I_-}F_{-,i},\qquad
 S_s=\sum_{i\in I_+}F_{+,i}+\sum_{i\in I_-}F_{-,i}-1,
 \quad I_\tau=\{i:(d_i,\tau_i)=(1,\tau)\}.
$$

Every summand is constant on all other factors. Apply (1) and (2). The unmarked factors supply
their Steinberg values, so each must have identity unipotent part. Replacing $\binom{m_i}{2}$ by
$\binom{m_i-1}{2}$ in E gives $E-m_i+1$. The two sums become X and Y, and the constant becomes Z.
This proves the formula on arbitrary Jordan classes. In particular on **semisimple** classes the
answer is $\sigma q^E$ times the corresponding polar expression with $q\mapsto q^{-1}$. The
image-line term in (2) is essential on mixed classes.

## Connected labels, degrees and square multipliers

In the
[connected polar table](orthogonal-similitudes.md#the-two-polar-constituents-on-nonsquare-outer-classes)
start with the following two-row symbols of the positive dual space.

| Source | Split         | Nonsplit              |
| ------ | ------------- | --------------------- |
| R      | $(1,n)/(0,1)$ | $(0,1,n)/(1)$         |
| S      | $(n-1)/(1)$   | $(1,n-1)/\varnothing$ |

For either row $A/B$, set $h=\max(A\cup B)$ and $J(B)=\{0,\ldots,h\}\setminus\{h-b:b\in B\}$. Its
dual symbol is $J(B)/J(A)$, up to shift and row interchange. Use the unipotent GSO lift, with no
negative or free dual part. Put $N=n(n-1)$. The degrees are

$$
 R^\star(1)=\sum_{j=1}^{n-1} q^{N-2j},\qquad
 S^\star(1)=\epsilon q^{N-n+1}+\sum_{j=1}^{n-1} q^{N-2j+1}.
$$

Here is a verification of both assertions. The flags and their unipotent radicals coincide for
GSO and SO, so restricting connected duality to SO gives SO duality. These two-single families
each have one balanced symbol up to exchange. By the
[connected symbol transform](orthogonal-character-values.md#from-an-ordered-symbol-to-a-weighted-average)
each is a single Weyl character average up to sign. On signed permutations w of the prescribed
Witt sign, the connected torus duality multiplier is $\epsilon\det(w)$. In fact the rank of the
torus is the number of positive cycles and $\det(w)=(-1)^{n-\#\text{positive cycles}}$. Tensoring
an irreducible of the signed permutation group indexed by a bipartition with determinant
exchanges and conjugates its two partitions. The permutation sign conjugates the partitions and
the product of coordinate signs exchanges the colors. On beta sets conjugation is reflected
complementation. Redistributing the two singles before this operation gives the same family as
redistributing them afterwards. The interchange after complementation preserves the defect. The
positive degree fixes the overall sign. This selects the vector label even in type $D_4$.

For an SO torus T the degree of its Deligne–Lusztig character at trivial torus parameter is the
signed order ratio

$$
 \epsilon_{\mathrm{SO}}\epsilon_T
 \frac{(q^n-\epsilon)\prod_{j=1}^{n-1}(q^{2j}-1)}{|T^F|},
 \qquad \epsilon_J=(-1)^{\operatorname{rank}_{\mathbb F_q} J}.
$$

Under inversion of q the numerator acquires the sign $(-1)^n\epsilon=\epsilon_{\mathrm{SO}}$, and
the factors $q^d-\tau$ of the denominator together give $\epsilon_T$. The net power is $q^{-N}$.
Thus $q^N$ times the inverted degree gives the degree of the dual, term by term. The displayed
degrees follow from the polar degrees. In rank three $R^\star=R$, as also follows from the symbol
and the extension check below.

**Reflection normalization.** At a rational reflection $\gamma$ put $t=n-1$. The positive traces
in either form and either discriminant are

$$
 \operatorname{St}_V^+(\gamma)=q^{t^2},\qquad
 R^\star(\gamma)=\sum_{j=1}^{t}q^{t^2-2j+1},\qquad
 S^\star(\gamma)=\sum_{j=1}^{t-1}q^{t^2-2j}.
$$

To verify the signs, apply DM94, 3.14 at $\gamma$. The local rank sign cancels and the only
noncentral factor is the odd mirror $\mathrm{SO}_{2t+1}(q)$. For every unipotent v there, the
[ordered isometry formula](outer-orthogonal-traces.md#the-ordered-formula) at $\gamma v$ for the
original permutation extensions has only the height-one column and all cycles on the mirror. Its
doubled weight is $+1$ since the split input has the larger single on top and the nonsplit input
has both on top. The resulting type B Green averages have bipartitions $((n-2),(1))$ and
$((n-2,1),\varnothing)$
[as in the polar calculation](orthogonal-similitudes.md#the-two-polar-constituents-on-nonsquare-outer-classes).
Connected duality on the mirror multiplies their Weyl weights by determinant. At identity this
sends each polynomial $p(q)$ to $q^{t^2}p(q^{-1})$ by the same torus degree calculation, with
numerator $\prod_{j=1}^t(q^{2j}-1)$. Applying this to the known reflection traces gives the
displayed values.

For the dual symbols the same ordered transform puts both singles on top with doubled weight
$+1$. Subtracting staircases now gives $((1),(1^{n-2}))$ and $(\varnothing,(2,1^{n-3}))$, exactly
the determinant twists. Hence the marked positive O extensions agree at $\gamma$ with the
summands of M. Their SO restrictions are irreducible, so this nonzero comparison fixes the sign
on **all** of the improper isometry component. For any square multiplier write $g=zh$ with
$z^2=\mu(g)$ in the base field and $h\in\mathrm O(V)$. Use the existing odd-field O formula at h
with those symbols and positive extension. All three untwisted summands are trivial on scalars,
since scalars act trivially on the induced module.

On either multiplier branch the negative extension and multiplier twist give the common factor
$\nu(g)^a\omega(\mu(g))$, $a=0,1$. For
[full rational PGO](orthogonal-similitudes.md#the-two-scalar-quotients) the condition is
$2k_\omega=0\bmod(q-1)$, independent of a. A scalar relift by z multiplies the value by
$\omega(z^2)$. The quadratic multiplier twist and component twist coincide in value on the
nonsquare outer branch, so this branch alone cannot distinguish their global labels.

**Involutions.** On the nonsquare branch $g^2=\mu(g)I$ forces $n=2r+1$ with no free primary. The
ordered triple $(\operatorname{St}_V^+,R^\star,S^\star)$ is
$((-1)^r q^{2r^2},0,(-1)^{r+1}q^{2r^2})$. This tests the absolute Steinberg sign when no rational
line is fixed.

For an improper isometric involution the two odd eigenspaces have dimensions $2k+1,2l+1$, where
$k+l=t$. Write $B=k^2+l^2$ and $A=\sum_{j=0}^{k-1}q^{-2j}+\sum_{j=0}^{l-1}q^{-2j}$, with empty
sums zero. The same ordered triple is

$$
 \bigl(q^B,\ q^{B-1}A,\ q^B(A-1)\bigr).
$$

Indeed the ordered O formula distributes the signed cycles between the two mirrors. For each
cycle type, choosing the slots in one mirror splits the Weyl denominator into the two local
denominators. The weights of R and S here are $p_+-p_-$ and $p_++p_--1$, with $p_\pm$ counting
signed singletons. Add the two local singleton contributions and subtract one constant for S. On
an odd mirror of rank a the averages of $2p_+,2p_-$ at identity are $(q^{2a}-1)/(q-1)$ and
$-(q^{2a}-1)/(q+1)$ by the same singleton deletion as at a reflection. Their half difference and
half sum are $q\sum_{j=0}^{a-1}q^{2j}$ and $\sum_{j=0}^{a-1}q^{2j}$. The determinant twist acts
in both factors, giving the displayed inversion with power $q^B$.

## Exact checks

A direct flag calculation tests the norm sign without using (1) or the unitary torus expansion.
Take one exchanged plane and a norm singleton of multiplicity $m=2$ or 3, so $n=m+1$. The two
primary polynomials are distinct irreducible quadratics. Every s-stable totally singular subspace
is a totally isotropic $\mathbb F_{q^2}$-subspace of the Hermitian factor. Indeed an s-stable
subspace splits by the primary projections, the exchanged plane is nondegenerate, and on the norm
primary singularity of the whole subspace gives Hermitian isotropy by polarization. Thus the only
possible proper flag has one singular plane over the base field. Write L for the number of such
planes fixed by u.

Set $F=[\ell(\alpha)]_{-q}$. In the parabolic sum of DM94, 3.10 the empty flag has sign $(-1)^m$,
and each fixed plane has sign $(-1)^{m-1}$. Its radical average can be taken just on the radical
commuting with s. To see this, for the radical A the semisimple parts in $suA$ map to the image
of s modulo A, by the commuting Jordan decomposition in the quotient. They are A-conjugate to s
by Schur–Zassenhaus in $\langle s\rangle A$. The fibre at s is $suC_A(s)$, and all fibres have
equal size by conjugation. Here $C_A(s)$ is the radical of the Hermitian line stabilizer by the
paired block decomposition. It contains u since u stabilizes the line and the Levi is a torus. Write $\bar F$ for the
average on this radical. The parabolic formula therefore gives

$$
 (R^\star,S^\star)(su)=
 (-1)^m\bigl((-F,F-1)-L(-\bar F,\bar F-1)\bigr).
$$

For $m=2$ the radical has order q with $q-1$ transvections, so $\bar F=0$. For $m=3$ in an
antidiagonal Hermitian frame it consists of

$$
 \begin{pmatrix}1&-\bar a&b\\0&1&a\\0&0&1\end{pmatrix},
 \qquad b+\bar b=-a\bar a.
$$

There are $q-1$ transvections with $a=0$ and $q^3-q$ regular elements. Thus
$\bar F=((1-q+q^2)+(q-1)(1-q)+q^3-q)/q^3=1$. The identity fixes $q+1$ or $q^3+1$ isotropic lines
respectively. In the chart with last coordinate one, solve $b+\bar b=0$ or $b+\bar b=-a\bar a$,
then add the first coordinate line. Any nonidentity unipotent fixes just one, since it is
conjugate into the radical and $\ker(u-I)$ has a unique isotropic line. Substitution gives

| m   | Partition | $R^\star$    | $S^\star$ | $Z$   |
| --- | --------- | ------------ | --------- | ----- |
| 2   | $(1,1)$   | $q-1$        | $1$       | $-q$  |
| 2   | $(2)$     | $-1$         | $1$       | $0$   |
| 3   | $(1,1,1)$ | $-q^3+q^2-q$ | $-q^2+q$  | $q^3$ |
| 3   | $(2,1)$   | $-q$         | $q$       | $0$   |
| 3   | $(3)$     | $0$          | $0$       | $0$   |

These identities hold in both forms. All five induced sums are zero.

The following comparisons use formal polynomial coefficients.

- In the stored Julia `unitary-values.json` tables, weight each Green
  row of cycle type w by $a_1(w)/|C_{S_m}(w)|$ and then also by
  $(-1)^{\lfloor m/2\rfloor}\operatorname{sgn}(w)$ for the dual.
  Both averages agree with $F_-$ and (2) on all 92 unipotent columns
  in dimensions 2, 3, 4, 5, 6, 8 and 10, using the first odd field
  branch in each dimension. The accidental $A_1$ table in dimension
  two lists the split torus first, so its displayed partitions
  $(1,1),(2)$ correspond to unitary cycles $(2),(1,1)$.
- Reflected complements and the degree formulas agree for all 24
  labels in the stored split and twisted D character fixtures for
  SO ranks four through nine. The public odd-field O evaluator gives
  the 24 predicted reflection traces and 72 further involution
  traces in ranks three through five, both forms and both discriminants.
  These comparisons test local coefficients and conventions. The GO
  result follows from the component calculation above.

## Implementation and further fibres

The unweighted selectors `polar-r-dual` and `polar-s-dual` implement the
following contract. The weighted selectors `weighted-line-polar-r-dual`
and `weighted-line-polar-s-dual` implement the quotient construction below;
their [usage guide](orthogonal-line-polar.md#dual-polar-quotient-fibres) records
the exact individual coefficients and scalar conditions.

1. The two selectors are in the **unweighted** GO and PGO family with one
   multiplier coordinate and vector rank at least three. Their names retain the
   source R or S. The degree includes the signed middle term for S.
2. Shared class normalization precedes `goOuterSteinbergData`, whose
   `sign` and `exponent` are $\sigma,E$. A nonidentity exchanged label
   or more than one mixed block gives zero. With one mixed block, only that
   block can contribute, and it has length one and $m_i-\ell(\alpha_i)=1$.
   With none, Z is the canonical Steinberg trace and every singleton is considered.
3. `goOuterSteinbergLineCoefficient` supplies the common singleton
   calculation for dual rows and `goOuterLineCoefficients`. A split
   singleton contributes the coefficient for **one** eigenspace to X.
   A norm singleton uses the signed geometric sum and the extra parity in Y,
   including for a transvection. The multiplier term receives $X-Y$ or
   $X+Y-Z$, with all class and scalar conditions retained.
4. The regression tests include the table and a split pair of multiplicity
   two together with a norm pair of multiplicity three and an exchanged plane.
   In rank six the semisimple result is
   $(2q^3-q^2,q^4+q^2)$. A single transvection on the split or norm
   factor gives $(q^3,q^3)$ or $(-q^2,q^2)$ respectively. Two give
   zero. A larger test uses $r=4$, split multiplicity two, norm
   multiplicity four and a negative length-two primary of multiplicity two.
   With a transvection on the norm factor, $n=19,b=9,E=41$ give
   $(-q^{38},q^{38})$. The sum with Z agrees with twice the split coefficient
   sum. The tests also retain the involution signs and projective relifts.

The two weighted dual families use the same construction. For $n\ge4$ and $\lambda\ne1$, use
$R_W^\star$ or $S_W^\star$ as the quotient fibre in the
[weighted polar induction](orthogonal-line-polar.md#definition-and-irreducibility). By DM94, 3.11
these are precisely the component duals of the two weighted polar rows. The same full-centralizer
criterion applies, including quadratic $\lambda$. For a split singleton i write $g_{i,h}$ for the
rank $n-1$ class obtained by shortening a part h and $C_{i,h}$ for the
[Jordan line count](orthogonal-line-polar.md#general-jordan-quotient-branching). The coefficient
of each of the two line phases is exactly

$$
 \sum_h C_{i,h}\,\rho_W^\star(g_{i,h}),\qquad \rho=R,S.
$$

This follows by summing the actual quotient action over fixed lines. Recompute the support and
centralizer data on each shortened class, removing an empty primary. The degree is the line index
times the quotient degree. Apply the same extension twist, multiplier and coupled scalar
condition $k_\lambda+2k_\omega=0\bmod(q-1)$ as for the original weighted row. More generally (1)
transports a known ordered section to its dual even when a line model is unavailable. It still
requires the section of the starting character on every relevant unipotent class.
