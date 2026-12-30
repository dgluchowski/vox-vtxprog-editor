/**
 * Writes synthetic boundary banks for a Tone Room clamp test.
 * Output goes to the directory in argv[2], which must stay outside the repo.
 * This script does not run Tone Room and does not write VOX-made files.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { blankAdioBsProgram, writeAdioBs } from "../src/lib/adio-bs";
import { blankAdioGtProgram, writeAdioGt } from "../src/lib/adio-gt";
import { blankCambridge50Program, writeCambridge50 } from "../src/lib/cambridge50";
import { blankProgram, writeVtx } from "../src/lib/vtx";
import { blankVx2Program, writeVx2 } from "../src/lib/vx2";
import { blankVx50Program, writeVx50 } from "../src/lib/vx50";

type Program = { name: string; params: number[] };

const outDir = process.argv[2];
if (!outDir) {
  console.error("Usage: tsx scripts/probe-limits.ts <output-directory>");
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });

function pair(params: number[], index: number, value: number) {
  params[index] = value & 0xff;
  params[index + 1] = (value >> 8) & 0xff;
}

function banks<T extends Program>(
  prefix: string,
  ext: string,
  blank: (name: string) => T,
  write: (bank: { programs: T[] }) => Uint8Array,
  programs: T[],
) {
  for (let offset = 0; offset < programs.length; offset += 8) {
    const slice = programs.slice(offset, offset + 8);
    while (slice.length < 8) slice.push(blank(`pad${slice.length}`));
    const name = `${prefix}-${String(offset / 8).padStart(2, "0")}.${ext}`;
    writeFileSync(join(outDir, name), write({ programs: slice }));
  }
}

function vxPrograms(
  blank: (name: string) => Program,
  kind: "mod" | "time",
): Program[] {
  const programs: Program[] = [];
  if (kind === "mod") {
    for (const type of [1, 2, 3, 4]) {
      for (const speed of [0, 1, 99, 100, 149, 150, 299, 300, 2499, 2500, 4999, 5000, 6999, 7000, 8999, 9000, 9999, 10000, 10001, 65535]) {
        const program = blank(`m${type}s${speed}`.slice(0, 16));
        program.params[7] = type;
        pair(program.params, 8, speed);
        programs.push(program);
      }
    }
  } else {
    for (const type of [1, 2, 3, 4]) {
      for (const time of [0, 1, 39, 40, 41, 1109, 1110, 1111, 65535]) {
        const program = blank(`d${type}t${time}`.slice(0, 16));
        program.params[10] = type;
        program.params[11] = 50;
        pair(program.params, 12, time);
        programs.push(program);
      }
    }
  }
  return programs;
}

banks("vx50-mod", "vx50gtvprog", blankVx50Program, writeVx50, vxPrograms(blankVx50Program, "mod"));
banks("vx50-time", "vx50gtvprog", blankVx50Program, writeVx50, vxPrograms(blankVx50Program, "time"));
banks("vx2-mod", "vx2prog", blankVx2Program, writeVx2, vxPrograms(blankVx2Program, "mod"));
banks("vx2-time", "vx2prog", blankVx2Program, writeVx2, vxPrograms(blankVx2Program, "time"));
banks("cam50-mod", "cam50prog", blankCambridge50Program, writeCambridge50, vxPrograms(blankCambridge50Program, "mod"));
banks("cam50-time", "cam50prog", blankCambridge50Program, writeCambridge50, vxPrograms(blankCambridge50Program, "time"));

const vt: Program[] = [];
for (const speed of [0, 1, 99, 100, 101, 9999, 10000, 10001, 65535]) {
  const program = blankProgram(`c${speed}`.slice(0, 16));
  program.params[1] = 2;
  program.params[15] = 1;
  pair(program.params, 16, speed);
  vt.push(program);
}
for (const type of [0, 1, 2, 3, 4, 5, 6]) {
  const values = type === 5 || type === 6
    ? [0, 1, 29, 30, 31, 1199, 1200, 1201, 65535]
    : type === 0
      ? [0, 1, 99, 100, 101, 4999, 5000, 5001, 65535]
      : type === 4
        ? [0, 1, 1649, 1650, 1651, 9999, 10000, 10001, 65535]
        : [0, 1, 99, 100, 101, 9999, 10000, 10001, 65535];
  for (const value of values) {
    const program = blankProgram(`p${type}v${value}`.slice(0, 16));
    program.params[1] = 4;
    program.params[23] = type;
    pair(program.params, 24, value);
    vt.push(program);
  }
}
banks("vt", "vtxprog", blankProgram, writeVtx, vt);

function adioPrograms(blank: (name: string) => Program, fx2On: number, fx1On: number): { time: Program[]; fx1: Program[] } {
  const time: Program[] = [];
  const ranges: Record<number, number[]> = {
    0: [0, 1, 29, 30, 31, 999, 1000, 1001, 65535],
    1: [0, 1, 29, 30, 31, 999, 1000, 1001, 65535],
    2: [0, 1, 29, 30, 31, 999, 1000, 1001, 65535],
    3: [0, 1, 29, 30, 31, 999, 1000, 1001, 65535],
    4: [0, 1, 129, 130, 194, 195, 1199, 1200, 1201, 65535],
    5: [0, 1, 319, 320, 321, 2499, 2500, 2501, 65535],
    6: [0, 1, 459, 460, 461, 1999, 2000, 2001, 65535],
    7: [0, 1, 249, 250, 251, 1999, 2000, 2001, 65535],
  };
  for (const type of [0, 1, 2, 3, 4, 5, 6, 7]) {
    for (const value of ranges[type] ?? []) {
      const program = blank(`f${type}t${value}`.slice(0, 16));
      program.params[1] = fx2On;
      program.params[23] = type;
      pair(program.params, 24, value);
      time.push(program);
    }
  }
  const fx1: Program[] = [];
  for (const type of [0, 1, 2, 3, 4, 5, 6, 7, 9, 12, 13]) {
    for (const value of [0, 1, 100, 101, 255]) {
      const program = blank(`x${type}v${value}`.slice(0, 16));
      program.params[1] = fx1On;
      program.params[15] = type;
      program.params[16] = value;
      fx1.push(program);
    }
  }
  return { time, fx1 };
}

const gt = adioPrograms(blankAdioGtProgram, 4, 2);
banks("agt-time", "agtprog", blankAdioGtProgram, writeAdioGt, gt.time);
banks("agt-fx1", "agtprog", blankAdioGtProgram, writeAdioGt, gt.fx1);
const bs = adioPrograms(blankAdioBsProgram, 4, 2);
banks("abs-time", "absprog", blankAdioBsProgram, writeAdioBs, bs.time);
banks("abs-fx1", "absprog", blankAdioBsProgram, writeAdioBs, bs.fx1);

console.log(`wrote probe banks to ${outDir}`);
