# Selected ordinary values, independently of the proposed reduction.
# gap3-jm pin: 64365f30757f5374c86511b377d7d98eb15c1e02.
RequirePackage("chevie");;
JsonList:=function(values)
 local i;
 Print("[");
 for i in [1..Length(values)] do
  if i>1 then Print(",");fi;
  if IsList(values[i]) then JsonList(values[i]);else Print(values[i]);fi;
 od;
 Print("]");
end;;
Emit:=function()
 local t,rows,columns,degrees,values,ninth,fourth;
 t:=CharTable("2.S6(3)");
 degrees:=[2835,2457,5265,19683,168,819,195,4536,1,105,78,2106];
 rows:=Filtered([1..Length(t.irreducibles)],i->t.irreducibles[i][1] in degrees);
 fourth:=t.powermap[2]{t.powermap[2]};
 ninth:=t.powermap[3]{t.powermap[3]};
 columns:=Filtered([1..Length(t.orders)],i->t.orders[i] in [1,2,3,9] or ninth[i] in [20,21,22,23,24]);
 values:=List(rows,r->List(columns,c->CoeffsCyc(t.irreducibles[r][c],12)));
 Print("{\"source\":{\"repository\":\"https://github.com/jmichel7/gap3-jm\",",
 "\"commit\":\"64365f30757f5374c86511b377d7d98eb15c1e02\"},",
 "\"table\":\"2.S6(3)\",\"fieldSize\":3,\"conductor\":12,\"rows\":");
 JsonList(rows);Print(",\"columns\":");JsonList(columns);
 Print(",\"orders\":");JsonList(t.orders{columns});
 Print(",\"centralizers\":");JsonList(t.centralizers{columns});
 Print(",\"cube\":");JsonList(t.powermap[3]{columns});
 Print(",\"square\":");JsonList(t.powermap[2]{columns});
 Print(",\"fourth\":");JsonList(fourth{columns});
 Print(",\"ninth\":");JsonList(ninth{columns});
 Print(",\"degrees\":");JsonList(List(rows,r->t.irreducibles[r][1]));
 Print(",\"values\":");JsonList(values);Print("}\n");
end;;
Emit();;
quit;
