# Adjoint E₆ and ²E₆ in characteristic two

[Paper](e6.pdf) · [TeX](e6.tex) · [Cubic marks](isolated.tex) ·
[Fourier coordinates](coordinates.tex) · [Signed induction](induction.tex) ·
[Evaluation](evaluation.tex) · [Parameters and embeddings](parameters.tex) · [Checks](checks.tex)

Work with the **full adjoint fixed points**, $q=2^f$, $f\ge1$,
$\delta=+1,-1$ for split, twisted. Write $N=q-\delta$, $d=\gcd(3,N)$.
The following uses the provider APIs at `5832d1d9`. Paper and CHEVIE
positions are one-based, TsChevie indices and Malle's $u_0,\ldots,u_{27}$
are zero-based. No ambient E₆ Green or unipotent-character provider was
present at this revision. The relative formulas need the existing D providers.

## Evaluation sequence

1. Use [root data](../../../docs/root-data.md) `rootdatum('E6')` or
   `rootdatum('2E6')` and the corresponding `'E6sc'` or `'2E6sc'` dual.
   Start with `ss` in the underlying lattice. For a selected member of
   `rationalSemisimpleClasses(ambient,s,q).classes` use **its**
   `connectedFrobenius`, `componentIndex` and `componentCentralizerOrder`.
   A `label` is relative to the chosen base transporter. On the dual side
   the centralizer is connected. `semisimpleClasses` gives a finite-field
   catalog, unnecessary for a supplied symbolic parameter.
2. Retain the connected rational unipotent class and its component orbit
   as in [mixedClasses](../../../docs/mixed-classes.md). In type A use
   partitions per factor cycle with the return action. For a nontrivial
   fixed component acting on D₄, permute ordinary torus words and match
   the resulting Green columns. Fix the two regular marks individually.
   For $A_2^3$ use the cubic rule below exactly when all factors are regular.
   These are specifications for extending the supported connected providers.
3. For a torus `subspets` with matrix `F` set $D_T=qF-I$. In paired
   ambient bases the integral `options.character` of
   [deligneLusztigMixedValue](../../../docs/deligne-lusztig.md) is
   $xD_T$ for the transported dual row $x$. Use `point.evaluate` with
   this row. The point pullback acts by $F$ on **columns**. The stored
   `phi` acts on character roots. On root subgroups take its inverse
   for the arm action, essential for triality. In
   [semisimpleTorusIntersection](../../../docs/torus-intersection.md)
   sum **each** `point.transports` record with weight one as in
   [connectedGreenContributions](../../../src/unipotent/class-functions/DeligneLusztigContributions.ts).
   This already accounts for the rational Weyl quotient in (5).
4. Apply (6) once, with the rank sign including the centre. All type A
   products on the dual side, including isolated $A_2^3$, finish here.
   For central $x$ use the unipotent column with the corrections below and
   multiply the **whole** result by $\lambda_x(s)$, or multiply just the
   correction if (6) already used $x$. Every noncentral D series has
   rank sign $+1$ here. Compute its correction by (7)–(9).
   No general two-variable Green inversion is needed.

## Fourier and Green input

