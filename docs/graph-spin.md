# Ordered orthogonal graph pairs

Suppose the rational dual similitude has square multiplier $\mu=c^2$
and exactly two eigenvalues $c,-c$, both of multiplicity $2r$. After
division by $c$, the two orthogonal factors have the same unipotent
symbol up to the graph action. In split $\mathrm{Spin}_{4r}^+(q)$
these labels give two pairs of characters exchanged by a proper
isometry of nonsquare spinor norm. The characters factor through
$\Omega_{4r}^+(q)$. In negative ambient type the corresponding
series has no spinor pairs.

Use `graphSpinCharacter(q, { symbol })` at any odd prime power.
The common symbol determines $r$ and the **dual** Witt sign
$\delta=(-1)^{\mathrm{def}/2}$. Both signs occur, starting with
the two planes at $r=1$. The central character at vector $-I$ is
$\delta\kappa(-1)^r$, where $\kappa$ is the quadratic character.
Changing only the covering lift leaves the values unchanged.

## Four values at one point

Take the trivial split symbol of rank two. In the regular class
with chains $(7,1)$ use positive primitive signs and the positive
spinor reference. In the native split $\mathrm{SO}_8(3)$ catalog
its connected column is `71(2)`.

```ts
import { graphSpinCharacter, type GraphSpinPoint } from 'tschevie';

const row = graphSpinCharacter(3, { symbol: [[2], [0]] });
const point: GraphSpinPoint = {
  primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
  spinor: 1,
};
const trace = row.trace(point);
console.log(trace.differences.map((p) => p.evaluate(3).toBigInt()).join(' '));
const pairs = row.values(point, { plusOne: '71(2)' });
console.log(
  pairs
    .flat()
    .map((p) => p.evaluate(3).toBigInt())
    .join(' '),
);
```

```text
-3 0
-2 1 1 1
```

`row.ordinary` gives the two SO labels and `row.sums(point, column)`
their values $S_1,S_2$. In each pair the ordering is
$((S_i+D_i)/2,(S_i-D_i)/2)$. If the ordinary sums are already
available, use `trace.constituents([first, second])`. All polynomial
coefficients remain exact in $\sqrt q$ and roots of unity. The field
selects rational signs, scalar phases and the calibration.

## Which difference goes with which sum

Let $R$ be a reflection of square **quadratic** value. Fix a proper
nonsquare similitude $h_0$ scaling one maximal isotropic space.
Write $E$ for the $R$-even trace and $E'$ for its pullback by $h_0$.
`row.even(point)` evaluates just $E$. The full trace includes both
marked inductions as `even` and `transported`.

