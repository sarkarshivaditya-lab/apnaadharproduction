// UIDAI Dataset Loader and Processor
// Loads and processes verified UIDAI state-level summary data
// NO MOCK DATA - ALL VALUES FROM VERIFIED STATE SUMMARY

import { UIDAI_STATE_SUMMARY, type StateEnrolmentSummary } from "./uidai-state-summary.ts";

export interface StateAggregate {
  state: string;
  totalEnrolments: number;
}

export interface DataIntegrityReport {
  passed: boolean;
  rawStateCount: number;
  normalizedStateCount: number;
  totalEnrolments: number;
  normalizedStates: number;
  invalidEntriesRemoved: number;
  duplicatesConsolidated: number;
  errors: string[];
  warnings: string[];
}

// UIDAI expected state count range (28 states + 8 UTs = 36 as of 2023)
// For representative samples, we expect at least 20 states for meaningful analysis
const UIDAI_MIN_STATES = 20;
const UIDAI_MAX_STATES = 36;

// Canonical state name mappings
const STATE_NORMALIZATION_MAP: Record<string, string> = {
  "andhra pradesh": "Andhra Pradesh",
  "arunachal pradesh": "Arunachal Pradesh",
  "assam": "Assam",
  "bihar": "Bihar",
  "chhattisgarh": "Chhattisgarh",
  "goa": "Goa",
  "gujarat": "Gujarat",
  "haryana": "Haryana",
  "himachal pradesh": "Himachal Pradesh",
  "jharkhand": "Jharkhand",
  "karnataka": "Karnataka",
  "kerala": "Kerala",
  "madhya pradesh": "Madhya Pradesh",
  "maharashtra": "Maharashtra",
  "manipur": "Manipur",
  "meghalaya": "Meghalaya",
  "mizoram": "Mizoram",
  "nagaland": "Nagaland",
  "odisha": "Odisha",
  "orissa": "Odisha", // Legacy name
  "punjab": "Punjab",
  "rajasthan": "Rajasthan",
  "sikkim": "Sikkim",
  "tamil nadu": "Tamil Nadu",
  "telangana": "Telangana",
  "tripura": "Tripura",
  "uttar pradesh": "Uttar Pradesh",
  "uttarakhand": "Uttarakhand",
  "west bengal": "West Bengal",
  "west  bengal": "West Bengal", // Extra space
  "west bangal": "West Bengal", // Typo
  "westbengal": "West Bengal", // No space
  "andaman and nicobar islands": "Andaman and Nicobar Islands",
  "andaman & nicobar islands": "Andaman and Nicobar Islands",
  "chandigarh": "Chandigarh",
  "dadra and nagar haveli and daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
  "dadra and nagar haveli": "Dadra and Nagar Haveli and Daman and Diu", // Merged
  "dadra & nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
  "daman and diu": "Dadra and Nagar Haveli and Daman and Diu", // Merged
  "daman & diu": "Dadra and Nagar Haveli and Daman and Diu",
  "the dadra and nagar haveli and daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
  "delhi": "Delhi",
  "jammu and kashmir": "Jammu and Kashmir",
  "jammu & kashmir": "Jammu and Kashmir",
  "ladakh": "Ladakh",
  "lakshadweep": "Lakshadweep",
  "puducherry": "Puducherry",
  "pondicherry": "Puducherry", // Legacy name
};

// Normalize state name to canonical form
function normalizeStateName(state: string): string {
  const normalized = state.trim().toLowerCase();
  return STATE_NORMALIZATION_MAP[normalized] || state.trim();
}

// Check if state name is valid (not a data error like "100000")
function isValidStateName(state: string): boolean {
  // Filter out numeric-only strings, empty strings, or obvious data errors
  const trimmed = state.trim();
  if (trimmed.length === 0) return false;
  if (/^\d+$/.test(trimmed)) return false; // All digits
  return true;
}

