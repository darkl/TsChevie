# Exceptional slots and half-spin transport

The proofs are in Sections 19–23 of the article `manuscript/values.pdf` in the source tree.
The following rules extend the
[ordered cuspidal inputs](elliptic-induction.md). All use odd $q$
with no lower bound, including characteristic three. The group
and the dual torus are marked, with ordinary orthogonal Frobenius
in type D. A difference $\Delta$ determines the signed convolution
$\Delta(x)\overline{\Delta(y)}$ of (16.2). When the actual
pair sum $S$ is available, the ordered rows are $(S\pm\Delta)/2$.

## Choosing a formula

Start with the similitude slots $\{x,\mu/x\}$ above a rational
adjoint dual point. Keep the common embedding, central lift and
partitions. A pair of **exchanged slots** consists of two
distinct slots interchanged by negation. Every such pair in
the rules below must have matching partitions, constant on
the Frobenius orbit.

| Centralizer data                                                                                       | Scope and output                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No $x^2=\mu$. Negation is present in the dual Weyl group.                                              | Theorem 19.1 gives both rows if the partition on the slot $x^2=-\mu$ has minimal 2-core. This includes an absent slot. [Theorem 25.1](staircase-cores.md) covers every larger core. In Spin of type D require even rank.                                                                                                    |
| Type B, nonsquare $\mu$, two spaces of dimension $2r$ at $c,-c$, $c^2=\mu$. All other slots exchanged. | Theorem 20.1 gives the complete signed difference for every defect-one label on the $\mathrm{Sp}_{2r}(q^2)$ return, including nonuniform labels. The [ordinary formula](ordinary-sources.md) of Theorem 22.6 gives the full pair sum at every defect. [Section 24](relative-signs.md) gives every higher-defect difference. |
| Split half-spin in dimension $2n$ with even $n\ge4$.                                                   | Theorem 21.1 applies on both cosets of the rational spin image, for every semisimple and regular row of §17 and for the entire stated domain of §19 with the quotient lattice test.                                                                                                                                         |

In both first cases the geometric and rational component groups
have order two. Write $a$ for the nonidentity component,
$C$ for the connected dual centralizer and $W$ for its Weyl
group. The difference is

$$
 \Delta=\epsilon_G\epsilon_C
   \operatorname{Avg}_{w\in W^a}
     \varphi_{\alpha,\beta}(b(w))
     \prod_i \chi^{\nu_i}(r_i(w))\,P_{a,w}.
$$

Use the normalized term (17.3) of the article. This includes
the full geometric regular-class correction, the same pinned
Gelfand–Graev choices throughout, and the same $\theta$ on
all transported central points. Conjugation by a nonsquare
spinor element exchanges the rows. Multiplication by the
kernel sign $z$ scales them by $\kappa(\mu)$.

- For each orbit of exchanged slots $i$ use the symmetric-group
  character of its common partition $\nu_i$ on the actual
  permutation $r_i(w)$ of the matched multiplicity indices on
  return under $wF^*$. Include any reversal for a dual return.
- For $x^2=-\mu$ write the multiplicity $m=2k+l$ with $l=0,1$.
  Remove rim dominoes to test that the 2-core has size $l$.
  For even padding length $N$, split the beta numbers
  $\lambda_j+N-j$ by parity and take integer quotients by two
  on each runner. Read both as beta sets, with parity $l-1$
  modulo two first. These give $\alpha,\beta$. Use $W_k=C_2\wr S_k$
  on the pairs of the reversing permutation of the $m$ slots.
  Here $b(w)$ is the coordinate of $w$ **before** the based
  Frobenius. The ordinary pair sum instead uses the actual
  permutations of the connected centralizer, including reversal
  on unitary return. Use the trivial factor at $k=0$.
- At the exchanged symplectic spaces, take $\alpha,\beta$ from
  the longer and shorter rows of the defect-one symbol. Use
  the diagonal signed permutation $b(w)$ on the two factors.
  Its **square** enters the ordinary torus pairing over $q^2$.
  This square is essential in the parity argument and does
  not replace $b(w)$ in the difference.
- In either case use the signed permutation character
  $\varphi_{\alpha,\beta}$ with positive colour on $\alpha$.
  For the semisimple row this order begins with $\rho_1$
  of Theorem 17.4. The order of a separate determinant
  construction can be aligned by one nonzero difference.

The proof that the Fourier vectors are individual differences
uses integer induction, parity, the exact norms and the
one-box branching graph. Larger 2-cores in the first case
and larger defects in the second are orthogonal to the
entire specified image. Their additional inducing data are given by [Section 25](staircase-cores.md) and [Section 24](relative-signs.md), respectively.

## Ordinary input at exchanged symplectic spaces

For the unipotent label $U$ write $U_{\rm tor}$ for its
uniform projection. The missing term in each individual row
is the same $E/2$, with

$$
        E=S-S_{\rm tor},\qquad
        \lVert E\rVert^2=2(1-\lVert U_{\rm tor}\rVert^2).
$$

For a family with $2h+1$ singles the projected norm squared is
$\binom{2h+1}{h}/4^h$. For example at rank two three
defect-one labels have projected norm squared $3/4$. On
these labels the signed difference is fully specified even
though $E$ is nonzero.

