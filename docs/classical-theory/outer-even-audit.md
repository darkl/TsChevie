# Checks on the ordinary outer comparison in characteristic two

[Article](../../papers/even/outer.pdf) · [Formulas and input conventions](outer-even.md) · [Scope](scope.md)

The two comparisons in §§7–8 answer different questions. The first
locates a specified connected row and orders its extensions. The
second checks that adding a nontrivial dual primary preserves that
choice of order. Here are the dependencies that matter for those
claims and additional tests with two new coordinates. All class
functions below are on the outer component and the measure has
denominator the order of the connected finite group.

## Theorem 7.1

**What the sheaf calculation supplies.**
Lusztig [X](https://arxiv.org/abs/0807.2618), §§44.11(a),
44.12(d,e), 44.18, 46.14 and 46.23, gives the formal induction,
restriction, cell bound and binary pairing. In §46.14(c) the set
in the exponent is the symmetric difference of the first-row
singles and the odd positions, numbering the singles from zero. The functional
takes value one on the full set. This accounts for the minus
sign upon interchanging the input rows. It does not identify an
ordinary non-flag extension. Proposition 6.1 of the article uses
branching, a two-letter horizontal strip and the enlarged cyclic
orbit to identify the two relative colors. The ordinary symbol
has length difference $2d$ where the local series has defect $d$.

The split flag comparison uses [VII](https://arxiv.org/abs/math/0412168),
§§35.1, 35.14, 35.16 and Proposition 35.18(b). Two restrictions on
this citation matter. Frobenius must first be split. Both auxiliary field
extensions there can be taken of degree one. Take the constant
torus system, so the auxiliary characters in §35.14(a,b) are one.
The pinned graph permutation also preserves the Tits lifts and
$-1=1$ in the ground field. The split deck operators are fixed,
hence each multiplicity type is stable. Cleanness on the
unipotent part follows from X, §46, as used in X, §44.9. The
phase in VII is still a scalar of absolute value one. Its value
comes from the initial flags in [§14](../../manuscript/even.tex)
and propagation in Proposition 6.1. Applying that same split
theorem directly to a nonsplit flag algebra would leave a gap.

**Why there is no undetected change of basis.**
VII, §32.20 and Corollary 32.21(b), keep the constant torus
system under convolution. The four flag kernels in Lemma 6.2
impose the additional cell bound using X, §44.18(b,c). For the
connected trace comparison use Shoji,
[Theorem 1.5 and (1.3.1)](https://arxiv.org/abs/0712.2296),
on the adjoint classical group. This statement allows a nontrivial
Frobenius action and gives comparison up to scalar, which is
enough for family support. This is useful because the displayed
form of [Geck, Theorem 2.7](https://arxiv.org/abs/1711.05778)
assumes trivial action on the Weyl group. Neither assertion is
an ordinary-character comparison on the disconnected component.
The convolution square of a nonzero coefficient detects its
connected character, even if the coefficient is not real.
The resulting unitary block triangular matrix is block diagonal.

**Individual restrictions.** A direct reference for the
degree-by-degree separation needed in §7.1 is
[Bonnafé–Rouquier, Remark 11.3 and Theorem 11.4](https://arxiv.org/abs/math/0201146).
Use characteristic-zero coefficients and the rational Lusztig
series idempotents. The induced complex belongs to the indicated
series before taking its Euler characteristic. In particular
an inducing connected type outside the trivial series has no
multiplicity in a unipotent target in any degree. The extra
affine fibers of the unquotiented variety only shift the degree
by an even integer. Taking the graph trace on each multiplicity
space gives the integer and parity test of §7.1.

[Digne–Michel, Definition 2.4 and Proposition 2.5(iii)](https://arxiv.org/abs/1502.06751)
give the adjoint formula. The anisotropic plane has a point of
order $q+1$, including at two. Its connected centralizer is the
inducing Levi on a residual unipotent. This computes the
second restriction without any disjointness assumption on
arbitrary residual semisimple spectra.
[Lübeck–Malle, Theorem 3.2](https://arxiv.org/abs/1508.01627)
gives the connected hook and cohook support, including the extra
type D sign in (b). Only parity enters. Discard degenerate
targets. The projected squared norm now forces exactly the
indicated support with unit entries up to sign. The two
operators together move a specified single between rows. The
ordinary **label** follows from that support. Its relative
coefficients follow from the diagonal action on the geometric
side. The remaining overall extension sign is fixed by the row
order in (7.1), or by one height-one coefficient. A choice by
symmetry value would be a further convention.

In ranks below four every nondegenerate family has one column.
Indeed $2s$ singles require rank at least $s^2$, by minimizing
the sum of the entries after removing a common initial double
by shift. Equivalently the orientation with all singles in one
row has rank at least its squared height. The two-factor and
plane comparisons in §§6–7 therefore suffice at the lower
end of the branching argument.

## Theorem 8.1

* The full connected-group dual centralizer lies in the
  chosen Levi. Use [Bonnafé–Rouquier, Theorem B′ in §11.4](https://arxiv.org/abs/math/0201146).
  The theorem states concentration in degree
  $\dim V-\dim(V\cap FV)$ for the parabolic radical $V$. It
  provides the irreducible connected module, with the alternating
  sign removed. The graph symmetry on the one-space normalizes
  the chosen parabolic, giving an actual extension on this module.
  The use of the whole dual centralizer is sufficient even in
  light of [Bonnafé–Dat–Rouquier, §7.A](https://arxiv.org/abs/1511.04714).
* Digne–Michel, Proposition 2.5(i–iii), permits the semisimple
  position calculation in §8. The unused lists join on the
  one-space and the occupied lists join on each linear or unitary
  centralizer. The formula has two separate exponents of
  $\delta_d$. One counts negative added cycles. The other counts
  negative cycles leaving the fixed space in either list.
* The separated torus point argument is a large-extension
  calculation. For a fixed base field the two-point Schur
  products in §8.4 descend the whole ordinary row up to a single
  sign. This step needs the independent **connected** evaluation
  in [§11](../../manuscript/even.tex). For the connected twisted
  blocks [Shoji II, Theorem 4.3 and Corollary 4.4](https://arxiv.org/abs/math/0611415)
  distinguish the preferred torus extension from identity on the
  higher relative modules. The connected almost-character scalar
  requires the separate argument of §11.
* Digne–Michel, Theorem 2.6, applies with one torus. The induced
  and proposed rows have the same projection by transitivity
  and this restricted Mackey formula. Proposition 2.8 and
  Remark 2.9 apply with a rational quasi-central symmetry, so
  the torus terms have positive norm. A height-one column always
  exists, and the trivial and distinct nontrivial dual orbits
  recover the cycle lists. Thus the projection cannot cancel.
  This fixes the last sign, even for a row vanishing at a
  symmetry.

These inputs give no general parabolic-independence theorem
for disconnected induction. The termwise inversion of Corollary
8.2 uses the specified parabolic in stages and nontrivial
characters on every added cycle. Trivial cycles needed in the
ordinary comparison already belong to the residual list.

## Additional mixed-class tests

Take $q=2$ and the longer-first split symbol $(0123,\varnothing)$
of rank four in §9.2. Its connected degree is 28. Its three
coset torus weights are $-1/6,2/8,-4/48$ for the all-negative
lists $3,21,111$. The following tests use exactly these weights
before adding the new cycles. The raw symmetry value for an
unused signed list $v$ of size $r$ is

$$
 (-1)^{r-\ell(v_+)}
 \frac{\prod_{j=1}^r(2^{2j}-1)}
      {\prod_{(h,e)\in v}(2^h-e)} .
$$

In particular a positive two-cycle gives a minus sign here.

**A repeated unitary parameter.** Add two copies of the
order-three orbit. This gives split rank six and $s_L=-1$.
Use $\alpha=1,-1$ for the partitions $(2),(11)$, respectively.
Before the rank sign the weights of two negative singletons and
one positive double are $\alpha/2,1/2$. For a nonidentity
order-three primary the two starts of an added cycle have total
phase $-1$, including the positive double. The two starts on an
old singleton have total weight $2$.

Use a symmetry on the remaining one-space throughout. Write
$P_j=4^j-1$ and $b_\alpha=(3-\alpha)/18$. In the absence of a
nontrivial primary the value is $14P_4P_5 b_\alpha$. With one
order-three copy it is $2P_3P_4 b_\alpha-14\alpha P_4/3$.
With two copies, let $Q_{11},Q_2$ be the two raw unitary Green
values. They are $-1,3$ at identity and $1,1$ at regular
unipotence. Assigning both copies to the new list, one to each
list, or both to the old list gives respectively the three terms

$$
 -7(\alpha Q_{11}-Q_2)
      -2\alpha(P_3/3)Q_{11}
      +P_2P_3 b_\alpha Q_{11}.
$$

For the last term the old list must be $111$. Its three pairs
of positions and four starts cancel its weight in magnitude.
The unused negative singleton gives another minus sign.
No factorial multiplies the shared Green value.

**A longer orbit.** Instead add one orbit of order five, with
$h=2$, negative return and four possible starts. This gives
nonsplit rank six and $s_L=-1$. The added negative double has
phase sum $-1$ on that primary. With the order-five primary
alone the value is $14+P_2P_3/5$. Adding also an order-three
primary gives $2-2P_1P_2/5$, since the old double may take
the order-five primary. With orders five and nine the old
three-cycle must take the order-nine primary and the value is
$-1$. With no order-five primary the new double stays at one
on the first two tests in the table.

The independent reference is [CTblLib](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/)
1.3.9, files `ctoorth5.tbl` and `ctoorth4.tbl`, one-based positions.
The rows were compared by degree and the signed symmetry value
before checking the other columns.

| Table | Degree | Row | Columns | Predicted and observed values |
| --- | --- | --- | --- | --- |
| O12+(2).2 | 3408636 | 76 | 222, 225, 231, 232 | 405790, 2380, −35, 63 |
| O12+(2).2 | 6817272 | 80 | 222, 225, 231, 232 | 811580, 8330, −238, 266 |
| O12-(2).2 | 6330324 | 288 | 205, 208, 216, 236, 359 | −730422, −6426, 203, −16, −1 |

The connected degree ratios to 28 are $121737,243474,226083$,
respectively, from the prime-to-two index and the type A degree.
In the split table 231 and 232 square to 5 and cube to 222 and
226 respectively. Their centralizers have orders $52254720$
and $17418240$, as required by the two unitary centralizers.
In the nonsplit table 236 cubes to 216 and has fifth power 208.
Of the two outer columns with centralizer 90 only 359 has ninth
power 216. Its thirtieth power is nonidentity and its ninetieth
power is one. Row 288 is row 84 tensored with the component
sign, row 205. Using all outer positions with weight $2/|C_O(g)|$
gives the exact identity Gram matrix on rows 76 and 80 and norm
one on row 288.

These are tests of non-flag extensions and of the two ways an
added parameter can return. The relative Springer defect in these
tables is one. The higher-defect comparison uses the proof in
§§6–8 and the symbolic tests of §9. The tables do not fix a
preferred external extension in higher rank.
