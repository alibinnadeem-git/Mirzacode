import { Bracket } from "./types.js";

export const clampMin = (value: number, min = 0): number => (value < min ? min : value);

export const roundCurrency = (value: number): number => Math.round(value * 100) / 100;

export const computeBracketsTax = (taxableIncome: number, brackets: Bracket[]): number => {
  let remaining = taxableIncome;
  let lastCap = 0;
  let total = 0;

  for (const bracket of brackets) {
    if (remaining <= 0) break;
    const cap = bracket.up_to ?? Infinity;
    const taxableAtRate = Math.min(remaining, cap - lastCap);
    total += taxableAtRate * bracket.rate;
    remaining -= taxableAtRate;
    lastCap = cap;
  }

  return total;
};
