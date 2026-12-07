# Exact standard-trace F4 Schur elements from MIT Chevie.jl.
# Meinolf Geck and Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only; ordinary tests use committed exact coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))
hecke_json(::Nothing)="null"

function schur_f4_models()
  rows=chevieget(:F4,:SchurData);source=chevieget(:F4,:SchurModels)
  names=unique([r[:name] for r in rows])
  models=map(names) do name
    r=source[Symbol(name)]
    !haskey(r,:root) && !haskey(r,:rootUnity) || error("Unexpected splitting extension")
    powers(v)=begin
      v=Int.(v);length(v)==4 || error("Root exponent arity differs")
      v[1]+v[2]==0 && v[3]+v[4]==0 || error("Schur model is not pair-scale invariant")
      v
    end
    Dict("name"=>name,"coefficient"=>get(r,:coeff,1),
      "shift"=>powers(get(r,:factor,zeros(Int,4))),
      "factors"=>[Dict("powers"=>powers(v),"order"=>n) for (v,n) in r[:vcyc]])
  end
  descriptors=[Dict("model"=>only(findall(==(r[:name]),names))-1,"order"=>r[:order].-1) for r in rows]
  Dict("models"=>models,"rows"=>descriptors)
end

function schur_f4_trace(H,values,variables)
  factors=factorized_schur_elements(H)
  # Reduce nonempty factor lists directly: the pinned CycPol array-lcm helper
  # requests an unavailable one(CycPol). This uses its binary lcm unchanged.
  common=deepcopy(first(factors));common.factor=one(common.factor);empty!(common.vcyc)
  for f in factors, term in f.vcyc
    i=findfirst(t->t.monomial==term.monomial,common.vcyc)
    if isnothing(i)
      push!(common.vcyc,term)
    else
      common.vcyc[i]=(pol=lcm(common.vcyc[i].pol,term.pol),monomial=term.monomial)
    end
  end
  expand=Chevie.HeckeAlgebras.expand
  denominator=expand(common;c=big(1))
  cofactors=[expand(common//s;c=big(1)) for s in factors]
  for (s,c) in zip(values,cofactors)
    s*c==denominator || error("Native common denominator differs")
  end
  chars=CharTable(H).irr;words=classinfo(H.W).classwords
  for j in eachindex(words)
    actual=sum(chars[i,j]*cofactors[i] for i in eachindex(values))
    actual==(isempty(words[j]) ? denominator : zero(denominator)) || error("Native canonical trace identity differs")
  end
  println("F4_SCHUR_TRACE_TERMS ",variables," denominator=",length(hecke_poly(denominator,variables)),
    " cofactors=",sum(length(hecke_poly(c,variables)) for c in cofactors));flush(stdout)
  Dict("denominator"=>hecke_poly(denominator,variables),
    "cofactors"=>[hecke_poly(c,variables) for c in cofactors],
    "classWords"=>[w.-1 for w in words])
end

function schur_f4_record(name,variables,pairs;trace=false)
  W=coxgroup(:F,4);H=hecke(W,[pairs[1],pairs[1],pairs[2],pairs[2]])
  info=charinfo(W);labels=first.(info.charparams)
  values=[chevieget(:F4,:SchurElement)(p,H.para,H.rootpara) for p in labels]
  native=schur_elements(H)
  for (x,y) in zip(native,values)
    if isnothing(x)
      iszero(y) || error("Native null is not an exact formula zero")
    else
      x==y || error("Native Schur vector differs from family formula")
    end
  end
  result=Dict("name"=>name,"variables"=>variables,
    "parameters"=>[hecke_poly.(p,Ref(variables)) for p in H.para],
    "rowParameters"=>labels,"rowLabels"=>info.charnames,
    "schurElements"=>[hecke_poly(s,variables) for s in values])
  if any(isnothing,native)
    result["nativeDirectElements"]=[isnothing(s) ? nothing : hecke_poly(s,variables) for s in native]
  end
  if trace result["trace"]=schur_f4_trace(H,values,variables) end
  result
end

function schur_f4_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  files=["HeckeAlgebras.jl","tbl/weylf4.jl","tbl/util.jl","tbl/exceptio.jl"]
  println(io,"TSCHEVIE_SCHUR_F4_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),
      "sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  W=coxgroup(:F,4);ordinary=CharTable(W);info=charinfo(W)
  println(io,"TSCHEVIE_SCHUR_F4_MODELS "*hecke_json(merge(schur_f4_models(),
    Dict("rowParameters"=>first.(info.charparams),"rowLabels"=>info.charnames,
      "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
      "groupDimensions"=>fixture_fraction.(ordinary.irr[:,1]),
      "groupSchurElements"=>fixture_fraction.(schur_elements(hecke(W,big(1)))),"order"=>string(ordinary.order)))));flush(io)
  q,u,v,a,b,c,d=[Mvp(s)*big(1) for s in [:q,:u,:v,:a,:b,:c,:d]]
  specs=[
    ("F4-equal",["q"],[[q,-one(q)],[q,-one(q)]],true),
    ("F4-unequal",["u","v"],[[u,-one(u)],[v,-one(v)]],true),
    ("F4-swapped",["u","v"],[[v,-one(v)],[u,-one(u)]],false),
    ("F4-weighted",["q"],[[q^2,-one(q)],[q,-one(q)]],false),
    ("F4-reverse-weighted",["q"],[[q,-one(q)],[q^2,-one(q)]],false),
    ("F4-four-roots",["a","b","c","d"],[[a,b],[c,d]],false),
    ("F4-normalized",["u","v"],[[u,-u^-1],[v,-v^-1]],false),
    ("F4-rational",["u","v"],[[u//2,-one(u)//3],[v//3,-one(v)//2]],false),
    ("F4-reverse-long-roots",["u","v"],[[-one(u),u],[v,-one(v)]],false),
    ("F4-reverse-both-roots",["u","v"],[[-one(u),u],[-one(v),v]],false),
    ("F4-repeated",String[],[[one(q),one(q)],[4*one(q),4*one(q)]],false),
    ("F4-minus-one",String[],[[-one(q),-one(q)],[-one(q),-one(q)]],false),
    ("F4-group",String[],[[one(q),-one(q)],[one(q),-one(q)]],true),
  ]
  for (name,variables,pairs,trace) in specs
    println(io,"TSCHEVIE_SCHUR_F4 "*hecke_json(schur_f4_record(name,variables,pairs;trace)));flush(io);GC.gc()
  end
end

if !isdefined(Main,:schur_f4_definitions_only)||!schur_f4_definitions_only
  schur_f4_export()
end
