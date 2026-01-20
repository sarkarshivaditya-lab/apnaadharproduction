// UIDAI Dataset Loader and Processor
// Fetches and processes anonymised enrolment data from uploaded CSV files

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

const CSV_URLS = [
  "https://cdn.hercules.app/file_j8GjqoqCDGqMK4yzy548iOqo",
  "https://cdn.hercules.app/file_bCNe6AZsB4Nu2tE6D20Yw7iI",
  "https://cdn.hercules.app/file_vLsDRrfVz9NFeU29By1Cgchz",
];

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

// Fetch and combine all datasets
export async function loadEnrolmentData(): Promise<EnrolmentRecord[]> {
  const allRecords: EnrolmentRecord[] = [];
  
  for (const url of CSV_URLS) {
    try {
      const response = await fetch(url);
      if (!response.ok) continue;
      
      const csvText = await response.text();
      const records = parseCSV(csvText);
      allRecords.push(...records);
    } catch (error) {
      console.error(`Failed to load dataset from ${url}:`, error);
    }
  }
  
  return allRecords;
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
