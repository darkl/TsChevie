# Characteristic-two outer values in both Witt forms

[Proofs and checks](../../papers/even/outer.pdf) · [TeX](../../papers/even/outer.tex) · [Split calculations and connected conventions](../../manuscript/values.pdf)

The results below are mathematical specifications. The references to source files describe how to use their input conventions. No change in runtime coverage is implied.

| Quantity | What can be evaluated for every $q=2^f$, $f\ge1$ | Note |
| --- | --- | --- |
| Raw outer torus trace | Either form, any signed torus and permitted torus character, all marked unipotent and mixed classes | Theorem 2.1, Corollary 2.2 |
| Higher geometric trace | All odd defects with constant free torus system, including the sign from the normalization of the relative group action | Theorem 3.1, Proposition 4.1, Theorem 4.2 |
| Ordinary unipotent extensions | All coefficients at every relative rank in both Witt forms | Theorem 5.1, Proposition 6.1, Lemma 6.2, Theorem 7.1 |
| General Jordan parameters | Both ordered extensions with all returning linear and unitary factors, and zero for exchanged pairs | Theorem 8.1, Corollary 8.2 |
| Connected twisted type D | Relative intersection cohomology normalization and its conversion to the ordered almost characters | §10 |

In even characteristic divide an element of GO by the unique square root of its multiplier. The result belongs to O. A specified central character contributes its value on this scalar in GO. Use the trivial scalar character in PGO. An extension sign is an independent choice.

## Local Witt bit and marked class

Use $0$ for split and $1$ for nonsplit. At $su$, write $2m$ for the dimension of the one-space of $s$. For each nonidentity primary $P$ let $h_P$ be its orbit length on reciprocal pairs, $e_P$ its return sign and $m_P$ its multiplicity. The first two required quantities are

$$
m=n-\sum_P h_Pm_P,\qquad
\epsilon_1=\epsilon+\sum_{P:e_P=-1}m_P \pmod 2 .
$$

Here $m\ge1$ because the Dickson invariant is odd. Validate the supplied summands against $2m$ and $(-1)^{\epsilon_1}$ before any translation. For the regular shorthand use a single cyclic block of size $2m$ of the required form. For a symmetry use that form on the cyclic two-space with $m-1$ split pairs of size one. Both have one cluster.

Use the ascending clusters in [OuterClassMarks.ts](../../src/unipotent/class-functions/irreducible/full-orthogonal/OuterClassMarks.ts) from §1 of the note. Form two vectors of the **full** cluster length.

* In $b$ toggle the bit of every marked cyclic or marked odd paired summand.
* In $\lambda$ toggle the bit of **every** cyclic summand, including marked ones. Equivalently sum the multiplicities modulo two at the even sizes with indicator one.

The parities of $b,\lambda$ must be $\epsilon_1,1$. Calculate

$$
a=b+\epsilon_1\lambda\quad\text{over }\mathbf F_2 .
$$

Only now drop the last bit and pack the others in ascending cluster order, first bit most significant. These are the existing split coordinates in the basis $s_i+s_{\rm last}$. The split representative reconstructed from them can be used internally with the same support and matrix. Keep the original class and form in the caller. Applying the even-parity check to the unconverted $b$ would reject valid inputs. In particular translating the ambient Witt bit instead of the local one can fail inside a split group.

For $V(2)\perp W(5)$ the translation uses $\lambda=(1,0)$, so $a=(c_5,c_5)$ for both values of $c_2$. The following raw values use the extension equal to one on the torus symmetry.

| $q$ | $c_5$ | five positive singletons | positive five-cycle | negative five-cycle |
| --- | --- | --- | --- | --- |
| 2 | 0 | 227 | 17 | −15 |
| 2 | 1 | 195 | −15 | 17 |
| 4 | 0 | 2357 | 257 | −255 |
| 4 | 1 | 1845 | −255 | 257 |

Section 9 gives matrices and a direct invariant-subspace count for the first two columns. The negative column at two was checked against both `O12+(2).2` and `O12-(2).2` in CTblLib after alignment by the positive column. The latter tables use an extension positive at a symmetry for this check, requiring the sign $(-1)^5$ on the negative column.

