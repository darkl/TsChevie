# Split F4 unipotent records and good-characteristic actual values from MIT Chevie.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only. Each group reuses one set of ICC blocks in both column modes.
unitary_characters_definitions_only=true
include(joinpath(@__DIR__,"unipotent-characters-unitary.jl"))
f4_green_definitions_only=true
include(joinpath(@__DIR__,"f4-green-icc.jl"))

function f4_unipotent_frames()
  [("adjoint",[1,2,3,4]),("adjoint",[4,2,1,3]),("adjoint",[4,3,2,1]),
   ("simply-connected",[1,2,3,4]),("central-torus",[2,1,4,3]),("shear",[3,1,4,2])]
end

function f4_unipotent_parameter(cuspidal,relative)
  if cuspidal=="B_2"
    return Dict("kind"=>"harishChandraBipartition","cuspidalName"=>cuspidal,
      "relativeParameter"=>[Int.(part) for part in relative])
  end
  if isempty(cuspidal) cuspidal="Id" end
  Dict("kind"=>"harishChandra","cuspidalName"=>cuspidal,"relativeParameter"=>Int.(relative))
end

function f4_unipotent_character_record(frame,permutation)
  W=f4_class_group(frame,permutation);u=UnipotentCharacters(W)
  q=Pol([big(0),big(1)]);generic=degrees(u,q);fake=fakedegrees(u,q)
  names=charnames(u);phases=eigen(u)
  parameters=[Any[first(only(x)),last(only(x))] for x in u.charParams]
  characters=map(eachindex(names)) do i
    cuspidal,relative=parameters[i]
    Dict("name"=>names[i],"parameter"=>f4_unipotent_parameter(cuspidal,relative),
      "degree"=>fixture_polynomial(generic[i]),"fakeDegree"=>fixture_polynomial(fake[i]),
      "a"=>u.a[i],"A"=>u.A[i],"frobeniusEigenvalue"=>meta_phase(phases[i]))
  end
  families=map(u.families) do f
    Dict("name"=>f.name,"characterIndices"=>Int.(f.charNumbers).-1,
      "labels"=>f.charLabels,"fourier"=>fixture_coefficient.(fourier(f)),
      "specialCharacter"=>f.charNumbers[special(f)]-1,
      "cospecialCharacter"=>f.charNumbers[cospecial(f)]-1)
  end
  sourceFamilyOrder=getindex.(families,"characterIndices")
  sort!(families;by=f->minimum(f["characterIndices"]))
  samples=map([2,3,4,5,7,11,25]) do Q
    values=degrees(u,big(Q))
    all(i->generic[i](big(Q))==values[i],eachindex(values)) || error("F4 symbolic/numeric degree mismatch")
    Dict("fieldSize"=>Q,"degrees"=>string.(BigInt.(values)))
  end
  Dict("family"=>"F4","parameters"=>Int[],"frame"=>frame,"permutation"=>permutation.-1,
    "rootRank"=>rank(W),"simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),
    "canonicalRoots"=>only(refltype(W)).indices.-1,"characters"=>characters,
    "harishChandraSeries"=>unitary_character_series.(u.harishChandra),
    "almostHarishChandraSeries"=>unitary_character_series.(u.almostHarishChandra),
    "families"=>families,"sourceFamilyOrder"=>sourceFamilyOrder,"degreeSpecializations"=>samples)
end

