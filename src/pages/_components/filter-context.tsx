import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

interface FilterContextType {
  state: string;
  setState: (value: string) => void;
  district: string;
  setDistrict: (value: string) => void;
  period: string;
  setPeriod: (value: string) => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState("all");
  const [district, setDistrict] = useState("all");
  const [period, setPeriod] = useState("last-30");

  return (
    <FilterContext.Provider value={{ state, setState, district, setDistrict, period, setPeriod }}>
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
