# Ordinary values of ²G₂(Q)

[Paper](ree.pdf) · [TeX](ree.tex) · [Uniform rows](uniform.tex) ·
[Ordered values](ordered.tex) · [Norm map](descent.tex) ·
[Extensions](extensions.tex) · [Table conventions](comparison.tex)

Use the **full** fixed group for $Q=3^{2m+1}$, $m\ge0$. The API references
are to TsChevie at `acde7de1` and describe targets. At that revision
[ReeFrobenius](../../../src/rootdata/ReeFrobenius.ts) models ²F₄.

## Scalars and class marks

Set $d=3^m$, $r=\sqrt Q$, $b=\sqrt{3Q}=3d$, $\epsilon=(-1)^{m+1}$,
$g=-\epsilon i r$. Carry $m\bmod2$ or $d\bmod4$ even for symbolic values.
Set $\zeta$ to `CyclotomicNumber.rootOfUnity(12)` and take $i=\zeta^3$,
$\omega=\zeta^4$, $s=\zeta+\zeta^{-1}=\sqrt3$, $d=r/s$ and $b=sr$.
Use [CyclotomicHalfPolynomial](../../../src/algebra/CyclotomicHalfPolynomial.ts)
with `new CyclotomicHalfPolynomial([1], 0.5)` for $r$ and `.toCanonical(12)`
for fixed columns. At specialization substitute $r=ds$ in the same field.
`CyclotomicRadicalValue` can leave a separate $\sqrt3$ coordinate even
when the result is an integer.

In native `rootdatum('G2')` order (long $\beta$, short $\alpha$) the full
character-row pullback is `[[0,b],[d,0]]`, squaring to $QI$. On root
**groups** the short root maps to the long with exponent $b$ and the long
to the short with exponent $d$, as in (1). Use the root signs in Section 1
of the paper and $h^{-1}F(h)$ for $h g_0 h^{-1}$.

| Input in the coordinates of Proposition 1.1 | Rational label |
| --- | --- |
| $Z(v)$, $v\ne0$ | $X$ |
| $B(u)Z(v)$, $u\ne0$ | $T^a$, $a=\kappa(u)$ |
| $A(t)B(u)Z(v)$, $t\ne0$ | $Y_j$, $j=\operatorname{Tr}_{Q/3}(u/t^{b+1})-(2m+1)\bmod3$ |
| $JB(u)$, $u\ne0$ | $JT^a$, $a=\kappa(u)$ |

Here $\kappa$ is $+1$ on squares and $-1$ otherwise. The last row exhausts
genuinely mixed classes. The split class of $Y_j$ has exponent $2j$.
Thus the [split characteristic-three columns](../../../docs/exceptional-theory/split-g2.md)
`G2`, `G2_(zeta3)`, `G2_(zeta3^2)` receive $Y_0,Y_1,Y_2$ in order.
Each quadratic pair fuses in the split group, to $A_{42}$ and $B_5$
respectively [by Brunat, Proposition 4.5](https://doi.org/10.18910/11746).
Keep both signs on the Ree side.

## From torus sums to characters

Use torus order $0,-,*,+$, words $1,a,aca,acaca$ with $a,c$ at native
indices 1,0. Put $D_\pm=Q+1\pm b$. Apply the same regularity test to
classes and characters. For cyclic factors use positive exponent $ik/n$
with class parameter $i$ and dual parameter $k$ modulo the order $n$.

| Type | Regular parameters | Orbit multipliers | Regular dual character |
| --- | --- | --- | --- |
| $0$ | $2i\ne0\bmod (Q-1)$ | $\pm1$ | $R_0(\vartheta)$ |
| $-,+$ | $i\ne0\bmod D_\pm$ in the corresponding type | $Q^j$, $0\le j<6$ | $-R_\pm(\vartheta)$ |
| $*$ | $i\ne0\bmod h$ in $C_{2h}\times C_2$, $h=(Q+1)/4$ | $\pm I,\pm P,\pm(P-I)$ in (15) | $-R_*(\vartheta)$ |

Use (15) on both sides of the pairing $ik/(2h)+jt/2$. For any torus
character use the [mixed term](../../../src/unipotent/class-functions/DeligneLusztigMixedTypes.ts)
convention of one term per distinct point with weight one. At $J$ and
$JT^a$ sum over all involutions of the torus. At $J$ multiply by $1+Q$
for type $0$ and $1-Q$ for $*$. At $JT^a$ the Green multiplier is one.
The two quadratic inductions $H_0,H_*$ give $\xi_2,\xi_4$ by (5).

For the identity series use $R_k=R_k(1)$, $\xi_1=1$, $\xi_3=R_0-1$.
Form $V_1=(R_+-R_-)/(2s)$ and $V_2=(2R_*-R_+-R_-)/6$. The remaining
four almost characters are zero off the following supports.

$$
 C_-(Y_j)=r\omega^{-j},\qquad D(JT^a)=ag,\qquad
 C_+(Y_j)=-r\omega^j,\qquad U_0(T^a)=-a r g .
$$

Compute $(\xi_5,\ldots,\xi_{10})^t=M^t(V_1,V_2,C_-,D,C_+,U_0)^t$
using the **transpose** of (9). In [Chevie.jl](https://github.com/jmichel7/Chevie.jl/blob/dfbb4cef4f148d6c271613a22cc807833ea45f34/src/tbl/cox2i.jl)
the actual unipotent order is `[1,3,7,9,10,5,8,6]` in $\xi$ subscripts.
Scatter these six answers to zero-based indices `[5,7,2,6,3,4]`.
The almost order starts with $1,\mathrm{St}$ followed by the six entries
above. Equations (11), (12), (14) give the $F^2$ eigenvalues and all
unipotent extension signs. With $\widetilde\theta_{10}(T\sigma)=i d r$,
the multiplier in (14) is $-\epsilon$. The ordinary Fourier inversion needs no extra phase.

## Independent comparisons

The [generic file](https://github.com/oscar-system/GenericCharacterTables.jl/blob/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables/2G2/2G2.jl)
uses $q_0=d\equiv-1\bmod4$. Its first ten rows have $\xi$ subscripts
`[1,5,6,7,8,9,10,3,2,4]`. Final rows and columns use $0,-,*,+$.
The [Green file](https://github.com/oscar-system/GenericCharacterTables.jl/blob/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Greenfunctions/2G2/2G2.jl)
uses $0,*,+,-$. All 196 character and 28 Green expressions agree symbolically
in the declared parity, comparing regular sums as multisets of phases.

* Formal `Y,YT,YT^{-1}` have marks $0,1,2$. Multiplying a representative
  of $Y_0$ by $T$ gives mark $2m+1\bmod3$, hence zero at $Q=27$.
* For even $m$ exchange the two `T` columns and the two `JT` columns.
  Keep the row order. In the six-term sum of type $*$ use (15), equivalently
  replace $b$ by $\epsilon b$ in the generic phases of this sum only.
* Use $D_+$ in both final parameter exclusions. The printed $D_-$ would
  exclude every parameter at $Q=3$. Identify `eta_i^+` by name or position
  since its `charinfo` tag `[4,0]` repeats the minus tag.
* Regular orbit counts at $Q=3,27$ are `[0,0,0,1]` and `[12,3,4,6]`.
  Keep $R_-$ at $D_-=1$. At $Q=3$ check $\xi_6(T)=\omega^{-1}$,
  the last torus degree 8 and the order 1512. Exact class-weighted row
  products give the identity matrices of sizes 11 and 35.
