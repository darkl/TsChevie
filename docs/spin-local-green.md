# Marked local Green functions for Spin groups

Use `spinLocalGreen(Q, parameter)` to evaluate a twisted induction
$B_h=R_{M_h}^J Y_h$ on a marked unipotent class of a Spin factor $J$.
The odd prime power $Q$ determines the square classes and rational form.
The output keeps powers of $Q$ symbolic, written as `q`. The
[local Green formula](classical-theory/elliptic-induction.md#local-green-functions)
uses these inductions on the return groups of a semisimple centralizer.

Use `block.twist(cycles).normalized` for comparison with the regular
reference and `block.twist(cycles).value` for the factor in
[`spinGreenTerm`](#regular-correction-and-the-two-coefficients). One
`block` reuses its flag calculation across all twists in that frame.
For a [self-opposite slot](domino-spin.md) or a
[quadratic symplectic return](quadratic-spin.md), the character selector
assembles the local factors from the supplied class marks.

## A reversal on a six-space

Consider a split six-space over the field of three elements, with one
hyperbolic pair of lines and a residual four-space. On the class
$(3,1^3)$ there are $q+1$ isotropic lines in the three-dimensional
multiplicity space, each with $q$ lifts into the kernel. The remaining
three-chain has the reference sign. The untwisted induction therefore
gives $q(q+1)$. Reversing the pair of lines changes the Green column
and contributes a regular sign of $-1$.

```ts
import { spinLocalGreen } from 'tschevie';

const block = spinLocalGreen(3, {
  residualDimension: 4,
  form: 'split',
  partition: [3, 1, 1, 1],
  signs: [1, -1],
  referenceSign: 1,
});
const reversal = block.twist([[], [1]]);
console.log(block.untwisted.toRationalPolynomial().toString());
console.log(reversal.correction, reversal.value.toRationalPolynomial().toString());
console.log(reversal.normalized.toRationalPolynomial().toString());
```

```text
q^2 + q
-1 q^2 - q
-q^2 + q
```

## Choosing the return and its marks

Write $m$ for the relative rank and $n$ for the dimension of the
orthogonal space of $J$. The residual dimension specifies the inducing
Levi. The rank follows from the sum of `partition`.

| Residual dimension | $n$    | Paired blocks  | Regular residual partition | Marks                                                    |
| -----------------: | ------ | -------------- | -------------------------- | -------------------------------------------------------- |
|                  3 | $4m+3$ | $m$ two-spaces | $(3)$                      | `spinor`, `complete`                                     |
|                  4 | $2m+4$ | $m$ lines      | $(3,1)$                    | `form`, `referenceSign`                                  |
|                  6 | $4m+6$ | $m$ two-spaces | $(5,1)$                    | `form`, `spinor`, `complete`, `cutZeroSign`, `primitive` |

Use descending chain lengths and one entry of `signs` per **distinct
odd length**, longest first. For $L=(u-1)(u+1)^{-1}$ the entry is
the quadratic character of the determinant of the primitive form
$B(v,L^{j-1}w)/2$ at length $j$. An even length must have even
multiplicity. In even dimension the product of the signs is
$\kappa(-1)^{n/2}$ for the split form and its negative for the
nonsplit form.

In dimension four the product of the two quadratic centre characters
descends to the vector space. Set `referenceSign` to the primitive
length-three sign at the chosen residual regular point. Each isotropic
line step uses the norm of the graded line and the induced primitive
forms on the perpendicular quotient. The twist acts separately on each
component character of the class. For example, $(7,5,3,1)$ has four
different defect-two columns.

For two-spaces use the [signed frame convention](signed-spin-induction.md).
Give `spinor` for the proper conjugator from the chosen input
representative to the actual point. At that representative,
`complete({ columns, residual })` returns the spinor sign of a proper
completion of the ordered frames $(Lw,w)$, including the change to
the chosen residual model. This sign is an input even when $m=0$.
The residual model in dimension three is the reference $\mathrm{SL}_2$
transvection. In dimension six the order-four character requires split
form at $Q\equiv1$ and nonsplit form at $Q\equiv3$ modulo four. Use
the exterior square of the regular $\mathrm{SL}_4$ or $\mathrm{SU}_4$
point of cut zero or one. Set `cutZeroSign` to the length-five sign at
cut zero. The other sign gives cut one and contributes $i^{\text{primitive}}$
with `primitive` equal to $1$ or $-1$. The other two cuts differ by
the spinor sign.

## Regular correction and the two coefficients

In `twist([positive, negative], power)` the partitions give the signed cycle
type of $h$. Let $a,b$ be their numbers of parts. The regular corrections
$\sigma(h)$ in residual dimensions three, four and six are respectively
$(-1)^{m-a-b}$, $(-1)^b$ and $(-1)^{m-a}$. The connected-centralizer lift
of §17.5 transports the regular Levi point to $v_h$. The optional `power`
records its cocycle relative to the supplied source, from zero to one
or, for the quartic character, zero to three. It defaults to zero.

- `regularValue` is $\sigma(h)Y(v_h)$ at the regular group reference $u_0$.
- `value` includes this factor. Use it in products over local factors.
- `normalized` divides `value` by `regularValue`. The signed Weyl ratios
  are cancelled exactly before specialization.

For one nonidentity $(a,w)$ in
[Theorem 17.4](classical-theory/elliptic-induction.md), use
`spinGreenTerm` with the **ambient** twist, taking $u_0$ to be the
pinned regular point $u_*$. Supply the simple-root Gauss product
$c_a$ and the rank sign of the connected dual centralizer $C$.
For example, in $\mathrm{Spin}_3(9)$ a split dual involution gives
$c_a=\sqrt q$ with the absolute trace character. Changing the Levi
mark by one changes both the numerator and denominator by $-1$.

```ts
import { CyclotomicHalfPolynomial, spinGreenTerm, spinLocalGreen } from 'tschevie/unipotent';

const block = spinLocalGreen(9, {
  residualDimension: 3,
  partition: [3],
  signs: [1],
  spinor: 1,
  complete: () => 1,
});
for (const power of [0, 1]) {
  const term = spinGreenTerm(block.twist([[], []], power), {
    gaussProduct: new CyclotomicHalfPolynomial([1], 0.5),
    centralizerRankSign: -1,
  });
  console.log(term.semisimple.evaluate(9).toBigInt(), term.regular.evaluate(9).toBigInt());
}
```

```text
-3n 3n
-3n 3n
```

Omit `points` for a unipotent input. For $su$ supply one entry for
each distinct $t\in Z(\mathbf L)^F\cap s^G$, retaining both lifts
when both occur. An empty intersection gives zero. Give `theta` at
$t$ and the local inductions in `factors`, all expressed in the same
base variable. Normalize each Levi source to one at its chosen
regular point. Use `transport` for the original trace on the image
of this tuple, transported back by the conjugator for $t$. It enters
once per point.

The sum of these products is `localSum` or $K(su)$. With $\epsilon$
denoting the rational rank sign, `normalized` on the **term** is
$P=\epsilon_G c_a K(su)/K(u_*)$. The outputs `semisimple` and
`regular` are $\epsilon_G\epsilon_C P$ and
$\epsilon_G\epsilon_{Z(\mathbf L)^\circ}P$. A complete character
also requires the ordinary torus term, the weights $\xi(a)$ and
the averages over $W^a$ and $A$.
