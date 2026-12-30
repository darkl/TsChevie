// Common order of the adjoint E6 paper, §2. Degree and first fake
// degree distinguish the characters (Chevie.jl, tbl/weyle6.jl).
// Meinolf Geck, Jean Michel, © 1994–2001 The Chevie Team.
// © 2025 Jean Michel and contributors, see LICENSES/Chevie.jl.txt.
export const degree = [
  1, 1, 10, 6, 6, 20, 15, 15, 15, 15, 20, 20, 24, 24, 30, 30, 60, 80, 90, 60, 60, 64, 64, 81, 81,
] as const;
export const b = [
  0, 36, 9, 1, 25, 10, 5, 17, 4, 16, 2, 20, 6, 12, 3, 15, 8, 7, 8, 5, 11, 4, 13, 6, 10,
] as const;
