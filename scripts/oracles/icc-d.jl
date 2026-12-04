# Exact split-D ICC data from MIT Chevie.jl Ucl.jl and tbl/weyld.jl.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Spin central quotients: Lusztig, Character sheaves on disconnected groups, II, Section 14.
using LinearAlgebra: det
icc_bc_definitions_only=true
half_spin_values_definitions_only=true
gspin_values_definitions_only=true
include(joinpath(@__DIR__,"icc-bc.jl"))
include(joinpath(@__DIR__,"half-spin-values.jl"))
include(joinpath(@__DIR__,"gspin-values.jl"))

function icc_d_cases()
  cases=Tuple{String,Int,Int,Int,Int,String}[]
  for r in [4,5,6],family in ["pso","so","spin","cso","gpin","gspin"],p in [0,2]
    push!(cases,(family,r,0,p,1,"all"))
  end
  for r in [4,6],o in [0,1],p in [0,2]
    push!(cases,("halfspin",r,o,p,1,"all"))
  end
  for r in [7,8],family in ["pso","so","spin","cso","gpin","gspin"],p in [0,2]
    push!(cases,(family,r,0,p,1,"nonprincipal"))
  end
  for o in [0,1],p in [0,2]
    push!(cases,("halfspin",8,o,p,1,"nonprincipal"))
  end
  append!(cases,[("spin",5,0,0,Q,"all") for Q in [3,5,9]])
  append!(cases,[("spin",7,0,0,Q,"nonprincipal") for Q in [3,5]])
  append!(cases,[("gspin-inverse",4,0,p,1,"all") for p in [0,2]])
  append!(cases,[("spin-torus",4,0,p,1,"all") for p in [0,2]])
  append!(cases,[("spin-torus",5,0,0,Q,"all") for Q in [3,5]])
  append!(cases,[("halfspin-torus",4,o,0,1,"all") for o in [0,1]])
  append!(cases,[("so-reordered",4,0,0,1,"all"),("cso-shear",6,0,2,1,"all"),
    ("spin",6,0,3,1,"all"),("halfspin",6,0,5,1,"all")])
  cases
end

function icc_d_group(family,r,o)
  if family in ["gspin","gspin-inverse"]
    return gspin_oracle_group(2r;invert_center=family=="gspin-inverse")
  elseif family in ["halfspin","halfspin-torus"]
    G=half_spin_group(r,o)
  elseif family=="spin-torus"
    G=rootdatum(:spin,2r)
  elseif family=="so-reordered"
    base=rootdatum(:so,2r);perm=[3,1,4,2]
    G=rootdatum(simpleroots(base)[perm,:],simplecoroots(base)[perm,:])
  elseif family=="cso-shear"
    base=rootdatum(:cso,2r);U=Matrix{Int}(I,rank(base),rank(base));V=copy(U)
    U[1,2]=1;V[1,2]=-1
    G=rootdatum(simpleroots(base)*U,simplecoroots(base)*transpose(V))
  else
    G=rootdatum(Symbol(family),2r)
  end
  if family in ["spin-torus","halfspin-torus"]
    padding=zeros(Int,semisimplerank(G),1)
    G=rootdatum(hcat(simpleroots(G),padding),hcat(simplecoroots(G),padding))
  end
  spets(G)
end

