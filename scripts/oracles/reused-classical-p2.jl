# Reuse exact ICC blocks for split characteristic-two classical tables.
# Row transforms adapt MIT Chevie.jl Ucl.jl, Copyright (c) 2025 Jean Michel
# and contributors; see LICENSES/Chevie.jl.txt. The optional ICC input requires
# patches/chevie-jl-exact-x-table.patch at the recorded source revision.

using SHA

function p2_require_cache_api()
  if !hasmethod(XTable,Tuple{UnipotentClasses},(:icc,))
    error("Apply scripts/oracles/patches/chevie-jl-exact-x-table.patch to the pinned source copy")
  end
end

function p2_source_provenance(schema)
  p2_require_cache_api()
  patch=joinpath(@__DIR__,"patches/chevie-jl-exact-x-table.patch")
  source=joinpath(dirname(pathof(Chevie)),"Ucl.jl")
  Dict("revision"=>metadata_revision,"schema"=>schema,
    "patchSha256"=>bytes2hex(sha256(read(patch))),
    "patchedSourceSha256"=>bytes2hex(sha256(read(source))))
end

# These are row operations on X, rather than further ICC factorizations.
# Keep separate output dictionaries so setting one scalar cannot mutate another.
function p2_row_transforms(uc)
  green=cat([transpose(CharTable(s[:relgroup]).irr) for s in uc.springerseries]...;dims=(1,2))
  uw=UnipotentCharacters(uc.spets)
  f=toL(fourier(uw));rows=Vector[]
  for (i,s) in enumerate(uc.springerseries)
    defaultHC=nothing
    if i==1
      defaultHC=1
    end
    hc=get(s,:hc,defaultHC)
    if isnothing(hc)
      error("Missing Springer/almost-character correspondence")
    end
    if hc==0
      append!(rows,[zero(f[1]) for _ in s[:locsys]])
    else
      indices=charnumbers(uw.almostHarishChandra[hc])
      if length(indices)!=length(s[:locsys])
        error("Springer/almost-character row mismatch")
      end
      scalars=get(s,:scalars,ones(Int,length(indices)))
      if length(scalars)!=length(indices)
        error("Springer comparison scalar count mismatch")
      end
      append!(rows,[scalar*row for (scalar,row) in zip(scalars,f[indices])])
    end
  end
  (;green,unipotent=transpose(toM(rows)).*big(1))
end

function p2_transformed_tables(x,transforms)
  green=GreenTable(copy(x.prop));green.scalar=transforms.green*x.scalar
  green.indices=Vector{Int}[];offset=0
  for R in green.relgroups
    count=nconjugacy_classes(R)
    push!(green.indices,collect(offset+1:offset+count));offset+=count
  end
  values=Chevie.Ucl.ValuesTable(copy(x.prop))
  values.scalar=transforms.unipotent*x.scalar
  (;green,values)
end

# ICC polynomials are independent of q and of the component-character column
# transform. Both X modes and all specializations use the same block objects.
function p2_reused_tables(uc,q;icc,transforms=p2_row_transforms(uc))
  x=XTable(uc;q,classes=true,icc)
  xl=XTable(uc;q,classes=false,icc)
  rational=p2_transformed_tables(x,transforms)
  localTables=p2_transformed_tables(xl,transforms)
  (;g=rational.green,u=rational.values,gl=localTables.green,ul=localTables.values)
end
