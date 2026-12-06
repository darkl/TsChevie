# Exact B/C central extensions and root-fixed Frobenius controls.
# Metadata and table conventions follow MIT Chevie.jl Ucl.jl and tbl/weylbc.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
icc_bc_definitions_only=true
include(joinpath(@__DIR__,"icc-bc.jl"))

function bc_extension_cases()
  [("spin-torus", "spin", 7, 0, false),
   ("spin-torus-identity", "spin", 7, 0, true),
   ("spin-torus-inverse", "spin", 7, 3, true),
   ("spin-torus-shear", "spin", 9, 0, true),
   ("spin-torus", "spin", 11, 0, false),
   ("sp-identity", "sp", 6, 0, true),
   ("sp-identity", "sp", 6, 2, true),
   ("sp-identity", "sp", 8, 3, true),
   ("psp-identity", "psp", 6, 0, true),
   ("csp-identity", "csp", 6, 0, true),
   ("csp-inverse", "csp", 6, 0, true),
   ("csp-inverse", "csp", 6, 2, true)]
end

function bc_extension_group(variant,family,n,coset)
  base=rootdatum(Symbol(family),n)
  r=semisimplerank(base);permutation=collect(1:r)
  G=base
  if startswith(variant,"spin-torus")
    padding=zeros(Int,r,1)
    G=rootdatum(hcat(simpleroots(base),padding),hcat(simplecoroots(base),padding))
  end
  F=Matrix{Int}(I,rank(G),rank(G))
  if variant in ["spin-torus-inverse","spin-torus-shear"]
    F[end,end]=-1
  elseif variant=="csp-inverse"
    F[:,1].=-1
  end
  if variant=="spin-torus-shear"
    U=Matrix{Int}(I,rank(G),rank(G));V=copy(U)
    U[1,end]=1;V[1,end]=-1
    permutation=vcat(2:r,[1])
    G=rootdatum((simpleroots(G)*U)[permutation,:],
      (simplecoroots(G)*transpose(V))[permutation,:])
    F=V*F*U
  end
  input=coset ? spets(G,F) : G
  input,G,F,permutation
end