In the common order of §2, $A=S\chi$, $P=X^t S_{1:25,*}$ and
$C_G=S_{[26,28,27],*}$. Use the full $S$ in the paper, including the two
negative singleton entries for the twisted form. The common-to-native
ordinary slot list in [Chevie.jl](https://github.com/jmichel7/Chevie.jl/blob/dfbb4cef4f148d6c271613a22cc807833ea45f34/src/tbl/weyl2e6.jl)
is the identity for split and for twisted is

    1 2 3 15 16 6 7 8 10 9 11 12 26 27 4 5 17 18 19 21 20 22 23 25 24 13 14 28 29 30

For almost rows, native twisted `Cd_2` negates its last line, so native
$A_{13}$ is **minus** common $A_{26}$. Apply that conversion only if
importing the native matrix. The last two common slots are ordered
$\omega,\omega^2$ with $\omega=\exp(2\pi i/3)$.
Use the 25 principal Green rows in the order of the split Weyl classes
with torus polynomial $\det(qI-\delta w)$. Each polynomial identifies
one class. [Malle's Green input](https://github.com/oscar-system/GenericCharacterTables.jl/tree/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Greenfunctions)
is `E6/E6p2.jl` or `2E6/2E6p2.jl`. Split `classinfo` is empty. Match
the columns in displayed order $u_0,\ldots,u_{27}$, fixing the signs of
the three equal-column pairs by (3). The split positive marks are Mizuno
$x_{14},x_{16},x_{20}$, the twisted ones are the products in Hetz §§8.7–9.
The central-series correction is $C_G^t B_G$ or (2) on the cubic support.

## Two D corrections

Take `K = coxgroup('D',r)`, `rootdatum('2D',r)` or `rootdatum('3D4')`
in the transported diagram frame. With `uc = unipotentClasses(K,2)`
use [greenTable and unipotentValues](../../../src/unipotent/green/ValueTables.ts)
for $Q,U$ and `unipotentCharacters(K)` for the families. Place each
`family.fourier` at `family.characterIndices` on both axes. Read the
following rows to form $C$. Here $Q_0$ is the initial ordinary block of
`greenTable(uc).scalar`. Use $P=Q_0 U^{-1}$, a constant integral matrix.
It can be obtained once by specialization at 2 and verified by $PU=Q_0$
as a polynomial identity.

| Form | Number of ordinary Green rows | Fourier rows for $C$ | Positive `columnNames` |
|---|---:|---|---|
| D₄ | 13 | `[13]` | `62(11)` |
| ²D₄ | 9 | `[0]` | `62(11)` |
| ³D₄ | 7 | `[7]` | `62(11)` |
| D₅ | 18 | `[18,19]` | `82(11)`, `6211(11)` |
| ²D₅ | 18 | `[5,0]` | `82(11)`, `6211(11)` |

The two D₅ rows **reverse** `almostHarishChandraSeries[1].characterIndices`.
Replace `(11)` by `(2)` for the opposite mark. The D₄ rows have coefficients
$(-,+,-,+)/2$, $(+,-,+,-)/2$, $(+,-,-,+)/2$ on the ordered indices
`[4,5,9,13]`, `[0,1,5,9]`, `[6,3,2,7]` respectively. On pure classes
$B=CU$. Use (4) for induction and transpose for restriction. Fuse D₄ into
D₅ by adding a signed one-cycle of sign $\delta,-\delta$ for actual arm
orders $1,2$. Keep signed cycle types even when determinants coincide.
For dual label transport, match columns of $P$ after permuting torus
rows. All columns are distinct within each of these five matrices.

For a proper series retain the central dual point and its linear character
of the primal Levi. Section 5 uses $x$ in **fundamental-weight**
coordinates on nodes 1 and 6. Convert to the actual dual cocharacter
lattice via the inverse E₆ Cartan matrix before using `ss`. The two
coordinates of $x$ have joint period lattice $i-j=0\bmod 3$, while
class coordinates $y$ have periods $\mathbb Z^2$. For the D₅ line
the two periods are 3 and 1, respectively. D₄ requires both coordinates
and their sum nonintegral. Apply (7) by the short lists at the end of
§5. The multiplicities of embeddings for arm orders $1,2,3$ are

* pure ambient group — one each,
* D₅ class — $3,1,0$,
* D₄ class — $6,2,3$ for matching orders, zero for different orders.

Sum the phases (9) **with multiplicities**, then apply (8). Use the arm swaps $(2,5),(2,3)$ in Bourbaki numbering for the two
reflections of §3, in that order. In these sums one uses the centre of the inducing D₄, including for an inducing D₅.
In particular the D₅ phase on aligned lines is $\exp(2\pi i\,4\delta ik/N)$.

## Isolated marks

Use the frame $y=e_4/3$ with $e_4$ the fourth Bourbaki coordinate.
The two marks are independent.

* For $d=3$, $i=x_0(qF_H-I)e_4\bmod 3$ with $x_0=(4,3,5,6,4,2)/3$
  in the **simple-root** basis and `F_H = selected.connectedFrobenius.F`.
  The central dual twist $kx_0$ contributes $\omega^{ki}$. For $d=1$
  take $i=0$. The return types (cycle length, diagram sign) are
  $(1,\delta)^3$ for $d=3,i=0$, $(3,\delta)$ for $d=3,i\ne0$,
  and $(2,+),(1,-\delta)$ for $d=1$.
* For all-regular $u$ use $j=0,1,2$ on **each** orbit. The origin has
  both simple coefficients one on every factor. On one factor per cycle,
  put $D_c=a/b$ in inner, outer order as in Corollary 1.2. Compute
  $\alpha_4(s)^j=\prod_c D_c^{(\eta_c q^{|c|}-1)/3}$, using the same
  scalar identification as for the torus pairing. There is no division
  by the cycle length. In the native positive basis at this $y$ the
  ordered pairs of zero-based rows of `connectedFrobenius.W.simpleroots`
  are `[2,0]`, `[3,4]` and **`[5,1]`**. The last pair is
  $(\Theta-\alpha_2,\alpha_2)$, with $\alpha_4$ pairing $(1,-1)$
  on its coroots and hence restricting to the inverse scalar. Transport
  the ordered roots when changing frame.
* If some factor is nonregular use partitions alone, modulo fixed
  component action. The isolated dual series is uniform even when
  the class also has this type.

## Independent comparisons

The counts from Lübeck’s 150 adjoint and 102 simply connected types,
the degree-square identities and the Gram checks are symbolic. The
counts at $q=2$ are 180 split and 266 twisted. In addition,
$PU=Q_0$ holds identically for the five D providers and all twelve
induction matrices in §3 are integral after inserting the signed columns.
At the isolated point the native transporter calculation at $q=2,4$
gives $i=0,1,2$ in component order for the two $d=3$ cases.

Here are reproducible **one-based** CTblLib 1.3.11 positions for actual
values, with rows in paper order and pure columns in Malle order.

    E6(2)
    rows 1 174 22 2 134 20 5 58 7 68 3 131 13 37 8 77 29 30 31 16 55 11 74 21 48 4 41 18 14 15
    pure 1 2 3 4 9 8 10 11 12 13 14 17 18 15 16 35 34 33 36 37 39 40 38 42 41 76 78 77
    2E6(2).3
    rows 1 259 61 4 199 58 22 144 10 111 7 162 32 98 13 121 54 25 44 35 105 28 108 41 95 19 137 71 47 50
    pure 1 2 3 4 9 8 10 11 12 13 14 16 15 17 18 33 32 31 34 35 36 38 37 40 39 70 72 71

All 30 rows match on the pure columns and the following mixed columns.
Within a pair the left entry has the positive local mark. In the cubic
rows the groups are ordered $j=0,1,2$ for the chosen identification of
CTblLib's `E(3)` with $\omega$.

| Support | E6(2) | 2E6(2).3 |
|---|---|---|
| D₄ regular | — | 87 / 88 |
| ²D₄ regular | 95 / 96 | — |
| ³D₄ regular | 133,134 / 135,136 | 207,208 / 209,210 |
| ²D₅ 6211 | — | 201,202 / 199,200 |
| ²D₅ 82 | — | 213,214 / 215,216 |
| Cubic, trivial quotient coset | 60 / 61 / 62 | 61 / 63 / 64 |
| Cubic, other two cosets together | — | 171,172 / 174,175 / 173,176 |

Also matched pure restrictions of the proper D₄ series. For example with
$\rho_i$ the library rows, these nonprincipal projections give the
following values on the indicated columns and zero on the other mixed
columns.

* Split, ²D₄, $(\rho_{53}-\rho_{72}+\rho_{71}-\rho_{52})/2$ gives
  $(-4,4)$ on 95–96.
* Split, ³D₄, $(-\rho_{51}-\rho_{26}+\rho_{46}+\rho_{38})/2$ gives
  $4(z,\bar z,-z,-\bar z)$ on 133–136 with
  $z=\zeta_7+\zeta_7^2+\zeta_7^4$.
* Twisted, D₄, $(-\rho_{133}+\rho_{143}-\rho_{114}+\rho_{57})/2$
  gives $(-12,12)$ on 87–88. All six terms of (7) matter.

This is value matching, up to simultaneous choices of generators and
conjugation. It does not identify a raw external matrix with a pinned
representative. Neither adjoint group at 2 tests a proper dual D₅ series.
The checks do not cover a full ordinary table.

## Scope beyond this slice

* For $d=1$ the simply connected covering map is an isomorphism on
  finite points by the kernel and Lang sequence. For $d=3$ the simple
  image has index three. Restricting adjoint rows needs the splitting of
  stable rows and fusion of classes. Nontrivial central characters of
  the cover require a separate regular embedding (`CE6`, `2CE6`), its
  central torus phases and Clifford theory. In particular distinguish
  `2E6(2).3`, the simple image, and the simply connected fixed points.
* For odd $p>3$ retain the general cubic determinant comparison, then
  address the extra $A_5A_1,A_3A_1^2,A_1^4$ centralizers, odd D marks,
  pure Green functions and induction signs. Treat $p=3$ separately.
  The centre scheme is nonreduced, the isolated semisimple cubic
  support disappears, and the unipotent cuspidal functions require
  their own normalization. Test the smallest fields in each slice.
