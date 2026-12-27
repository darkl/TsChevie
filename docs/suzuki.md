# Ordinary characters of the Suzuki groups

Use `suzukiCatalog()` for $^2B_2(Q)$ with $Q=2t^2$ and $t=2^m$, $m\geq0$.
The polynomial variable is $Q$. The positive $t=\sqrt{Q}/\sqrt2$ has
an exact cyclotomic coefficient. Both parities of $m$ use the same formulas.
An optional `{ mParity: 0 }` or `{ mParity: 1 }` restricts specialization.

```ts
import { suzukiCatalog } from 'tschevie';

const G = suzukiCatalog();
const row = G.characterFamily('plus');
const value = row.expression(G.classFamily('plus'));
console.log(value.terms.length, G.characterFamily('+').degree.evaluate(8).toBigInt());
console.log(value.specialize(2, [1], [1]).toBigInt());
```

```text
4 14n
1n
```

## Labels and pairings

The four fixed class labels are `1`, `involution`, `+` and `-`.
The last two denote inverse classes of order four, in the order
$u_2,u_3$ of the [generic ordinary table](https://github.com/oscar-system/GenericCharacterTables.jl/blob/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables/2B2/2B2.jl).
The unipotent rows are `1`, `+`, `-`, `St`. On the class `+` the
degree-$t(Q-1)$ rows `+` and `-` take $it$ and $-it$ respectively.
These are the rows `2B2[a]` and `2B2[b]`. Inverting the class interchanges
the values. `uniformExpression` removes this signed term.

Both regular semisimple classes and the remaining characters use the
following cyclic coordinates. A digit runs from 1 to $d-1$ modulo the
indicated action. Its family has multiplicity $(d-1)/|H|$.

| Label   | Modulus $d$ | Multipliers $H$ | Induction sign |
| ------- | ----------- | --------------- | -------------- |
| `split` | $Q-1$       | $\pm1$          | $+1$           |
| `plus`  | $Q+2t+1$    | $\pm1,\pm Q$    | $-1$           |
| `minus` | $Q-2t+1$    | $\pm1,\pm Q$    | $-1$           |

On matching tori the value is the induction sign times
$\sum_{h\in H}\exp(2\pi i h k j/d)$, with character digit $k$ and
class digit $j$. The three torus series vanish on the other tori.
Choose a cyclic generator together with its dual. Comparing a supplied
matrix or another table requires identifying these generators and the
order-four reference.

Each term stores its coefficient and the phase matrix and denominator
in `theta`. The two domains record moduli, excluded kernels, actions and
multiplicities. At a chosen field, `domain.orbit(Q, [k])` returns all
equivalent tuples and `domain.representatives(Q)` iterates the least
tuples. Fixed labels take `[]`. Use `polynomialValue(Q, [k], [j])` to
resolve only phases and `specialize` to evaluate the entire expression.

## Green functions and small fields

`G.green` has the three torus rows in the order above and the four
fixed columns in class order. Its coefficients follow the
[generic Green table](https://github.com/oscar-system/GenericCharacterTables.jl/blob/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Greenfunctions/2B2/2B2.jl).
The [Ree F₄ calculation](ree-f4.md) uses the same local functions
with the two nonsplit tori in the opposite order.

There are $Q+3$ rows and classes. At $Q=2$ the `split` and `minus`
domains are empty. The full fixed group has order 20, four linear
characters and one of degree four. Tests compare the symbolic
coefficients and torus exponents of all seven families and the exact
row inner products at $Q=2,8$.
