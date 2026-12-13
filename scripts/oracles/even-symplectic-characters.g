# Exact ordinary entries, not a candidate-formula computation.
# Public gap3-jm pin: 64365f30757f5374c86511b377d7d98eb15c1e02.
# Run with -q -b -r -x 240 and the pinned checkout's lib directory.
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
Emit:=function(name,N,columns)
 local t,values;
 t:=CharTable(name);
 values:=List(t.irreducibles,r->List(columns,c->CoeffsCyc(r[c],N)));
 Print("{\"table\":\"",name,"\",\"conductor\":",N,",\"columns\":");
 JsonList(columns);
 Print(",\"orders\":");JsonList(t.orders{columns});
 Print(",\"centralizers\":");JsonList(t.centralizers{columns});
 Print(",\"degrees\":");JsonList(List(t.irreducibles,r->r[1]));
 Print(",\"values\":");JsonList(values);
 Print(",\"cube\":");JsonList(t.powermap[3]{columns});
 Print(",\"fifth\":");JsonList(t.powermap[5]{columns});
 Print("}");
end;;
Print("{\"source\":{\"repository\":\"https://github.com/jmichel7/gap3-jm\",",
 "\"commit\":\"64365f30757f5374c86511b377d7d98eb15c1e02\",",
 "\"method\":\"CharTable and CoeffsCyc; GAP class and character order\"},\"tables\":[");
Emit("S6",1,[1..11]);;
Print(",");
Emit("S6(2)",12,[1,2,3,4,5,6,18,15,16,27,28]);;
Print(",");
Emit("S4(4)",5,[9,10,11,12,13,16,17,18,19]);;
Print("]}\n");
quit;
