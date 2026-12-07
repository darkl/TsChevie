# Exact F4 Hecke character tables from MIT Chevie.jl src/tbl/weylf4.jl.
# Meinolf Geck and Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests read committed exact coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))

# Specialize the native four-root polynomial after cancellation. This keeps
# zero or nonmonomial roots independent of the native ratio implementation.
function hecke_f4_specialize(value,roots)
  result=zero(first(roots))
  for (monomial,coefficient) in pairs(Mvp(value))
    term=Mvp(coefficient)
    for (variable,rootvalue) in zip([:a,:b,:c,:d],roots)
      power=degree(monomial,variable)
      power>=0||error("A four-root character trace has a pole")
      term*=rootvalue^power
    end
    result+=term
  end
  result
end

function hecke_f4_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["HeckeAlgebras.jl","tbl/weylf4.jl","tbl/util.jl"]
  println(io,"TSCHEVIE_HECKE_F4_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  W=coxgroup(:F,4);ordinary=CharTable(W);cl=classinfo(W);ch=charinfo(W)
  println(io,"TSCHEVIE_HECKE_F4_METADATA "*hecke_json(Dict(
    "family"=>"F4","rank"=>4,"cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
    "rowParameters"=>first.(ch.charparams),"rowLabels"=>ch.charnames,
    "columnLabels"=>cl.classnames,"classOrders"=>cl.orders,
    "classWords"=>[w.-1 for w in cl.classwords],
    "centralizers"=>string.(ordinary.centralizers),
    "classSizes"=>string.(ordinary.order.÷ordinary.centralizers),"order"=>string(ordinary.order),
    "groupValues"=>[[string(c) for c in row] for row in eachrow(ordinary.irr)])));flush(io)
  q,u,v,a,b,c,d=[Mvp(s)*big(1) for s in [:q,:u,:v,:a,:b,:c,:d]]
  generic=CharTable(hecke(W,[[a,b],[a,b],[c,d],[c,d]])).irr
  # Every column is homogeneous separately in the two reflection root pairs.
  # These bounds justify homogenization with no inverses or splitting extension.
  for (j,word) in enumerate(cl.classwords), value in generic[:,j], (m,_) in pairs(Mvp(value))
    powers=[degree(m,s) for s in [:a,:b,:c,:d]]
    all(>=(0),powers)||error("Unexpected Laurent denominator in four-root trace")
    sum(powers[1:2])==count(<=(2),word)||error("Long-root degree differs")
    sum(powers[3:4])==count(>(2),word)||error("Short-root degree differs")
  end
  specs=[
    ("F4-equal",["q"],[[q,-one(q)],[q,-one(q)]],false),
    ("F4-unequal",["u","v"],[[u,-one(u)],[v,-one(v)]],false),
    ("F4-swapped",["u","v"],[[v,-one(v)],[u,-one(u)]],false),
    ("F4-four-roots",["a","b","c","d"],[[a,b],[c,d]],false),
    ("F4-normalized",["u","v"],[[u,-u^-1],[v,-v^-1]],false),
    ("F4-rational",["u","v"],[[u//2,-one(u)//3],[v//3,-one(v)//2]],false),
    ("F4-polynomial",["u","v"],[[u+1,-one(u)],[v+1,-one(v)]],true),
    ("F4-zero-long-first",["q"],[[zero(q),-one(q)],[q,-one(q)]],true),
    ("F4-zero-long-second",["q"],[[q,zero(q)],[q,-one(q)]],true),
    ("F4-zero-short-first",["q"],[[q,-one(q)],[zero(q),-one(q)]],true),
    ("F4-zero-short-second",["q"],[[q,-one(q)],[q,zero(q)]],true),
    ("F4-nilpotent",String[],[[zero(q),zero(q)],[zero(q),zero(q)]],true),
    ("F4-repeated",String[],[[one(q),one(q)],[4*one(q),4*one(q)]],false),
    ("F4-group",String[],[[one(q),-one(q)],[one(q),-one(q)]],false)]
  for (name,variables,rootPairs,specialize) in specs
    parameters=[rootPairs[1],rootPairs[1],rootPairs[2],rootPairs[2]]
    if specialize
      roots=vcat(rootPairs...)
      values=map(x->hecke_f4_specialize(x,roots),generic)
      construction="generic-polynomial-specialization"
    else
      values=CharTable(hecke(W,parameters)).irr
      construction="native-table"
    end
    record=Dict("name"=>name,"variables"=>variables,"construction"=>construction,
      "parameters"=>[hecke_poly.(pair,Ref(variables)) for pair in parameters],
      "values"=>[[hecke_poly(c,variables) for c in row] for row in eachrow(values)])
    println(io,"TSCHEVIE_HECKE_F4 "*hecke_json(record));flush(io);GC.gc()
  end
end
if !isdefined(Main,:hecke_f4_definitions_only)||!hecke_f4_definitions_only hecke_f4_export() end
