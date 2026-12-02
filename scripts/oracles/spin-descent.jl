# Exact Spin component centers and Frobenius-filtered class data from MIT Chevie.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Twisted type D: (C) Frank Luebeck 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
metadata_definitions_only=true
include(joinpath(@__DIR__,"classical-class-metadata.jl"))
metadata_definitions_only=false

function descent_component(A)
  es=elements(A)
  zs=filter(a->all(b->a*b==b*a,es),es)
  Dict("order"=>Int(order(A)),
    "centerElementOrders"=>[collect(x) for x in tally(sort(order.(zs)))],
    "elementOrders"=>[collect(x) for x in tally(sort(order.(es)))])
end

function descent_record(family,n,p,q)
  W=rootdatum(family,n)
  G=W
  if W isa Spets
    G=Group(W)
  end
  geometric=UnipotentClasses(G,p)
  uc=UnipotentClasses(W,p;q)
  classes=map(uc.classes) do c
    g=only(filter(x->x.name==c.name,geometric.classes))
    A=get(c.prop,:AuF,c.Au)
    Dict("partition"=>sort(c.parameter;rev=true),"name"=>c.name,
      "geometricComponent"=>descent_component(g.Au),
      "sourceComponent"=>descent_component(c.Au),
      "rationalClassCount"=>nconjugacy_classes(A),
      "rationalClassNames"=>[Chevie.Ucl.nameclass(c;class=j)
        for j in eachindex(classnames(A))])
  end
  record=Dict{String,Any}("family"=>string(family),"dimension"=>n,
    "characteristic"=>p,"fieldSize"=>q,
    "simpleRoots"=>simpleroots(G),"simpleCoroots"=>simplecoroots(G),"classes"=>classes)
  if W isa Spets
    record["frobenius"]=Int.(W.F)
  end
  record
end

println("TSCHEVIE_SPIN_DESCENT_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-spin-descent-v1\"}")
for (family,dimensions) in [(:spin,[7,9,10,12,14,16,18]),
                            (:halfspin,[8,12,16]),
                            (Symbol("spin-"),[8,10,12,14,16,18])]
  for n in dimensions,(p,q) in [(3,3),(3,9),(5,5),(5,25)]
    record=descent_record(family,n,p,q)
    println("TSCHEVIE_SPIN_DESCENT "*meta_json(record));flush(stdout)
  end
end