## Local kernel for every odd defect

For the unipotent problem of rank $m$, choose odd $d\ge1$ with $d^2\le m$ and set

$$
R=m-1,\qquad r=m-d^2,\qquad \Delta=(R-r)/2,\qquad A=(d^3-d)/3 .
$$

The [outer Springer data](../../src/unipotent/class-functions/irreducible/full-orthogonal/OuterSpringer.ts) specify the series by defect, the bipartitions in signed character order, and the corresponding pairs of support and component character. Use these axes unchanged. Both Frobenius structures act by identity on the relative Weyl modules. In [SpringerGreen.ts](../../src/unipotent/green/SpringerGreen.ts) the inputs are

| Field | Value |
| --- | --- |
| rank, positiveRoots | $R,R^2$ |
| relativeRank, relativePositiveRoots | $r,r^2$ |
| weyl | signed characters of $W(B_r)$, including the trivial group at zero |
| dimensions | the support dimension $\dim\mathcal B_u$ stored as `dimBu`, repeated in series order |

Write $G$ for the note's unscaled class average and $P=q^{R^2}\prod_{j=1}^r(q^{2j}-1)$. The kernel pairing is $q^{-2\Delta}P G$. Its factors are $X_0=q^{-\Delta}X$ and $Y_0=P Y$. Corollary 3.2 proves the degree bound $R^2+r^2-2\Delta$ for these factors, including the case $r=0$. For each multiplicity trace take

$$
\Gamma_i(u)=q^\Delta\sum_{j=(c,\eta)}(X_0)_{ij}\eta(a),
\qquad
\mathcal Q_{d,w}(u)=\sum_i\chi_i(w)\Gamma_i(u).
$$

The sum over $j$ uses only the given support $c$ in this series. Apply the kernel shift once. At $d=1$ this recovers [the principal formula](../../src/unipotent/class-functions/irreducible/full-orthogonal/OuterPrincipalGreen.ts) in the translated class.

At $m=d^2$ there is only the support with one cyclic chain of each size $4i-2$, $1\le i\le d$. All other supports give zero. Now $\lambda$ is all ones. The trace is $q^A(-1)^{\sum_i i a_i}$ in increasing size order. For the even vector $a$ this gives the same sign as counting the marked sizes congruent to six modulo eight after translation. The normalization comes from extending the source system to the full orthogonal group with the element itself acting trivially at its own stalk. A nonsplit point marked just at the smallest size has value $(-1)^{(d-1)/2}q^A$.

## Mixed values

Take a global signed type $w$ on $n-d^2$ letters. A cycle $(j,e)$ stays on the one-space or goes to a primary $P$ with $j=h_P k$ and $e=e_P^k$, consuming $k$ copies. Fill every $m_P$ exactly. The remaining type $w_1$ must have size $m-d^2$. Return zero for $m<d^2$ or an impossible allocation. A cycle assigned to $P$ has $2h_P$ possible initial eigenvalues. Count the cycles in the given torus separately. Equal copies of the same eigenvalue receive no extra labels.

At $d=1$ sum the weight $\theta(t)$ on each torus point times the translated local principal trace and the ordinary raw linear or unitary Green functions of the resulting partitions of the $m_P$ over $q^{h_P}$. The character is trivial on the last inverted plane, with the stipulated extension at the symmetry. Any conversion to a row positive at a symmetry is a separate step.

For higher defect use constant free torus data, the local $\mathcal Q_{d,w_1}$ and the same type A factors. Multiply the sum by

$$
\delta_d^{\nu(w)-\nu(w_1)}=\delta_d^{\sum_{P:e_P=-1}m_P},\qquad
\delta_d=(-1)^{(d-1)/2}
$$

where $\nu$ counts negative cycles. Only cycles leaving the one-space contribute. The sign compares the permutation of eigenlines with Lusztig's normalization on the dense unipotent orbit. Average the result against $\chi_i(w)$ over the global relative group for $\Gamma_i(su)$. The geometric traces $\Gamma_i$ are orthonormal over the whole coset with denominator $|\mathrm{SO}_{2n}^{(-1)^\epsilon}(q)|$. The unipotent pairing is $G$. The counting proof in §4.1 detects erroneous multiplicities even when norms on the unipotent set agree. The sign needs the separate argument of Proposition 4.1.

