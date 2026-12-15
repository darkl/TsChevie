# Exact ordinary-table controls for characteristic-two SO.
# Run with GAP3 from jmichel7/gap3-jm; the fixture records its commit.
# A8 = SO6+(2). The degree-35 row and order-6, centralizer-6 column
# are unique, so this identification needs no convention for paired labels.
t := CharTable("A8");;
cols := Filtered([1..Length(t.orders)], j -> t.orders[j] = 6 and t.centralizers[j] = 6);;
rows := Filtered([1..Length(t.irreducibles)], j -> t.irreducibles[j][1] = 35);;
Print("EVEN_SO_A8 ", [rows, cols, List(rows, j -> t.irreducibles[j]{cols})], "\n");
# These two D5 columns are kept unordered. No rational-label assignment
# is inferred from their identical orders and centralizer orders.
t := CharTable("O10+(2)");;
cols := Filtered([1..Length(t.orders)], j -> t.orders[j] = 24 and t.centralizers[j] = 96);;
rows := List([868,13888], d -> Position(List(t.irreducibles, r -> r[1]), d));;
Print("EVEN_SO_D5 ", [rows, cols, List(rows, j -> t.irreducibles[j]{cols})], "\n");
quit;
