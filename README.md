# US Tax Calculator (Federal + State)

## Architecture
- **Data layer**: Versioned JSON tables for federal and state rates/thresholds.
- **Engine**: Pure functions for normalization, federal, and state computation.
- **Interface**: CLI wrapper (JSON in/out).

## File layout
```
.
├── data/
│   ├── federal/2024.json
│   └── states/
│       ├── CA-2024.json
│       ├── DC-2024.json
│       ├── FL-2024.json
│       ├── NY-2024.json
│       ├── PA-2024.json
│       └── TX-2024.json
├── schemas/
│   ├── input.schema.json
│   └── output.schema.json
├── scripts/
│   └── updateRates.ts
├── src/
│   ├── cli.ts
│   ├── data.ts
│   ├── federal.ts
│   ├── state.ts
│   ├── tax.ts
│   ├── types.ts
│   └── utils.ts
├── tests/
│   └── tax.test.ts
├── package.json
└── tsconfig.json
```

## Data model (JSON schema)
See:
- `schemas/input.schema.json`
- `schemas/output.schema.json`

## Calculation pipeline
1) Normalize inputs, compute 1099 net and AGI.
2) Choose standard vs itemized deduction.
3) Compute federal taxable income.
4) Apply federal brackets for income tax.
5) Apply CTC + other credits (simplified CTC).
6) Compute payroll taxes (W-2 FICA) and SE tax for 1099 net.
7) Sum total federal.
8) Compute state taxable income and state tax.
9) Compute payments and refund/amount due.

## Usage (CLI)
```
node --import tsx src/cli.ts \
  --year 2024 \
  --state CA \
  --status mfj \
  --w2 120000 \
  --w2fedwh 18000 \
  --w2statewh 6000 \
  --1099gross 40000 \
  --1099exp 8000 \
  --kids 2
```

## Update rate tables
The system is data-driven. Add a new year JSON for federal or state data and register it in `src/data.ts`.

A helper script is provided to clone a prior year and update the year in the JSON before manual edits:
```
node --import tsx scripts/updateRates.ts --from 2024 --to 2025
```

## Notes & limitations
- Only CA, NY, PA, TX, FL, and DC are implemented for state tax in this v1.
- State data is simplified for demonstration; adjust JSON tables for accuracy.
- AMT, complex credits, and local taxes are not implemented.
