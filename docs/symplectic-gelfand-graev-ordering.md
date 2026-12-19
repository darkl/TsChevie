# Gelfand–Graev ordering of symplectic cuspidal pairs

The ordinary evaluator uses ordered Waldspurger symbols. Its higher-rank
cuspidal pairs still need a comparison with independently pinned generalized
Gelfand–Graev characters (GGGRs). This note specifies that comparison at Sp₈,
including the additive character and rational orbit. No external row is
assigned and no character formula is changed here.

## A fixed comparison datum

Let $q=p^f$ be odd and fix the complex embedding

$$
 \psi_p(x)=\exp(2\pi i x/p),\qquad
 \psi_q=\psi_p\circ\operatorname{Tr}_{\mathbb F_q/\mathbb F_p}.
$$

Use the alternating form $B$, the Cayley isomorphism
$c(u)=(u-1)(u+1)^{-1}$ and $\kappa(X,Y)=\operatorname{Tr}(XY)$.
Use the opposition-free GGGR of
[Brunat–Dudas–Taylor, v2, §6.2 and Definition 6.6](https://arxiv.org/html/1910.08830v2#S6.SS2).
Thus, for $e=c(u)$ and an associated Dynkin cocharacter $\lambda$, the
linear character on $U(\lambda,-2)$ is

$$
 \eta_e(v)=\psi_q\bigl(\operatorname{Tr}(e\,c(v))\bigr).
$$

For an even grading, $\mathfrak g(\lambda,-1)=0$ and
$\Gamma_e=\operatorname{Ind}_{U(\lambda,-2)^F}^{G^F}\eta_e$.
The paragraph after Definition 6.6 explains how the older opposition
convention can permute rational classes. Its indexing requires an explicit
transport before comparing individual characters.

There are two other scalar choices to retain.

- Rescaling $\psi_q$ by $a$ replaces $e$ by $ae$ in this definition.
- The multiplicity form from $u-1$ differs from the Cayley multiplicity
  form. On a chain of length $d$, put
  $b_d(v,w)=B(e^{d-1}v,w)$. Its $u-1$ analogue is $2^{d-1}b_d$ on the
  primitive quotient. For even $d$ and multiplicity $r_d$, their determinant
  square classes differ by $\eta_q(2)^{r_d}$, where $\eta_q$ is quadratic.

For the second assertion, $u=(1+e)(1-e)^{-1}$ gives
$u-1=2e(1-e)^{-1}$. Its $(d-1)$st power has leading term
$2^{d-1}e^{d-1}$; all higher terms vanish on the primitive quotient.
Taking determinants proves the square-class assertion.

These Cayley forms have no additional $(-1)^{d/2-1}$ factor. The primitive
forms in Waldspurger's convention include that factor; see the
[split IC conversion](symplectic-character-formulas.md#the-local-calculation).

## What the published selector establishes

[Taylor, arXiv:1612.03138v1, Lemma 14.3, Proposition 14.4 and Theorem 14.6](https://arxiv.org/pdf/1612.03138v1#page=24)
give the cuspidal family, its wave front and the multiplicity-one existence
argument. They do not assign an ordered Waldspurger symbol to its selected
constituent.

[Arote–Mishra, arXiv:2605.03036v3, Proposition 16.1, Lemma 16.3 and §17.3](https://arxiv.org/html/2605.03036v3#S17.SS3)
specify an origin inside the supporting rational fibre using Cayley
multiplicity forms. Their standing characteristic hypothesis is $p\ge5$.
The least even size of odd multiplicity supplies the square-determinant
mark. This presupposes the supporting fibre. The text explicitly leaves
comparison with a different split-element convention separate. No comparison
with the library's ordered symbols is supplied there.

Consequently the selector's existence, or a pair of matching character
values, does not resolve the ordered comparison below.

## The first higher-rank test

Take $G=\mathrm{Sp}_8(q)$, with dual connected centralizer of type $D_4$,
and the two internal negative symbols

$$
 A=\begin{pmatrix}0&1&2&3\\ &&&\end{pmatrix},\qquad A^t.
$$

The positive symbol has rank zero and there are no further dual primaries.
Taylor's wave-front partition in Proposition 14.4, with $e=0,f=2$ in his
notation, is $(4,2,2)$. The next pure negative cuspidal source, $e=0,f=3$,
is Sp₁₈ with partition $(6,4,4,2,2)$.

For an explicit rational representative let $E_d$ have ones immediately
above the diagonal and let $B_{d,\gamma}$ have anti-diagonal entries
$\gamma(-1)^i$, indexed from $i=0$. Then
$E_d^tB_{d,\gamma}+B_{d,\gamma}E_d=0$ and the primitive Cayley form on the
last basis vector has value $\gamma$. Put

$$
 e=E_4\oplus E_2\oplus E_2,\qquad
 B=B_{4,\gamma_4}\oplus B_{2,\gamma_2}\oplus B_{2,\gamma'_2}.
$$

The rational invariants are the square classes of
$b_4=\gamma_4$ and $\det b_2=\gamma_2\gamma'_2$.
A nonsquare similitude changes the first and preserves the second.
Thus fixing $\gamma_4=1$ chooses one Sp class in each of two GSp fibres;
it does not decide which fibre supports the cuspidal lift. A binary form's
Witt sign is $\eta_q(-\det b_2)$, so it should not be identified with
$\eta_q(\det b_2)$ without the minus sign.

In a symplectic basis the positive weights of $\lambda$ are $(3,1,1,1)$.
All root grades are even. There are $4^2-3=13$ positive roots of nonzero
grade, so $|U(\lambda,-2)^F|=q^{13}$. At the next source the positive
weights are $(5,3,3,3,1,1,1,1,1)$, with $9^2-3-10=68$ such roots.
These counts and the chain-form scalar are tested exactly.

## The remaining identity

For $\delta\in\{1,-1\}$ choose $\gamma_2=1$ and
$\eta_q(\gamma'_2)=\delta$, keeping $\gamma_4=1$. Denote the resulting
nilpotent and datum by $e_\delta,\eta_\delta$, and put
$U=U(\lambda,-2)^F$. Determine the ordered vector

$$
 \left(m_\delta(A),m_\delta(A^t)\right),\qquad
 m_\delta(L)=q^{-13}\sum_{v\in U}
    \psi_q\!\left(-\operatorname{Tr}(e_\delta c(v))\right)\chi_L(v).
$$

This is Frobenius reciprocity, with the conjugate of $\eta_\delta$ in
the inner product. It fixes the additive character, Cayley scalar,
inducing subgroup and class origin explicitly.
After transporting the conventions, the multiplicity-one result gives
one supporting GSp fibre and a unique selected constituent over each of
its two Sp classes. What remains to compare is the supporting $\delta$
and the sign

$$
 m_\delta(A)-m_\delta(A^t)\in\{1,-1\}
$$

on its square-$b_4$ class. The other fibre has both multiplicities zero.
An independent evaluation of this vector, or a theorem translating it
to the ordered symbols, is the required input. Neither diagonal
equivariance nor the common uniform projection determines that sign.
The $p=3$ case additionally needs a comparison valid outside the revised
manuscript's characteristic range.

For a symbolic discriminator, use the marked mixed involution with
positive rank-three label `42(11,11)` and negative rank-one label `2(2)`.
The public evaluator currently returns, in order $A,A^t$,

$$
 -\eta_q(-1)\frac{q^3+q}{4}
       \mp\frac{q\,G_0(q)}2,\qquad
 G_0(q)=\begin{cases}\sqrt q&q\equiv1\pmod4,\\
                         i\sqrt q&q\equiv3\pmod4.
         \end{cases}
$$

The regression checks these ordered coefficients with $q$ formal and
empty theta argument. This is an internal discriminator for the pending
comparison, not an independently identified GGGR row.

## Extension fields distinguish additive conventions

The chosen $G_0(q)$ should not be silently identified with
$\sum_x\psi_q(x^2)$. This can already be checked directly on F₂₅.
Write $x=a+bt$ with $t^2=2$ and $a,b\in\mathbb F_5$. Then
$\operatorname{Tr}(x^2)=2a^2+4b^2$. The five trace values occur with
multiplicities $(1,6,6,6,6)$, so the exact sum is $-5$.
For $\psi_q(tx^2)$ the trace is $8ab$, with multiplicities $(9,4,4,4,4)$,
and the sum is $+5$. In F₉ with the same quadratic model the trace-square
sum is $+3$. These identities are verified in cyclotomic arithmetic.
They establish a convention distinction; they do not determine the
higher cuspidal selector's symbol.

The tests in `symplectic-gelfand-graev-conventions.test.ts` preserve the
ordered Sp₈ target and the independently calculated datum scalars.
No production relabeling or external table-number assignment follows
until the displayed multiplicity vector is established.
