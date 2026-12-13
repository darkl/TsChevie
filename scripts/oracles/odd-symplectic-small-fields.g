# Exact ordinary-table controls inside the current symplectic comparison cutoff.
# gap3-jm pin: 64365f30757f5374c86511b377d7d98eb15c1e02.
# The degree-2457 row is calibrated on the known long-root transvection
# restriction (270 on both rational classes), before inspecting mixed values.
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
 local t,degrees,rows,columns,ninth,values,candidates,witness;
 t:=CharTable("2.S6(3)");
 degrees:=[2835,2457,5265,19683,168,819,195,4536,1,105,78,2106];
 candidates:=Filtered([1..Length(t.irreducibles)],i->t.irreducibles[i][1]=2457);
 witness:=List(candidates,r->List([6,8],c->CoeffsCyc(t.irreducibles[r][c],3)));
 rows:=Filtered([1..Length(t.irreducibles)],i->
  t.irreducibles[i][1] in degrees and
  (t.irreducibles[i][1]<>2457 or
   (t.irreducibles[i][6]=270 and t.irreducibles[i][8]=270)));
 ninth:=t.powermap[3]{t.powermap[3]};
 columns:=Filtered([1..Length(t.orders)],i->ninth[i] in [3,4]);
 values:=List(rows,r->t.irreducibles[r]{columns});
 if Length(rows)<>12 or not ForAll(Concatenation(values),IsInt) then
  Error("The calibrated unipotent rows must give twelve integral restrictions");
 fi;
 Print("{\"source\":{\"repository\":\"https://github.com/jmichel7/gap3-jm\",",
 "\"commit\":\"64365f30757f5374c86511b377d7d98eb15c1e02\"},",
 "\"table\":\"2.S6(3)\",\"fieldSize\":3,\"rows\":");
 JsonList(rows);Print(",\"degrees\":");JsonList(List(rows,r->t.irreducibles[r][1]));
 Print(",\"columns\":");JsonList(columns);
 Print(",\"orders\":");JsonList(t.orders{columns});
 Print(",\"centralizers\":");JsonList(t.centralizers{columns});
 Print(",\"square\":");JsonList(t.powermap[2]{columns});
 Print(",\"squareCentralizers\":");JsonList(t.centralizers{t.powermap[2]{columns}});
 Print(",\"ninth\":");JsonList(ninth{columns});
 Print(",\"values\":");JsonList(values);
 Print(",\"degree2457Candidates\":");JsonList(candidates);
 Print(",\"transvectionColumns\":[6,8],\"transvectionWitnessConductor\":3,",
 "\"transvectionWitness\":");JsonList(witness);Print("}\n");
end;;
Emit();;
quit;
