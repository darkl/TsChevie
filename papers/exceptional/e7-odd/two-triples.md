# Comparing the two quadratic triples in odd E₇

On a mixed class the [folded difference](differences.tex) can contain
contributions from two triples. The first triple fixes the lift.
We need the sign of the second on **the same element**. The
[quadratic mark](../../../docs/e7-odd.md#the-quadratic-mark) of its parent
already contains the information needed for this comparison.

Let $G$ be split simply connected of type $E_7$ over $\mathbb F_q$, $q$
odd, with Frobenius $F$. Write $\kappa$ for the quadratic character and
$\tau=\kappa(-1)$. Work in a rational based frame of the connected
centralizer $H$ of a rational semisimple element $s$, allowing the
[regular embedding](descent.tex) of $G$. Use the
[§4 finite-orbit convention](green.tex) throughout.

Let $I,J$ be distinct **individually** $F$-stable triples of
mutually orthogonal simple roots of $H$ with half-sums in the
weight lattice of $G$. Put $R=I\triangle J$.
If a return exchanges the triples, neither contributes an
individual rational term.

For a unipotent argument $u$ on both supports let $t_I(u),t_J(u)$
be the signs multiplying the positive classical Green products
of the two triples. Use the same positive finite $G^F$-orbit of
the distinguished $3A_1$ product in each inducing Levi. Let $k(u)$
be the parent's **full** quadratic mark, including its
transported $D_4$ scalar. In each product the open term means the
trace on the local system on the given orbit, after removing the
positive power of $q$. Use the first component mark for the split
orthogonal tables and the same compressed Ennola convention for
each occurrence of a type A system. Omit the external Weyl signs.

**Theorem.** In the conventions of [the odd E₇ catalog](../../../docs/e7-odd.md#two-active-triples),
the required comparison is

$$
 t_I(u)t_J(u)=
 \begin{cases}
   \tau\,k(u) & \text{for a product of type A factors},\\
   \tau^{(e+1)/2}\,k(u) & \text{with a factor of type D},
 \end{cases}
$$

where $e$ is the smaller of the two odd Jordan parts on the D
factor in its vector frame. The prefactor gives the sign at the
positive quartet origin $k(u)=1$. Changing the
common ambient triple orbit or translating both lifts diagonally
leaves the formula unchanged.

In the catalog use `k = column.quadratic` and return `k` for
D₄ partition `53` and D₆ partitions `93` and `5322`. Return
`tau * k` in every other case. The mark already includes the
based permutation sign on the Coxeter fibre. This rule supplies
`tripleComparison` only. It does not order the separate primitive
fourth-order transports.

## Support and verification

See [Theorem 6.3](two-triples.tex) of the [paper](odd7.pdf) for the
proof, including the finite-orbit comparison in the three eight-dimensional
representations. In the extended diagram take the union of the two triples
on nodes 2, 5, 7 and 0, 2, 3. Add a proper subset of nodes 1, 4, 6.
Every rank-one factor is regular.

| Added nodes    | Type of $H_{\rm der}$ | Possible active partitions                    |
| -------------- | --------------------- | --------------------------------------------- |
| none           | $A_1^5$               | regular on each $A_1$                         |
| $1$ or $6$     | $A_3 A_1^3$           | $4$ or $22$ on $A_3$                          |
| $1,6$          | $A_3^2 A_1$           | $4$ or $22$ on each $A_3$                     |
| $4$            | $D_4 A_1^2$           | $71,53,3221$ on $D_4$                         |
| $1,4$ or $4,6$ | $D_6 A_1$             | $(11,1),93,75,7221,5322,4431,322221$ on $D_6$ |

The [folded difference tests](../../../test/e7-folded-mixed.test.ts)
check all six odd residue branches. In the order of the table the
catalog contains 24, 16, 10, 18 and 14 symbolic columns with both
triples active. Ten have $e=3$. These counts precede specialization
of the family multiplicities. On the Coxeter fibre the test computes
the permutation parity directly on the four remaining nodes.

Two checks of the origins use different input data.

- For split pairs of transvections over the fields of orders three
  and five, count isotropic lines in the fixed quotient of the
  eight-space. Compare its mark with the determinant comparisons
  from the projected rank-one operators.
- Use [signed flag recursion](../../../docs/spin-local-green.md) on
  every indicated orthogonal partition, with both odd primitive
  determinants square. The field input selects the square class of
  $-1$. The flag sum equals the first vector Green column with
  its inducing power removed, multiplied by $\tau^{(e-1)/2}$.
  These are twenty polynomial identities. For example, at
  $\tau=-1$ on 53 the flag sum is $-q$ and the normalized first
  column is $q$.

The [selector tests](../../../test/ordinary-e7-odd.test.ts) exercise
the two signs and reject contradictory supplied comparisons. The
[quadratic induction tests](../../../test/e7-quadratic.test.ts) check
the Coxeter normalization separately. An arbitrary external class
number still needs a conversion to the chosen rational marks.
