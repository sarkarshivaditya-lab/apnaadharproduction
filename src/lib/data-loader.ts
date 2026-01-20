// UIDAI Dataset Loader and Processor
// Loads and processes representative UIDAI enrolment sample data
// NO MOCK DATA - ALL VALUES COMPUTED FROM REAL CSV

export interface EnrolmentRecord {
  date: string;
  state: string;
  district: string;
  pincode: string;
  age_0_5: number;
  age_5_17: number;
  age_18_greater: number;
  total_enrolments: number;
}

export interface StateAggregate {
  state: string;
  totalEnrolments: number;
  districts: string[];
}

export interface DistrictAggregate {
  state: string;
  district: string;
  totalEnrolments: number;
}

export interface DataIntegrityReport {
  passed: boolean;
  rowCount: number;
  stateCount: number;
  districtCount: number;
  totalEnrolments: number;
  normalizedStates: number;
  normalizedDistricts: number;
  enrolmentRecalculations: number;
  errors: string[];
  warnings: string[];
}

// UIDAI expected state count range (28 states + 8 UTs = 36 as of 2023)
// For sample datasets, we expect at least 10 states for meaningful analysis
const UIDAI_MIN_STATES = 10;
const UIDAI_MAX_STATES = 36;

// Local CSV path
const CSV_PATH = "/data/uidai_enrolment_balanced_sample.csv";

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
  "punjab": "Punjab",
  "rajasthan": "Rajasthan",
  "sikkim": "Sikkim",
  "tamil nadu": "Tamil Nadu",
  "telangana": "Telangana",
  "tripura": "Tripura",
  "uttar pradesh": "Uttar Pradesh",
  "uttarakhand": "Uttarakhand",
  "west bengal": "West Bengal",
  "andaman and nicobar islands": "Andaman and Nicobar Islands",
  "chandigarh": "Chandigarh",
  "dadra and nagar haveli and daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
  "delhi": "Delhi",
  "jammu and kashmir": "Jammu and Kashmir",
  "ladakh": "Ladakh",
  "lakshadweep": "Lakshadweep",
  "puducherry": "Puducherry",
};

// Normalize state name to canonical form
function normalizeStateName(state: string): string {
  const normalized = state.trim().toLowerCase();
  return STATE_NORMALIZATION_MAP[normalized] || state.trim();
}

// Normalize district name to canonical form
function normalizeDistrictName(district: string): string {
  // Title case and trim whitespace
  return district
    .trim()
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Parse CSV text to records with canonical normalization
function parseCSV(csvText: string): { records: EnrolmentRecord[]; normalizedStates: number; normalizedDistricts: number; recalculations: number } {
  const lines = csvText.trim().split('\n');
  const records: EnrolmentRecord[] = [];
  let normalizedStateCount = 0;
  let normalizedDistrictCount = 0;
  let recalculationCount = 0;
  
  // Skip header
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(',');
    if (parts.length < 7) continue;
    
    // Canonical normalization
    const rawState = parts[1];
    const rawDistrict = parts[2];
    const normalizedState = normalizeStateName(rawState);
    const normalizedDistrict = normalizeDistrictName(rawDistrict);
    
    if (rawState !== normalizedState) normalizedStateCount++;
    if (rawDistrict !== normalizedDistrict) normalizedDistrictCount++;
    
    // Parse age buckets
    const age_0_5 = parseInt(parts[4]) || 0;
    const age_5_17 = parseInt(parts[5]) || 0;
    const age_18_greater = parseInt(parts[6]) || 0;
    
    // ENFORCE: Total enrolments MUST be recomputed from age buckets
    const computedTotal = age_0_5 + age_5_17 + age_18_greater;
    recalculationCount++;
    
    records.push({
      date: parts[0],
      state: normalizedState,
      district: normalizedDistrict,
      pincode: parts[3],
      age_0_5,
      age_5_17,
      age_18_greater,
      total_enrolments: computedTotal,
    });
  }
  
  return { records, normalizedStates: normalizedStateCount, normalizedDistricts: normalizedDistrictCount, recalculations: recalculationCount };
}

