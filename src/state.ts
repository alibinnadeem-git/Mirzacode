import { NormalizedInput, StateData, StateResult } from "./types.js";
import { clampMin, computeBracketsTax, roundCurrency } from "./utils.js";

export interface StateComputation {
  result: StateResult;
  notes: string[];
}

export const computeState = (
  input: NormalizedInput,
  data: StateData | null
): StateComputation => {
  const notes: string[] = [];
  const status = input.filing_status;
  const w2Wages = clampMin(input.w2_wages);
  const net1099 = clampMin(input["1099_gross"] - input["1099_business_expenses"]);
  const otherIncome = input.other_income;
  const aboveLine = input.above_the_line_deductions;
  const agi = w2Wages + net1099 + otherIncome - aboveLine;

  if (!data) {
    notes.push("State not implemented yet. Returning 0 state tax.");
    return {
      result: {
        taxable_income: roundCurrency(clampMin(agi)),
        state_tax: 0,
        state_credits: 0,
        total_state: 0
      },
      notes
    };
  }

  if (data.no_tax) {
    notes.push(...(data.notes ?? []));
    return {
      result: {
        taxable_income: 0,
        state_tax: 0,
        state_credits: 0,
        total_state: 0
      },
      notes
    };
  }

  const deduction = data.standard_deduction?.[status] ?? 0;
  const taxableIncome = clampMin(agi - deduction);

  let stateTax = 0;
  if (typeof data.flat_rate === "number") {
    stateTax = taxableIncome * data.flat_rate;
  } else if (data.brackets?.[status]) {
    stateTax = computeBracketsTax(taxableIncome, data.brackets[status]);
  } else {
    notes.push("State rules are incomplete; defaulting to 0 state tax.");
    stateTax = 0;
  }

  notes.push(...(data.notes ?? []));

  return {
    result: {
      taxable_income: roundCurrency(taxableIncome),
      state_tax: roundCurrency(stateTax),
      state_credits: 0,
      total_state: roundCurrency(stateTax)
    },
    notes
  };
};
