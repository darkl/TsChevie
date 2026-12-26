# Characteristic-two outer values in both Witt forms

[Proofs and checks](../../papers/even/outer.pdf) · [TeX](../../papers/even/outer.tex) · [Split calculations and connected conventions](../../manuscript/values.pdf)

The results below are mathematical specifications. The references to source files describe how to use their input conventions. No change in runtime coverage is implied.

| Quantity | What can be evaluated for every $q=2^f$, $f\ge1$ | Note |
| --- | --- | --- |
| Raw outer torus trace | Either form, any signed torus and permitted torus character, all marked unipotent and mixed classes | Theorem 2.1, Corollary 2.2 |
| Higher geometric trace | All odd defects with constant free torus system, including the sign from the normalization of the relative group action | Theorem 3.1, Proposition 4.1, Theorem 4.2 |
| Ordinary scalar products | At nonsplit source rank, every rational flag constituent against that one source column | Theorem 5.1 |
| Connected twisted type D | Relative intersection cohomology normalization and its conversion to the ordered almost characters | §7 |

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

Section 6 gives matrices and a direct invariant-subspace count for the first two columns. The negative column at two was checked against both `O12+(2).2` and `O12-(2).2` in CTblLib after alignment by the positive column. The latter tables use an extension positive at a symmetry for this check, requiring the sign $(-1)^5$ on the negative column.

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

## Which ordinary coefficients are determined

For $n=d^2$, $d\ge3$ odd and nonsplit ambient form, use the permutation on rational Borels. On each rational Hecke isotypic summand the graph symmetry acts as identity on the Hecke factor and by the specified extension $\rho_E$ on its multiplicity space. This is the order convention for Theorem 5.1. Choosing the opposite extension negates the coefficient.

Use bipartitions of $d^2-1$ for weights $2,1,\ldots,1$ with the first color trivial at the fold. Their ordinary step-one beta sets $X,Y$ have lengths $M+1,M-1$. After simultaneous shifts look for $M=d$ with $X,Y$ disjoint and union $\{0,\ldots,2d-1\}$. If such a representative is impossible the coefficient is zero. Otherwise

$$
\langle \rho_E|_D,\Gamma_d\rangle
=2^{1-d}(-1)^{\sum_{y\in Y}y-\binom{d-1}{2}} .
$$

These beta sets differ from the step-four Springer symbols used to evaluate the geometric traces. The result is one **column** of ordinary scalar products. In particular “nonprincipal Springer series” and “outside the principal Harish-Chandra series” are different conditions.

| $d$ | flag coefficients of nonzero magnitude | magnitude | squared norm on flags | squared norm left |
| --- | --- | --- | --- | --- |
| 3 | 15 | $1/4$ | $15/16$ | $1/16$ |
| 5 | 210 | $1/16$ | $105/128$ | $23/128$ |
| 7 | 3003 | $1/64$ | $3003/4096$ | $1093/4096$ |

For comparison the [split source](../outer-cuspidal-frobenius.md) has flag projection of squared norm $10/16$ at $d=3$. Use its own graph intertwiner. Switching Witt form by the class translation alone would preserve every geometric Green trace on translated unipotents, yet would give no rule for changing the ordinary flag projection.

The missing data are the coefficients at extensions outside the flag representation in both forms, the remaining comparison columns in positive relative rank, and a comparison for the higher inductions with nontrivial returning linear characters. In particular the residual norm does not specify an ordinary row or an extension sign. There is no assumption of an external numbering of extensions or rational classes.

## Connected twisted D

The [type D provider](../../src/unipotent/type-d/TypeDProvider.ts) has a separate characteristic-two guard on order-two twisted ICC. The connected ordinary calculation can use direct columns independently of this guard. In the connected problem use the smallest active size for the nonsplit origin on stable supports, with Shoji's Frobenius structures. In the principal series use the preferred extension on the odd signed coset of $W(D_n)$ with the least unpaired entry in the second row. Higher even defects $m>0$ have identity Frobenius on $W(B_{n-m^2})$. The outer translation by $\lambda$ has no role here.

For the connected unshifted kernel $M=X L X^{\mathsf t}$ in §7, with $D_b$ the diagonal of $q^{\dim\mathcal B_u}$, the transition with local-system rows is $P=X^{\mathsf t}D_b^{-1}$ and the normalized pairing is $P^{\mathsf t}L P=D_b^{-1}M D_b^{-1}$. The additional $(-1)^{m/2-1}q^{m^2/2}$ belongs to the conversion of $X$ to the ordered connected almost characters only. At the sources $n=4,16$ one gets $P=1$, normalized pairings $q^8,q^{200}$ and unmarked ordered almost values $q^2,-q^{20}$.

For comparison, in the Chevie.jl source examined at the [documented pin](../coverage.md) `a0a6890`, the 2D class provider in `src/tbl/weyl2d.jl` copies type D data and returns that copy at characteristic two. In `src/Ucl.jl`, `ICCTable` uses the graded Weyl pairing and block factorization, while `UnipotentValues` explicitly rejects characteristic two in order-two twisted D of rank at least four. The GAP3 CHEVIE 2D class entry in `pkg/chevie/tbl/weyl2d.g` also begins from the connected D class data. These entries concern the connected calculation. They supply no check of the outer component signs. No Julia runtime comparison or change to the ICC guard accompanies this note.