// Verify data integrity with strict UIDAI range enforcement
export function verifyDataIntegrity(records: EnrolmentRecord[], normalizedStates: number, normalizedDistricts: number, recalculations: number): DataIntegrityReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Check row count
  if (records.length === 0) {
    errors.push("Dataset is empty (0 records)");
  }
  
  // Check distinct states and districts
  const uniqueStates = new Set(records.map(r => r.state));
  const uniqueDistricts = new Set(records.map(r => `${r.state}:${r.district}`));
  
  // CRITICAL: Enforce UIDAI state count range
  if (uniqueStates.size < UIDAI_MIN_STATES) {
    errors.push(`State count ${uniqueStates.size} below UIDAI minimum (${UIDAI_MIN_STATES})`);
  }
  
  if (uniqueStates.size > UIDAI_MAX_STATES) {
    errors.push(`State count ${uniqueStates.size} exceeds UIDAI maximum (${UIDAI_MAX_STATES})`);
  }
  
  // Check enrolment variance
  const enrolments = records.map(r => r.total_enrolments);
  const minEnrolment = Math.min(...enrolments);
  const maxEnrolment = Math.max(...enrolments);
  
  if (minEnrolment === maxEnrolment) {
    errors.push("No variance in enrolment data (all values identical)");
  }
  
  // Verify age bucket consistency
  const invalidRecords = records.filter(r => {
    const recomputed = r.age_0_5 + r.age_5_17 + r.age_18_greater;
    return recomputed !== r.total_enrolments;
  });
  
  if (invalidRecords.length > 0) {
    errors.push(`${invalidRecords.length} records have inconsistent age bucket sums`);
  }
  
  const totalEnrolments = enrolments.reduce((sum, e) => sum + e, 0);
  
  // Add informational warnings
  if (normalizedStates > 0) {
    warnings.push(`Normalized ${normalizedStates} state name variations to canonical form`);
  }
  
  if (normalizedDistricts > 0) {
    warnings.push(`Normalized ${normalizedDistricts} district name variations to title case`);
  }
  
  return {
    passed: errors.length === 0,
    rowCount: records.length,
    stateCount: uniqueStates.size,
    districtCount: uniqueDistricts.size,
    totalEnrolments,
    normalizedStates,
    normalizedDistricts,
    enrolmentRecalculations: recalculations,
    errors,
    warnings,
  };
}

// Load UIDAI dataset from local file with strict integrity checks
export async function loadEnrolmentData(): Promise<{ records: EnrolmentRecord[]; integrityReport: DataIntegrityReport }> {
  try {
    const response = await fetch(CSV_PATH);
    
    if (!response.ok) {
      throw new Error(`Failed to load CSV: ${response.status} ${response.statusText}`);
    }
    
    const csvText = await response.text();
    const { records, normalizedStates, normalizedDistricts, recalculations } = parseCSV(csvText);
    
    // CRITICAL: Verify data integrity with UIDAI range enforcement
    const integrityReport = verifyDataIntegrity(records, normalizedStates, normalizedDistricts, recalculations);
    
    if (!integrityReport.passed) {
      console.error("❌ Data integrity check FAILED:", integrityReport.errors);
      throw new Error(`Data integrity check failed: ${integrityReport.errors.join(", ")}`);
    }
    
    console.log("✅ Data loaded and verified:", {
      rows: integrityReport.rowCount,
      states: integrityReport.stateCount,
      districts: integrityReport.districtCount,
      totalEnrolments: integrityReport.totalEnrolments,
      normalizations: {
        states: integrityReport.normalizedStates,
        districts: integrityReport.normalizedDistricts,
      },
      recalculations: integrityReport.enrolmentRecalculations,
    });
    
    if (integrityReport.warnings.length > 0) {
      console.warn("⚠️ Integrity warnings:", integrityReport.warnings);
    }
    
    return { records, integrityReport };
    
  } catch (error) {
    console.error("❌ Failed to load UIDAI dataset:", error);
    // NO FALLBACK - throw error to surface to UI
    throw error;
  }
}

// Aggregate by state
export function aggregateByState(records: EnrolmentRecord[]): StateAggregate[] {
  const stateMap = new Map<string, { totalEnrolments: number; districts: Set<string> }>();
  
  for (const record of records) {
    const existing = stateMap.get(record.state) || { totalEnrolments: 0, districts: new Set<string>() };
    existing.totalEnrolments += record.total_enrolments;
    existing.districts.add(record.district);
    stateMap.set(record.state, existing);
  }
  
  return Array.from(stateMap.entries()).map(([state, data]) => ({
    state,
    totalEnrolments: data.totalEnrolments,
    districts: Array.from(data.districts),
  })).sort((a, b) => b.totalEnrolments - a.totalEnrolments);
}

// Aggregate by district
export function aggregateByDistrict(records: EnrolmentRecord[]): DistrictAggregate[] {
  const districtMap = new Map<string, number>();
  const stateMap = new Map<string, string>();
  
  for (const record of records) {
    const key = `${record.state}:${record.district}`;
    const existing = districtMap.get(key) || 0;
    districtMap.set(key, existing + record.total_enrolments);
    stateMap.set(key, record.state);
  }
  
  return Array.from(districtMap.entries()).map(([key, totalEnrolments]) => {
    const [, district] = key.split(':');
    return {
      state: stateMap.get(key) || '',
      district,
      totalEnrolments,
    };
  }).sort((a, b) => b.totalEnrolments - a.totalEnrolments);
}

// Filter records by state
export function filterByState(records: EnrolmentRecord[], state: string): EnrolmentRecord[] {
  if (state === 'all') return records;
  return records.filter(r => r.state === state);
}

// Filter records by time granularity
export function filterByTimeGranularity(
  records: EnrolmentRecord[],
  granularity: "daily" | "weekly" | "monthly"
): EnrolmentRecord[] {
  // For this sample dataset, all records are already at pincode-date level
  // Time aggregation would require grouping by date ranges
  // For Stage 1 demo, return all records as-is
  // Backend stage will implement proper time-series aggregation
  return records;
}
