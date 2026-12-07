# Exact standard-trace G2 Schur elements from MIT Chevie.jl.
# G2 data: Meinolf Geck and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed exact coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))
hecke_json(::Nothing)="null"

function schur_g2_record(name,variables,parameters,roots)
  W=coxgroup(:G,2)
  if isnothing(roots)
    H=hecke(W,parameters)
  else
    H=hecke(W,parameters;rootpara=roots)
  end
  info=charinfo(W);ordinary=CharTable(W);labels=first.(info.charparams)
  native=schur_elements(H)
  raw=[chevieget(:G2,:SchurElement)(p,H.para,H.rootpara) for p in labels]
  for (x,y) in zip(native,raw)
    if isnothing(x)
      iszero(y)||error("Native null is not an exact family-formula zero")
    else
      x==y||error("Native Schur vector differs from family formula")
    end
  end
  result=Dict("name"=>name,"family"=>"G2","variables"=>variables,
    "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
    "parameters"=>[hecke_poly.(pair,Ref(variables)) for pair in H.para],
    "rowParameters"=>labels,"rowLabels"=>info.charnames,
    "rootProduct"=>hecke_poly(chevieget(:G2,:squv)(H.para,H.rootpara),variables),
    "schurElements"=>[hecke_poly(x,variables) for x in raw],
    "groupSchurElements"=>fixture_fraction.(schur_elements(hecke(W,big(1)))),
    "groupDimensions"=>fixture_fraction.(ordinary.irr[:,1]),"order"=>string(ordinary.order))
  if !isnothing(roots) result["explicitRootProduct"]=hecke_poly(prod(roots),variables) end
  if any(isnothing,native)
    result["nativeDirectElements"]=[isnothing(x) ? nothing : hecke_poly(x,variables) for x in native]
  end
  if name in ["G2-equal","G2-unequal","G2-four-roots","G2-normalized","G2-group"]
    result["traceCase"]=name
  end
  result
end

function schur_g2_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["HeckeAlgebras.jl","tbl/weylg2.jl","tbl/util.jl"]
  println(io,"TSCHEVIE_SCHUR_G2_SOURCE "*hecke_json(Dict("revision"=>revision,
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
    ("G2-equal-root-hint",["q"],[[q^2,-one(q)],[q^2,-one(q)]],[q,q]),
    ("G2-group",String[],[[one(q),-one(q)],[one(q),-one(q)]],nothing),
    ("G2-minus-one",String[],[[-one(q),-one(q)],[-one(q),-one(q)]],nothing),
    ("G2-repeated",String[],[[one(q),one(q)],[4*one(q),4*one(q)]],nothing)]
  for spec in specs
    println(io,"TSCHEVIE_SCHUR_G2 "*hecke_json(schur_g2_record(spec...)));flush(io);GC.gc()
  end
end
if !isdefined(Main,:schur_g2_definitions_only)||!schur_g2_definitions_only schur_g2_export() end
