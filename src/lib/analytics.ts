/**
 * Analytics Utilities for Aadhaar Insight Platform
 * Policy-grade analytical functions for UIDAI decision support
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export type TimeGranularity = "daily" | "weekly" | "monthly";
export type GeographyScope = "state" | "district";

export interface TimeSeriesDataPoint {
  date: string;
  value: number;
  [key: string]: string | number | boolean | null | undefined;
}

export interface AnomalyResult {
  isAnomaly: boolean;
  zScore: number;
  severity: "Low" | "Medium" | "High" | "Critical";
  type: "Spike" | "Drop" | "Normal";
  deviation: number;
}

// ============================================================================
// 1. TIME GRANULARITY AGGREGATION
// ============================================================================

/**
 * Aggregate time series data based on selected granularity
 * Rules:
 * - Daily → raw values
 * - Weekly → sum of 7 days
 * - Monthly → sum of ~30 days
 */
export function aggregateTimeSeries(
  data: TimeSeriesDataPoint[],
  granularity: TimeGranularity,
  valueKey: string = "value"
): TimeSeriesDataPoint[] {
  if (granularity === "daily") {
    return data; // No aggregation needed
  }

  const aggregated: TimeSeriesDataPoint[] = [];
  const windowSize = granularity === "weekly" ? 7 : 30;

  for (let i = 0; i < data.length; i += windowSize) {
    const window = data.slice(i, i + windowSize);
    const sum = window.reduce((acc, d) => acc + (d[valueKey] as number), 0);
    
    aggregated.push({
      ...window[0],
      [valueKey]: sum,
      date: window[0].date
    });
  }

  return aggregated;
}

// ============================================================================
// 2. ENROLMENT GAP ANALYSIS
// ============================================================================

/**
 * Calculate gap score comparing region to benchmark
 * Formula: ((benchmark - actual) / benchmark) × 100
 * 
 * State view: compare state to national average
 * District view: compare district to state average
 */
export function calculateGapScore(
  actualEnrolment: number,
  population: number,
  benchmarkEnrolmentRate: number
): number {
  const actualRate = (actualEnrolment / population) * 100;
  const gap = ((benchmarkEnrolmentRate - actualRate) / benchmarkEnrolmentRate) * 100;
  return Math.max(0, Math.min(100, gap)); // Clamp between 0-100
}

/**
 * Classify gap severity based on score
 */
export function classifyGapSeverity(gapScore: number): "Low" | "Medium" | "High" {
  if (gapScore >= 70) return "High";
  if (gapScore >= 50) return "Medium";
  return "Low";
}

// ============================================================================
// 3. ANOMALY DETECTION
// ============================================================================

/**
 * Detect anomalies using Z-score method with adaptive windows
 * 
 * Adaptive windows:
 * - Daily → 14 periods
 * - Weekly → 8 periods
 * - Monthly → 6 periods
 */
export function detectAnomalies(
  data: number[],
  granularity: TimeGranularity,
  threshold: number = 2.5
): AnomalyResult[] {
  const windowSize = granularity === "daily" ? 14 : granularity === "weekly" ? 8 : 6;
  const results: AnomalyResult[] = [];

  for (let i = windowSize; i < data.length; i++) {
    const window = data.slice(i - windowSize, i);
    const mean = window.reduce((sum, val) => sum + val, 0) / window.length;
    const variance = window.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / window.length;
    const stdDev = Math.sqrt(variance);
    
    const currentValue = data[i];
    const zScore = stdDev > 0 ? (currentValue - mean) / stdDev : 0;
    const absZScore = Math.abs(zScore);
    
    const isAnomaly = absZScore > threshold;
    const deviation = ((currentValue - mean) / mean) * 100;
    
    let severity: "Low" | "Medium" | "High" | "Critical" = "Low";
    if (absZScore > 4) severity = "Critical";
    else if (absZScore > 3) severity = "High";
    else if (absZScore > 2.5) severity = "Medium";
    
    results.push({
      isAnomaly,
      zScore,
      severity,
      type: isAnomaly ? (zScore > 0 ? "Spike" : "Drop") : "Normal",
      deviation
    });
  }

  return results;
}

/**
 * Calculate rolling mean for baseline visualization
 */
export function calculateRollingMean(data: number[], windowSize: number): number[] {
  const result: number[] = [];
  
  for (let i = 0; i < data.length; i++) {
    if (i < windowSize) {
      const slice = data.slice(0, i + 1);
      result.push(slice.reduce((a, b) => a + b, 0) / slice.length);
    } else {
      const slice = data.slice(i - windowSize + 1, i + 1);
      result.push(slice.reduce((a, b) => a + b, 0) / windowSize);
    }
  }
  
  return result;
}

