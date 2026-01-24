import test from "node:test";
import assert from "node:assert/strict";
import { calculateTaxes } from "../src/tax.js";

const baseInput = {
  filing_status: "single" as const,
  w2_wages: 80000,
  w2_withholding_federal: 8000,
  w2_withholding_state: 3000,
  "1099_gross": 0,
  "1099_business_expenses": 0,
  other_income: 0,
  above_the_line_deductions: 0,
  qualifying_children_under17: 0
};

test("TX vs CA state tax difference", () => {
  const ca = calculateTaxes({ ...baseInput, state: "CA" });
  const tx = calculateTaxes({ ...baseInput, state: "TX" });
  assert.ok(ca.state_result.total_state > tx.state_result.total_state);
  assert.equal(tx.state_result.total_state, 0);
});

test("Pure W-2 scenario produces payroll taxes", () => {
  const result = calculateTaxes({ ...baseInput, state: "NY" });
  assert.ok(result.federal.payroll_taxes > 0);
  assert.ok(result.federal.tax_after_credits >= 0);
});

test("Pure 1099 scenario includes SE tax", () => {
  const result = calculateTaxes({
    filing_status: "single",
    state: "PA",
    w2_wages: 0,
    "1099_gross": 60000,
    "1099_business_expenses": 10000,
    other_income: 0,
    above_the_line_deductions: 0,
    w2_withholding_federal: 0,
    w2_withholding_state: 0
  });
  assert.ok(result.federal.payroll_taxes > 0);
});

test("Mixed income with kids yields credits", () => {
  const result = calculateTaxes({
    filing_status: "mfj",
    state: "DC",
    w2_wages: 120000,
    "1099_gross": 20000,
    "1099_business_expenses": 2000,
    other_income: 1000,
    above_the_line_deductions: 2000,
    qualifying_children_under17: 2,
    w2_withholding_federal: 15000,
    w2_withholding_state: 4000
  });
  assert.ok(result.federal.credits > 0);
});