function f4_unipotent_value_record(frame,permutation,p;polynomial=fixture_polynomial,componentCoefficient=string,numericValues=f4_green_numeric,numericLocalValues=(matrix,Q)->[fixture_fraction(f4_green_eval(x,Q)) for x in matrix],fields=nothing)
  W=f4_class_group(frame,permutation);uc=UnipotentClasses(W,p)
  q=Pol([big(0),big(1)]);pieces=[ICCTable(uc,i;q) for i in eachindex(uc.springerseries)]
  values=UnipotentValues(uc;q=Mvp(:q),classes=true,icc=pieces)
  localValues=UnipotentValues(uc;q=Mvp(:q),classes=false,icc=pieces)
  if fields===nothing fields=p==0 ? [5,7,25,49] : [p,p^2] end
  source=f4_class_record(frame,permutation,p;coefficient=componentCoefficient,fields)
  u=UnipotentCharacters(W)
  samples=map(fields) do Q
    numeric=UnipotentValues(uc;q=big(Q),classes=true,icc=pieces)
    numericLocal=UnipotentValues(uc;q=big(Q),classes=false,icc=pieces)
    symbolic=numericValues(values.scalar,Q);symbolicLocal=numericLocalValues(localValues.scalar,Q)
    symbolic==numericValues(numeric.scalar,Q) || error("F4 actual numeric values differ")
    symbolicLocal==numericLocalValues(numericLocal.scalar,Q) || error("F4 local numeric values differ")
    Dict("fieldSize"=>Q,"unipotent"=>symbolic,"localUnipotent"=>symbolicLocal,
      "classSizes"=>f4_green_numeric(values.cardClass,Q))
  end
  Dict("frame"=>frame,"permutation"=>permutation.-1,"characteristic"=>p,
    "simpleRoots"=>source["simpleRoots"],"simpleCoroots"=>source["simpleCoroots"],
    "canonicalRoots"=>source["canonicalRoots"],"rootRank"=>rank(W),
    "classes"=>source["classes"],"components"=>source["components"],
    "springerSeries"=>source["metadata"]["springerSeries"],
    "rowNames"=>charnames(u),"columnNames"=>source["metadata"]["rationalClassNames"],
    "rationalClasses"=>[x.-1 for x in values.classes],"localSystems"=>[x.-1 for x in localValues.locsys],
    "springerAlmostCharacterRows"=>[Int.(u.almostHarishChandra[get(s,:hc,i==1 ? 1 : 0)][:charNumbers]).-1 for (i,s) in enumerate(uc.springerseries)],
    "unipotent"=>polynomial.(values.scalar),"localUnipotent"=>polynomial.(localValues.scalar),
    "classSizes"=>polynomial.(values.cardClass),"specializations"=>samples)
end

function f4_unipotent_export(io=stdout)
  overlay=joinpath(@__DIR__,"patches","chevie-jl-exact-x-table.patch")
  digest=bytes2hex(sha256(read(overlay)))
  sourceDigest=bytes2hex(sha256(read(joinpath(dirname(pathof(Chevie)),"Ucl.jl"))))
  digest=="c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678" || error("Overlay differs")
  sourceDigest=="618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf" || error("Patched source differs")
  println(io,"TSCHEVIE_F4_UNIPOTENT_SOURCE "*f4_class_json(Dict("revision"=>f4_class_revision,
    "schema"=>"chevie-f4-unipotent-v1","sourceOverlay"=>Dict("path"=>"scripts/oracles/patches/chevie-jl-exact-x-table.patch","sha256"=>digest,"uclSha256"=>sourceDigest))));flush(io)
  for (frame,permutation) in f4_unipotent_frames()
    println(io,"TSCHEVIE_F4_CHARACTERS "*f4_class_json(f4_unipotent_character_record(frame,permutation)));flush(io)
  end
  cases=[("adjoint",[1,2,3,4],p) for p in [0,5,7,11]]
  append!(cases,[(frame,permutation,5) for (frame,permutation) in f4_unipotent_frames()[2:end]])
  for (frame,permutation,p) in cases
    println(io,"TSCHEVIE_F4_VALUES "*f4_class_json(f4_unipotent_value_record(frame,permutation,p)));flush(io)
    println("F4_UNIPOTENT_EXPORT ",frame," ",permutation," p=",p);flush(stdout)
  end
end

if !isdefined(Main,:f4_unipotent_definitions_only) || !f4_unipotent_definitions_only
  f4_unipotent_export()
end
