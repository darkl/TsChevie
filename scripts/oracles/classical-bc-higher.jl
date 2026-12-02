# Additional split B6/C7 coverage from the public MIT Chevie.jl fork.
# Copyright (c) 2025 Jean Michel and contributors; B/C source:
# Jean Michel & Goetz Pfeiffer (C) 1994-2012. See LICENSES/Chevie.jl.txt.
include(joinpath(@__DIR__, "canonical.jl"))
higher_revision=readchomp(`git -C $(dirname(dirname(pathof(Chevie)))) rev-parse HEAD`)
if higher_revision!="a0a6890387c924be4e12cf6857c9ede87456be10"
  error("Unexpected Chevie.jl higher-rank reference revision")
end
println("TSCHEVIE_FIXTURE_SOURCE {\"revision\":\""*higher_revision*"\",\"schema\":\"chevie-exact-laurent-v1\"}");flush(stdout)
fixture_definitions_only=true
try
  include(joinpath(@__DIR__, "classical-bc.jl"))
  bc_poly(x::Number)=fixture_polynomial(x)
  bc_poly(x::Mvp)=fixture_polynomial(x)
  bc_poly(x::Pol)=fixture_polynomial(x)
  bc_cases([(:pso,13),(:psp,14)];prefix="TSCHEVIE_BC_HIGHER ",fields=[3,5,27,125])
finally
  global fixture_definitions_only=false
end
