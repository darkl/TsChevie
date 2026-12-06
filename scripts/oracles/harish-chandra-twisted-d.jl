# Exact order-two D Harish-Chandra maps from MIT Chevie.jl Lusztig.jl,
# Uch.jl, Symbols.jl and tbl/weyl2d.jl. (C) Frank Luebeck 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; routine tests consume committed exact coefficients.
triality_hc_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-triality.jl"))
td_characters_definitions_only=true
include(joinpath(@__DIR__,"unipotent-characters-twisted-d.jl"))

function td_hc_chain(G,WF)
  chain=only(d_hc_public_frames(G))
  frames=[chain]
  if length(chain)==4
    push!(frames,chain[[1,4,3,2]],chain[[2,4,3,1]])
  end
  only(filter(frames) do c
    c[1]^WF.phi==c[2] && c[2]^WF.phi==c[1] && all(i^WF.phi==i for i in c[3:end])
  end)
end

function td_hc_record(family,n,selected;variant="standard",orientation=0,permutation=nothing)
  WF=td_character_group(family,n,variant,orientation)
  G=Group(WF)
  all(isinteger,WF.F) || error("Frobenius does not preserve the integral input lattice")
  chain=td_hc_chain(G,WF)
  I=chain[selected.+1]
  if permutation!==nothing
    G=rootdatum(simpleroots(G)[permutation,:],simplecoroots(G)[permutation,:])
    WF=spets(G,Int.(WF.F))
    I=invperm(permutation)[I]
    chain=td_hc_chain(G,WF)
  end
  I=sort(I)
  b=0
  if all(i->i in I,chain[1:2])
    b=2
    while b<length(chain) && chain[b+1] in I
      b+=1
    end
  end
  classical=sort(chain[1:b])
  if b==0
    sizes,roots=hc_a_blocks(chain[3:end],I)
  elseif b==length(chain)
    sizes=Int[]
    roots=Vector{Int}[]
  else
    sizes,roots=hc_a_blocks(chain[b+2:end],I)
  end
  models=Union{CoxeterGroup,Spets}[rootdatum(:gl,m) for m in sizes]
  powers=ones(Int,length(sizes))
  supports=copy(roots)
  if b>0
    if b==2
      M=rootdatum(:gl,2)
      power=2
    elseif b==3
      M=rootdatum(:u,4)
      power=1
    else
      M=rootdatum(Matrix{Int}(LinearAlgebra.I,b,b),cartan(G)[classical,classical])
      action=Int.(indexin(Int.(classical.^WF.phi),classical))
      M=spets(M,Perm(action))
      power=1
    end
    pushfirst!(models,M)
    pushfirst!(powers,power)
    pushfirst!(supports,classical)
  end
  L=subspets(WF,I)
  q=Pol([big(0),big(1)])
  catalogs=[triality_hc_catalog(M,q^powers[i]) for (i,M) in enumerate(models)]
  uL=UnipotentCharacters(L)
  uG=UnipotentCharacters(WF)
  components=[reduce(vcat,[inclusion(Group(L),G,t.indices) for t in orbit.orbit]) for orbit in refltype(L)]
  positions=[[j for (j,r) in enumerate(components) if issubset(Set(r),Set(s))] for s in supports]
  parameters=[[isempty(supports[k]) ? Dict("kind"=>"partition","parts"=>[1]) : d_hc_parameter_tuple(uL.charSymbols[i][positions[k]]) for k in eachindex(supports)] for i in eachindex(charnames(uL))]
  position(tuple,k)=only(findall(c->c["parameter"]==tuple[k],catalogs[k]))
  source=[prod(degrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  fake=[prod(fakedegrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  source==degrees(uL,q) || error("Whole-Levi generic degrees differ")
  fake==fakedegrees(uL,q) || error("Whole-Levi fake degrees differ")
  native=BigInt.(hc_induction_table(L,WF).scalar)
  induction=permutedims(native)
  all(>=(0),induction) || error("Negative HC multiplicity")
  pg=generic_order(WF,q)
  pg*=q^(-valuation(pg))
  pl=generic_order(L,q)
  pl*=q^(-valuation(pl))
  index,remainder=divrem(pg,pl)
  iszero(remainder) || error("Nonpolynomial flag index")
  induced=[sum(induction[i,j]*degrees(uG,q)[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==source.*index || error("Symbolic generic-degree recomposition differs")
  for j in unique([1,size(induction,1)])
    hc_induce(WF,unichar(L,j)).v==native[:,j] || error("Native HC wrapper differs")
  end
  Dict("family"=>family,"parameters"=>[n],"variant"=>variant,"orientation"=>orientation,
    "permutation"=>permutation===nothing ? nothing : permutation.-1,
    "rank"=>rank(G),"simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),"F"=>Int.(WF.F),
    "leviSimpleRoots"=>I.-1,"chain"=>chain.-1,"classicalRank"=>b,"classicalRoots"=>classical.-1,
    "blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],"modelPowers"=>powers,
    "leviRoots"=>Int.(simpleroots(G)[I,:]),"leviCoroots"=>Int.(simplecoroots(G)[I,:]),"leviFrobenius"=>Int.(L.F),
    "factorCharacters"=>catalogs,"leviParameters"=>parameters,"nativeLeviNames"=>charnames(uL),
    "groupCharacters"=>triality_hc_catalog(WF,q),"groupHCSeries"=>unitary_character_series.(uG.harishChandra),
    "leviDegrees"=>fixture_polynomial.(source),"leviFakeDegrees"=>fixture_polynomial.(fake),
    "inducedDegrees"=>fixture_polynomial.(induced),"parabolicIndex"=>fixture_polynomial(index),
    "induction"=>fixture_polynomial.(induction),"restriction"=>fixture_polynomial.(native),"oddFieldControls"=>[3,5,9])
end

function td_hc_export(io=stdout;skip=0)
  dir=dirname(pathof(Chevie))
  revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Lusztig.jl","Uch.jl","Cosets.jl","Symbols.jl","tbl/weyl2d.jl","tbl/weyl2a.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths]
  println(io,"TSCHEVIE_HC_TWISTED_D_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-harish-chandra-twisted-d-v1","sourceFiles"=>files)))
  flush(io)
  emitted=0
  emit(args...;kwargs...)=begin
    emitted+=1
    if emitted<=skip
      return
    end
    println(io,"TSCHEVIE_HC_TWISTED_D "*hc_a_json(td_hc_record(args...;kwargs...)))
    flush(io)
    GC.gc()
  end
  for family in ["so-","spin-","pso-","cso-","gpin-","gspin-","spin-torus-"]
    for selected in [Int[],[0,1],[2],[0,1,3],[0,1,2],collect(0:3)]
      emit(family,8,selected)
    end
    for selected in [Int[],[0,1],[2],[0,1,3,5],[0,1,2],[0,1,2,3,5]]
      emit(family,12,selected)
    end
  end
  for family in ["so-","spin-"]
    emit(family,20,collect(0:8))
    emit(family,10,collect(0:3))
    emit(family,18,[2])
    for selected in [[0,1],[0,1,2,3,5],[2]]
      emit(family,12,selected;permutation=[3,6,2,5,1,4])
    end
  end
  # These conjugate D4 involutions preserve PSO and Spin lattices.
  # The SO lattice retains the standard vector-kernel-preserving action.
  for family in ["pso-","spin-"], variant in ["swap03","swap13"], selected in [[0,1],[2],[0,1,3]]
    emit(family,8,selected;variant)
  end
  for orientation in 0:1, selected in [[0,1],[2],[0,1,3],collect(0:3)]
    emit("halfspin-",8,selected;variant="preserving",orientation)
  end
end

if !isdefined(Main,:td_hc_definitions_only) || !td_hc_definitions_only
  td_hc_export()
end
