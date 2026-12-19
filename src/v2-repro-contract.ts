export interface ReproAuditInput {
  hasLockfile: boolean;
  hasFixedRandomSeed: boolean;
  hasDataAvailabilityStatement: boolean;
  hasReproScript: boolean;
}

/**
 * Deterministic computational reproducibility audit producing REP v1 score and missing artifacts.
 */
export function evaluateReproAuditV2(input: ReproAuditInput): {
  schema: 'rep-v1';
  passed: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  if (!input.hasLockfile) missing.push('dependency_lockfile');
  if (!input.hasFixedRandomSeed) missing.push('fixed_random_seed');
  if (!input.hasDataAvailabilityStatement) missing.push('data_availability_statement');
  if (!input.hasReproScript) missing.push('reproduction_script');
  return { schema: 'rep-v1', passed: missing.length === 0, missing };
}
