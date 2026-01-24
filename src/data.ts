import federal2024 from "../data/federal/2024.json";
import ca2024 from "../data/states/CA-2024.json";
import ny2024 from "../data/states/NY-2024.json";
import pa2024 from "../data/states/PA-2024.json";
import tx2024 from "../data/states/TX-2024.json";
import fl2024 from "../data/states/FL-2024.json";
import dc2024 from "../data/states/DC-2024.json";
import { FederalData, StateData } from "./types.js";

const federalByYear: Record<number, FederalData> = {
  2024: federal2024 as FederalData
};

const statesByYear: Record<string, StateData> = {
  "CA-2024": ca2024 as StateData,
  "NY-2024": ny2024 as StateData,
  "PA-2024": pa2024 as StateData,
  "TX-2024": tx2024 as StateData,
  "FL-2024": fl2024 as StateData,
  "DC-2024": dc2024 as StateData
};

export const getFederalData = (year: number): FederalData | null => {
  return federalByYear[year] ?? null;
};

export const getStateData = (state: string, year: number): StateData | null => {
  return statesByYear[`${state}-${year}`] ?? null;
};

export const getDefaultYear = (): number => 2024;
