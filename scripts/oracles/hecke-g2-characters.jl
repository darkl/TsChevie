# Exact G2 Hecke character tables from MIT Chevie.jl.
# G2 data: Meinolf Geck and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed exact coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))

function hecke_g2_record(name,variables,parameters,roots)
  W=coxgroup(:G,2)
  if isnothing(roots)
    H=hecke(W,parameters)
  else
    H=hecke(W,parameters;rootpara=roots)
  end
  ct=CharTable(H);ordinary=CharTable(W);cl=classinfo(W);ch=charinfo(W)
  words=[word(W,w) for w in elements(W)]
  traces=[char_values(H,w) for w in words]
  result=Dict("name"=>name,"family"=>"G2","rank"=>2,"variables"=>variables,
    "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
    "parameters"=>[hecke_poly.(pair,Ref(variables)) for pair in H.para],
    "rowParameters"=>first.(ch.charparams),"rowLabels"=>ch.charnames,
    "columnLabels"=>cl.classnames,"classOrders"=>cl.orders,
    "classWords"=>[w.-1 for w in cl.classwords],
    "centralizers"=>string.(ct.centralizers),"classSizes"=>string.(ct.order.÷ct.centralizers),
    "order"=>string(ct.order),
    "rootProduct"=>hecke_poly(chevieget(:G2,:squv)(H.para,H.rootpara),variables),
    "values"=>[[hecke_poly(c,variables) for c in row] for row in eachrow(ct.irr)],
    "traceWords"=>[w.-1 for w in words],
    "traceValues"=>[[hecke_poly(t[i],variables) for t in traces] for i in axes(ct.irr,1)],
    "groupValues"=>[[string(c) for c in row] for row in eachrow(ordinary.irr)])
  if !isnothing(roots)
    result["explicitRootProduct"]=hecke_poly(prod(roots),variables)
  end
  result
end

function hecke_g2_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["HeckeAlgebras.jl","tbl/weylg2.jl","tbl/util.jl"]
  println(io,"TSCHEVIE_HECKE_G2_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  q,u,v,a,b,c,d=[Mvp(s)*big(1) for s in [:q,:u,:v,:a,:b,:c,:d]]
  specs=[
    ("G2-equal",["q"],[[q,-one(q)],[q,-one(q)]],nothing),
    ("G2-unequal",["u","v"],[[u^2,-one(u)],[v^2,-one(v)]],nothing),
    ("G2-cubic",["q"],[[q^3,-one(q)],[q,-one(q)]],nothing),
    ("G2-reverse-cubic",["q"],[[q,-one(q)],[q^3,-one(q)]],nothing),
    ("G2-general-equal",["a","b"],[[a,b],[a,b]],nothing),
    ("G2-four-roots",["a","b","c","d"],[[a,-b^2//a],[c,-d^2//(b^2*c)]],nothing),
    ("G2-normalized",["u","v"],[[u,-u^-1],[v,-v^-1]],nothing),
    ("G2-rational",["u","v"],[[u^2//4,-one(u)],[9*v^2,-one(v)]],nothing),
    ("G2-explicit-negative",["u","v"],[[u^2,-one(u)],[v^2,-one(v)]],[-u,v]),
    ("G2-explicit-polynomial",["u","v"],[[(u+1)^2,-one(u)],[(v+1)^2,-one(v)]],[u+1,v+1]),
    ("G2-equal-root-hint",["q"],[[q^2,-one(q)],[q^2,-one(q)]],[q,q]),
    ("G2-zero",["q"],[[zero(q),-one(q)],[q,-one(q)]],nothing),
    ("G2-repeated",String[],[[one(q),one(q)],[4*one(q),4*one(q)]],nothing),
    ("G2-group",String[],[[one(q),-one(q)],[one(q),-one(q)]],nothing)]
  for spec in specs
    println(io,"TSCHEVIE_HECKE_G2 "*hecke_json(hecke_g2_record(spec...)));flush(io);GC.gc()
  end
end
if !isdefined(Main,:hecke_g2_definitions_only)||!hecke_g2_definitions_only hecke_g2_export() end
