# Exact type-D character tables from MIT Chevie.jl src/tbl/weyld.jl.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994--2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))

function hecke_d_parameter(p;character=false)
  if p[end] isa Integer
    pair=character ? [p[1],p[1]] : [p[1],Int[]]
    Dict("bipartition"=>pair,"degeneracy"=>Int(p[end]))
  else
    Dict("bipartition"=>p)
  end
end

function hecke_d_record(name,rank,variables,roots)
  W=coxgroup(:D,rank);H=hecke(W,[roots for _ in 1:rank])
  ct=CharTable(H);ordinary=CharTable(W);cl=classinfo(W);ch=charinfo(W)
  Dict("name"=>name,"family"=>"D","rank"=>rank,"variables"=>variables,
    "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
    "parameters"=>[hecke_poly.(p,Ref(variables)) for p in H.para],
    "rowParameters"=>[hecke_d_parameter(p;character=true) for p in first.(ch.charparams)],
    "columnParameters"=>[hecke_d_parameter(p) for p in first.(cl.classparams)],
    "rowLabels"=>ch.charnames,"columnLabels"=>cl.classnames,
    "classWords"=>[w.-1 for w in cl.classwords],
    "centralizers"=>string.(ct.centralizers),"classSizes"=>string.(ct.order.÷ct.centralizers),
    "order"=>string(ct.order),
    "values"=>[[hecke_poly(c,variables) for c in row] for row in eachrow(ct.irr)],
    "groupValues"=>[[string(c) for c in row] for row in eachrow(ordinary.irr)])
end

function hecke_d_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["HeckeAlgebras.jl","tbl/weyld.jl","tbl/weylbc.jl","tbl/weyla.jl","tbl/cmplximp.jl","tbl/util.jl"]
  println(io,"TSCHEVIE_HECKE_D_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  q,a,b,v=[Mvp(s)*big(1) for s in [:q,:a,:b,:v]]
  specs=vcat([(string("D",n,"-equal"),n,["q"],[q,-one(q)]) for n in 4:8],
    [("D4-general",4,["a","b"],[a,b]),
     ("D5-general",5,["a","b"],[a,b]),
     ("D6-general",6,["a","b"],[a,b]),
     ("D4-normalized",4,["v"],[v,-v^-1]),
     ("D4-rational",4,["q"],[q//2,-one(q)//3]),
     ("D4-polynomial",4,["q"],[q+1,-one(q)]),
     ("D4-zero",4,String[],[zero(q),-one(q)]),
     ("D4-repeated",4,String[],[one(q),one(q)]),
     ("D4-group",4,String[],[one(q),-one(q)])])
  for spec in specs
    println(io,"TSCHEVIE_HECKE_D "*hecke_json(hecke_d_record(spec...)));flush(io);GC.gc()
  end
end
if !isdefined(Main,:hecke_d_definitions_only)||!hecke_d_definitions_only hecke_d_export() end
