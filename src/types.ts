export type FilingStatus = "single" | "mfj" | "mfs" | "hoh";

export interface TaxInput {
  year?: number;
  state?: string;
  city?: string;
  filing_status: FilingStatus;
  w2_wages?: number;
  w2_withholding_federal?: number;
  w2_withholding_state?: number;
  w2_withholding_fica?: number;
  "1099_gross"?: number;
  "1099_business_expenses"?: number;
  other_income?: number;
  above_the_line_deductions?: number;
  itemized_deductions?: number;
  dependents_count?: number;
  qualifying_children_under17?: number;
  child_tax_credit_eligibility_flags?: Record<string, boolean>;
  estimated_payments_federal?: number;
  estimated_payments_state?: number;
  credits_other_total?: number;
  user_notes?: string;
}

export interface FederalResult {
  taxable_income: number;
  tax_before_credits: number;
  credits: number;
  tax_after_credits: number;
  payroll_taxes: number;
  total_federal: number;
}

export interface StateResult {
  taxable_income: number;
  state_tax: number;
  state_credits: number;
  total_state: number;
}

export interface TaxOutput {
  year: number;
  state: string;
  filing_status: FilingStatus;
  federal: FederalResult;
  state_result: StateResult;
  total_tax_liability: number;
  total_payments: number;
  refund_or_amount_due: number;
  breakdown: {
    federal_income_tax: number;
    federal_payroll_tax: number;
    state_income_tax: number;
  };
  notes: string[];
}

export interface NormalizedInput {
  year: number;
  state: string;
  city?: string;
  filing_status: FilingStatus;
  w2_wages: number;
  w2_withholding_federal: number;
  w2_withholding_state: number;
  w2_withholding_fica?: number;
  "1099_gross": number;
  "1099_business_expenses": number;
  other_income: number;
  above_the_line_deductions: number;
  itemized_deductions?: number;
  dependents_count: number;
  qualifying_children_under17: number;
  child_tax_credit_eligibility_flags?: Record<string, boolean>;
  estimated_payments_federal: number;
  estimated_payments_state: number;
  credits_other_total: number;
  user_notes?: string;
}

export interface Bracket {
  rate: number;
  up_to: number | null;
}

export interface FederalData {
  year: number;
  standard_deduction: Record<FilingStatus, number>;
  brackets: Record<FilingStatus, Bracket[]>;
  ctc: {
    per_child: number;
    phaseout_start: Record<FilingStatus, number>;
    phaseout_rate_per_dollar: number;
  };
  fica: {
    ss_rate_employee: number;
    ss_wage_base: number;
    medicare_rate_employee: number;
    additional_medicare_rate: number;
    additional_medicare_threshold: Record<FilingStatus, number>;
  };
  se_tax: {
    net_earnings_rate: number;
    ss_rate: number;
    ss_wage_base: number;
    medicare_rate: number;
    additional_medicare_rate: number;
    additional_medicare_threshold: Record<FilingStatus, number>;
  };
}

export interface StateData {
  code: string;
  year: number;
  no_tax?: boolean;
  flat_rate?: number;
  standard_deduction?: Record<FilingStatus, number>;
  brackets?: Record<FilingStatus, Bracket[]>;
  notes?: string[];
}