// Process state summary with normalization and consolidation
function processStateSummary(): {
  states: StateAggregate[];
  normalizedCount: number;
  invalidRemoved: number;
  duplicatesConsolidated: number;
} {
  const stateMap = new Map<string, number>();
  let normalizedCount = 0;
  let invalidRemoved = 0;
  let originalCount = UIDAI_STATE_SUMMARY.length;

  for (const entry of UIDAI_STATE_SUMMARY) {
    // Filter invalid state names
    if (!isValidStateName(entry.state)) {
      invalidRemoved++;
      continue;
    }

    // Normalize state name
    const originalName = entry.state;
    const normalizedState = normalizeStateName(entry.state);

    if (originalName !== normalizedState) {
      normalizedCount++;
    }

    // Consolidate duplicates by summing enrolments
    const existing = stateMap.get(normalizedState) || 0;
    stateMap.set(normalizedState, existing + entry.total_enrolments);
  }

  const duplicatesConsolidated = originalCount - invalidRemoved - stateMap.size;

  const states = Array.from(stateMap.entries())
    .map(([state, totalEnrolments]) => ({
      state,
      totalEnrolments,
    }))
    .sort((a, b) => b.totalEnrolments - a.totalEnrolments);

  return { states, normalizedCount, invalidRemoved, duplicatesConsolidated };
}

// Verify data integrity with strict UIDAI range enforcement
export function verifyDataIntegrity(
  states: StateAggregate[],
  normalizedCount: number,
  invalidRemoved: number,
  duplicatesConsolidated: number
): DataIntegrityReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check state count
  if (states.length === 0) {
    errors.push("Dataset is empty (0 states after processing)");
  }

  // CRITICAL: Enforce UIDAI state count range
  if (states.length < UIDAI_MIN_STATES) {
    errors.push(
      `State count ${states.length} below UIDAI minimum (${UIDAI_MIN_STATES})`
    );
  }

  if (states.length > UIDAI_MAX_STATES) {
    errors.push(
      `State count ${states.length} exceeds UIDAI maximum (${UIDAI_MAX_STATES})`
    );
  }

  // Check enrolment variance
  const enrolments = states.map((s) => s.totalEnrolments);
  const minEnrolment = Math.min(...enrolments);
  const maxEnrolment = Math.max(...enrolments);

  if (minEnrolment === maxEnrolment) {
    errors.push("No variance in enrolment data (all values identical)");
  }

  const totalEnrolments = enrolments.reduce((sum, e) => sum + e, 0);

  // Add informational warnings
  if (normalizedCount > 0) {
    warnings.push(
      `Normalized ${normalizedCount} state name variations to canonical form`
    );
  }

  if (invalidRemoved > 0) {
    warnings.push(
      `Removed ${invalidRemoved} invalid entries (data errors, non-state values)`
    );
  }

  if (duplicatesConsolidated > 0) {
    warnings.push(
      `Consolidated ${duplicatesConsolidated} duplicate state entries by summing enrolments`
    );
  }

  return {
    passed: errors.length === 0,
    rawStateCount: UIDAI_STATE_SUMMARY.length,
    normalizedStateCount: states.length,
    totalEnrolments,
    normalizedStates: normalizedCount,
    invalidEntriesRemoved: invalidRemoved,
    duplicatesConsolidated,
    errors,
    warnings,
  };
}

// Load UIDAI state summary with strict integrity checks
export function loadStateData(): {
  states: StateAggregate[];
  integrityReport: DataIntegrityReport;
} {
  try {
    // Process state summary with normalization and consolidation
    const { states, normalizedCount, invalidRemoved, duplicatesConsolidated } =
      processStateSummary();

    // CRITICAL: Verify data integrity with UIDAI range enforcement
    const integrityReport = verifyDataIntegrity(
      states,
      normalizedCount,
      invalidRemoved,
      duplicatesConsolidated
    );

    if (!integrityReport.passed) {
      console.error("❌ Data integrity check FAILED:", integrityReport.errors);
      throw new Error(
        `Data integrity check failed: ${integrityReport.errors.join(", ")}`
      );
    }

    console.log("✅ State data loaded and verified:", {
      rawStates: integrityReport.rawStateCount,
      normalizedStates: integrityReport.normalizedStateCount,
      totalEnrolments: integrityReport.totalEnrolments,
      normalizations: integrityReport.normalizedStates,
      invalidRemoved: integrityReport.invalidEntriesRemoved,
      duplicatesConsolidated: integrityReport.duplicatesConsolidated,
    });

    if (integrityReport.warnings.length > 0) {
      console.warn("⚠️ Integrity warnings:", integrityReport.warnings);
    }

    return { states, integrityReport };
  } catch (error) {
    console.error("❌ Failed to load UIDAI state summary:", error);
    // NO FALLBACK - throw error to surface to UI
    throw error;
  }
}

// Filter states by name
export function filterByState(
  states: StateAggregate[],
  stateName: string
): StateAggregate[] {
  if (stateName === "all") return states;
  return states.filter((s) => s.state === stateName);
}
