# Exact B/C ICC data from MIT Chevie.jl Ucl.jl and tbl/weylbc.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Clifford component pullbacks: Lusztig, Character sheaves on disconnected groups, II, Section 14.1.
icc_center_definitions_only=true
include(joinpath(@__DIR__,"icc-split-a-center.jl"))
spin_b_values_definitions_only=true
include(joinpath(@__DIR__,"spin-b-values.jl"))

function icc_bc_cases()
  cases=Tuple{String,Int,Int,String}[]
  for r in [2,3,4],family in ["pso","so","spin","sp","psp","csp"],p in [0,2]
    n=2r
    if family in ["pso","so","spin"]
      n+=1
    end
    push!(cases,(family,n,p,"all"))
  end
  for r in [5,6],family in ["pso","so","spin","sp","psp","csp"],p in [0,2]
    n=2r
    if family in ["pso","so","spin"]
      n+=1
    end
    push!(cases,(family,n,p,"nonprincipal"))
  end
  append!(cases,[("spin",15,0,"nonprincipal"),("sp",14,0,"nonprincipal"),
    ("csp",14,2,"nonprincipal"),("so",15,2,"nonprincipal"),
    ("spin",9,3,"all"),("sp",6,5,"all"),("csp",6,3,"all"),
    ("sp-torus",6,0,"all"),("csp-shear",6,2,"all"),("so-reordered",9,0,"all")])
  cases
end

function icc_bc_group(family,n)
  if family=="sp-torus"
    G=rootdatum(:sp,n);padding=zeros(Int,semisimplerank(G),1)
    return rootdatum(hcat(simpleroots(G),padding),hcat(simplecoroots(G),padding))
  elseif family=="csp-shear"
    G=rootdatum(:csp,n);U=Matrix{Int}(I,rank(G),rank(G));V=copy(U)
    U[1,2]=1;V[1,2]=-1
    return rootdatum(simpleroots(G)*U,simplecoroots(G)*transpose(V))
  elseif family=="so-reordered"
    G=rootdatum(:so,n);perm=[3,1,4,2]
    return rootdatum(simpleroots(G)[perm,:],simplecoroots(G)[perm,:])
  end
  rootdatum(Symbol(family),n)
end

function icc_bc_record(family,n,p,selection,cache)
  W=icc_bc_group(family,n);uc=UnipotentClasses(W,p);q=Pol([big(0),big(1)])
  models=nothing;so=nothing
  if family=="spin" && p!=2
    so=UnipotentClasses(rootdatum(:so,n),p)
    models=spin_b_components(so)
    [c.name for c in uc.classes]==[c.name for c in so.classes] || error("Spin/SO support order differs")
  end
  classes=map(enumerate(uc.classes)) do (c,cl)
    componentOrder=Int(order(cl.Au));names=charnames(cl.Au)
    if models!==nothing
      componentOrder=models[c]["order"];names=models[c]["characterNames"]
    end
    result=Dict("partition"=>sort(Int.(p==2 ? cl.parameter[1] : cl.parameter);rev=true),"name"=>cl.name,
      "dimension"=>2*(nref(W)-cl.dimBu),"dimBu"=>cl.dimBu,"componentGroupOrder"=>componentOrder,
      "componentCharacterNames"=>names)
    if p==2
      result["epsilonZeroParts"]=sort(Int.(cl.parameter[2]))
    end
    if models!==nothing
      result["sourceComponentGroupOrder"]=Int(order(cl.Au))
      result["sourceElementOrders"]=[collect(x) for x in tally(sort(order.(elements(cl.Au))))]
    end
    result
  end
  indices=collect(eachindex(uc.springerseries))
  if selection=="nonprincipal"
    indices=indices[2:end]
  end
  series=map(indices) do i
    s=uc.springerseries[i];R=s[:relgroup];data=icc_center_matrices!(cache,W,uc,i,q)
    sourceSystems=s[:locsys];systems=sourceSystems;names=String[]
    if models!==nothing
      if only(s[:Z])==-1
        systems=[[c,models[c]["soOrder"]+1] for (c,a) in sourceSystems]
      else
        relativeRank=semisimplerank(R)
        j=findfirst(t->semisimplerank(t[:relgroup])==relativeRank,so.springerseries)
        j===nothing && error("Missing SO Springer series")
        systems=so.springerseries[j][:locsys]
        first.(systems)==first.(sourceSystems) || error("Spin/SO local-system supports differ")
      end
      # Independently match complete ordinary component rows. This comparison
      # uses character tables, not the disputed geometric element-order model.
      sourceMap=Dict(Tuple(a)=>Tuple(b) for (a,b) in zip(sourceSystems,systems))
      for (c,a) in systems
        model=models[c];source=CharTable(uc.classes[c].Au).irr
        sourceIndex=only([x[2] for (x,y) in sourceMap if y==(c,a)])
        degree=source[sourceIndex,1]
        degree==model["characters"][a,1] || error("Spin character-degree pullback differs")
        push!(names,uc.classes[c].name*(all(==(1),model["characters"][a,:]) ? "" : "^("*model["characterNames"][a]*")"))
      end
    else
      names=[name(IOContext(stdout,:TeX=>false,:locsys=>a),uc.classes[c]) for (c,a) in systems]
    end
    fields=[3,5,9]
    if p==2
      fields=[2,4]
    elseif p!=0
      fields=[p,p^2]
    end
    numeric=map(fields) do Q
      Dict("fieldSize"=>Q,"scalar"=>[string(BigInt(x(big(Q)))) for x in data.scalar],
        "L"=>[string(BigInt(x(big(Q)))) for x in data.L],"omega"=>[string(BigInt(x(big(Q)))) for x in data.omega])
    end
    Dict("series"=>i-1,"seriesCount"=>length(uc.springerseries),"centralCharacter"=>meta_phase.(s[:Z]),
      "relativeRank"=>semisimplerank(R),"relativeCartan"=>icc_center_cartan(R),
      "levi"=>Int.(s[:levi]).-1,"sourceLocalSystems"=>[Int.(x).-1 for x in sourceSystems],
      "localSystems"=>[Int.(x).-1 for x in systems],"sourceRowNames"=>[name(IOContext(stdout,:TeX=>false,:locsys=>a),uc.classes[c]) for (c,a) in sourceSystems],
      "dimBu"=>Int.([uc.classes[c].dimBu for (c,a) in systems]),"blocks"=>[Int.(x).-1 for x in data.blocks],
      "rowNames"=>names,"columnNames"=>charnames(R),"scalar"=>fixture_polynomial.(data.scalar),
      "L"=>fixture_polynomial.(data.L),"omega"=>fixture_polynomial.(data.omega),"specializations"=>numeric)
  end
  Dict("family"=>family,"dimension"=>n,"characteristic"=>p,"selection"=>selection,"sourceCharacteristic"=>uc.p,
    "rootRank"=>rank(W),"simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),
    "F"=>icc_a_frobenius(W,W),"geometricClasses"=>classes,"classPartitions"=>[c["partition"] for c in classes],
    "seriesCount"=>length(uc.springerseries),"series"=>series)
end

function icc_bc_export(io=stdout)
  println(io,"TSCHEVIE_ICC_BC_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-icc-bc-v1")));flush(io)
  cache=Dict()
  for (family,n,p,selection) in icc_bc_cases()
    println(io,"TSCHEVIE_ICC_BC "*meta_json(icc_bc_record(family,n,p,selection,cache)));flush(io)
    GC.gc()
  end
end
if !isdefined(Main,:icc_bc_definitions_only) || !icc_bc_definitions_only
  icc_bc_export()
end