function icc_d_context(family,r,o,p,Q)
  W=icc_d_group(family,r,o);G=Group(W);sourceToInputRoot=collect(1:r)
  sourceW=W;transport=nothing
  if family=="so-reordered"
    # D4 has three outer nodes. The public canonical frame places the
    # input roots in order (2,3,1,4), a triality relabeling of this SO datum.
    # Its weight-lattice image is the second half-spin form. Certify the
    # reference with both the paired-root permutation and an ambient
    # unimodular basis change; Jordan labels then use that declared frame.
    canonical=half_spin_group(r,1);sourceToInputRoot=[2,3,1,4]
    targetRoots=simpleroots(G)[sourceToInputRoot,:]
    targetCoroots=simplecoroots(G)[sourceToInputRoot,:]
    basis=inv(Rational{BigInt}.(simpleroots(canonical)))*targetRoots
    all(isinteger,basis) && abs(det(basis))==1 || error("Nonintegral D4 root-frame isomorphism")
    inverseBasis=inv(basis)
    simpleroots(canonical)*basis==targetRoots || error("Root-frame transport differs")
    simplecoroots(canonical)*transpose(inverseBasis)==targetCoroots || error("Coroot-frame transport differs")
    sourceW=spets(canonical)
    raw=UnipotentClasses(W,p;q=Q)
    transport=Dict("status"=>"canonical-root-and-lattice-isomorphism",
      "basis"=>Int.(basis),"inverseBasis"=>Int.(inverseBasis),
      "sourceSimpleRoots"=>simpleroots(canonical),"sourceSimpleCoroots"=>simplecoroots(canonical),
      "sourceToInputRoots"=>sourceToInputRoot.-1,
      "referenceOnlyNative"=>Dict("status"=>"reference-only",
        "componentGroupOrders"=>[Int(order(c.Au)) for c in raw.classes],
        "series"=>[Dict("centralCharacter"=>meta_phase.(s[:Z]),"relativeCartan"=>icc_center_cartan(s[:relgroup]),"localSystems"=>[x.-1 for x in s[:locsys]]) for s in raw.springerseries]))
  end
  uc=UnipotentClasses(sourceW,p;q=Q)
  geometric=uc.classes;models=nothing;quotient=nothing;phase=nothing
  toGeometric=collect(eachindex(uc.classes));spin=family in ["spin","spin-torus"]
  half=family in ["halfspin","halfspin-torus","so-reordered"]
  if p!=2 && spin
    quotient=UnipotentClasses(spets(rootdatum(:so,2r)),p;q=Q)
    [c.name for c in quotient.classes]==[c.name for c in uc.classes] || error("Spin/SO support order differs")
    geometric=quotient.classes
    models=spin_component_models(quotient,r,isodd(r) && mod(Q,4)==3)
  elseif p!=2 && half
    halfOrientation=o
    if family=="so-reordered"
      halfOrientation=1
    end
    context=half_spin_context(r,halfOrientation,p,Q,false)
    quotient=context["base"];geometric=context["originalClasses"];models=context["models"]
    toGeometric=context["sourceToTarget"];phase=context["kernel"]["phase"]
    rank(context["group"])==r || error("Half-spin rank differs")
  end
  sourceSystems=map(uc.springerseries) do s
    faithful=(spin && spin_is_faithful(s,r)) || (half && last(s[:Z])==-1)
    systems=s[:locsys]
    if models!==nothing
      if faithful
        systems=map(s[:locsys]) do (c,a)
          target=toGeometric[c];model=models[target]
          if half
            return [target,model["baseOrder"]+1]
          end
          k=findfirst(==(first(s[:Z])),model["phases"])
          k===nothing && error("Missing Spin volume phase")
          [target,model["soOrder"]+k]
        end
      else
        candidates=findall(quotient.springerseries) do t
          semisimplerank(t[:relgroup])==semisimplerank(s[:relgroup]) && (!spin || first(t[:Z])==first(s[:Z]))
        end
        length(candidates)==1 || error("Ambiguous quotient Springer series")
        systemsFromQuotient=quotient.springerseries[only(candidates)][:locsys]
        first.(systemsFromQuotient)==first.(s[:locsys]) || error("Quotient support correspondence differs")
        systems=[[toGeometric[c],a] for (c,a) in systemsFromQuotient]
      end
    end
    (systems=systems,faithful=faithful)
  end
  (;W,G,uc,geometric,models,toGeometric,sourceSystems,spin,half,sourceToInputRoot,transport)
end

function icc_d_classes(context,p)
  (;uc,geometric,models,toGeometric)=context
  sourceIndex=invperm(toGeometric)
  map(enumerate(geometric)) do (c,cl)
    raw=uc.classes[sourceIndex[c]];names=charnames(raw.Au);componentOrder=Int(order(raw.Au))
    if models!==nothing
      names=models[c]["characterNames"];componentOrder=models[c]["order"]
    end
    parameter=cl.parameter
    if p==2
      parameter=cl.parameter[1]
    end
    result=Dict("partition"=>sort(Int.(parameter);rev=true),"name"=>cl.name,
      "dimension"=>2*(nref(context.G)-cl.dimBu),"dimBu"=>cl.dimBu,
      "componentGroupOrder"=>componentOrder,"componentCharacterNames"=>names)
    if p==2
      result["epsilonZeroParts"]=sort(Int.(cl.parameter[2]))
    end
    if models!==nothing
      result["sourceComponentGroupOrder"]=Int(order(raw.Au))
      result["sourceElementOrders"]=[collect(x) for x in tally(sort(order.(elements(raw.Au))))]
    end
    result
  end
