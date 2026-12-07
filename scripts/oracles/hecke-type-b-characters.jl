# Exact type-B unequal-parameter character tables from MIT Chevie.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994--2012; imprimitive character data
# (C) 1998- Gunter Malle and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))

function hecke_b_record(name,rank,variables,special,chain;cartanType=2)
  W=coxgroup(:B,rank,cartanType)
  H=hecke(W,vcat([special],[chain for _ in 2:rank]))
  ct=CharTable(H);ordinary=CharTable(W);cl=classinfo(W);ch=charinfo(W)
  Dict("name"=>name,"family"=>"B","rank"=>rank,"variables"=>variables,
    "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
    "parameters"=>[hecke_poly.(p,Ref(variables)) for p in H.para],
    "rowBipartitions"=>first.(ch.charparams),"columnBipartitions"=>first.(cl.classparams),
    "rowLabels"=>ch.charnames,"columnLabels"=>cl.classnames,
    "classWords"=>[w.-1 for w in cl.classwords],
    "centralizers"=>string.(ct.centralizers),"classSizes"=>string.(ct.order.÷ct.centralizers),
    "order"=>string(ct.order),
    "values"=>[[hecke_poly(c,variables) for c in row] for row in eachrow(ct.irr)],
    "groupValues"=>[[string(c) for c in row] for row in eachrow(ordinary.irr)])
end

function hecke_b_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["HeckeAlgebras.jl","tbl/weylbc.jl","tbl/cmplximp.jl","tbl/util.jl"]
  println(io,"TSCHEVIE_HECKE_B_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  Q,q,a,b,c,d,v,w=[Mvp(s)*big(1) for s in [:Q,:q,:a,:b,:c,:d,:v,:w]]
  specs=vcat([(string("B",n,"-unequal"),n,["Q","q"],[Q,-one(Q)],[q,-one(q)]) for n in 2:6],
    [("B2-equal",2,["q"],[q,-one(q)],[q,-one(q)]),
     ("B2-general",2,["a","b","c","d"],[a,b],[c,d]),
     ("B3-general",3,["a","b","c","d"],[a,b],[c,d]),
     ("B3-normalized",3,["v","w"],[v,-v^-1],[w,-w^-1]),
     ("B3-rational",3,["Q","q"],[Q//2,-one(Q)//3],[q//5,-one(q)//7]),
     ("B3-polynomial",3,["Q","q"],[Q+1,-one(Q)],[q+1,-one(q)]),
     ("B2-special-zero",2,["q"],[zero(q),-one(q)],[q,-one(q)]),
     ("B3-chain-zero",3,["Q"],[Q,-one(Q)],[zero(q),-one(q)]),
     ("B4-group",4,String[],[one(q),-one(q)],[one(q),-one(q)])])
  for spec in specs
    println(io,"TSCHEVIE_HECKE_B "*hecke_json(hecke_b_record(spec...)));flush(io);GC.gc()
  end
  println(io,"TSCHEVIE_HECKE_B "*hecke_json(hecke_b_record("C3-unequal",3,["Q","q"],[Q,-one(Q)],[q,-one(q)];cartanType=1)));flush(io)
end
if !isdefined(Main,:hecke_b_definitions_only)||!hecke_b_definitions_only hecke_b_export() end