Proposition 20.2 reduces the ordinary calculation to a set of sources.
In the symbol basis form the signed matrices for adjoining one
positive or negative $d$-cycle, by adding a hook or cohook.
Take the joint kernel of the transposes from the current rank.
It is zero except in ranks $h(h+1)$, where it is a line.
Choose a unit vector $N_h$ there. Its sign must be the same
on the symbol and class-function sides. Products of cycle
additions on these vectors are orthogonal with the explicit
norms of §20.5. Thus the ordinary coefficient input is one
class function per such positive rank, the inverse Jordan
image of $N_h$ in standard general spin. The rank-zero
input is the ordinary torus term.

The [ordinary source formula](ordinary-sources.md) fixes this
line by the alternating staircase trace, including its scalar
by a congruence. On mixed classes the induction uses the shifted
generalized Green row on the positive space, with the ordinary
Green rows on the other factors. This gives the whole pair
sum also for nonuniform labels. Section 23 computes the signed
cuspidal difference in the pure series. [Section 24](relative-signs.md)
allows all higher defects and additional exchanged slots.
Separately rational exceptional spaces and combinations of both
exceptional slot types outside §17 require further input. In the
pure orthogonal case [Section 26](orthogonal-graph-pairs.md)
gives the rational pair test and projects a single signed Fourier
sum onto the two differences when the multiplier is square and
there are four members. [Sections 27 and 28](graph-values.md)
evaluate this sum at every defect and recover both relative
fork differences in that square-multiplier series.

## Half-spin on the other coset

Let $f:\widehat{\mathbf G}\to\mathbf G$ be the quotient of
split spin by the chosen central volume $\langle v\rangle$.
Use the character lattice $X_\eta$ of the quotient and
the paired cocharacter lattice for all torus evaluations.
Keep the rational dual lift modulo $X_\eta$. For §19 the
negating word must satisfy (21.1) in addition to preserving
the labels. If it does not survive then the uniform formula
already gives one character in this case.

For a rational class $su$ of the quotient take a geometric
lift $\widehat s$, the unique unipotent lift $\widehat u$
and the obstruction bit $F(\widehat s)=v^e\widehat s$.
The following rule applies to the ordinary tori as well as
to the signed terms in the theorem.

1. In the covering torus take the **distinct** points $t$
   in the geometric Weyl orbit of $\widehat s$ that are
   central in the lifted Levi and satisfy $F(t)=v^e t$.
2. Take any rational spin transporter $h_t$ from $t$ to
   $\widehat s$. It exists by connectedness of the covering
   centralizer. If $t,vt$ both occur keep both. These
   represent the distinct connected-centralizer transporter
   orbits downstairs.
3. Multiply the transported unipotent induction in
   $C_{\widehat{\mathbf G}}(\widehat s)^F$ by $\theta(f(t))$.
   The torus character is the quotient one even when $t$
   has no rational spin representative. For the nonidentity
   component pull the regular trace back to the spin Levi
   of two-blocks and use (17.7) and (17.9).
4. In the vector factorization use $\alpha\mapsto(-1)^e\alpha^q$
   on eigenvalues. At $e=1$ the two fixed spaces form a
   single cycle with return field of size $q^2$. Retain
   the induced end node and orientation on the return.
5. Sum these terms as in (21.2). For the nonidentity component
   normalize at the usual regular unipotent with $e=0$.
   Replacing $\widehat s$ by $v\widehat s$ reindexes the
   same sum.

For every larger staircase core in the pure self-opposite
series, [Section 29](halfspin-cores.md) gives the residual
half-spin trace and a finite sign test on the other coset.

## Exact checks

The following use the one-based numbering of T. Breuer's
[GAP Character Table Library](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/)
1.3.9. Section 20.6 derives these tests.

- In <code>2.O8+(3)</code>, at any of columns 112, 114, 116,
  118 cubed, the five degree pairs $560,21840,50400,196560,408240$
  have absolute differences $27,0,81,243,0$, respectively.
  This distinguishes the two nontrivial linear characters
  other than determinant in the signed permutation group.
- In the same table the $80$ projective classes with two
  preimages give the faithful sector. With one lift each
  and weights the reciprocals of the projective centralizer
  orders the full $80$ by $80$ Gram matrix is the identity.
  For $t$ constituents the residuals after removing their
  average have Gram entries $\delta_{ij}-1/t$. This test is
  independent of absolute triality labels.
- In <code>2.O9(3)</code>, at either column 13 or 15 the
  pairs of degrees $2912,1310400,1074528,19105632$ have
  absolute differences $243,7290,2187,19683$. At the repeated
  degree the result holds for both pairs.
- The symbol matrices at ranks 1 through 6 have dimensions
  $2,6,12,25,46,86$ and joint removal nullities
  $0,1,0,0,0,1$. The doubled-cycle identity (20.1)
  applies to both hooks and cohooks.
- For (21.3) take $m=2,q=11$ or $m=3,q=19$. Use logarithms
  $(2i-1)/(2(q-1))$ for $a_i$, $1\le i\le m$.
  The orbit calculation gives respectively 8 and 48
  central points with $e=1$, each with torus value one.
  The absolute difference is $q^{m/2}\varphi_{\alpha,\beta}(1)$.
