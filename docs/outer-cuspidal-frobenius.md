# Frobenius on the outer orthogonal cuspidal source

Let $q=2^f$ with $f\ge1$. Use split Frobenius $F$ on
$G=\mathrm O_{2n}$, $H=G^\circ=\mathrm{SO}_{2n}$ and the outer
component $D=G-H$. Fix an odd $d\ge3$ and **source rank** $n=d^2$.
The supporting orbit $C$ has one cyclic block of each size
$4i-2$ for $1\le i\le d$. Set

$$
 a=\frac{d(d-1)(d+1)}3,\qquad N=\dim H=n(2n-1),\qquad e=\dim C=N-2a .
$$

Use the all-split representative $u_0$. Write $u_M$ for the twist
marking the blocks with indices $i\in M$, where $|M|$ is even. Put
$Y(u_M)=(-1)^{\sum_{i\in M}i}$ and set $Y=0$ off $C^F$.

**Result.** For the clean cuspidal unipotent character sheaf $A$,
give the stalk in degree $-e$ at $u_0$ Frobenius $q^a$. The common
multiplicity-space multiplier $\xi_A$ of
[Lusztig VII, §35.16 and Proposition 35.18(b)](https://arxiv.org/pdf/math/0412168#page=59)
is **$+1$**. Thus the unit-norm function with the sign of the
geometric Fourier pairing is

$$
 \Gamma_d=(-1)^N\xi_A\chi_{A,\kappa_A}=q^aY.
$$

This is a deduction from the flag count and comparison below. In
particular $\Gamma_3$ on $(10,6,2)$ has ordered values
$(q^8,-q^8,q^8,-q^8)$. There are three useful conventions here.

- The unshifted generalized Green function in
  [III, §15.12(c)](https://arxiv.org/pdf/math/0308126#page=10)
  with Levi $H$ and identity on the source fiber at $u_0$ is $Y$.
  The unit-norm version incorporates $q^a$.
- The alternating trace of the **perverse** complex with the indicated
  stalk is $(-1)^e q^aY=-q^aY$. The sign $(-1)^N$ in
  [X, §44.6(b)](https://arxiv.org/pdf/0807.2618#page=16) cancels it.
- The relative group here is $B_0$. At rank nine the principal
  exponent on this support is $(16-8)/2=4$. The unit-norm cuspidal
  source includes a further $q^4$. The [principal torus Green
  functions](outer-principal-comparison.md) have zero projection
  on this line. The numerical source and the coefficients of
  individual extensions are separate inputs.

Throughout, Roman numerals refer to Lusztig, _Character sheaves on
disconnected groups_. We use characteristic-zero $\ell$-adic coefficients
with $\ell\ne2$ and the trace convention in III, §15.12(a).

## Marks, support and norm

By [II, Theorem 12.9 and §§13.4–13.10](https://arxiv.org/pdf/math/0307268#page=47)
the sizes, in increasing order, give single entries $4(i-1)$ in
separate symbol intervals. The distinguished symbol puts successive
entries in alternating rows. To obtain the one-row symbol of defect
$d$ one switches exactly the even positions, up to switching them
all. The order-preserving dual identification in II, §13.6(b) thus
gives $Y$ on the even-sum component group. Indeed counting odd or
even positions in $M$ gives the same parity.

The [rational marks](outer-orthogonal-traces.md#rational-marks-and-their-proof)
use $V(4i-2)$ at the origin and $V_\alpha(4i-2)$ for a mark, with
$x^2+x+\alpha$ irreducible over the field of evaluation. These
are the two Witt types of the cyclic block by
[Gonshaw–Liebeck–O'Brien, Theorem 3.1 and Lemma 3.3](https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf#page=9).
Use $s_i$ for the generator of size $4i-2$ in the full component
group. The basis for $H$ is $s_i+s_d$ for $i<d$. On an individual block
the cyclic isometry has odd Dickson invariant. Twisting by it
exchanges the two families of maximal singular spaces, giving
the nonsplit block. Thus the product on two blocks realizes the
corresponding two marks and belongs to $H$. These rational generators
show that Frobenius acts trivially on the components, also after
twisting since the component group is abelian.

For $d=3$ the dual bits are $(0,1)$. In the catalog the first bit
is most significant. Marks in the table refer to block sizes.

| Component index | Marked sizes | $Y$  |
| --------------- | ------------ | ---- |
| 0               | none         | $+1$ |
| 1               | $6,10$       | $-1$ |
| 2               | $2,10$       | $+1$ |
| 3               | $2,6$        | $-1$ |

Listing the marked pairs in lexicographic order by size
gives indices $0,3,2,1$. The two exchanged entries both have sign
$-1$. Over each extension field we take its own rational twists
of $u_0$. A fixed nonsplit block can become split in an even extension.

Now order the chains **largest first**, with half-sizes $p_j=2(d-j)+1$.
By [De Franceschi–Liebeck–O'Brien, (5.2.2)](https://arxiv.org/pdf/2401.07557#page=84)
the centralizer dimension is

$$
 L=\sum_{j=1}^d(2jp_j-p_j-1)
   =n-d+2\sum_j(j-1)p_j=2a.
$$

The reduced connected centralizer is unipotent. A commuting semisimple
isometry with an eigenvalue other than one would give two different
reciprocal eigenspaces with identical Jordan sizes, impossible here.
Lang's theorem and the component calculation give
$|C_H(u_M)^F|=2^{d-1}q^{2a}$ for every mark. Thus $q^aY$ has norm one
for the coset scalar product with denominator $|H^F|$. At rank nine
the denominator of each class contribution is $4q^{16}$.

By [X, §§46.14(d), 46.23–46.25](https://arxiv.org/pdf/0807.2618#page=64)
the cuspidal admissible complex is a clean unipotent character sheaf.
The adjoint reduction in X, §45 preserves these data. In characteristic
two the central quotient of $H$ has infinitesimal kernel, so it gives
the same flags, geometric and rational points and étale sheaves.
Cleanness gives the asserted support. Neither the norm nor the
relative marks decide $\xi_A$.

## A rational flag which separates the origin

Write $\sigma$ for the last sign change in $W(B_n)$ and $w_p$ for
the consecutive negative cycles with lengths $p_1,\ldots,p_d$ in
[Lusztig, _From conjugacy classes in the Weyl group to unipotent
classes III_, §§3.2–3.6](https://arxiv.org/pdf/1104.3112#page=19).
Set $x=w_p\sigma\in W(D_n)$, of length $L$ by §3.4. For $g\in D^F$
let $t_x(g)$ count rational Borels $B$ of $H$ with
$\mathrm{pos}(B,gBg^{-1})=x$. We claim that

$$
 t_x(u_0)=|C_H(u_0)^F|,\qquad t_x(u_M)=0\quad(M\ne\varnothing).
 \tag{1}
$$

Choose one of the two rational families of maximal singular spaces
to complete the flags representing Borels. The image under $g$ is
in the other family. Changing its last space to return to the first
family is precisely the final $\sigma$. Thus the full flags before
this adjustment have relative position $w_p$.

Write $B_Q$ for the polar form. By Proposition 3.5 and §3.6(b) of
the cited flag paper, a flag in this position gives a sequence of
lines with unique normalized vectors $v_j$ in characteristic two.
On a block of half-size $p$ the vector satisfies

$$
 Q(v)=0,\qquad B_Q(v,g^i v)=0\ (|i|<p),\qquad B_Q(v,g^p v)=1.
$$

Each later vector is orthogonal to $g^iv$ for $-p\le i<p$.
The lines recover the flag. The normalizations are rational over
a finite field by uniqueness.

For $g\in C$ the first $2p_1$ consecutive translates span a
nondegenerate stable summand. In fact their two halves are totally
singular and their cross pairing is triangular with ones on the
diagonal. Stability follows from $(g-1)^{2p_1}=0$. This removes one
full Jordan block. The orthogonality condition lets us repeat the
argument on its complement. Every rational flag therefore gives
an all-split decomposition.

For existence, here is a construction over $\mathbf F_2$. On the
cyclic module with relation $(U-1)^{2p}v=0$ specify
$b_i=B_Q(v,U^iv)$ by $b_{-p}=1$ and $b_i=0$ for $-p<i<p$.
Extend the sequence in both directions by the recurrence with
polynomial $(T-1)^{2p}$. It gives $b_p=1$ and $b_{-i}=b_i$ by
reciprocity and uniqueness. The matrix with entries $b_{j-i}$ on
$v,Uv,\ldots,U^{2p-1}v$ is alternating, invariant and nonsingular.
Give these basis vectors quadratic value zero. Then
$Q(Uz)-Q(z)$ has zero polar form and vanishes on the first $2p-1$
basis vectors and on the fixed vector $(U-1)^{2p-1}v$. These span,
so $U$ is an isometry. The blocks give a flag by §3.6(b). If necessary
apply $g$ once to put its completion in the chosen family.

The recurrence and the zero quadratic values also determine every
normalized block frame uniquely up to isometry. Between two rational
pairs of an element and a flag the map on the resulting bases is
the unique transporter. It lies in $H^F$ because the completed flags
are in the same family. This proves (1), with no factor of two from
the completions. Use the coset inner product linear in the first
argument. Each rational class has weight the reciprocal of its
rational $H$-centralizer order. Write $t_x^{(m)}$ and $Y_m$ for
the flag count and mark function over $\mathbf F_{q^m}$. For
**every** $m\ge1$ we obtain

$$
 \langle t_x^{(m)}, q^{am}Y_m\rangle_m=q^{am}.
 \tag{2}
$$

## Recovering the common phase

Here are the hypotheses needed to use the Frobenius comparison over
the **original field**. Use the trivial torus local system (the integer
in [VII, §35.1](https://arxiv.org/pdf/math/0412168#page=44) is one)
and $J=I$. Thus §35.14(a,b) holds for every extension degree.
The Borel, split torus, pinning and graph swap can be taken rational.

All unipotent character sheaves here are $F$-stable. Indeed the open
position complexes $K_z$ of [X, §§44.2–44.6](https://arxiv.org/pdf/0807.2618#page=14)
are defined over the field since $F$ fixes $W(D_n)$. Hence Frobenius
fixes their alternating classes and the formal $R_E$ of §44.6(b).
The coefficients against these classes separate the simple sheaves.
By X, §§44.7(k), 44.18(a) and 46.12–46.14 the nonzero coefficients
determine the cell. Within a cell the coefficients give the values
of a linear functional on the symmetric differences of a fixed
half-set of the singles with every half-set. These differences span
the even subsets, since two half-sets differing by one exchange can
realize any two-element difference. Thus Frobenius fixes each label.
In particular no field enlargement in VII, §35.16 is needed.

We use the unipotent case of VII, Proposition 35.18(b). In this case
the proof on pp. 59–61 needs orthogonality only for summands of closed
galleries with constant coefficients. These are unipotent by definition.
By X, §§46.15, 46.23 the inducing data are the constant torus datum
and the odd-square cuspidal sources with constant central factors,
including the present source. They are clean by X, §46.14(a) and
Theorem 46.25, and strongly cuspidal by
[VI, Corollary 31.15](https://arxiv.org/pdf/math/0406115#page=42).
Thus [V, Proposition 24.18](https://arxiv.org/pdf/math/0403048#page=18)
applies with the normalization in VII, §§35.16, 35.18(e). See also
X, §44.9 for this use of the weaker unipotent hypothesis.

More explicitly, for a sequence $\mathbf s$ of simple reflections
let $\bar K^{\mathbf s}$ be the unshifted closed gallery complex.
Its trace counts galleries from $B$ to $gBg^{-1}$ allowing equality
at each step. Write $m_{\mathbf s,i}$ for the geometric multiplicity
of $A$ in $\,{}^pH^i\bar K^{\mathbf s}$. Give $A$ the structure
$\kappa_A$ specified above, of weight $N$ since $N-e=2a$. The dual
normalization of VII, §35.16(iii) is the same on this self-dual
local system. On each multiplicity space the Frobenius eigenvalues
are all

$$
 \xi_A(\sqrt q)^{i-N}.
 \tag{3}
$$

For clarity, the argument of VII uses the bilinear pairing of two
closed gallery traces, with the dual structures for the second
decomposition. Over every extension this is polynomial in $q^m$ by
VII, Proposition 35.15. In the constant case it also follows by
averaging on pairs of flags. On the invariant space the orbit
matrices for relative positions form a basis, the two galleries
act by left and right Hecke products of $1+T_s$ (one in reverse
order), and the graph swap permutes the basis. The matrix trace
is polynomial by the Hecke relations. Orthogonality gives a sum
of $m$-th powers of products of multiplicity eigenvalues, with
sign $(-1)^{i+i'}$ and absolute value before taking powers
$q^{(i+i'-2N)/2}$ by purity. Equal bases have the same sign, so
independence of exponential sequences forces every product to be
$q^{(i+i'-2N)/2}$. The dual of $A$ occurs since it too is unipotent.
Fixing such an occurrence in the second factor gives (3) with
one phase for every word and degree. This argument uses
all $m\ge1$. Restriction to even extension degrees could lose a sign.

Put $v=\sqrt q>0$. Orthogonality, or the disjointness of the other
stalks from this component character by
[VII, Lemma 33.2](https://arxiv.org/pdf/math/0412168#page=21),
projects the gallery trace against $q^{am}Y_m$ to

$$
 (-1)^e\xi_A^m\sum_i(-1)^i m_{\mathbf s,i}(v^m)^{i-N}.
$$

Here $\chi_{A,\kappa_A^{(m)}}=(-1)^e q^{am}Y_m$ since we always twist
from the same unmarked point. Take a reduced expression for $x$ and
exclude equal steps by inclusion-exclusion. Requiring equality deletes
that letter, and the strictly moving gallery of a given reduced type
between endpoints in position $x$ is unique. Thus (2) has the form

$$
 q^{am}=\xi_A^m P(v^m)\qquad(m\ge1),\qquad P\in\mathbf Z[v,v^{-1}].
$$

The exponential bases $\xi_A v^j$ are distinct for distinct $j$.
Independence of their powers forces one of them to be $q^a$. Since $|\xi_A|=1$,
we get $j=2a$ and **$\xi_A=1$**. Rescaling the stalk by a phase
would change the multiplicity multiplier inversely. This proof fixes
their product by rational flags, independently of a choice of ordinary
extension.

## What the flag module determines

There is a useful character-side consequence with an explicit choice
of signs. Use the Hecke algebra of split type $D_n$ extended by the
graph involution $\sigma$. Its orbital generators have eigenvalues
$q,-1$ and the added generator has eigenvalues $1,-1$. Choose one
extension $E$ of each graph-stable Weyl module. Denote its Hecke
deformation by $E_v$ as in [X, §§43.1–43.4](https://arxiv.org/pdf/0807.2618#page=3).
For each corresponding principal-series constituent of the rational
flag module, choose the ordinary extension
$\rho_E$ so that the action on its multiplicity space is $E_v$.
Indeed the graph action on that summand factors into two intertwiners
squaring to one, with a simultaneous sign choice.

For every $z\in W(D_n)$ the orbital matrix counting position $z$
composed with the permutation by $g$ has trace $t_z(g)$. Decomposing
the flag module gives
$t_z=\sum_E\mathrm{tr}(T_z\sigma,E_v)\rho_E|_{D^F}$.
Exchanged isotypic summands have trace zero. For the same function,
(3) and the preceding inclusion-exclusion give

$$
 \langle t_z,\Gamma_d\rangle
 =(-1)^e v^{-N}\sum_{i,j}(-1)^i
 (A:{}^pH^i(K_z)_j)v^j
 =\sum_E(A:R_E)\,\mathrm{tr}(T_z\sigma,E_v).
$$

Here $j$ denotes weight. The first equality uses additivity of the
alternating weight class and purity of each closed gallery's perverse
cohomology in degree $i$ of weight $i$. The second is
[X, §§44.5(a), 44.7(b,f)](https://arxiv.org/pdf/0807.2618#page=15)
with $T_z=v^{\ell(z)}\widetilde T_z$ and $(-1)^{e+N}=1$.
These twisted traces are independent. Indeed the semisimple flag
algebra has separate simple matrix blocks, and on each stable block
trace against the invertible graph intertwiner is nonzero. Therefore

$$
 \langle\rho_E|_{D^F},\Gamma_d\rangle=(A:R_E).
$$

In the ordered symbol notation of X, §§46.9–46.12, 46.14(c) and
46.22–46.24 this is zero outside the cell with singles
$S=\{0,\ldots,2d-1\}$ and no doubles. For the ordered symbol with
first row $X\subset S$, $|X|=d$, and second row $S-X$, the coefficient is

$$
 2^{1-d}(-1)^{|X\cap\{0,2,\ldots,2d-2\}|}.
 \tag{4}
$$

Indeed §46.24 counts the even entries of the sharp subset, obtained
by toggling the odd entries of $S$ in $X$. This functional on the
**cell** is distinct from the component character $Y$. Interchanging
rows negates (4) and the ordinary coset trace together.

At rank nine the ten unordered row pairs give squared projection
$10/16=5/8$ by coset orthogonality. Thus $3/8$ of the squared norm
lies outside this flag module calculation. In particular it leaves
open the coefficients on nonprincipal Harish-Chandra extensions.
Even on the flag part one must transport the extension convention
before using a label defined by positivity at a symmetry. No
identification with a full ordered ordinary Fourier row is assumed.

## Runtime stalk convention

The source evaluator uses the same origin as the existing outer
Springer catalog. In `OuterClassMarks.ts` the active sizes are
increasing, the component generators are the pairs [i,last], and a
nonsplit summand toggles its size cluster. On the staircase every
size is its own cluster, so the returned binary coordinates identify
precisely the marks in this note. The last size has odd index d
and contributes sign +1. The even one-based coordinate positions
therefore give the component character Y.

The public `unitNormalizedTrace` method multiplies Y by q^a. Its
metadata declares characteristic two and unit coset norm. At rank
nine the existing principal Borel-fiber dimension is four, whereas
the normalized source exponent is eight. The perverse alternating
trace has the further sign (−1)^e. These comparisons justify the
positive source stalk without changing the catalog, raw torus
Green values or ordinary extension conventions.

The selector computes a using integer arithmetic and represents its
monomial by one coefficient and a Laurent valuation. It validates the
supplied rational class before returning a clean-support zero. It
does not build component-character tables or enumerate ambient
classes, and it does not enable induction to positive relative rank.

## Exact checks

**Cyclic frames over the prime field.** For $p=1,3,5$ the recurrence
above gives the first polar rows $01$, $000101$ and $0000010101$.
To reproduce the small check, represent a vector by its $2p$ binary
coefficients in the translate basis. Apply $U$ by multiplication by
$T$ modulo $(T-1)^{2p}$. Evaluate $Q$ by the strictly upper triangle
of the polar matrix. Of respectively $4,64,1024$ vectors, $3,36,528$
have $Q=0$, counting zero. Keeping those with
$B_Q(v,U^iv)=\mathbf 1_{i=p}$ for $1\le i\le p$ leaves $2,8,32$.
These are individual block checks. Multiplying those counts would
omit the choices of the orthogonal summands.

**Hecke check of (2).** Use the type $B$ presentation with graph
generator $s_0$ at the beginning of the chain, $s_0^2=1$, and
colors $(+1,-1)$ for the first and second beta sets in X, §46.11.
Exchanging the color convention negates all outer traces. Thus the
positive result in (2) also checks this assignment. The connected
minus-form flag algebra has a different fold parameter $q^2$.
Read coordinates from the graph end. The negative cycles now have
lengths $1,3,\ldots,2d-1$. For a length $h$ after $o$ places the
word is
$s_o\cdots s_1s_0s_1\cdots s_{o+h-1}$, with empty descending
chain for $o=0$. It shifts that interval, sending its last coordinate
to the negative of its first. Reversing coordinate order gives
$w_p$ up to inversion. The chain length of the product is $L$,
so moving the graph letters to the right gives a reduced type D word
followed by $\sigma$. Inversion leaves the traces unchanged by the
transpose anti-involution on this real flag algebra, or by deformation
from the self-dual signed permutation representations.

By [Halverson–Ram, Theorems 2.15 and 2.17](https://arxiv.org/pdf/math/9511222#page=5)
each last segment removes a ribbon in one color. At remaining rank
$N'$ the factor is $(-1)^\ell u q^{N'-1+c}$ for leg $\ell$,
color $u=\pm1$ and bottom-left content $c$. Indeed scaling the chain
generators contributes $v^{2N'-h-1}$, the ribbon contributes
$(-1)^\ell v^{h-1-2\ell}$, and the sharp-to-dull corner ratio
is $u q^{c+\ell}$ as in the
[ribbon calculation](even-twisted-d-normalization.md#computing-the-trace-at-every-source).

After $t$ removals put $k=d-t$. Both beta sets have length $d$,
both contain $0,\ldots,t-1$, and the singles run from $t$ to
$2d-1-t$. The only possible $2k-1$ move replaces the high endpoint
by the low one in the same row. Thus every opposite pair must be
split between rows. The leg is $k-1$, the content $t+1-d$ and
$N'=k^2$. This gives $(-1)^{k-1}u q^{k(k-1)}$. With all high
entries in $X$, the total sign $(-1)^{d(d-1)/2}$ agrees with (4)
since $X$ has $(d-1)/2$ even entries. Exchanging a pair reverses
both signs. The $2^{d-1}$ survivors up to row interchange therefore
sum with (4) to $q^a$.

For $d=3$ take $5\in X$. Among ten choices the surviving
$X$ are $125,135,245,345$ in digit notation. The respective traces
are $(-1,1,1,-1)q^8$ and the coefficients are $(-1,1,1,-1)/4$.
For $d=5$ the same beta-set calculation leaves 16 of 126 choices
and gives $q^{40}$. These checks use the extended type D Hecke
algebra. They do not add a column to the principal torus matrix
or fix all ordinary extension signs. Induction of a nonprincipal
source to positive relative rank is a separate comparison.