# Normalize Spin component columns by the existing independent Clifford model.
# Matching their entire character columns handles native class/character index
# permutations without identifying geometric groups by their ordinary tables.
function bc_extension_components(W,uc,family,n,p,Q)
  sourceMap=Dict{Tuple{Int,Int},Tuple{Int,Int}}()
  if family=="spin" && p!=2
    so=UnipotentClasses(rootdatum(:so,n),p;q=Q)
    models=spin_b_components(so)
    ranks=[semisimplerank(s[:relgroup]) for s in so.springerseries]
    for s in uc.springerseries
      if only(s[:Z])==-1
        normalized=[[c,models[c]["soOrder"]+1] for (c,a) in s[:locsys]]
      else
        j=findfirst(==(semisimplerank(s[:relgroup])),ranks)
        isnothing(j) && error("Missing SO Springer series")
        normalized=so.springerseries[j][:locsys]
        first.(normalized)==first.(s[:locsys]) || error("Spin/SO supports differ")
      end
      for (a,b) in zip(s[:locsys],normalized)
        sourceMap[Tuple(a)]=Tuple(b)
      end
    end
    permutations=map(enumerate(uc.classes)) do (c,cl)
      raw=CharTable(cl.Au).irr;model=models[c]["characters"]
      map(axes(model,2)) do a
        columns=findall(j->all(raw[chi,j]==model[sourceMap[(c,chi)][2],a] for chi in axes(raw,1)),axes(raw,2))
        length(columns)==1 || error("Ambiguous component-column alignment")
        only(columns)
      end
    end
    return models,sourceMap,permutations
  end
  models=map(uc.classes) do c
    irr=CharTable(c.Au).irr
    sizes=Int.(classinfo(c.Au).classes)
    Dict("order"=>Int(order(c.Au)),"classNames"=>classnames(c.Au),
      "characterNames"=>charnames(c.Au),"characters"=>irr,
      "classSizes"=>sizes,"weights"=>sizes.//BigInt(order(c.Au)))
  end
  for s in uc.springerseries,pair in s[:locsys]
    sourceMap[Tuple(pair)]=Tuple(pair)
  end
  models,sourceMap,[collect(axes(model["characters"],2)) for model in models]
end

function bc_extension_record(variant,family,n,p,coset,cache)
  W,G,F,permutation=bc_extension_group(variant,family,n,coset)
  Q=p==2 ? 2 : 3
  uc=UnipotentClasses(W,p;q=Q)
  models,sourceMap,sourceClasses=bc_extension_components(W,uc,family,n,p,Q)
  v=Mvp(:v);q=Pol([big(0),big(1)])
  pieces=[ICCTable(uc,i) for i in eachindex(uc.springerseries)]
  green=GreenTable(uc;q=v^2,classes=true,icc=pieces)
  values=UnipotentValues(uc;q=v^2,classes=true,icc=pieces)
  localGreen=GreenTable(uc;q=v^2,classes=false,icc=pieces)
  localValues=UnipotentValues(uc;q=v^2,classes=false,icc=pieces)
  locals=[(c,a) for (c,model) in enumerate(models) for a in axes(model["characters"],1)]
  rational=[(c,a) for (c,model) in enumerate(models) for a in axes(model["characters"],2)]
  rationalOrder=[only(findall(==([c,sourceClasses[c][a]]),green.classes)) for (c,a) in rational]
  localOrder=[only(findall(pair->sourceMap[Tuple(pair)]==(c,a),localGreen.locsys)) for (c,a) in locals]
  localGreen.locsys==localValues.locsys || error("Local-system orders differ")
  green.classes==values.classes || error("Rational-class orders differ")
  classNames=[uc.classes[c].name*(model["order"]==1 ? "" : "("*model["classNames"][a]*")")
    for (c,a) in rational for model in [models[c]]]
  localNames=[uc.classes[c].name*"^("*models[c]["characterNames"][a]*")" for (c,a) in locals]
  greenNames=String[]
  series=map(enumerate(uc.springerseries)) do (i,s)
    R=s[:relgroup];m=semisimplerank(R)
    faithful=family=="spin" && only(s[:Z])==-1
    prefix=family=="spin" ? "B" : "C"
    if faithful
      prefix="spin[-1]:"*prefix
    end
    append!(greenNames,[prefix*string(m)*":"*join(pair[1],",")*"|"*join(pair[2],",") for pair in sp_signed_parameters(R)])
    systems=[sourceMap[Tuple(pair)] for pair in s[:locsys]]
    data=icc_center_matrices!(cache,G,uc,i,q)
    rowNames=[uc.classes[c].name*(all(==(1),models[c]["characters"][a,:]) ? "" : "^("*models[c]["characterNames"][a]*")") for (c,a) in systems]
    hc=get(s,:hc,i==1 ? 1 : 0)
    Dict("series"=>i-1,"relativeRank"=>m,"relativeCartan"=>icc_center_cartan(R),
      "levi"=>sort(Int.(s[:levi]).-1),"centralCharacter"=>meta_phase.(s[:Z]),
      "harishChandraSeries"=>hc==0 ? nothing : hc-1,
      "localSystems"=>[collect(pair).-1 for pair in systems],
      "rowNames"=>rowNames,"columnNames"=>charnames(R),
      "dimBu"=>Int.([uc.classes[c].dimBu for (c,a) in systems]),
      "blocks"=>[Int.(block).-1 for block in data.blocks],
      "scalar"=>fixture_polynomial.(data.scalar),"L"=>fixture_polynomial.(data.L),
      "omega"=>fixture_polynomial.(data.omega))
  end
  symbols,degeneracies,unipotentNames=spin_symbols(W)
  classes=map(enumerate(uc.classes)) do (i,c)
    partition=p==2 ? c.parameter[1] : c.parameter
    epsilon=p==2 ? sort(Int.(c.parameter[2])) : Int[]
    model=models[i]
    Dict("name"=>c.name,"partition"=>sort(Int.(partition);rev=true),
      "dimension"=>2*(nref(G)-c.dimBu),"dimBu"=>c.dimBu,
      "epsilonZeroParts"=>epsilon,"componentGroupOrder"=>model["order"],
      "componentClassNames"=>model["classNames"],"componentCharacterNames"=>model["characterNames"],
      "componentCharacters"=>fixture_fraction.(model["characters"]),
      "weights"=>fixture_fraction.(model["weights"]))
  end
  # The connected torus cancels from every class size, but its actual
  # Frobenius remains visible in both the group and centralizer orders.
  sizes=green.cardClass[rationalOrder]
  samples=map(p==2 ? [2,4] : [3,9]) do field
    order=BigInt(generic_order(W)(big(field)))
    cardinalities=[BigInt(Pol(size)(root(big(field)))) for size in sizes]
    Dict("fieldSize"=>field,"groupOrder"=>string(order),
      "classSizes"=>string.(cardinalities),
      "centralizerOrders"=>string.(order.÷cardinalities))
  end
  Dict("variant"=>variant,"family"=>family,"dimension"=>n,"characteristic"=>p,
    "coset"=>coset,"fieldBranch"=>Q,"rootRank"=>rank(G),
    "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>Int.(F),"permutation"=>permutation.-1,"geometricClasses"=>classes,
    "closureCovers"=>[sort(Int.(row).-1) for row in hasse(uc.orderclasses)],
    "series"=>series,"rationalClasses"=>[collect(pair).-1 for pair in rational],
    "columnNames"=>classNames,"localSystems"=>[collect(pair).-1 for pair in locals],
    "localSystemNames"=>localNames,"greenRowNames"=>greenNames,
    "unipotentRowNames"=>unipotentNames,
    "green"=>fixture_polynomial.(green.scalar[:,rationalOrder]),
    "unipotent"=>fixture_polynomial.(values.scalar[:,rationalOrder]),
    "localGreen"=>fixture_polynomial.(localGreen.scalar[:,localOrder]),
    "localUnipotent"=>fixture_polynomial.(localValues.scalar[:,localOrder]),
    "classSizes"=>fixture_polynomial.(sizes),"specializations"=>samples)
end

function bc_extensions_export(io=stdout)
  println(io,"TSCHEVIE_BC_EXTENSIONS_SOURCE "*meta_json(Dict(
    "revision"=>metadata_revision,"schema"=>"chevie-bc-extensions-v1")));flush(io)
  cache=Dict()
  for (variant,family,n,p,coset) in bc_extension_cases()
    println(io,"TSCHEVIE_BC_EXTENSIONS "*meta_json(bc_extension_record(variant,family,n,p,coset,cache)))
    flush(io);println("BC_EXTENSION_EXPORT ",variant," ",n," p=",p);flush(stdout);GC.gc()
  end
end
if !isdefined(Main,:bc_extensions_definitions_only) || !bc_extensions_definitions_only
  bc_extensions_export()
end