end

function icc_d_series(context,i,cache,p,Q,classes,q;faithfulResidue=1)
  (;W,G,uc,geometric,models,sourceSystems)=context
  s=uc.springerseries[i];R=s[:relgroup];data=icc_center_matrices!(cache,G,uc,i,q)
  mapped=sourceSystems[i];systems=mapped.systems
  names=String[]
  if models===nothing
    names=[name(IOContext(stdout,:TeX=>false,:locsys=>a),uc.classes[c]) for (c,a) in systems]
  else
    for (c,a) in systems
      model=models[c];character=model["characters"][a,:]
      push!(names,geometric[c].name*(all(==(1),character) ? "" : "^("*model["characterNames"][a]*")"))
    end
  end
  fields=p==2 ? [2,4] : [3,5,9,13]
  if p>2
    fields=[p,p^2]
  end
  if context.spin && p!=2 && isodd(semisimplerank(G))
    if mapped.faithful
      fields=filter(x->mod(x,4)==faithfulResidue,fields)
    end
    if Q!=1
      fields=filter(x->mod(x,4)==mod(Q,4),fields)
    end
  end
  numeric=map(fields) do value
    Dict("fieldSize"=>value,"scalar"=>[string(BigInt(x(big(value)))) for x in data.scalar],
      "L"=>[string(BigInt(x(big(value)))) for x in data.L],"omega"=>[string(BigInt(x(big(value)))) for x in data.omega])
  end
  Dict("series"=>i-1,"seriesCount"=>length(uc.springerseries),"faithful"=>mapped.faithful,
    "centralCharacter"=>meta_phase.(s[:Z]),"relativeRank"=>semisimplerank(R),
    "relativeCartan"=>icc_center_cartan(R),"levi"=>context.sourceToInputRoot[s[:levi]].-1,
    "sourceLocalSystems"=>[x.-1 for x in s[:locsys]],
    "sourceRowNames"=>[name(IOContext(stdout,:TeX=>false,:locsys=>a),uc.classes[c]) for (c,a) in s[:locsys]],
    "localSystems"=>[x.-1 for x in systems],"dimBu"=>[geometric[c].dimBu for (c,a) in systems],
    "blocks"=>[x.-1 for x in data.blocks],"rowNames"=>names,"columnNames"=>charnames(R),
    "scalar"=>fixture_polynomial.(data.scalar),"L"=>fixture_polynomial.(data.L),
    "omega"=>fixture_polynomial.(data.omega),"specializations"=>numeric)
end

function icc_d_record(family,r,o,p,Q,selection,cache)
  context=icc_d_context(family,r,o,p,Q);q=Pol([big(0),big(1)])
  (;W,G,uc)=context;classes=icc_d_classes(context,p)
  indices=collect(eachindex(uc.springerseries))
  if selection=="nonprincipal"
    indices=indices[2:end]
  end
  Dict("family"=>family,"rank"=>r,"orientation"=>o,"characteristic"=>p,
    "constructorField"=>Q,"fieldBranch"=>Q==1 ? nothing : Q,"selection"=>selection,
    "rootRank"=>rank(G),"simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>Int.(W.F),"classPartitions"=>[c["partition"] for c in classes],"geometricClasses"=>classes,
    "seriesCount"=>length(uc.springerseries),"sourceCharacteristic"=>uc.p,"rootTransport"=>context.transport,
    "series"=>[icc_d_series(context,i,cache,p,Q,classes,q) for i in indices])
end

function icc_d_export(io=stdout)
  println(io,"TSCHEVIE_ICC_D_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-icc-d-v1")));flush(io)
  cache=Dict()
  for (family,r,o,p,Q,selection) in icc_d_cases()
    println(io,"TSCHEVIE_ICC_D "*meta_json(icc_d_record(family,r,o,p,Q,selection,cache)));flush(io)
    GC.gc()
  end
end
if !isdefined(Main,:icc_d_definitions_only) || !icc_d_definitions_only
  icc_d_export()
end
