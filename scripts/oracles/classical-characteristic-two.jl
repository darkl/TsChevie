# Exact split B/C/D values in characteristic two from MIT Chevie.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012 (weylbc).
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001 (weyld).
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
sp_values_definitions_only=true
include(joinpath(@__DIR__,"classical-sp.jl"))
sp_values_definitions_only=false
include(joinpath(@__DIR__,"reused-classical-p2.jl"))

function p2_value_cases()
  cases=Tuple{Symbol,Int}[]
  append!(cases,[(f,2) for f in [:sp,:psp,:csp,:sl,:pgl,:gl]])
  append!(cases,[(f,3) for f in [:pso,:so,:spin,:gpin]])
  for n in [5,7],f in [:pso,:so,:spin,:gpin] push!(cases,(f,n)) end
  append!(cases,[(:so,9),(:spin,13)])
  for n in [4,6],f in [:sp,:psp,:csp] push!(cases,(f,n)) end
  append!(cases,[(:sp,8),(:csp,8),(:sp,12),(:psp,12)])
  append!(cases,[(f,8) for f in [:pso,:so,:spin,:cso,:gpin,:halfspin]])
  append!(cases,[(:so,10),(:spin,10),(:cso,10),(:pso,12),(:halfspin,12)])
  cases
end

# In split characteristic two these specializations are integers. Check the
# full exact radical form first, then store canonical decimal integers.
function p2_numeric_matrix(symbolic,numeric,Q,p,f)
  sp_numeric_matrix(symbolic,numeric,Q,p,f)
  string.(BigInt.(numeric))
end