For $d=3,n=10$ the two rows in sign, trivial order give

$$
X=\begin{pmatrix}q^{11}&0\\q^{10}&q^8\end{pmatrix}.
$$

On a negative free cycle occupied by a nonidentity norm-one eigenvalue with residual source, the value is $-2q^8(-1)^{\sum_i i a_i}$. For a negative cycle staying on the one-space the two unmarked values are $q^{10}(1-q)$ and $q^8$ in the same support order.

## Full matrix for unipotent rows

For the ordinary Fourier transform use **step-one** increasing beta sets $A=(X,Y)$ with lengths $M+h,M-h$. Their rank is $\sum X+\sum Y-M(M-1)$. A simultaneous shift, adding zero to each row and increasing the old entries by one, has no effect. Use height $h\equiv\epsilon\bmod 2$. For unequal rows the unordered pair labels the connected character. Order the pair to select an extension. Equal rows give two exchanged characters. Their induction to the full group vanishes on the other component.

Fix the multiset $X\sqcup Y$. Ignore doubles when listing the $2s$ singles in increasing order starting at index $0$. Let $J(A)$ record the positions where $A$ differs from assigning even indices to the second row and odd indices to the first. Then $|J(A)|\equiv h\bmod 2$.

1. Distribute the same singles to form each $C$ of **positive odd** height $d$, keeping doubles in both rows. Include each distribution once. All columns outside this family have coefficient zero.
2. Subtract $0,1,\ldots$ within each increasing row of $C$ and reverse the resulting rows, removing zeros, to obtain a bipartition of $n-d^2$. The first color comes from the longer row. Look up this bipartition in the defect $d$ series of the outer Springer data, then use that series' supports and local characters in the kernel above. The Fourier symbol has length difference $2d$. The step-four Springer label has defect $d$.
3. Use Theorem 7.1 for every relative rank, including zero.

$
 D_{A,C}^\epsilon=2^{1-s}\delta_d^\epsilon(-1)^{\epsilon+|J(A)\cap J(C)|},
 \qquad f_A^\epsilon=\sum_C D_{A,C}^\epsilon\Gamma_C^\epsilon .
$

Each family has $2^{2s-2}$ columns and that many unordered labels per form. Complementing $J(A)$ negates the entire coset row. Equivalently, a requested sign at any specified height-one column determines the order. Height zero uses the split Hecke extension in §6. Height one with longer row first uses the nonsplit flag extension in §5. Positivity at a symmetry, when applicable, requires checking the **completed** row. These choices carry no external character-table numbering.

Proposition 6.1 fixes the two colors and the split flag signs. Lemma 6.2 proves family preservation. The identification of ordinary rows in §7 uses the two plane restrictions and connected hooks and cohooks. Norms alone would leave an orthogonal change of basis on the missing part. In the nonsplit source family with $d=3$ the missing $1/16$ comes from $A=(\{0,1,2,3,4,5\},\varnothing)$, of coefficient $-1/4$ at $C=A$. In the split form six height-two rows supply $6/16$ there.

### Independent source check

For $n=d^2$, $d\ge3$ odd and nonsplit ambient form, use the permutation on rational Borels. On each rational Hecke isotypic summand the graph symmetry acts as identity on the Hecke factor and by the specified extension $\rho_E$ on its multiplicity space. This is the order convention for Theorem 5.1. Choosing the opposite extension negates the coefficient.

Use bipartitions of $d^2-1$ for weights $2,1,\ldots,1$ with the first color trivial at the fold. Their ordinary step-one beta sets $X,Y$ have lengths $M+1,M-1$. After simultaneous shifts look for $M=d$ with $X,Y$ disjoint and union $\{0,\ldots,2d-1\}$. If such a representative is impossible the coefficient is zero. Otherwise

$$
\langle \rho_E|_D,\Gamma_d\rangle
=2^{1-d}(-1)^{\sum_{y\in Y}y-\binom{d-1}{2}} .
$$

These beta sets differ from the step-four Springer symbols used to evaluate the geometric traces. Theorem 5.1 tests the flag part of one column of Theorem 7.1. In particular “nonprincipal Springer series” and “outside the principal Harish-Chandra series” are different conditions.

