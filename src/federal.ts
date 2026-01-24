import { FederalData, FederalResult, FilingStatus, NormalizedInput } from "./types.js";
import { clampMin, computeBracketsTax, roundCurrency } from "./utils.js";

export interface FederalComputation {
  result: FederalResult;
  notes: string[];
}

const computePayrollTaxes = (
  data: FederalData,
  status: FilingStatus,
  wages: number,
  providedFica?: number
): { payroll: number; notes: string[] } => {
  const notes: string[] = [];
  if (typeof providedFica === "number") {
    return { payroll: clampMin(providedFica), notes };
  }

  const ssWages = Math.min(wages, data.fica.ss_wage_base);
  const ssTax = ssWages * data.fica.ss_rate_employee;
  const medicareTax = wages * data.fica.medicare_rate_employee;
  const additionalThreshold = data.fica.additional_medicare_threshold[status];
  const additionalTax = wages > additionalThreshold
    ? (wages - additionalThreshold) * data.fica.additional_medicare_rate
    : 0;
  notes.push("Computed employee FICA because w2_withholding_fica was not provided.");

  return { payroll: ssTax + medicareTax + additionalTax, notes };
};

const computeSelfEmploymentTax = (
  data: FederalData,
  status: FilingStatus,
  netEarnings: number
): number => {
  if (netEarnings <= 0) return 0;
  const adjustedNet = netEarnings * data.se_tax.net_earnings_rate;
  const ssBase = Math.max(0, data.se_tax.ss_wage_base);
  const ssTaxable = Math.min(adjustedNet, ssBase);
  const ssTax = ssTaxable * data.se_tax.ss_rate;
  const medicareTax = adjustedNet * data.se_tax.medicare_rate;
  const additionalThreshold = data.se_tax.additional_medicare_threshold[status];
  const additionalTax = adjustedNet > additionalThreshold
    ? (adjustedNet - additionalThreshold) * data.se_tax.additional_medicare_rate
    : 0;
  return ssTax + medicareTax + additionalTax;
};

const computeChildTaxCredit = (
  data: FederalData,
  status: FilingStatus,
  agi: number,
  qualifyingChildren: number
): number => {
  if (qualifyingChildren <= 0) return 0;
  const baseCredit = qualifyingChildren * data.ctc.per_child;
  const phaseoutStart = data.ctc.phaseout_start[status];
  const phaseout = Math.max(0, agi - phaseoutStart) * data.ctc.phaseout_rate_per_dollar;
  return Math.max(0, baseCredit - phaseout);
};

export const computeFederal = (
  input: NormalizedInput,
  data: FederalData
): FederalComputation => {
  const notes: string[] = [];
  const status = input.filing_status;
  const w2Wages = clampMin(input.w2_wages);
  const net1099 = clampMin(input["1099_gross"] - input["1099_business_expenses"]);
  const otherIncome = input.other_income;
  const aboveLine = input.above_the_line_deductions;

  const agi = w2Wages + net1099 + otherIncome - aboveLine;
  const standardDeduction = data.standard_deduction[status];
  const itemized = input.itemized_deductions ?? 0;
  const deduction = Math.max(standardDeduction, itemized);
  if (itemized > standardDeduction) {
    notes.push("Using itemized deductions because they exceed the standard deduction.");
  } else {
    notes.push("Using standard deduction.");
  }

  const taxableIncome = clampMin(agi - deduction);
  const taxBeforeCredits = computeBracketsTax(taxableIncome, data.brackets[status]);

  const ctc = computeChildTaxCredit(
    data,
    status,
    agi,
    input.qualifying_children_under17
  );
  const otherCredits = input.credits_other_total;
  const credits = ctc + otherCredits;
  if (input.qualifying_children_under17 > 0) {
    notes.push("Child Tax Credit is simplified and does not include ACTC/complex phaseouts.");
  }

  const taxAfterCredits = clampMin(taxBeforeCredits - credits);

  const payroll = computePayrollTaxes(data, status, w2Wages, input.w2_withholding_fica);
  const seTax = computeSelfEmploymentTax(data, status, net1099);
  if (net1099 > 0) {
    notes.push("Self-employment tax uses the 92.35% net earnings rule.");
  }

  const payrollTotal = payroll.payroll + seTax;
  const totalFederal = taxAfterCredits + payrollTotal;

  notes.push(...payroll.notes);

  return {
    result: {
      taxable_income: roundCurrency(taxableIncome),
      tax_before_credits: roundCurrency(taxBeforeCredits),
      credits: roundCurrency(credits),
      tax_after_credits: roundCurrency(taxAfterCredits),
      payroll_taxes: roundCurrency(payrollTotal),
      total_federal: roundCurrency(totalFederal)
    },
    notes
  };
};
