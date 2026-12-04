# Exact split type-A cyclic-center tables from MIT Chevie.jl Ucl.jl/weyla.jl.
# Frank Luebeck & Jean Michel (C) 1992--2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# The existing unitary exporter supplies the common exact cyclotomic serializer.
unitary_values_definitions_only=true
include(joinpath(@__DIR__,"unitary-values.jl"))
unitary_values_definitions_only=false

function split_a_value_cases()
  cases=Tuple{Symbol,Int,Int,Int}[]
  for (n,fields) in [(3,[2,3,4,7]),(4,[2,3,5]),(6,[2,3,4,5,7]),(8,[2,3,9]),(10,[5,11])]
    for Q in fields
      push!(cases,(:sl,n,Q,1))
    end
  end
  for Q in [2,3,5]
    push!(cases,(:slmod,4,Q,2))
  end
  for quotient in [2,3],Q in [2,3,4,7]
    push!(cases,(:slmod,6,Q,quotient))
  end
  for family in [:gl,:pgl],n in [3,4],Q in [3,5,7]
    push!(cases,(family,n,Q,1))
  end
  cases
end

function split_a_record(family,n,Q,quotient=1)
  if family==:slmod
    W=rootdatum(:slmod,n,quotient)
  else
    W=rootdatum(family,n)
  end
  unitary_record(family,n,Q,quotient;W,reuse_icc=true)
end

function split_a_values_export(io=stdout)
  println(io,"TSCHEVIE_SPLIT_A_SOURCE "*meta_json(Dict("revision"=>metadata_revision,
    "schema"=>"chevie-split-a-center-values-v1")));flush(io)
  for (family,n,Q,quotient) in split_a_value_cases()
    record=split_a_record(family,n,Q,quotient)
    if family==:sl && n==3 && Q==7
      record["columnNames"]==["111","21","3(1)","3(E3)","3(E3^2)"] || error("SL3 rational labels differ")
    elseif family==:slmod && n==4 && Q==5
      counts=[count(x->first(x)==c,record["rationalClasses"]) for c in 0:4]
      counts==[1,1,2,1,2] || error("SL4 intermediate rational multiplicities differ")
    end
    println(io,"TSCHEVIE_SPLIT_A "*meta_json(record));flush(io)
    println("SPLIT_A_EXPORT family=",family," dimension=",n," Q=",Q," quotient=",quotient);flush(stdout)
    GC.gc()
  end
  control=unitary_record(:su,6,5;reuse_icc=true)
  println(io,"TSCHEVIE_SPLIT_A_UNITARY_CONTROL "*meta_json(control));flush(io)
end
if !isdefined(Main,:split_a_values_definitions_only) || !split_a_values_definitions_only
  split_a_values_export()
end
