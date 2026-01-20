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

export interface DataVerification {
  success: boolean;
  rowCount: number;
  stateCount: number;
  totalEnrolments: number;
  errors: string[];
}

// Local CSV path
const CSV_PATH = "/data/uidai_enrolment_balanced_sample.csv";

// Parse CSV text to records
function parseCSV(csvText: string): EnrolmentRecord[] {
  const lines = csvText.trim().split('\n');
  const records: EnrolmentRecord[] = [];
  
  // Skip header
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(',');
    if (parts.length < 7) continue;
    
    const age_0_5 = parseInt(parts[4]) || 0;
    const age_5_17 = parseInt(parts[5]) || 0;
    const age_18_greater = parseInt(parts[6]) || 0;
    
    records.push({
      date: parts[0],
      state: parts[1],
      district: parts[2],
      pincode: parts[3],
      age_0_5,
      age_5_17,
      age_18_greater,
      total_enrolments: age_0_5 + age_5_17 + age_18_greater,
    });
  }
  
  return records;
}

// Verify data integrity
export function verifyData(records: EnrolmentRecord[]): DataVerification {
  const errors: string[] = [];
  
  // Check row count
  if (records.length === 0) {
    errors.push("No records found in dataset");
  }
  
  // Check distinct states
  const uniqueStates = new Set(records.map(r => r.state));
  if (uniqueStates.size < 2) {
    errors.push(`Insufficient state diversity: ${uniqueStates.size} states found`);
  }
  
  // Check enrolment variance
  const enrolments = records.map(r => r.total_enrolments);
  const minEnrolment = Math.min(...enrolments);
  const maxEnrolment = Math.max(...enrolments);
  
  if (minEnrolment === maxEnrolment) {
    errors.push("No variance in enrolment data");
  }
  
  const totalEnrolments = enrolments.reduce((sum, e) => sum + e, 0);
  
  return {
    success: errors.length === 0,
    rowCount: records.length,
    stateCount: uniqueStates.size,
    totalEnrolments,
    errors,
  };
}

// Load UIDAI dataset from local file
export async function loadEnrolmentData(): Promise<EnrolmentRecord[]> {
  try {
    const response = await fetch(CSV_PATH);
    
    if (!response.ok) {
      throw new Error(`Failed to load CSV: ${response.status} ${response.statusText}`);
    }
    
    const csvText = await response.text();
    const records = parseCSV(csvText);
    
    // CRITICAL: Verify data integrity
    const verification = verifyData(records);
    
    if (!verification.success) {
      console.error("Data verification failed:", verification.errors);
      throw new Error(`Data verification failed: ${verification.errors.join(", ")}`);
    }
    
    console.log("✅ Data loaded successfully:", {
      rows: verification.rowCount,
      states: verification.stateCount,
      totalEnrolments: verification.totalEnrolments,
    });
    
    return records;
    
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
