# Independent column-name and isotropic-action control.
# GAP 4.14.0, CTblLib 1.3.11. No identification of individual TsChevie rows.
if LoadPackage("ctbllib") = fail then
  Error("CTblLib is required");
fi;
t := CharacterTable("O8-(3)");;
columns := [10,11];;
degrees := List(Irr(t), r -> r[1]);;
rows := List([1,246,819], d -> Positions(degrees,d));;
if not ForAll(rows, p -> Length(p) = 1) then
  Error("The recorded permutation constituents must have unique degrees");
fi;
Print("GAP_VERSION ", GAPInfo.Version, "\n");
Print("CTBLLIB_VERSION ", PackageInfo("ctbllib")[1].Version, "\n");
Print("TABLE ", Identifier(t), "\n");
Print("CLASS_NAMES ", ClassNames(t){columns}, "\n");
Print("ATLAS_NAMES ", AtlasClassNames(t){columns}, "\n");
Print("ORDERS ", OrdersClassRepresentatives(t){columns}, "\n");
Print("CENTRALIZERS ", SizesCentralizers(t){columns}, "\n");
Print("CONSTITUENTS ", rows, "\n");
Print("PERMUTATION_DEGREE ", Sum(rows, p -> Irr(t)[p[1]][1]), "\n");
Print("FIXED_LINES ", List(columns, j -> Sum(rows, p -> Irr(t)[p[1]][j])), "\n");
orderThree := Filtered([1..Length(OrdersClassRepresentatives(t))],
                      j -> OrdersClassRepresentatives(t)[j] = 3);;
pointCounts := List(orderThree,j -> Sum(rows,p -> Irr(t)[p[1]][j]));;
Print("ORDER_THREE_COUNTS ", [orderThree,pointCounts], "\n");
if Filtered(orderThree,j -> Sum(rows,p -> Irr(t)[p[1]][j]) = 22) <> [10]
   or Filtered(orderThree,j -> Sum(rows,p -> Irr(t)[p[1]][j]) = 4) <> [11] then
  Error("The geometric point counts must identify unique order-three columns");
fi;
Display(t, rec(classes := [1,10,11], chars := List(rows,p->p[1])));
QUIT;
