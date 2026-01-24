import fs from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
const getArg = (flag: string): string | undefined => {
  const index = args.indexOf(flag);
  if (index === -1) return undefined;
  return args[index + 1];
};

const fromYear = Number(getArg("--from"));
const toYear = Number(getArg("--to"));

if (!Number.isInteger(fromYear) || !Number.isInteger(toYear)) {
  console.error("Usage: node --import tsx scripts/updateRates.ts --from 2024 --to 2025");
  process.exit(1);
}

const copyJson = async (source: string, destination: string): Promise<void> => {
  const raw = await fs.readFile(source, "utf-8");
  const data = JSON.parse(raw) as Record<string, unknown>;
  data.year = toYear;
  await fs.writeFile(destination, JSON.stringify(data, null, 2));
};

const run = async (): Promise<void> => {
  const repoRoot = process.cwd();
  const federalSource = path.join(repoRoot, "data", "federal", `${fromYear}.json`);
  const federalDestination = path.join(repoRoot, "data", "federal", `${toYear}.json`);

  await copyJson(federalSource, federalDestination);

  const stateDir = path.join(repoRoot, "data", "states");
  const entries = await fs.readdir(stateDir);
  const targets = entries.filter((entry) => entry.endsWith(`-${fromYear}.json`));

  await Promise.all(
    targets.map(async (entry) => {
      const source = path.join(stateDir, entry);
      const destination = path.join(stateDir, entry.replace(`-${fromYear}.json`, `-${toYear}.json`));
      await copyJson(source, destination);
    })
  );

  console.log(`Cloned ${targets.length} state files and federal data from ${fromYear} to ${toYear}.`);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