function p2_value_record(family,n;data=nothing)
  p2_require_cache_api()
  if isnothing(data)
    W=rootdatum(family,n);uc=UnipotentClasses(W,2)
    icc=[ICCTable(uc,i) for i in eachindex(uc.springerseries)]
  else
    data.family==family && data.n==n || error("Cached group parameters differ")
    W=data.W;uc=data.uc;icc=data.pieces
  end
  r=semisimplerank(W);v=Mvp(:v);transforms=p2_row_transforms(uc)
  (;g,u,gl,ul)=p2_reused_tables(uc,v^2;icc,transforms)
  uw=UnipotentCharacters(W)
  type=family in [:sp,:psp,:csp] ? "C" : "B"
  if iseven(n) && !(family in [:sp,:psp,:csp,:sl,:gl,:pgl]) type="D" end
  if r==1 type="A" end
  parameters=Vector[];degeneracies=Any[];green_names=String[]
  for (i,s) in enumerate(uc.springerseries)
    R=s[:relgroup];m=semisimplerank(R)
    if r==1
      parts=[Int.(only(p)) for p in classinfo(R).classparams]
      append!(parameters,parts);append!(degeneracies,fill(nothing,length(parts)))
      append!(green_names,join.(parts))
    elseif type=="D" && i==1
      pp=chevieget(:imp,:classinfo)(2,2,r)[:classparams]
      append!(parameters,[p[1:2] for p in pp])
      for p in pp
        d=length(p)==3 ? p[3] : nothing
        push!(degeneracies,d)
        label="D"*string(r)*":"*join(p[1],",")*"|"*join(p[2],",")
        push!(green_names,isnothing(d) ? label : label*"#"*string(d))
      end
    else
      pp=sp_signed_parameters(R);append!(parameters,pp)
      append!(degeneracies,fill(nothing,length(pp)))
      prefix=type=="D" ? "B" : type
      append!(green_names,[prefix*string(m)*":"*join(p[1],",")*"|"*join(p[2],",") for p in pp])
    end
  end
  symbols=Any[];symbol_degeneracies=Any[];partitions=Vector[]
  if r==1
    partitions=[Int.(last(only(p))) for p in uw.charParams]
    unipotent_names=charnames(uw)
  else
    symbols=[only(s).S for s in uw.charSymbols]
    symbol_degeneracies=[only(s).repeats==2 ? only(s).no : nothing for s in uw.charSymbols]
    unipotent_names=map(symbols,symbol_degeneracies) do s,d
      label="("*join(s[1],",")*"|"*join(s[2],",")*")"
      isnothing(d) ? label : label*"#"*string(d)
    end
  end
  classes=map(uc.classes) do c
    p=r==1 ? c.parameter : c.parameter[1]
    marked=r==1 ? Int[] : c.parameter[2]
    Dict("partition"=>sort(p;rev=true),"epsilonZeroParts"=>sort(marked),"name"=>c.name,
      "dimBu"=>c.dimBu,"componentClassNames"=>classnames(c.Au),
      "componentCharacterNames"=>charnames(c.Au),"componentCharacters"=>Int.(CharTable(c.Au).irr))
  end
  column_names=[uc.classes[c].name*(order(uc.classes[c].Au)==1 ? "" : "("*classnames(uc.classes[c].Au)[a]*")") for (c,a) in g.classes]
  local_names=[uc.classes[c].name*"^("*charnames(uc.classes[c].Au)[a]*")" for (c,a) in gl.locsys]
  series=map(enumerate(uc.springerseries)) do (i,s)
    hc=get(s,:hc,i==1 ? 1 : 0)
    Dict("relativeRank"=>semisimplerank(s[:relgroup]),"defect"=>get(s,:defect,nothing),
      "levi"=>s[:levi].-1,"hc"=>hc,"localSystems"=>[x.-1 for x in s[:locsys]],
      "almostCharacterRows"=>hc==0 ? Int[] : charnumbers(uw.almostHarishChandra[hc]).-1,
      "scalars"=>get(s,:scalars,ones(Int,length(s[:locsys]))))
  end
  powers=[1,2,3]
  specializations=map(powers) do f
    Q=big(2)^f;field=UnipotentClasses(W,2;q=Q)
    getindex.(field.springerseries,:locsys)==getindex.(uc.springerseries,:locsys) || error("Field-dependent Springer rows")
    getindex.(field.springerseries,:Z)==getindex.(uc.springerseries,:Z) || error("Field-dependent central characters")
    numeric=p2_reused_tables(uc,Q;icc,transforms)
    gq=numeric.g;uq=numeric.u
    gq.classes==g.classes || error("Characteristic-two rational labels depend on the field")
    sp_numeric_matrix(gl.scalar,numeric.gl.scalar,Q,2,f)
    sp_numeric_matrix(ul.scalar,numeric.ul.scalar,Q,2,f)
    Dict("fieldSize"=>string(Q),"characteristic"=>2,"frobeniusPower"=>f,
      "green"=>p2_numeric_matrix(g.scalar,gq.scalar,Q,2,f),
      "unipotent"=>p2_numeric_matrix(u.scalar,uq.scalar,Q,2,f),
      "classSizes"=>string.(BigInt.(gq.cardClass)))
  end
  Dict("family"=>string(family),"dimension"=>n,"characteristic"=>2,"type"=>type,
    "rank"=>r,"rootRank"=>Chevie.rank(W),"simpleRoots"=>simpleroots(W),"simpleCoroots"=>simplecoroots(W),
    "geometricClasses"=>classes,"rationalClasses"=>[x.-1 for x in g.classes],
    "columnNames"=>column_names,"localSystems"=>[x.-1 for x in gl.locsys],
    "localSystemNames"=>local_names,"springerSeries"=>series,
    "greenRowNames"=>green_names,"rowParameters"=>parameters,"rowDegeneracies"=>degeneracies,
    "sourceGreenClassNames"=>classnames.(g.relgroups),"unipotentRowNames"=>unipotent_names,
    "unipotentPartitions"=>partitions,"unipotentSymbols"=>symbols,"symbolDegeneracies"=>symbol_degeneracies,
    "sourceUnipotentNames"=>charnames(uw),"green"=>fixture_polynomial.(g.scalar),
    "unipotent"=>fixture_polynomial.(u.scalar),"localGreen"=>fixture_polynomial.(gl.scalar),
    "localUnipotent"=>fixture_polynomial.(ul.scalar),"classSizes"=>fixture_polynomial.(g.cardClass),
    "specializations"=>specializations)
end

function p2_export_values()
  println("TSCHEVIE_CLASSICAL_P2_SOURCE "*meta_json(p2_source_provenance("chevie-classical-p2-values-v1")));flush(stdout)
  for (family,n) in p2_value_cases()
    println("TSCHEVIE_CLASSICAL_P2 "*meta_json(p2_value_record(family,n)));flush(stdout)
    GC.gc()
  end
end
if !isdefined(Main,:p2_values_definitions_only) || !p2_values_definitions_only
  p2_export_values()
end
