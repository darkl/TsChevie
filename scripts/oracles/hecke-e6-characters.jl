# Exact equal-parameter E6 Hecke traces from MIT Chevie.jl src/tbl/weyle6.jl.
# Meinolf Geck and Jean Michel; table origin: Meinolf Geck, April 1992.
# Copyright (C) 1994-2001 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests read committed exact coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))

# Substitute after the native ratio has canceled. The checked two-root degrees
# make this valid for zero or nonmonomial roots as a polynomial identity.
function hecke_e6_specialize(value,roots)
  result=zero(first(roots))
  for (monomial,coefficient) in pairs(Mvp(value))
    term=Mvp(coefficient)
    for (variable,rootvalue) in zip([:a,:b],roots)
      exponent=degree(monomial,variable)
      exponent>=0||error("A two-root E6 trace has a pole")
      term*=rootvalue^exponent
    end
    result+=term
  end
  result
end

function hecke_e6_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["HeckeAlgebras.jl","tbl/weyle6.jl","tbl/util.jl"]
  println(io,"TSCHEVIE_HECKE_E6_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials",
      "version"=>string(Base.pkgversion(parentmodule(Mvp))),
      "sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  W=coxgroup(:E,6);ordinary=CharTable(W);cl=classinfo(W);ch=charinfo(W)
  println(io,"TSCHEVIE_HECKE_E6_METADATA "*hecke_json(Dict(
    "family"=>"E6","rank"=>6,"cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
    "rowParameters"=>first.(ch.charparams),"rowLabels"=>ch.charnames,
    "columnLabels"=>cl.classnames,"classOrders"=>cl.orders,
    "classWords"=>[w.-1 for w in cl.classwords],
    "centralizers"=>string.(ordinary.centralizers),
    "classSizes"=>string.(ordinary.order.÷ordinary.centralizers),"order"=>string(ordinary.order),
    "groupValues"=>[[string(c) for c in row] for row in eachrow(ordinary.irr)])));flush(io)
  q,v,a,b=[Mvp(s)*big(1) for s in [:q,:v,:a,:b]]
  generic=CharTable(hecke(W,[[a,b] for _ in 1:6])).irr
  for (j,word) in enumerate(cl.classwords), value in generic[:,j], (m,_) in pairs(Mvp(value))
    exponents=[degree(m,s) for s in [:a,:b]]
    all(>=(0),exponents)||error("Unexpected Laurent denominator in two-root E6 trace")
    sum(exponents)==length(word)||error("E6 class-word degree differs")
  end
  specs=[
    ("E6-equal",["q"],[q,-one(q)],false),
    ("E6-square",["q"],[q^2,-one(q)],false),
    ("E6-two-roots",["a","b"],[a,b],false),
    ("E6-normalized",["v"],[v,-v^-1],false),
    ("E6-rational",["a","b"],[a//2,-b//3],false),
    ("E6-reversed",["q"],[-one(q),q],false),
    ("E6-polynomial",["a","b"],[a+1,b-1],true),
    ("E6-zero-first",String[],[zero(q),-one(q)],true),
    ("E6-zero-second",["q"],[q,zero(q)],true),
    ("E6-nilpotent",String[],[zero(q),zero(q)],true),
    ("E6-repeated",String[],[one(q),one(q)],false),
    ("E6-group",String[],[one(q),-one(q)],false)]
  for (name,variables,roots,specialize) in specs
    parameters=[roots for _ in 1:6]
    if specialize
      values=map(x->hecke_e6_specialize(x,roots),generic)
      construction="generic-polynomial-specialization"
    else
      values=CharTable(hecke(W,parameters)).irr
      construction="native-table"
    end
    record=Dict("name"=>name,"variables"=>variables,"construction"=>construction,
      "parameters"=>[hecke_poly.(pair,Ref(variables)) for pair in parameters],
      "values"=>[[hecke_poly(c,variables) for c in row] for row in eachrow(values)])
    println(io,"TSCHEVIE_HECKE_E6 "*hecke_json(record));flush(io);GC.gc()
  end
end

if !isdefined(Main,:hecke_e6_definitions_only)||!hecke_e6_definitions_only
  hecke_e6_export()
end
