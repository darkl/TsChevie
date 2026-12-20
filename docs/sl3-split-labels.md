# External labels for a cubic split SL₃ series

This audit matches the existing ordered SL/PSL evaluator to the
Gelfand–Graev labels of
[Bonnafé, (14.2)–(14.3), Corollaries 15.11 and 15.14, Proposition 15.13](https://arxiv.org/pdf/math/0504078).
It also identifies one named Simpson–Frame constituent. The published
representatives leave a specific ambiguity for the other two. The
production labels and formulas are unchanged.

## Series and conventions

Assume $q\equiv1\bmod3$ and put $\zeta=\exp(2\pi i/3)$. Supply a generator
$\gamma$ of $\mathbb F_q^\times$ paired with a cubic character
$\chi(\gamma)=\zeta$. This is a calibration requirement. No particular
field generator is inferred from a table. Use the GL₃ principal series
with torus characters $(1,\chi,\chi^2)$, each with partition $(1)$.
The corresponding dual label in PGL₃ is the image of
$\operatorname{diag}(1,\zeta,\zeta^2)$. The restriction to SL₃ has three
constituents.

Use upper unitriangular $U$, $\psi(x)=\exp(2\pi i\operatorname{Tr}(x)/p)$,
and

$$
 \Psi(v)=\psi(v_{12}+v_{23}),\qquad
 D_t=\operatorname{diag}(\gamma^t,1,1),\qquad
 \Psi_t(v)=\Psi(D_t^{-1}vD_t)
          =\psi(\gamma^{-t}v_{12}+v_{23}).
$$

In Bonnafé's notation let $z_t=\sigma_G^{T_0}(D_t)$, with the image
taken in $\widetilde T_0^F/(T_0^F Z(\widetilde G)^F)$ as defined in section 14.B.
Thus the externally defined character of $U$ is exactly $\Psi_t$.
Write $\widehat\omega_s^0$ for the map used in Corollary 15.14.
The ordered correspondence is

$$
 \text{API index }t
 \quad\longleftrightarrow\quad
 \chi_{s,\widehat\omega_s^0(z_t)},\qquad t=0,1,2.                  \tag{1}
$$

These are published Gelfand–Graev labels. They do not assign numerical
ATLAS or CTblLib row indices.

**Proof of the order.** Let $\rho$ be the GL representation and $A$ its
intertwiner in the [existing convention](split-sl-traces.md#formula).
On the multiplicity-one $\Psi$ line, $A=1$, and
$A\rho(D_t)=\zeta^t\rho(D_t)A$. If $v$ is on that line, $\rho(D_t)v$
has $U$-character $\Psi_t$ and $A$-eigenvalue $\zeta^t$. Bonnafé's
Corollary 15.14(b) identifies the unique constituent in that
Gelfand–Graev representation with the right side of (1). Hence its
index is $t$. This also checks the inverse conjugation in (14.2).
Replacing it by forward conjugation would exchange the two nontrivial
transports.

The GL central character is $\chi^3=1$. All three SL constituents
therefore descend to PSL. Multiplication of an SL lift by a central
scalar preserves the rational unipotent mark.

## Symbolic values and the printed origin row

Let $J$ be the standard regular upper unipotent. Its concatenated chain
basis has determinant one. Give $J_t=D_tJD_t^{-1}$ the corresponding
determinant mark $t$. With API index $j$ the exact formula is

$$
 \chi_j(J_t)=\frac{1+q(\zeta^{t-j}+\zeta^{2(t-j)})}{3}
            =q[\,j=t\,]-\frac{q-1}{3}.                           \tag{2}
$$

Indeed (1) gives $\chi_j(J_t)=\chi_{j-t}(J)$, with indices modulo
three. The independently pinned origin column below is $(H,L,L)$,
so it determines (2) without choosing an order for the two low entries.
Its inverse Fourier transform gives the formal nonidentity traces
$q\zeta^{it}$, $i=1,2$.
The product of the two cubic Gauss sums is $q$, since
$G(\chi)G(\chi^{-1})=\chi(-1)q=q$. There is no Gauss-root choice in
this product.

The tests compare the public symbolic components before any choice of
$q$. Their ordinary coefficient is $1/3$ and their order-three
coefficient is the following matrix divided by three, with rows $j$,
columns $t$:

$$
 \begin{pmatrix}2&-1&-1\\-1&2&-1\\-1&-1&2\end{pmatrix}.
$$

The order-three component keeps its formal Gauss product and compressed
coordinate $3\beta+1$. Its character argument is $1$. Specialization
at $q=4,7,13,16$ is a secondary exact check, including PSL descent.

[Simpson–Frame, Table 1b, p. 488](https://doi.org/10.4153/CJM-1973-049-7)
names this packet $\chi_{st'}^{(u)}$, $u=0,1,2$, with $s=q+1$,
$t'=(q^2+q+1)/3$. All have degree
$(q^3+2q^2+2q+1)/3$ and subregular value $(2q+1)/3$.
At its origin $C_3^{(0,0)}$ the ordered printed entries are
$((2q+1)/3,(1-q)/3,(1-q)/3)$.
The representative at that origin is the lower regular Jordan block.
Reversing the chain conjugates it to $J$ with determinant $-1$,
which is a cube. Thus its determinant mark is zero.

Here is an independent symbolic check that the printed $u=0$ row is
the $\Psi$-generic row. In $U$, inverse-$\Psi$ weights sum to zero.
The identity has weight one, and the regular elements have total
weight $q$, so the subregular elements have weight $-1-q$.
For a regular upper element with simple coordinates $a,b$, a standard
chain basis has determinant $ab^2$. If $\kappa(\gamma)=\zeta$, its
class indicator is therefore the Fourier sum of
$1,\kappa(ab^2),\kappa(ab^2)^2$. The nonconstant inverse-$\Psi$
sums are $G(\kappa)G(\kappa^{-1})=q$, while the constant sum is one.
Summing over the free coordinate $v_{13}$ gives the weighted regular
contribution $q(1+c_uq^2)/3$,
where $c_0=2$ and $c_1=c_2=-1$. Both orientations of the two nontrivial
class marks give these same sums. Therefore

$$
 \left\langle\chi_{st'}^{(u)}|_U,\Psi\right\rangle
 =\frac{(q^3+2q^2+2q+1)-(q+1)(2q+1)+q(1+c_uq^2)}
        {3q^3}
 =\frac{1+c_u}{3}.
$$

The vector is exactly $(1,0,0)$. Consequently
$\chi_{st'}^{(0)}$ is API index zero. The equal values at the origin
provide no assignment of printed $u=1,2$ to the two other API indices.

## Public entry point

The following selects the label in (1) with $t=1$ and evaluates its
symbolic formula at the determinant mark $1$. The calibration of
$\gamma$ is the one stated above. The self-twist domain fixes the three
dual slots up to a common determinant twist.

```ts
import {
  determinantOneJordanClass,
  rootdatum,
  specialLinearCharacterExpression,
  symbolicConstant,
} from 'tschevie';

const group = rootdatum('sl', 3);
const selected = determinantOneJordanClass(
  group,
  {
    kind: 'special-linear',
    primary: [{ degree: 1, partition: [3], element: symbolicConstant(1) }],
  },
  1,
);
const row = specialLinearCharacterExpression(
  group,
  {
    factors: ['one', 'chi', 'chiSquared'].map((character) => ({
      degree: 1,
      partition: [1],
      character,
    })),
    descent: 'psl',
  },
  selected,
).orderedConstituent({
  order: 3,
  index: 1,
  determinantPermutation: [1, 2, 0],
  originPower: 0,
});
console.log(row.whittakerIntervals.join(','));
console.log(row.components.map((term) => term.coefficient.toString()).join(', '));
```

```text
3
(1)/3, (2)/3
```

The second coefficient multiplies its retained order-three Gauss product,
which is $q$ on the stated domain, and the compressed character at $1$.
Thus this example gives $(2q+1)/3$ before choosing a field.

## The unresolved printed class mark

The reviewed Table 1a, p. 487 prints

$$
 C_3^{(0,\ell)}=
 I+\theta^\ell E_{21}+\theta^\ell E_{32}.
$$

Those three displayed matrices are a single SL class. Put
$H_\ell=\operatorname{diag}(\theta^{-\ell},1,\theta^\ell)$.
It has determinant one and conjugates the lower standard block to
the displayed matrix. A concatenated upper-chain basis for that matrix
has determinant $-\theta^{3\ell}$, also a cube.

This conflicts with using its printed $\ell$ as three distinct column
marks. At $q=7$, $\theta=3$ satisfies the condition $\theta^3\ne1$
in section 7. For $\ell=1$ the determinant-one conjugator is
$\operatorname{diag}(5,1,3)$. The printed character values of
$\chi_{st'}^{(0)}$ on the three abstract labels are $(5,-2,-2)$,
while the matrices displayed there are conjugate and must have
one value. The tests reproduce the conjugation and the cube determinant
with independent finite-field arithmetic.

To assign the remaining printed row indices, an independent source must
specify corrected representatives for $C_3^{(0,1)}$ and $C_3^{(0,2)}$
and the cubic class of their parameter relative to the calibrated
$\gamma$. Equivalently it must determine their Jordan-basis determinant
marks. Choosing which off-diagonal entry to change would choose this
orientation. We make no such correction or assignment.

The source PDF hash is
`cc542e0cf9a4bb497905dad9a9d38315c892ed9ebcb939c500eaa97707cbdad1`.
The reference data in `test/fixtures/SL3SplitLabels.ts` records the
named source, conditions and unresolved indices. Run
`npm run test:fast -- test/split-sl-labels.test.ts test/ordered-sl-values.test.ts`
from the repository root. The existing F₄ principal-series projector
provides a separate elementary-matrix check of the two nonidentity
trace values at $J$. No runtime table or relabeling adapter is added.
