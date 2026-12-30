import { AMPS, PEDAL1, PEDAL2 } from "./amps";
import { ADIO_BS_AMPS, ADIO_BS_FX1, ADIO_BS_FX2 } from "./adio-bs";
import { ADIO_GT_AMPS, ADIO_GT_FX1, ADIO_GT_FX2, adioGtTimeRange } from "./adio-gt";
import {
  CAMBRIDGE50_AMPS,
  CAMBRIDGE50_DELAY,
  CAMBRIDGE50_MODULATION,
  CAMBRIDGE50_TIME_MAX,
  CAMBRIDGE50_TIME_MIN,
} from "./cambridge50";
import { VX2_AMPS, VX2_DELAY, VX2_MODULATION, VX2_TIME_MAX, VX2_TIME_MIN } from "./vx2";
import { VX50_AMPS, VX50_DELAY, VX50_MODULATION, VX50_TIME_MAX, VX50_TIME_MIN } from "./vx50";
import type { Bank, Program } from "./vtx";

export type Family = "vtx" | "vx50" | "vx2" | "cambridge50" | "adio-gt" | "adio-bs";

export type LimitIssue = {
  program: number;
  control: string;
  param: number;
  value: number;
  nearest: number;
  pair?: boolean;
};

type ProgramLike = { params: number[] };

const VT_FLAGS = [0, 2, 4, 6, 16, 18, 20, 22];
const ADIO_FLAGS = [0, 2, 4, 6];
const SWITCH = [0, 1];
const KNOB = { min: 0, max: 100 };

function ids(list: readonly { id: number }[]): number[] {
  return list.map((item) => item.id);
}

function nearestIn(value: number, allowed: readonly number[]): number {
  let best = allowed[0] ?? 0;
  let delta = Math.abs(value - best);
  for (const item of allowed) {
    const next = Math.abs(value - item);
    if (next < delta) {
      best = item;
      delta = next;
    }
  }
  return best;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(Number.isFinite(value) ? value : min)));
}

function readPair(params: readonly number[], index: number): number {
  return (params[index] ?? 0) + ((params[index + 1] ?? 0) << 8);
}

function writePair(params: number[], index: number, value: number) {
  params[index] = value & 0xff;
  params[index + 1] = (value >> 8) & 0xff;
}

function checkRange(
  issues: LimitIssue[],
  program: number,
  params: readonly number[],
  param: number,
  control: string,
  min: number,
  max: number,
) {
  const value = params[param] ?? 0;
  if (!Number.isInteger(value) || value < min || value > max) {
    issues.push({ program, control, param, value, nearest: clamp(value, min, max) });
  }
}

function checkSet(
  issues: LimitIssue[],
  program: number,
  params: readonly number[],
  param: number,
  control: string,
  allowed: readonly number[],
) {
  const value = params[param] ?? 0;
  if (!allowed.includes(value)) {
    issues.push({ program, control, param, value, nearest: nearestIn(value, allowed) });
  }
}

function checkPair(
  issues: LimitIssue[],
  program: number,
  params: readonly number[],
  param: number,
  control: string,
  min: number,
  max: number,
) {
  const value = readPair(params, param);
  if (value < min || value > max) {
    issues.push({ program, control, param, value, nearest: clamp(value, min, max), pair: true });
  }
}

function modulationRange(family: Family, type: number): { min: number; max: number } {
  if (family === "cambridge50") {
    const effect = CAMBRIDGE50_MODULATION.find((item) => item.id === type);
    return { min: effect?.speedMin ?? 100, max: effect?.speedMax ?? 10000 };
  }
  if (family === "vx2") {
    if (type === 1) return { min: 300, max: 7000 };
    if (type === 2) return { min: 100, max: 5000 };
    if (type === 3) return { min: 150, max: 9000 };
    return { min: 2500, max: 10000 };
  }
  // VX50 GTV. Floors and ceilings are the values Tone Room wrote after the speed knob was driven.
  if (type === 1) return { min: 300, max: 7000 };
  if (type === 2) return { min: 100, max: 5000 };
  if (type === 3) return { min: 150, max: 9000 };
  return { min: 2500, max: 10000 };
}

function vtPedal2Pair(type: number): { min: number; max: number; control: string } {
  if (type === 0) return { min: 100, max: 5000, control: "Flanger speed" };
  if (type === 4) return { min: 1650, max: 10000, control: "Tremolo speed" };
  if (type === 5 || type === 6) return { min: 30, max: 1200, control: "Delay time" };
  return { min: 100, max: 10000, control: "Phaser speed" };
}

