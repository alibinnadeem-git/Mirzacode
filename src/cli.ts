import { z } from "zod";
import { calculateTaxes } from "./tax.js";
import { TaxInput } from "./types.js";

const args = process.argv.slice(2);

const parseArgs = (argv: string[]): Record<string, string> => {
  const result: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (!key.startsWith("--")) continue;
    const value = argv[i + 1];
    result[key.replace(/^--/, "")] = value;
    i += 1;
  }
  return result;
};

const schema = z.object({
  year: z.coerce.number().int().optional(),
  state: z.string().optional(),
  status: z.enum(["single", "mfj", "mfs", "hoh"]),
  w2: z.coerce.number().optional(),
  w2fedwh: z.coerce.number().optional(),
  w2statewh: z.coerce.number().optional(),
  w2ficawh: z.coerce.number().optional(),
  "1099gross": z.coerce.number().optional(),
  "1099exp": z.coerce.number().optional(),
  other: z.coerce.number().optional(),
  above: z.coerce.number().optional(),
  itemized: z.coerce.number().optional(),
  deps: z.coerce.number().optional(),
  kids: z.coerce.number().optional(),
  estfed: z.coerce.number().optional(),
  eststate: z.coerce.number().optional(),
  credits: z.coerce.number().optional()
});

const parsed = schema.safeParse(parseArgs(args));
if (!parsed.success) {
  console.error("Invalid arguments:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const data = parsed.data;
const input: TaxInput = {
  year: data.year,
  state: data.state,
  filing_status: data.status,
  w2_wages: data.w2,
  w2_withholding_federal: data.w2fedwh,
  w2_withholding_state: data.w2statewh,
  w2_withholding_fica: data.w2ficawh,
  "1099_gross": data["1099gross"],
  "1099_business_expenses": data["1099exp"],
  other_income: data.other,
  above_the_line_deductions: data.above,
  itemized_deductions: data.itemized,
  dependents_count: data.deps,
  qualifying_children_under17: data.kids,
  estimated_payments_federal: data.estfed,
  estimated_payments_state: data.eststate,
  credits_other_total: data.credits
};

const result = calculateTaxes(input);
console.log(JSON.stringify(result, null, 2));
