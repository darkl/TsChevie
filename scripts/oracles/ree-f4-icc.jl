# Exact Ree F4 ICC and generalized Green data from MIT Chevie.jl Ucl.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Relative Suzuki coset: tbl/cox2i.jl, Meinolf Geck and Jean Michel.
# Copyright (C) 1992-2001 The Chevie Team, under the same MIT license.
# Explicit export only; reuse one set of ICC blocks for both Green conventions.
ree_f4_green_definitions_only=true
include(joinpath(@__DIR__,"ree-f4-green.jl"))
using LinearAlgebra: transpose

function ree_icc_determinant(A)
  if size(A,1)==0 return 1 end
  ree_green_determinant(A)
end

# Build omega independently from fake-degree tensor multiplicities, then certify
# the source factorization. The variable v is CHEVIE's sqrt(field-size) parameter.
function ree_icc_omega(uc,index,v)
  series=uc.springerseries[index];R=series[:relgroup]
  b=[uc.classes[c].dimBu for (c,a) in series[:locsys]]
  fake=fakedegrees(R,v);det=charinfo(R).positionDet
  exponent=nref(Group(uc.spets))+semisimplerank(R)-semisimplerank(Group(uc.spets))
  [v^(exponent-b[i]-b[j])*sum(fake.*Chevie.Ucl.decompose_tensor(R,i,j,det))
    for i in eachindex(fake),j in eachindex(fake)]
end

function ree_icc_evaluate(x,Q)
  if x isa Pol return x(root(big(Q))) end
  Pol(x)(root(big(Q)))
end

function ree_icc_numeric(matrix,Q)
  ree_green_coordinates.(map(x->ree_icc_evaluate(x,Q),matrix))
end

function ree_f4_icc_export(io=stdout)
  overlay=joinpath(@__DIR__,"patches","chevie-jl-exact-x-table.patch")
  digest=bytes2hex(sha256(read(overlay)))
  sourceDigest=bytes2hex(sha256(read(joinpath(dirname(pathof(Chevie)),"Ucl.jl"))))
  digest=="c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678" || error("Overlay differs")
  sourceDigest=="618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf" || error("Source differs")
  WF=rootdatum("2F4");uc=UnipotentClasses(WF);v=Pol([big(0),big(1)])
  pieces=[ICCTable(uc,i;q=v) for i in eachindex(uc.springerseries)]
  omega=[ree_icc_omega(uc,i,v) for i in eachindex(pieces)]
  all(i->transpose(pieces[i].scalar)*pieces[i].L*pieces[i].scalar==omega[i],eachindex(pieces)) || error("Source ICC identity differs")
  g=GreenTable(uc;q=Mvp(:v),classes=true,icc=pieces)
  h=GreenTable(uc;q=Mvp(:v),classes=false,icc=pieces)
  fields=[2,8,32,128];geometry=ree_f4_metadata(uc);components=ree_green_components(uc)
  weyl=map(uc.springerseries) do s
    R=s[:relgroup];n=semisimplerank(R);t=Mvp(:t)
    Dict("rank"=>n,"order"=>string(length(R)),"classNames"=>classnames(R),
      "classWords"=>[w.-1 for w in classinfo(R).classwords],"classSizes"=>string.(classinfo(R).classes),
      "characterNames"=>charnames(R),"characters"=>ree_green_coordinates.(CharTable(R).irr),
      "fakeDegrees"=>ree_green_polynomial.(fakedegrees(R)),
      "torusDeterminants"=>fixture_polynomial.([ree_icc_determinant(Matrix{Int}(I,n,n)-root(2)*t*reflrep(R,w)) for w in classreps(R)]))
  end
  sourceDirectory=dirname(pathof(Chevie))
  sourceFiles=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(sourceDirectory,p)))))
    for p in ["Ucl.jl","tbl/weyl2f4.jl","tbl/cox2i.jl"]]
  source=Dict("revision"=>f4_class_revision,"schema"=>"chevie-ree-f4-icc-v1","weyl"=>weyl,"sourceFiles"=>sourceFiles,
    "sourceOverlay"=>Dict("path"=>"scripts/oracles/patches/chevie-jl-exact-x-table.patch","sha256"=>digest,"uclSha256"=>sourceDigest))
  println(io,"TSCHEVIE_REE_F4_ICC_SOURCE "*f4_class_json(source));flush(io)
  numeric=[Dict("fieldSize"=>Q,"green"=>ree_icc_numeric(g.scalar,Q),
    "classSizes"=>[string(BigInt(Pol(x)(root(big(Q))))) for x in g.cardClass]) for Q in fields]
  for (frame,permutation) in [("adjoint",[1,2,3,4]),("adjoint",[4,2,1,3]),
      ("adjoint",[4,3,2,1]),("simply-connected",[1,2,3,4]),("shear",[3,1,4,2])]
    W=f4_class_group(frame,permutation);indices=only(refltype(W)).indices
    series=ree_green_series(uc,indices)
    icc=map(enumerate(pieces)) do (i,p)
      s=series[i]
      Dict("series"=>i-1,"relativeRank"=>s["relativeRank"],"relativeCartan"=>s["relativeCartan"],
        "relativeFrobenius"=>get(s,"relativeFrobenius",nothing),"levi"=>s["levi"],"centralCharacter"=>Int[],
        "localSystems"=>[x.-1 for x in p.locsys],"dimBu"=>p.dimBu,"blocks"=>[x.-1 for x in p.blocks],
        "rowNames"=>[f4_class_name(name(IOContext(stdout,:TeX=>false,:locsys=>a),uc.classes[c])) for (c,a) in p.locsys],
        "columnNames"=>charnames(p.relgroup),"scalar"=>ree_green_polynomial.(p.scalar),
        "L"=>ree_green_polynomial.(p.L),"omega"=>ree_green_polynomial.(omega[i]),
        "specializations"=>[Dict("fieldSize"=>Q,"scalar"=>ree_icc_numeric(p.scalar,Q),
          "L"=>ree_icc_numeric(p.L,Q),"omega"=>ree_icc_numeric(omega[i],Q)) for Q in fields])
    end
    rowWords=map(enumerate(uc.springerseries)) do (i,s)
      words=classinfo(s[:relgroup]).classwords
      if i==1 return [indices[w].-1 for w in words] end
      [w.-1 for w in words]
    end
    record=Dict("frame"=>frame,"permutation"=>permutation.-1,
      "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),
      "canonicalRoots"=>indices.-1,"characteristic"=>2,"springerSeries"=>series,"components"=>components,
      "rowNames"=>vcat([classnames(s[:relgroup]) for s in uc.springerseries]...),
      "rowWords"=>vcat(rowWords...),"rowSeries"=>vcat([fill(i-1,length(n)) for (i,n) in enumerate(g.indices)]...),
      "greenIndices"=>[n.-1 for n in g.indices],"columnNames"=>geometry["rationalClassNames"],
      "rationalClasses"=>[x.-1 for x in g.classes],"localSystems"=>[x.-1 for x in h.locsys],
      "green"=>ree_green_polynomial.(g.scalar),"localGreen"=>ree_green_polynomial.(h.scalar),
      "classSizes"=>[fixture_polynomial(Pol(x)(root(Mvp(:Q)))) for x in g.cardClass],
      "icc"=>icc,"specializations"=>numeric)
    println(io,"TSCHEVIE_REE_F4_ICC "*f4_class_json(record));flush(io)
  end
end

if !isdefined(Main,:ree_f4_icc_definitions_only) || !ree_f4_icc_definitions_only
  ree_f4_icc_export()
end