export function validateProgram(family: Family, program: ProgramLike, index: number): LimitIssue[] {
  const issues: LimitIssue[] = [];
  const params = program.params;

  if (family === "vtx") {
    checkRange(issues, index, params, 0, "Noise reduction", KNOB.min, KNOB.max);
    checkSet(issues, index, params, 1, "Enable flags", VT_FLAGS);
    checkSet(issues, index, params, 2, "Amp model", ids(AMPS));
    for (const [param, control] of [
      [3, "Gain"],
      [4, "Treble"],
      [5, "Middle"],
      [6, "Bass"],
      [7, "Volume"],
      [8, "Tone / Presence"],
      [9, "Resonance"],
    ] as const) {
      checkRange(issues, index, params, param, control, 0, 100);
    }
    checkSet(issues, index, params, 10, "Bright cap", SWITCH);
    checkSet(issues, index, params, 11, "Low cut", SWITCH);
    checkSet(issues, index, params, 12, "Mid boost", SWITCH);
    checkSet(issues, index, params, 13, "Bias", [0, 1, 2]);
    checkSet(issues, index, params, 14, "Power amp", [0, 1]);
    checkSet(issues, index, params, 15, "Pedal 1 type", ids(PEDAL1));
    const pedal1 = params[15] ?? 0;
    if (pedal1 === 1) {
      checkPair(issues, index, params, 16, "Chorus speed", 100, 10000);
      checkRange(issues, index, params, 18, "Chorus depth", 0, 100);
      checkRange(issues, index, params, 19, "Chorus manual", 0, 100);
      checkRange(issues, index, params, 20, "Chorus mix", 0, 100);
      checkSet(issues, index, params, 21, "Chorus low cut", SWITCH);
      checkSet(issues, index, params, 22, "Chorus high cut", SWITCH);
    } else if (pedal1 === 0) {
      checkRange(issues, index, params, 16, "Comp sensitivity", 0, 100);
      checkRange(issues, index, params, 18, "Comp level", 0, 100);
      checkRange(issues, index, params, 19, "Comp attack", 0, 100);
      checkSet(issues, index, params, 20, "Comp voice", [0, 1, 2]);
    } else {
      for (const param of [16, 18, 19, 20, 21, 22]) {
        checkRange(issues, index, params, param, "Pedal 1 knob", 0, 100);
      }
    }
    checkSet(issues, index, params, 23, "Pedal 2 type", ids(PEDAL2));
    const pedal2 = params[23] ?? 0;
    const pair = vtPedal2Pair(pedal2);
    checkPair(issues, index, params, 24, pair.control, pair.min, pair.max);
    if (pedal2 === 0) {
      checkRange(issues, index, params, 26, "Flanger depth", 0, 100);
      checkRange(issues, index, params, 27, "Flanger manual", 0, 100);
      checkSet(issues, index, params, 28, "Flanger low cut", SWITCH);
      checkSet(issues, index, params, 29, "Flanger high cut", SWITCH);
      checkRange(issues, index, params, 30, "Flanger resonance", 0, 100);
    } else {
      for (const param of [26, 27, 28, 29, 30]) {
        checkRange(issues, index, params, param, "Pedal 2 knob", 0, 100);
      }
    }
    checkSet(issues, index, params, 39, "Reverb type", [0, 1, 2, 3]);
    checkRange(issues, index, params, 40, "Reverb mix", 0, 100);
    checkRange(issues, index, params, 41, "Reverb time", 0, 100);
    checkRange(issues, index, params, 42, "Reverb pre-delay", 0, 70);
    checkRange(issues, index, params, 43, "Reverb low damp", 0, 100);
    checkRange(issues, index, params, 44, "Reverb high damp", 0, 100);
    return issues;
  }

  if (family === "vx50" || family === "vx2" || family === "cambridge50") {
    const amps = family === "vx50" ? VX50_AMPS : family === "vx2" ? VX2_AMPS : CAMBRIDGE50_AMPS;
    const mods = family === "vx50" ? VX50_MODULATION : family === "vx2" ? VX2_MODULATION : CAMBRIDGE50_MODULATION;
    const delays = family === "vx50" ? VX50_DELAY : family === "vx2" ? VX2_DELAY : CAMBRIDGE50_DELAY;
    const timeMin = family === "cambridge50" ? CAMBRIDGE50_TIME_MIN : family === "vx2" ? VX2_TIME_MIN : VX50_TIME_MIN;
    const timeMax = family === "cambridge50" ? CAMBRIDGE50_TIME_MAX : family === "vx2" ? VX2_TIME_MAX : VX50_TIME_MAX;
    for (const [param, control] of [
      [0, "NR"],
      [1, "Volume"],
      [3, "Gain"],
      [4, "Treble"],
      [5, "Middle"],
      [6, "Bass"],
      [11, "Mix"],
    ] as const) {
      checkRange(issues, index, params, param, control, 0, 100);
    }
    checkSet(issues, index, params, 2, "Amp model", ids(amps));
    checkSet(issues, index, params, 7, "Modulation type", ids(mods));
    checkSet(issues, index, params, 10, "Delay / reverb type", ids(delays));
    const mod = params[7] ?? 0;
    if (mod === 0) {
      const speed = readPair(params, 8);
      const allowed = family === "cambridge50" ? [0, 300] : [0];
      if (!allowed.includes(speed)) {
        issues.push({
          program: index,
          control: "Modulation speed",
          param: 8,
          value: speed,
          nearest: family === "cambridge50" && speed > 0 ? 300 : 0,
          pair: true,
        });
      }
    } else {
      const range = modulationRange(family, mod);
      checkPair(issues, index, params, 8, "Modulation speed", range.min, range.max);
    }
    checkPair(issues, index, params, 12, "Delay / reverb time", timeMin, timeMax);
    return issues;
  }

  if (family === "adio-gt") {
    checkSet(issues, index, params, 0, "Noise reduction", [0, 1, 2, 3, 4]);
    checkSet(issues, index, params, 1, "Enable flags", ADIO_FLAGS);
    checkSet(issues, index, params, 2, "Amp model", ids(ADIO_GT_AMPS));
    for (const [param, control] of [
      [3, "Gain"],
      [4, "Treble"],
      [5, "Middle"],
      [6, "Bass"],
      [7, "Volume"],
      [8, "Tone"],
      [9, "Resonance"],
      [17, "FX1 depth"],
      [18, "FX1 knob"],
      [19, "FX1 knob"],
      [20, "FX1 knob"],
      [26, "FX2 feedback"],
      [27, "FX2 mix"],
      [29, "FX2 knob"],
      [30, "FX2 knob"],
    ] as const) {
      checkRange(issues, index, params, param, control, 0, 100);
    }
    checkSet(issues, index, params, 10, "Bright cap", SWITCH);
    checkSet(issues, index, params, 11, "Low cut", SWITCH);
    checkSet(issues, index, params, 12, "Mid boost", SWITCH);
    checkSet(issues, index, params, 15, "FX1 type", ids(ADIO_GT_FX1));
    const gtFx1 = params[15] ?? 0;
    checkRange(issues, index, params, 16, "FX1 speed", gtFx1 === 12 || gtFx1 === 13 ? 50 : 0, 100);
    if ((params[15] ?? 0) === 9) checkSet(issues, index, params, 18, "Small Phase resonance", [0, 50]);
    if ((params[15] ?? 0) === 10) checkSet(issues, index, params, 19, "Serial / Parallel", SWITCH);
    checkSet(issues, index, params, 23, "FX2 type", ids(ADIO_GT_FX2));
    const time = adioGtTimeRange(params[23] ?? 1);
    checkPair(issues, index, params, 24, "FX2 time", time.min, time.max);
    if ((params[23] ?? 0) >= 4) checkRange(issues, index, params, 28, "Reverb pre-delay", 0, 70);
    else checkRange(issues, index, params, 28, "Delay high damp", 0, 100);
    return issues;
  }

  checkSet(issues, index, params, 0, "NR sens", [0, 1, 2, 3, 4]);
  checkSet(issues, index, params, 1, "Enable flags", ADIO_FLAGS);
  checkSet(issues, index, params, 2, "Amp model", ids(ADIO_BS_AMPS));
  for (const param of [3, 4, 5, 6, 7, 8, 9, 11, 12, 17, 18, 19, 21, 26, 27, 29, 30]) {
    checkRange(issues, index, params, param, `Parameter ${param}`, 0, 100);
  }
  checkSet(issues, index, params, 10, "Model switch", SWITCH);
  checkSet(issues, index, params, 15, "FX1 type", ids(ADIO_BS_FX1));
  const bsFx1 = params[15] ?? 0;
  checkRange(issues, index, params, 16, "FX1 speed", bsFx1 === 12 || bsFx1 === 13 ? 50 : 0, 100);
  if ((params[15] ?? 0) === 0) checkSet(issues, index, params, 19, "Comp voice", [0, 1, 2]);
  if ((params[15] ?? 0) === 9) checkSet(issues, index, params, 18, "Small Phase resonance", [0, 50]);
  checkSet(issues, index, params, 20, "T.Wah polarity", SWITCH);
  checkSet(issues, index, params, 23, "FX2 type", ids(ADIO_BS_FX2));
  const fx2 = ADIO_BS_FX2.find((effect) => effect.id === (params[23] ?? 0)) ?? ADIO_BS_FX2[0];
  checkPair(issues, index, params, 24, "FX2 time", fx2?.timeMin ?? 30, fx2?.timeMax ?? 1000);
  if (fx2?.reverb) checkRange(issues, index, params, 28, "Reverb pre-delay", 0, 70);
  else checkRange(issues, index, params, 28, "Delay high damp", 0, 100);
  return issues;
}

export function validateBank(family: Family, bank: Bank): LimitIssue[] {
  return bank.programs.flatMap((program, index) => validateProgram(family, program, index));
}

export function fixProgram(family: Family, program: Program): Program {
  const params = [...program.params];
  for (let pass = 0; pass < 3; pass++) {
    const issues = validateProgram(family, { params }, 0);
    if (issues.length === 0) break;
    for (const item of issues) {
      if (item.pair) writePair(params, item.param, item.nearest);
      else params[item.param] = item.nearest;
    }
  }
  return { ...program, params };
}

export function fixBank(family: Family, bank: Bank): Bank {
  return {
    ...bank,
    programs: bank.programs.map((program) => fixProgram(family, program)),
  };
}

export function formatIssue(item: LimitIssue): string {
  return `Program ${item.program + 1}: ${item.control} is ${item.value}. Nearest valid value is ${item.nearest}.`;
}