- For `kind === 'ordered'` the two symbols have unequal rows.
  The improper support test is $\sigma=\varepsilon\kappa(2)$.
  In `ordinary` the first extension has bilinear sign
  $\varepsilon=\kappa(2)$ and the second the opposite sign.
  Thus `sigma` is $[1,-1]$, the differences are $[E,E']$, and
  `trace.fourier` is their unscaled sum.
- For `kind === 'forks'` take the two relative choices of the
  equal-row symbol. The differences are $(E+\lambda E')/\sqrt2$
  and $(E-\lambda E')/\sqrt2$. The matching frame fixes
  $\lambda=\lambda_b(\partial h_0)$. With the standard ordered
  hyperbolic coordinates the exchange of the two halves of
  $(0^r,(\tfrac12)^r)$ gives difference
  $((\tfrac12)^r,(-\tfrac12)^r)$. It pairs to zero with the
  half-sum coweight. Reversing one frame changes the pairing
  by a half. Use `matching: 1` (default) or `matching: -1`,
  respectively. This changes the ordinary fork order as well.
  Each pair has its own two-element orbit.

## Marking the vector class

Use [Cayley chain marks](signed-spin-induction.md) on the fixed
primaries, and exact additive phases on reciprocal pairs. The
argument must lie in the spinor kernel. Give the native SO labels
on occupied sign spaces to `values` or `sums`, with identity as
the default. They specify the connected class of the same element.
Specify `orientation` as `'even'` or `'odd'` exactly when there
are no odd chains on either sign space.

The proper conjugator mark `spinor` multiplies both differences.
Repeated odd lengths, conflicting primitive signs or an odd part
on a free primary kill the signed contribution. An odd chain with
negative primitive sign kills $E$ by reflection. On this support
$h_0$ reverses all the primitive signs. The all-negative reference
is the transport of the positive one. Use `conjugateSpinor` for a
different comparison, or to supply the pullback mark when no odd
chain distinguishes the two classes.

For mixed classes the following maps specify local comparisons
in the positive frame used for the nonzero term.

| Input                      | Meaning                                                                                                                                                                            |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `transportTuple(position)` | Compare the transported regular tuple with the chosen reference. Return `sign` and, on the vacuum, the appropriate `positiveFamily` and `negativeFamily` for occupied sign spaces. |
| `transport`                | Constant comparison when only a common sign is needed, for example with free primaries alone.                                                                                      |
| `complete(flag)`           | Give the spinor sign and maximal family of a completed vacuum flag. A single positive fixed space with odd chains has an automatic reference described below.                      |
| `completeSeed(flag)`       | Give the proper completion sign above the two triangular seeds. A unique surviving flag can absorb its sign in the tuple comparison.                                               |

The tuple records the scalar positions in cycle order. The vacuum
keeps both ends and both conjugate central lifts where they occur.
On a positive starting line `large` specifies the sign space carrying
the larger seed. The two assignments are related by central
translation. Each has one residual lift class. The quadratic
characters of the scalars are already included in the formula.

## Coefficients and the primitive sign

`row.weights` gives the nonzero coefficients of (28.7).
`row.weight([positive, negative])` works backwards from one symbol
for a single signed cycle type. Charges of the two fixed partitions
select the starting line in class evaluation. For index $d>0$ they
must be $-d/2,d/2$, where the charge counts parts congruent to
$1$ minus parts congruent to $3$ modulo four. A vacuum term has
charge zero on each fixed space. `trace.even.terms` retains each
nonzero induction before and after multiplication by its coefficient.

`graphSpinCalibration(q, d, delta)` evaluates the sign test for
$d=4,8,\ldots$ once per initial line, independently of the final
symbol. Choose $y=su$ with partitions $\lambda_d,\lambda_{d-1}$
on the two sign spaces and all primitive signs positive. Mark $y$
so that $u$ has the positive split-flag reference below. At $y$
the charges force just this starting line and the empty cycle
type. At $u$ they force the vacuum. Thus the two candidates for
$E(y)$ in the test distribution are $\pm q^{(d^3-d)/12}$. Keep
the sign for which

$$
  \chi_{\kappa(2)}(y)+E(y)-\chi_{\kappa(2)}(u)-E(u)
       \equiv 0\pmod 4 .
$$

The rejected numerator has residue two. Both ordinary columns
and values, the signed unipotent value and both residues are
available on the calibration. Computing the initial SO columns
and generalized Green matrices can be expensive at large $d$.

### Identifying the two connected columns

For these partitions the all-positive pattern gives a unique SO
class, since an odd-chain reflection corrects determinant. The
ordinary trace at $y$ is odd by the half-sum formula and the odd
value of $E(y)$. The trace at $u$ is congruent to it modulo two,
since $s$ acts by an involution commuting with $u$. On every other
primitive pattern the even difference vanishes by a nonsquare
reflection. The ordinary trace there is twice an algebraic integer.
All these ordinary values are rational integers by the SO expansion
at eigenvalues $\pm1$. Consequently the unique odd column in each
catalog with the prescribed partitions identifies the desired
rational mark, including in small-rank type A coordinates.

### Normalizing the single positive space

In the vacuum series take a single fixed space with charge zero,
$t>0$ distinct odd chains, all their primitive signs positive, and
any paired even chains. For the first end take the proper class
whose split flag polynomial has positive leading coefficient. The
two ends agree by a square reflection. The following argument
explains the absolute multiplier in this reference.

The component group in Spin is the double cover of the even
subsets of the $t$ odd chains. Indeed the even-chain multiplicity
groups are simply connected symplectic groups. Products of the
odd-chain volumes lift the even subsets. Their commutator is
$(-1)^{|A\cap B|}$ by the Clifford relations, so the radical
consists of the empty and full subsets. The group has order $2^t$
and center of order four. Fix a genuine central character. The
character vanishes off the center by this commutator, hence has
degree $2^{t/2-1}$ by orthogonality. The same argument gives
uniqueness. All even products lift rationally by the square
primitive signs. Frobenius therefore acts on the local system by
a scalar of finite order in the finite extension convention.

In the IC calculation of Section 17.6 the column on this support
is $q^{b_j}p_j(w)$ up to the common normalization and the local
trace. Indeed $U_{ij}=q^{b_i-b_j}P_{ji}$ there. The regular class
fixes the common normalization to one in the split flag calculation.
The remaining scalar has absolute value one. The split flag
polynomial is real, and the leading coefficient of $p_j(1)$ is
the positive Weyl character degree. Thus only the sign remains.
The two proper spinor marks reverse it. Choosing the positive one
gives the multiplier $2^{t/2-1}$ above. This argument on the
extension progression of Section 17.6 identifies the split flag
polynomial identically. Equation (17.9) then gives every twist
with its regular correction, also over the original field.

See the [graph formula](classical-theory/graph-values.md) for
the symbol basis and normalizations, the [component calculation](classical-theory/orthogonal-graph-pairs.md)
for rational splitting and the [coverage guide](coverage.md#remaining-classical-ordinary-character-scope)
for the other dual configurations. The [ordinary nonsquare return](classical-theory/ordinary-return.md)
has a different assignment of the two pair sums.
