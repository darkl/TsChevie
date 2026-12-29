# Schur functors on ordinary characters

For a [supplied ordinary table](character-tables.md) T, let V be a row
label, a zero-based row index or an ordinary character given as a class
function on T. Each of these operations returns a class function on the
same table, in its original column order.

- `ordinarySchurFunctor(T, V, partition)` uses weakly decreasing positive
  row lengths. The empty partition gives the trivial character.
- `ordinarySymmetricPower(T, V, k)` uses a single row of length k.
- `ordinaryExteriorPower(T, V, k)` uses a single column of height k.

Both powers accept nonnegative integers. The zeroth power is trivial.
A partition with more rows than the degree of V gives zero.

## A complex character

Let g act on V with eigenvalues 1 and ζ₃. In dimension two the shape
(5,2) gives the tensor product of the squared determinant and the third
symmetric power. Its eigenvalues are ζ₃ raised to the powers 2, 3, 4 and 5.
The identity is the middle column, and the decomposition follows row order.

```ts
import {
  CyclotomicNumber as C,
  ordinaryCharacterTable,
  ordinaryExteriorPower,
  ordinarySchurFunctor,
  ordinarySymmetricPower,
} from 'tschevie/characters';

const z = C.rootOfUnity(3);
const T = ordinaryCharacterTable({
  order: 3,
  columns: [
    { label: 'g²', order: 3, classSize: 1 },
    { label: '1', order: 1, classSize: 1 },
    { label: 'g', order: 3, classSize: 1 },
  ],
  rows: [
    { label: 'lambda', values: [z.conjugate(), 1, z] },
    { label: 'one', values: [1, 1, 1] },
    { label: 'dual', values: [z, 1, z.conjugate()] },
  ],
});
const V = T.character('lambda').add(T.constant(1));
const F = ordinarySchurFunctor(T, V, [5, 2]);
const terms = F.decompose().map((t) => t.label + '=' + t.multiplicity);
console.log(F.degree.toBigInt(), terms.join(','));
console.log(
  ordinaryExteriorPower(T, V, 2).value('g').equals(z),
  ordinarySymmetricPower(T, V, 2).value('g').isZero,
);
```

```text
4n lambda=1,one=1,dual=2
true true
```

## Partial powers and replay

Use `ordinarySchurEntry(T, V, partition, column)` to evaluate one class.
The result retains the original `column` and has an exact `value` when
the required traces are known. Otherwise `value` is `undefined` and
`unresolvedPowers` gives the remaining exponents in increasing order,
reduced modulo the element order. Whole-character calls throw a
`RangeError` naming the first unresolved class and its exponents.

