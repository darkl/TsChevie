# Exact split D8 characteristic-two profile, with one ICC build per series.
# MIT Chevie.jl Ucl.jl and tbl/weyld.jl; (C) Jean Michel, Frank Luebeck,
# Goetz Pfeiffer 1994-2001. Copyright (c) 2025 Jean Michel and contributors.
# See LICENSES/Chevie.jl.txt and patches/chevie-jl-exact-x-table.patch.
p2_values_definitions_only=true
include(joinpath(@__DIR__,"classical-characteristic-two.jl"))

function p2_cached_group(family,n)
  W=rootdatum(family,n);uc=UnipotentClasses(W,2)
  pieces=[ICCTable(uc,i) for i in eachindex(uc.springerseries)]
  (;family,n,W,uc,pieces)
end

# Reproduce the original narrowing at the row-transform boundary, then check
# the patched public constructor against the independent reflection-degree
# flag product. No floating-point specialization is used.
function p2_d8_numeric_regression(data)
  x=XTable(data.uc;q=big(2),classes=true,icc=data.pieces)
  transforms=p2_row_transforms(data.uc)
  legacy=transforms.green*Int.(x.scalar)
  green=GreenTable(data.uc;q=big(2),classes=true,icc=data.pieces)
  green.scalar==transforms.green*x.scalar || error("Cached Green row transform differs")
  values=UnipotentValues(data.uc;q=big(2),classes=true,icc=data.pieces)
  values.scalar==transforms.unipotent*x.scalar || error("Cached Fourier row transform differs")
  row=findfirst(isempty,classinfo(first(green.relgroups)).classwords)
  column=findfirst(c->data.uc.classes[c[1]].dimBu==nref(data.W),green.classes)
  expected=BigInt(prod((big(2)^d-1)//(big(2)-1) for d in degrees(data.W)))
  expected==big"12651918776970598125" || error("D8 reflection-degree flag product differs")
  actual=BigInt(green.scalar[row,column])
  actual==expected || error("Patched D8 Green value differs from the flag count")
  before=BigInt(legacy[row,column])
  before==big"-5794825296738953491" || error("Original machine-integer narrowing changed")
  Dict("family"=>string(data.family),"dimension"=>16,"fieldSize"=>"2",
    "row"=>row-1,"column"=>column-1,"legacyScalarType"=>string(eltype(legacy)),
    "patchedScalarType"=>string(eltype(green.scalar)),"legacy"=>string(before),
    "patched"=>string(actual),"expected"=>string(expected),
    "difference"=>string(actual-before),"reflectionDegrees"=>degrees(data.W),
    "iccBlocks"=>length(data.pieces),"legacyReproduction"=>"narrowed-X row transform")
end

# A warm reference can supply cached group records. The standalone profile
# builds each group once, emits the full D6 control and one labeled D8 form,
# then exits. Different forms are separate explicit runs/streams.
function p2_d8_export(io=stdout;family=:pso,data=nothing,control=nothing)
  if !(family in [:pso,:so,:spin,:cso,:gpin,:halfspin])
    error("Expected a split even-orthogonal root datum")
  end
  if isnothing(control)
    control=p2_cached_group(:pso,12)
  end
  if isnothing(data)
    data=p2_cached_group(family,16)
  end
  data.family==family && data.n==16 || error("D8 cache parameters differ")
  header=p2_source_provenance("chevie-split-d-eight-p2-v1")
  println(io,"TSCHEVIE_SPLIT_D8_P2_SOURCE "*meta_json(header));flush(io)
  println(io,"TSCHEVIE_D8_P2_CONTROL "*meta_json(p2_value_record(:pso,12;data=control)));flush(io)
  println(io,"TSCHEVIE_SPLIT_D8_P2_REGRESSION "*meta_json(p2_d8_numeric_regression(data)));flush(io)
  println(io,"TSCHEVIE_SPLIT_D8_P2 "*meta_json(p2_value_record(family,16;data)));flush(io)
end

if !isdefined(Main,:p2_d8_definitions_only) || !p2_d8_definitions_only
  family=:pso
  if !isempty(ARGS)
    family=Symbol(only(ARGS))
  end
  p2_d8_export(;family)
end