| $d$ | flag coefficients of nonzero magnitude | magnitude | squared norm on flags | squared norm left |
| --- | --- | --- | --- | --- |
| 3 | 15 | $1/4$ | $15/16$ | $1/16$ |
| 5 | 210 | $1/16$ | $105/128$ | $23/128$ |
| 7 | 3003 | $1/64$ | $3003/4096$ | $1093/4096$ |

For comparison the [split source](../outer-cuspidal-frobenius.md) has flag projection of squared norm $10/16$ at $d=3$. Use its own graph intertwiner. Switching Witt form by the class translation alone would preserve every geometric Green trace on translated unipotents, yet would give no rule for changing the ordinary flag projection.

## Adding nonidentity dual primaries

Use Theorem 8.1 for an ordinary Jordan row. For each dual primary $i$ other than one, take length $h_i$ on reciprocal pairs, return sign $e_i$, partition $\lambda_i$ of $m_i$ with $(m_i)$ trivial and determinant character $\xi_i$ of the cyclic group of order $q^{h_i}-e_i$. Require a full orbit of size $2h_i$ under Frobenius and inversion, disjoint from all the others. Keep the same torus duality for the characters and all evaluations. The residual rank and bit on the **dual** side are

$
 b_0=n-\sum_i h_i m_i,\qquad
 \eta=\epsilon+\sum_{i:e_i=-1}m_i\bmod 2 .
$

The paper writes $b$ for $b_0$ in §8. This bit $\eta$ is independent of the element-side calculation of $\epsilon_1$. If $b_0=0$, or the residual unipotent symbol is degenerate, the connected rows are exchanged and the induced value is zero outside the connected group. Otherwise use the matrix above on the residual symbol $A$ at rank $b_0$ and bit $\eta$.

Set $r_i=m_i$ on a linear return and $r_i=\lfloor m_i/2\rfloor$ on a unitary return. The connected induction sign is $s_L=(-1)^{n-\epsilon-(b_0-\eta)-\sum_i r_i}$. For each $\rho_i\vdash m_i$ use

$
 a_i(\rho_i)=\chi^{\lambda_i}(\rho_i)
 \begin{cases}
 1 & e_i=+1,\\
 (-1)^{\lfloor m_i/2\rfloor+\sum_j\binom{\lambda_{ij}}2} & e_i=-1 .
 \end{cases}
$

For every part $k$ of $\rho_i$ append $(h_i k,e_i^k)$ to a list $w$, retaining its provenance. For a column $C$ of height $d$ take $v$ of signed size $b_0-d^2$. Apply the mixed placement rule to $w\sqcup v$ with all cycles distinguished. For each cycle of $w$ with first eigenvalue $z$ multiply the contribution by

$
 \xi_i\left(\prod_{\ell=0}^{k-1} z^{(e_i q^{h_i})^\ell}\right).
$

This is one if the cycle stays at one. Sum **over starts** for the others. Cycles of $v$ have trivial phase. Write $\mathcal K^\epsilon_{d,w\sqcup v}[\theta]$ for this weighted sum, including the placement sign. The ordered result is

$
 s_L\sum_C D_{A,C}^\eta
 \sum_{[v]}\frac{\chi_C(v)}{z_B(v)}
 \sum_{(\rho_i)}\left(\prod_i\frac{a_i(\rho_i)}{z_{\rho_i}}\right)
 \delta_d^{\nu(w)}\mathcal K^\epsilon_{d,w\sqcup v}[\theta].
$

Here $\chi_C$ is the signed group character of the bipartition and the two denominators are the signed and symmetric group centralizer orders. Both orders are one for the empty type. Keep the **induction** sign $\delta_d^{\nu(w)}$ even if all added cycles stay at one. It combines with $\delta_d^\eta$ in $D$ to give $\delta_d^\epsilon$. The factor $(-1)^\eta$ in $D$ stays as written. The **placement** sign is still $\delta_d$ to the number of negative cycles leaving the one-space anywhere in $w\sqcup v$.

