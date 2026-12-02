# Geometric class records from MIT Chevie.jl Ucl.jl and weyla/weylbc data.
# Copyright (c) 2025 Jean Michel and contributors.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012; see LICENSES/Chevie.jl.txt.
using Chevie
class_revision=readchomp(`git -C $(dirname(dirname(pathof(Chevie)))) rev-parse HEAD`)
class_revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Unexpected class-data reference revision")
classes_escape(s)=replace(replace(replace(string(s),"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
classes_json(x::AbstractString)="\""*classes_escape(x)*"\""
classes_json(x::Integer)=string(x)
classes_json(x::AbstractVector)="["*join(classes_json.(x),",")*"]"
classes_json(x::Dict)="{"*join([classes_json(string(k))*":"*classes_json(x[k]) for k in sort(collect(keys(x)))],",")*"}"
println("TSCHEVIE_CLASSES_SOURCE {\"revision\":\""*class_revision*"\",\"schema\":\"chevie-geometric-classes-v1\"}");flush(stdout)
function export_classes(family,args,p)
  W=rootdatum(family,args...);uc=UnipotentClasses(W,p)
  row=Dict("family"=>string(family),"parameters"=>args,"characteristic"=>p,
    "rootRank"=>rank(W),"semisimpleRank"=>semisimplerank(W),
    "classes"=>[Dict("partition"=>sort(c.parameter;rev=true),"name"=>c.name,
      "dimension"=>2*(nref(W)-c.dimBu),"dimBu"=>c.dimBu,
      "componentGroupOrder"=>Int(order(c.Au))) for c in uc.classes])
  println("TSCHEVIE_CLASSES "*classes_json(row));flush(stdout)
end
for n in [2,4,6,9,10], family in [:gl,:pgl,:sl], p in [0,2,3]
  export_classes(family,[n],p)
end
for args in [[4,2],[6,2],[6,3]], p in [0,2,3]
  export_classes(:slmod,args,p)
end
for n in 1:8, family in [:sp,:psp,:csp], p in [0,3]
  export_classes(family,[2n],p)
end