// ============================================================================
// 4. CENTRE EFFICIENCY ANALYSIS
// ============================================================================

export interface CentreEfficiencyMetrics {
  utilizationRatio: number;
  efficiencyIndex: number;
  status: "Underutilized" | "Optimal" | "Overloaded";
}

/**
 * Calculate centre efficiency metrics
 * 
 * Logic:
 * - Utilization Ratio = Transactions / Capacity
 * - Efficiency Index = Utilization × 100
 * 
 * Classification:
 * - < 50% → Underutilized
 * - 50-85% → Optimal
 * - > 85% → Overloaded
 */
export function calculateCentreEfficiency(
  transactions: number,
  capacity: number
): CentreEfficiencyMetrics {
  const utilizationRatio = capacity > 0 ? transactions / capacity : 0;
  const efficiencyIndex = utilizationRatio * 100;
  
  let status: "Underutilized" | "Optimal" | "Overloaded";
  if (efficiencyIndex < 50) status = "Underutilized";
  else if (efficiencyIndex <= 85) status = "Optimal";
  else status = "Overloaded";
  
  return {
    utilizationRatio,
    efficiencyIndex,
    status
  };
}

// ============================================================================
// 5. COMPOSITE RISK SCORING
// ============================================================================

export interface RiskComponents {
  gapScore: number;
  anomalySeverity: number;
  centreOverloadIndex: number;
  forecastDemandStress: number;
}

/**
 * Calculate composite risk score
 * 
 * Formula:
 * Risk = (0.30 × Gap) + (0.25 × Anomaly) + (0.30 × Centre) + (0.15 × Forecast)
 * 
 * All inputs normalized to 0-100 scale
 */
export function calculateCompositeRiskScore(components: RiskComponents): number {
  const weights = {
    gap: 0.30,
    anomaly: 0.25,
    centre: 0.30,
    forecast: 0.15
  };
  
  const score = 
    (components.gapScore * weights.gap) +
    (components.anomalySeverity * weights.anomaly) +
    (components.centreOverloadIndex * weights.centre) +
    (components.forecastDemandStress * weights.forecast);
  
  return Math.min(100, Math.max(0, score));
}

/**
 * Classify risk level
 */
export function classifyRiskLevel(riskScore: number): "Low" | "Medium" | "High" {
  if (riskScore >= 70) return "High";
  if (riskScore >= 50) return "Medium";
  return "Low";
}

// ============================================================================
// 6. FORECASTING UTILITIES
// ============================================================================

/**
 * Simple linear regression forecast
 * Returns forecasted values and confidence bounds
 */
export function forecastLinear(
  historicalData: number[],
  periodsAhead: number,
  confidenceLevel: number = 0.90
): { forecast: number; lower: number; upper: number }[] {
  // Simple linear regression
  const n = historicalData.length;
  const indices = Array.from({ length: n }, (_, i) => i);
  
  const sumX = indices.reduce((a, b) => a + b, 0);
  const sumY = historicalData.reduce((a, b) => a + b, 0);
  const sumXY = indices.reduce((sum, x, i) => sum + x * historicalData[i], 0);
  const sumXX = indices.reduce((sum, x) => sum + x * x, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  // Calculate residual standard error
  const predictions = indices.map(i => slope * i + intercept);
  const residuals = historicalData.map((y, i) => y - predictions[i]);
  const mse = residuals.reduce((sum, r) => sum + r * r, 0) / (n - 2);
  const stdError = Math.sqrt(mse);
  
  // Generate forecasts
  const results = [];
  const zScore = 1.645; // 90% confidence
  
  for (let i = 0; i < periodsAhead; i++) {
    const x = n + i;
    const forecast = slope * x + intercept;
    const margin = zScore * stdError * Math.sqrt(1 + 1/n + Math.pow(x - sumX/n, 2) / (sumXX - sumX*sumX/n));
    
    results.push({
      forecast,
      lower: forecast - margin,
      upper: forecast + margin
    });
  }
  
  return results;
}

// ============================================================================
// 7. GEOGRAPHY AGGREGATION
// ============================================================================

/**
 * Aggregate district data to state level
 */
export function aggregateToStateLevel<T extends Record<string, unknown>>(
  districtData: (T & { state: string; value: number })[],
  aggregationKey: string = "value"
): Record<string, number> {
  const stateAggregates: Record<string, number> = {};
  
  districtData.forEach(district => {
    const state = district.state;
    const value = district[aggregationKey] as number;
    stateAggregates[state] = (stateAggregates[state] || 0) + value;
  });
  
  return stateAggregates;
}
