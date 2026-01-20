import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

type TimeGranularity = "daily" | "weekly" | "monthly";
type GeographyScope = "state" | "district";

interface FilterContextType {
  state: string;
  setState: (value: string) => void;
  district: string;
  setDistrict: (value: string) => void;
  period: string;
  setPeriod: (value: string) => void;
  timeGranularity: TimeGranularity;
  setTimeGranularity: (value: TimeGranularity) => void;
  geographyScope: GeographyScope;
  setGeographyScope: (value: GeographyScope) => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState("all");
  const [district, setDistrict] = useState("all");
  const [period, setPeriod] = useState("last-30");
  const [timeGranularity, setTimeGranularity] = useState<TimeGranularity>("daily");
  const [geographyScope, setGeographyScope] = useState<GeographyScope>("state");

  return (
    <FilterContext.Provider value={{ 
      state, 
      setState, 
      district, 
      setDistrict, 
      period, 
      setPeriod,
      timeGranularity,
      setTimeGranularity,
      geographyScope,
      setGeographyScope
    }}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error("useFilters must be used within FilterProvider");
  }
  return context;
}