For the [partial dihedral example](cyclic-restriction.md#missing-powers)
write pᵢ for the trace at gⁱ. The symmetric square needs p₂, whereas
the shape (2,1) gives (p₁³ − p₃)/3. Its dependence on p₂ cancels.
Here the group law supplies the square map for a second table. In each
copy of the order-eight dihedral class axis, quarter turns square to
the half turn and reflections square to the identity. Squaring also
kills the C₂ factor.

```ts
import {
  ordinaryCharacterTable,
  ordinarySchurEntry,
  ordinarySymmetricPower,
  type OrdinaryCharacterTableInput,
} from 'tschevie/characters';

const input: OrdinaryCharacterTableInput = {
  order: 16,
  columns: [1, 2, 4, 2, 2, 2, 2, 4, 2, 2].map((order, i) => ({
    label: 'a' + i,
    order,
    classSize: [1, 1, 2, 2, 2][i % 5],
  })),
  rows: [{ label: 'rho', values: [2, -2, 0, 0, 0, 2, -2, 0, 0, 0] }],
};
const T = ordinaryCharacterTable(input);
const square = ordinarySchurEntry(T, 'rho', [2], 'a2');
console.log(square.value, square.unresolvedPowers.join(','));
const W = T.character('rho').add(T.constant(1));
console.log(ordinarySchurEntry(T, W, [2, 1], 'a2').value?.toBigInt());
const replay = ordinaryCharacterTable({
  ...input,
  powerMaps: [{ exponent: 2, images: [0, 0, 1, 0, 0, 0, 0, 1, 0, 0] }],
});
console.log(ordinarySymmetricPower(replay, 'rho', 2).value('a2').toBigInt(), T.knownPower('a2', 2));
```

```text
undefined 2
0n
-1n undefined
```

The [cyclic trace calculation](cyclic-restriction.md#missing-powers) uses
compositions and Galois actions. Several possible class labels can give
a common trace. Each unresolved residue gets one formal variable, reused
at every occurrence. The algorithm reports precisely the variables left
after polynomial cancellation. Additional relations between different
residues could determine more values. No search candidate is installed
automatically. To test a [candidate map](character-tables.md#searching-for-prime-power-maps),
build a new table with that map and select the character again on it.

All conclusions assume true ordinary character and power data. Whole
characters are checked for integral nonnegative multiplicities on known
irreducibles and consistency of residual degree and norm. Entrywise
calls cannot perform those global checks. These conditions alone cannot
establish that a finite group realizes the data.

## Character formula

Let λ have weight m. A permutation of cycle type μ acts on the tensor
power of V by permuting the factors. In the trace of its product with
the diagonal action of g, the indices around each i-cycle contract to
give pᵢ = χ(gⁱ). Taking the symmetric-group scalar product with the
irreducible of shape λ extracts the trace on its multiplicity space.
Thus, with aᵢ the number of i-cycles,

$$
s_\lambda(g)=\sum_{\mu\vdash m}\frac{\chi^\lambda(\mu)}{z_\mu}\prod_i p_i^{a_i},
\qquad z_\mu=\prod_i i^{a_i}a_i!.
$$

This includes the centralizer divisor in the implementation of
Chevie.jl's [`schur_functor`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1327-L1368).
Tests evaluate this sum independently. The public operations use
Jacobi–Trudi to avoid enumerating all partitions of m.

For a nonempty shape, choose the smaller of the determinants
$\det(h_{\lambda_i-i+j})$ and $\det(e_{\lambda'_i-i+j})$ for the conjugate shape λ′.
The complete and elementary functions start at 1 for index zero and
vanish at negative indices. Logarithmic differentiation of the generating
products $\prod_j(1-x_jt)^{-1}$ and $\prod_j(1+x_jt)$ over the eigenvalues
of g gives

$$
k h_k=\sum_{i=1}^k p_i h_{k-i},
\qquad k e_k=\sum_{i=1}^k(-1)^{i-1}p_i e_{k-i}.
$$

For an r by r matrix M the same elementary recurrence on the traces
of its first r powers gives $e_r(M)=\det M$. Only positive integers
occur as divisors, so this works even for singular matrices and formal
traces. At the identity the hook-content formula gives the dimension
$\prod_{(i,j)\in\lambda}(\dim V+j-i)/h(i,j)$, where h(i,j) is the hook
length. See I. G. Macdonald, _Symmetric Functions and Hall Polynomials_,
second edition, Chapter I, §§2, 3 and 7.

## Computation limits

All four calls accept a final options object. Use safe integer numbers or
bigints for partition parts, exponents and limits. Exceeding a limit
throws `RangeError`.

| Option      |   Default | Scope                                                          |
| ----------- | --------: | -------------------------------------------------------------- |
| `maxWeight` |       256 | Sum of the parts, checked even for a vanishing character       |
| `maxOrder`  |    65,536 | Element order when resolving powers                            |
| `maxWork`   | 4,000,000 | Logical work shared by all requested columns                   |
| `maxTerms`  |     4,096 | Positive limit on monomials in any one intermediate polynomial |

With h the largest hook and r the smaller of the height and width, only
power sums through h enter the identities. The recurrences use
$O(h^2+r^4)$ polynomial products per class. The work allowance also
charges for validation, trace recovery, hook product bit lengths and
monomial pairs. It does not measure elapsed time or the full cost of
cyclotomic arithmetic. Shape weights and orders used for power resolution
must also fit the JavaScript array length limit.
