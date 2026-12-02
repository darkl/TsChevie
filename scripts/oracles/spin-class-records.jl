# Spin class metadata from MIT Chevie.jl Ucl.jl and classical tables.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Twisted type D: (C) Frank Luebeck 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
metadata_definitions_only=true
include(joinpath(@__DIR__,"classical-class-metadata.jl"))
metadata_definitions_only=false
function spin_component(c)
  Dict("order"=>Int(order(c.Au)),
    "invariantFactors"=>isabelian(c.Au) ? Int.(abelian_invariants(c.Au)) : nothing,
    "elementOrders"=>[collect(x) for x in tally(sort(order.(elements(c.Au))))],
    "classNames"=>classnames(c.Au),"characterNames"=>charnames(c.Au))
end
function spin_record(family,n,p;field=1)
  W=rootdatum(family,n);G=W isa Spets ? Group(W) : W
  uc=UnipotentClasses(W,p;q=field);geometric=UnipotentClasses(G,p)
  r=meta_record(family,n,p;field)
  r["simpleRoots"]=simpleroots(G);r["simpleCoroots"]=simplecoroots(G)
  if W isa Spets r["frobenius"]=Int.(W.F) end
  r["sourceComponents"]=[spin_component(c) for c in uc.classes]
  r["untwistedComponents"]=[spin_component(only(filter(x->x.name==c.name,geometric.classes))) for c in uc.classes]
  r["rationalClassCounts"]=[nconjugacy_classes(get(c.prop,:AuF,c.Au)) for c in uc.classes]
  r
end
println("TSCHEVIE_SPIN_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-spin-class-records-v1\"}")
for n in [7,9,13,15,8,10,12,14,16],p in [0,3,5]
  println("TSCHEVIE_SPIN_RECORD "*meta_json(spin_record(:spin,n,p)));flush(stdout)
end
for n in [8,12,16],p in [0,3,5]
  println("TSCHEVIE_SPIN_RECORD "*meta_json(spin_record(:halfspin,n,p)));flush(stdout)
end
for n in [8,10,12,14,16],p in [0,3,5]
  println("TSCHEVIE_SPIN_RECORD "*meta_json(spin_record(Symbol("spin-"),n,p)));flush(stdout)
end
for n in [10,12,14],f in [:spin,Symbol("spin-")],q in [3,9]
  println("TSCHEVIE_SPIN_FIELD "*meta_json(spin_record(f,n,3;field=q)));flush(stdout)
end
