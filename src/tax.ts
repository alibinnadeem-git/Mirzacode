import { getDefaultYear, getFederalData, getStateData } from "./data.js";
import { computeFederal } from "./federal.js";
import { computeState } from "./state.js";
import { NormalizedInput, TaxInput, TaxOutput } from "./types.js";
import { roundCurrency } from "./utils.js";

const normalizeInput = (input: TaxInput): { normalized: NormalizedInput; notes: string[] } => {
  const notes: string[] = [];
  const defaultYear = getDefaultYear();
  const year = input.year ?? defaultYear;
  if (!input.year) {
    notes.push(`Defaulted tax year to ${defaultYear}.`);
  }
  const state = (input.state ?? "CA").toUpperCase();
  if (!input.state) {
    notes.push("Defaulted state to CA.");
  }

  const normalized: NormalizedInput = {
    year,
    state,
    city: input.city,
    filing_status: input.filing_status,
    w2_wages: input.w2_wages ?? 0,
    w2_withholding_federal: input.w2_withholding_federal ?? 0,
    w2_withholding_state: input.w2_withholding_state ?? 0,
    w2_withholding_fica: input.w2_withholding_fica,
    "1099_gross": input["1099_gross"] ?? 0,
    "1099_business_expenses": input["1099_business_expenses"] ?? 0,
    other_income: input.other_income ?? 0,
    above_the_line_deductions: input.above_the_line_deductions ?? 0,
    itemized_deductions: input.itemized_deductions,
    dependents_count: input.dependents_count ?? 0,
    qualifying_children_under17: input.qualifying_children_under17 ?? 0,
    child_tax_credit_eligibility_flags: input.child_tax_credit_eligibility_flags,
    estimated_payments_federal: input.estimated_payments_federal ?? 0,
    estimated_payments_state: input.estimated_payments_state ?? 0,
    credits_other_total: input.credits_other_total ?? 0,
    user_notes: input.user_notes
  };

  return { normalized, notes };
};

export const calculateTaxes = (input: TaxInput): TaxOutput => {
  const { normalized, notes: normalizeNotes } = normalizeInput(input);
  const federalData = getFederalData(normalized.year);
  if (!federalData) {
    throw new Error(`Federal data for year ${normalized.year} not available.`);
  }
  const federal = computeFederal(normalized, federalData);
  const stateData = getStateData(normalized.state, normalized.year);
  const state = computeState(normalized, stateData);

  const totalFederal = federal.result.total_federal;
  const totalState = state.result.total_state;
  const totalTax = totalFederal + totalState;

  const totalPayments =
    normalized.w2_withholding_federal +
    normalized.w2_withholding_state +
    normalized.estimated_payments_federal +
    normalized.estimated_payments_state;

  const refundOrDue = totalPayments - totalTax;

  return {
    year: normalized.year,
    state: normalized.state,
    filing_status: normalized.filing_status,
    federal: federal.result,
    state_result: state.result,
    total_tax_liability: roundCurrency(totalTax),
    total_payments: roundCurrency(totalPayments),
    refund_or_amount_due: roundCurrency(refundOrDue),
    breakdown: {
      federal_income_tax: federal.result.tax_after_credits,
      federal_payroll_tax: federal.result.payroll_taxes,
      state_income_tax: state.result.state_tax
    },
    notes: [...normalizeNotes, ...federal.notes, ...state.notes]
  };
};
