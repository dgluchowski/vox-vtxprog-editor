/**
 * Safety-limit fuzz: UI-level edits stay legal, corrupt banks are flagged,
 * and a valid untouched bank round-trips byte-identically.
 */
import { fixBank, validateBank, type Family } from "../src/lib/limits";
import { blankProgram, bytesEqual, parseVtx, writeVtx } from "../src/lib/vtx";
import { blankVx50Program, parseVx50, writeVx50 } from "../src/lib/vx50";
import { blankVx2Program, parseVx2, writeVx2 } from "../src/lib/vx2";
import { blankCambridge50Program, parseCambridge50, writeCambridge50 } from "../src/lib/cambridge50";
import { blankAdioGtProgram, parseAdioGt, writeAdioGt } from "../src/lib/adio-gt";
import { blankAdioBsProgram, parseAdioBs, writeAdioBs } from "../src/lib/adio-bs";

type BankLike = { programs: { name: string; params: number[] }[]; headerPad?: number[] };

const families: {
  id: Family;
  blank: () => { name: string; params: number[] };
  write: (bank: BankLike) => Uint8Array;
  parse: (data: Uint8Array) => BankLike;
}[] = [
  { id: "vtx", blank: () => blankProgram("Empty"), write: writeVtx, parse: parseVtx },
  { id: "vx50", blank: () => blankVx50Program("Blank"), write: writeVx50, parse: parseVx50 },
  { id: "vx2", blank: () => blankVx2Program("Blank"), write: writeVx2, parse: parseVx2 },
  { id: "cambridge50", blank: () => blankCambridge50Program("Blank"), write: writeCambridge50, parse: parseCambridge50 },
  { id: "adio-gt", blank: () => blankAdioGtProgram("Blank"), write: writeAdioGt, parse: parseAdioGt },
  { id: "adio-bs", blank: () => blankAdioBsProgram("Blank"), write: writeAdioBs, parse: parseAdioBs },
];

function rand(max: number): number {
  return Math.floor(Math.random() * (max + 1));
}

for (const family of families) {
  const blank = family.blank();
  const issues = validateBank(family.id, { programs: [blank] });
  if (issues.length > 0) {
    throw new Error(`${family.id} blank program failed validation: ${issues[0]?.control} ${issues[0]?.value}`);
  }
  const original = family.write({ programs: [blank] });
  const parsed = family.parse(original);
  const again = family.write(parsed);
  if (!bytesEqual(original, again)) {
    throw new Error(`${family.id} valid bank did not round-trip byte-identically.`);
  }

  for (let step = 0; step < 40; step++) {
    const program = { name: blank.name, params: [...blank.params] };
    const index = rand(program.params.length - 1);
    program.params[index] = rand(255);
    const fixed = fixBank(family.id, { programs: [program] });
    const saved = family.write(fixed);
    const checked = validateBank(family.id, family.parse(saved));
    if (checked.length > 0) {
      throw new Error(`${family.id} fuzz save still illegal: ${checked[0]?.control} ${checked[0]?.value}`);
    }
  }

  const corrupt = { name: blank.name, params: blank.params.map(() => 255) };
  const corruptIssues = validateBank(family.id, { programs: [corrupt] });
  if (corruptIssues.length === 0) {
    throw new Error(`${family.id} corrupt program was not flagged.`);
  }
  const repaired = fixBank(family.id, { programs: [corrupt] });
  if (validateBank(family.id, repaired).length > 0) {
    throw new Error(`${family.id} fix left illegal values.`);
  }

  console.log(`Checked ${family.id} safety limits.`);
}
