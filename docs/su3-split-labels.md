# Marked labels for a cubic SU₃ series

This audit compares the existing ordered SU/PSU evaluator with a specified
Gelfand–Graev convention for every prime power $q\equiv-1\pmod3$.
It checks the norm-one determinant transport, a marked Hermitian
origin and the exact symbolic values. No production labels change.
The intrinsic Gelfand–Graev correspondence below is fixed. Numerical
table row names remain unassigned where the source does not specify
the required Hermitian class origin.

## Sources and series

Use GU for the full Hermitian isometry group, with determinant group

$$
 K=\ker(N_{q^2/q})=\langle\gamma\rangle,\qquad |K|=q+1.
$$

Pair this **supplied** generator with a cubic character
$\alpha(\gamma)=\zeta=\exp(2\pi i/3)$. The GU₃ row has three degree-one
dual factors $(1,\alpha,\alpha^2)$, each with partition $(1)$.
Its restriction has three SU constituents. The dual label is the
image of $\operatorname{diag}(1,\zeta,\zeta^2)$ in PGU₃.
This is the norm-one toral series, whose GU Deligne–Lusztig sign is $-1$.

The published inputs are:

- [Bonnafé, arXiv:math/0504078v1, (14.2)–(14.3), Corollary 15.11,
  Proposition 15.13 and Corollary 15.14(b)](https://arxiv.org/pdf/math/0504078v1).
  These define the regular Gelfand–Graev labels and their inverse
  diagonal transport. Only the finite-group statements in sections
  14–15 are used for this label comparison.
- [Simpson–Frame, Table 1b, p. 488](https://doi.org/10.4153/CJM-1973-049-7),
  column $\chi_{st'}^{(u)}$, $u=0,1,2$, with $\delta=-1$,
  $s=q-1$ and $t'=(q^2-q+1)/3$. The degree and subregular entries
  are literal symbolic inputs. The regular entry gives the abstract
  high/low pattern, subject to a marked class origin.
  Their notation SU$(3,q^2)$ denotes the group written SU₃$(q)$ here.
- [Hoyer–Nebe, section 3](https://www.math.rwth-aachen.de/~Gabriele.Nebe/papers/ODSL3SU3.pdf)
  explicitly chooses the all-one antidiagonal Hermitian form.
  The isometry to the calculator's alternating frame is verified below.

The frame translation, elementary finite-field sum and comparison to
the API convention are deductions. No claim of priority is intended.
The fixture records the Simpson–Frame PDF hash used to inspect the table.

## Norm-one determinant and Gelfand–Graev ordering

Use the Hermitian form $H_A=\operatorname{antidiag}(1,-1,1)$ over
$\mathbb F_{q^2}$. Its upper unipotent group consists of

$$
 u_A(a,b)=
 \begin{pmatrix}1&a&b\\0&1&a^q\\0&0&1\end{pmatrix},
 \qquad b+b^q=a^{q+1}.
$$

Let $\psi(x)=\exp(2\pi i\operatorname{Tr}_{q/p}(x)/p)$ and set

$$
 \Psi(u_A(a,b))=\psi(\operatorname{Tr}_{q^2/q}(a)),\qquad
 D_t=\operatorname{diag}(1,\gamma^t,1).
$$

This diagonal matrix is a rational unitary isometry and has determinant
$\gamma^t$. Consequently Bonnafé's inverse conjugation is precisely

$$
 \Psi_t(u)=\Psi(D_t^{-1}uD_t)
          =\psi(\operatorname{Tr}_{q^2/q}(\gamma^t a)).
 \tag{1}
$$

Let $z_t=\sigma_G^{T_0}(D_t)$ in Bonnafé's quotient
$\widetilde T_0^F/(T_0^F Z(\widetilde G)^F)\simeq K/K^3$.
Then the correspondence in this **marked** frame is

$$
 \text{API index }t
 \quad\longleftrightarrow\quad
 \chi_{s,\widehat\omega_s^0(z_t)},\qquad t=0,1,2.       \tag{2}
$$

Here $\widehat\omega_s^0$ is exactly the map in Corollary 15.14.
Equation (2) assigns intrinsic published labels, without assigning
numerical CTblLib rows or the uncalibrated superscript u of Table 1b.

**Proof of the order.** Normalize the GU intertwiner on the
multiplicity-one $\Psi$ line by $A=1$, with

$$
 A\rho(x)=\alpha(\det x)\rho(x)A.
$$

If v lies on that line, $\rho(D_t)v$ has U-character $\Psi_t$ and
A-eigenvalue $\zeta^t$. Bonnafé's Corollary 15.14(b) identifies the
unique row of this packet in $\operatorname{Ind}_U^{\mathrm{SU}}\Psi_t$
as the right side of (2). Thus its API index is t.
This regular dual label lies in no proper rational Levi: the paired
eigenvalues of such a Levi would coincide if both were norm one.
Corollary 15.12 therefore makes the packet cuspidal. Its regular and
semisimple rows coincide. The GU sign $-1$ is also its Alvis–Curtis sign, so specifying
the dual Gelfand–Graev origin in the trace guide gives the same row.
This uses no large-field character-sheaf comparison.

The positive power in (1) comes from the **middle** diagonal entry.
It must be computed in this unitary frame rather than copied from the
split SL first-coordinate transport. Exact matrix tests distinguish
forward and inverse conjugation by their additive phases.

## The Hermitian class origin

Fix $c+c^q=1$, let X be the upper shift and use

$$
 J=(1+cX)(1-c^qX)^{-1}=I+X+c^qX^2.
$$

This is the [unitary cut origin](unitary-clifford-traces.md#a-determinant-mark-for-the-class)
at partition $(3)$. Write $J_t=D_tJD_t^{-1}$ and give it determinant
mark t in $K/K^3$. More generally $u_A(a,b)$ with $a\ne0$ has mark

$$
 \alpha(a^{1-q}).                                      \tag{3}
$$

Indeed $P=\operatorname{diag}(a,1,a^{-q})$ is an isometry of $H_A$,
has determinant $a^{1-q}$ and conjugates J to a regular element with
simple coordinate a. The remaining b can be changed by conjugation in
the upper unipotent group, of determinant one. The determinant image
of the regular centralizer is $K^3$, so (3) gives its rational class.
For $J_t$, $a=\gamma^{-t}$ and $a^{1-q}=\gamma^{-2t}$.
Since $-2t\equiv t\pmod3$, this agrees with mark t.

In the all-one antidiagonal form $H_0$, the regular representative is

$$
 u_0(1,b_0)=\begin{pmatrix}1&1&b_0\\0&1&-1\\0&0&1\end{pmatrix},
 \qquad b_0+b_0^q=-1.
$$

Choose $\lambda^{q+1}=-1$ and $C=\lambda\operatorname{diag}(1,1,-1)$.
Direct multiplication gives

$$
 C^*H_0C=H_A,\qquad C^{-1}u_0(1,b_0)C=J
 \quad\text{for }c=-b_0^q.
$$

Similarity by C leaves the first simple coordinate and the determinant
of every conjugating matrix unchanged. Thus it preserves both (1)
and the marked origin. This calculation includes characteristic two.

## Exact values and independent checks

On regular unipotents the two nonidentity Clifford traces have origin
value $+q$. The paired simple-root normalization gives the finite sum

$$
 S_i=\sum_{a\in\mathbb F_{q^2}^{\times}}
       \alpha(a^{1-q})^i\,
       \psi(\operatorname{Tr}_{q^2/q}(a)),\qquad i=1,2.
$$

Here is a direct evaluation. Multiplying a by a nonzero base-field scalar
does not change its multiplicative weight. The weights sum to zero over
the $q+1$ base-field lines, since they form a nontrivial character of
$\mathbb F_{q^2}^{\times}/\mathbb F_q^{\times}$.
The unique trace-zero line has $a^{1-q}=-1$, of cubic weight one.
Its additive sum is $q-1$. Each other line has additive sum $-1$.
Therefore $S_i=q$. Replacing $\psi$ by its inverse has the same result.
The retained formal factor $\alpha(-1)$ is always one, because its
order divides both two and three. There is no quadratic Gauss-root
choice in this comparison.

The ordinary GU regular value is $-1$. The marked Fourier formula is

$$
 \chi_j(J_t)
  =\frac{-1+q(\zeta^{t-j}+\zeta^{2(t-j)})}{3}
  =q[\,j=t\,]-\frac{q+1}{3}.                          \tag{4}
$$

Thus the marked origin has values
$((2q-1)/3,-(q+1)/3,-(q+1)/3)$.
Simpson–Frame's published degree is
$(q^3-2q^2+2q-1)/3$ and its subregular value is $(2q-1)/3$.

An independent consistency check computes the Whittaker multiplicities.
The inverse-$\Psi$ weights on U are one at the identity, $q-1$ on
the subregular set ($a=0,b\ne0$), and $-q$ on the regular set.
Fourier expansion of the indicator (3) and $S_1=S_2=q$ give the
regular contribution $q(1+c_jq^2)/3$, where $c_0=2$ and
$c_1=c_2=-1$. Hence

$$
 \langle\chi_j|_U,\Psi\rangle
 =\frac{(q^3-2q^2+2q-1)+(q-1)(2q-1)+q(1+c_jq^2)}
        {3q^3}
 =\frac{1+c_j}{3}.
$$

This is $(1,0,0)$ in the marked frame. The calculation uses published
degree/subregular entries and the independently evaluated finite sum;
it does not identify an unmarked table superscript.

All three constituents descend to PSU. Their common GU central
character is $1\alpha\alpha^2=1$; a central SU scalar therefore acts
trivially on every constituent. Relifting a PSU class changes no
unipotent determinant mark. In other packets central descent must be
tested separately, even when the self-twist group also has order three.

The new exact tests inspect polynomial coefficients and formal argument
trees through the public API before choosing q. They also check (1)–(3)
on matrices over q=2,5,8, evaluate both S_i at q=2,5,8,11 using the
absolute trace to the prime field, and check all nine ordered PSU
values and central scalar relifts at those four field sizes. A one-orbit cubic SU packet with
nontrivial central character is a negative PSU descent control.
These finite checks supplement the argument, rather than proving its
all-q scope. The [runnable public example](type-a-character-values.md#an-ordered-supsu-value)
uses this same row and class convention.

## Remaining external naming

Table 1a and section 2 of Simpson–Frame use GL Jordan canonical forms
to index unitary classes. Such a form fixes the GU unipotent class,
but does not specify an isometry into $H_0$ or $H_A$ with determinant
in a fixed coset of $K^3$. The three matrices $J_t$ above already
illustrate the issue: they have the same GL Jordan form and distinct
SU determinant marks.

Accordingly this audit does **not** assign even the printed origin
$C_3^{(0,0)}$ to J without that extra calibration. A marked unitary
representative of each $C_3^{(0,\ell)}$, or its conjugating-isometry
determinant relative to J, would fix the missing origin and its cyclic
orientation. The abstract high/low entries alone do not do so.
There is no inferred permutation of printed u=0,1,2, and no named
ATLAS row/column match. This is a source-to-label gap; it is not a
missing polynomial value or a proposed change to the evaluator.