The proof first separates torus points over a sufficiently large extension. Schur products then descend the ordinary trace up to a single sign. The common nonzero torus projection fixes that sign. At the given $q$ there is no separation test or lower bound on field size. This argument identifies the sum for the ordinary extension. It does not require parabolic independence of every disconnected induction with arbitrary input.

### Individual higher induction with nontrivial cycles

Corollary 8.2 recovers each individual term by inverting the type A, ordinary extension and signed character matrices. For each added cycle of length $j$ and sign $e$, require a nontrivial character of order $t$. Find the smallest $h>0$ with $q^h\equiv e_0\bmod t$ for $e_0\in\{1,-1\}$. Set $k=j/h$. The signed norm above has exponent of absolute value $(q^j-e)/(q^h-e_0)$. Recover the unique character of the smaller cyclic group whose pullback gives that phase. Use a common orbit representative for repeated dual orbits.

Use the parabolic induced in stages through the corresponding dual centralizer. At the given field size one then has

$
 R_w(\theta\boxtimes\mathcal K^\eta_{d,v})
  = \delta_d^{\nu(w)}\mathcal K^\epsilon_{d,w\sqcup v}[\theta] .
$

This includes repeated nontrivial dual primaries. The residual list $v$ has trivial phases. The individual assertion does not cover an extra trivial-character cycle in $w$ outside that residual list. No such cycle is needed in the ordinary formula.

### Fixtures from §9

In CTblLib 1.3.9 the indices below start at one. The second row adds an order-three unitary singleton to the first. The last two entries in each line are mixed-class checks after selecting the extension by degree and symmetry value.

| Table | Degree | Row | Columns | Values |
| --- | --- | --- | --- | --- |
| O8+(2).2 | 28 | 3 | 41, 48, 64 | 14, 2, −1 |
| O10-(2).2 | 5236 | 17 | 94, 106, 146 | −1190, −56, 1 |

The shared order-three primary in the second example gives $-56=-14-42$ from the two placements. For an independent symbolic sign test at higher defect, adjoin the same unitary singleton to the height-three nonsplit source row at rank nine. In split rank ten at $q=2$, the **defect-three contribution alone** gives $64\widehat\eta_0(b)$ on the mixed source in Example 4.3 and $-256$ on its first unmarked unipotent support. The two table tests concern defect one. Neither table checks the rank-ten value.

## Connected twisted D

The [type D provider](../../src/unipotent/type-d/TypeDProvider.ts) has a separate characteristic-two guard on order-two twisted ICC. The connected ordinary calculation can use direct columns independently of this guard. In the connected problem use the smallest active size for the nonsplit origin on stable supports, with Shoji's Frobenius structures. In the principal series use the preferred extension on the odd signed coset of $W(D_n)$ with the least unpaired entry in the second row. Higher even defects $m>0$ have identity Frobenius on $W(B_{n-m^2})$. The outer translation by $\lambda$ has no role here.

For the connected unshifted kernel $M=X L X^{\mathsf t}$ in §10, with $D_b$ the diagonal of $q^{\dim\mathcal B_u}$, the transition with local-system rows is $P=X^{\mathsf t}D_b^{-1}$ and the normalized pairing is $P^{\mathsf t}L P=D_b^{-1}M D_b^{-1}$. The additional $(-1)^{m/2-1}q^{m^2/2}$ belongs to the conversion of $X$ to the ordered connected almost characters only. At the sources $n=4,16$ one gets $P=1$, normalized pairings $q^8,q^{200}$ and unmarked ordered almost values $q^2,-q^{20}$.

For comparison, in the Chevie.jl source examined at the [documented pin](../coverage.md) `a0a6890387c924be4e12cf6857c9ede87456be10`, the 2D class provider in `src/tbl/weyl2d.jl` copies type D data and returns that copy at characteristic two. In `src/Ucl.jl`, `ICCTable` uses the graded Weyl pairing and block factorization, while `UnipotentValues` explicitly rejects characteristic two in order-two twisted D of rank at least four. The GAP3 CHEVIE 2D class entry in `pkg/chevie/tbl/weyl2d.g` also begins from the connected D class data. These entries concern the connected calculation. They supply no check of the outer component signs. No Julia runtime comparison or change to the ICC guard accompanies this note.
