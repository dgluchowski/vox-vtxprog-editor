/**
 * Synthetic VX II programs that lock the bytes the editor writes.
 * This does not open Tone Room or send a program to an amp.
 */
import { parseVtx, writeVtx, blankProgram } from "../src/lib/vtx";
import { parseVx50, writeVx50, blankVx50Program } from "../src/lib/vx50";
import {
  VX2_BLANK_PARAMS,
  VX2_HEADER_LEN,
  VX2_MAGIC,
  VX2_PARAM,
  VX2_PARAM_LEN,
  VX2_RECORD_LEN,
  VX2_TIME_MAX,
  VX2_TIME_MIN,
  blankVx2Program,
  describeVx2Program,
  parseVx2,
  readVx2Pair,
  sanitizeVx2Name,
  setVx2Delay,
  setVx2Modulation,
  setVx2Param,
  vx2BytesEqual,
  vx2DownloadName,
  vx2SlotLabel,
  writeVx2,
  writeVx2Pair,
  Vx2Error,
} from "../src/lib/vx2";
import { bankFamily } from "../src/lib/vx50";

assertRoundTrip();
assertKnobBytes();
assertEffectBytes();
assertNamesAndSlots();
assertErrorPaths();
assertFamilyDetect();

console.log("Checked synthetic VX II programs.");

function assertRoundTrip() {
  const programs = Array.from({ length: 8 }, (_, index) => blankVx2Program(index === 0 ? "Blank" : ""));
  const bytes = writeVx2({ programs });
  if (bytes.length !== 272) throw new Error(`Eight-program bank is ${bytes.length} bytes.`);
  let magic = "";
  for (let i = 0; i < VX2_MAGIC.length; i++) magic += String.fromCharCode(bytes[i]);
  if (magic !== VX2_MAGIC) throw new Error("Synthetic VX II header magic.");
  for (let i = VX2_MAGIC.length; i < VX2_HEADER_LEN; i++) {
    if (bytes[i] !== 0) throw new Error(`Header pad byte ${i} is ${bytes[i]}.`);
  }
  const parsed = parseVx2(bytes);
  if (parsed.programs.length !== 8) throw new Error("Parsed program count.");
  if (!vx2BytesEqual(bytes, writeVx2(parsed))) throw new Error("Synthetic VX II bank did not round-trip.");
  if (parsed.programs[0].params.length !== VX2_PARAM_LEN) throw new Error("Parameter count.");
  VX2_BLANK_PARAMS.forEach((value, index) => {
    if (parsed.programs[0].params[index] !== value) {
      throw new Error(`Blank parameter ${index} is ${parsed.programs[0].params[index]}.`);
    }
  });

  const headerPad = Array.from({ length: 20 }, (_, index) => index + 1);
  const padded = writeVx2({ programs: [blankVx2Program("Pad")], headerPad });
  const paddedParsed = parseVx2(padded);
  if (!paddedParsed.headerPad || paddedParsed.headerPad.some((value, index) => value !== headerPad[index])) {
    throw new Error("VX II header pad did not round-trip.");
  }
  if (!vx2BytesEqual(padded, writeVx2(paddedParsed))) throw new Error("Padded VX II bank did not round-trip.");
}

function assertKnobBytes() {
  let program = blankVx2Program("Gain");
  program = setVx2Param(program, VX2_PARAM.gain, 70);
  if (program.params[VX2_PARAM.gain] !== 70) throw new Error("Gain did not store 70.");
  program = setVx2Param(program, VX2_PARAM.treble, 70);
  program = setVx2Param(program, VX2_PARAM.middle, 70);
  program = setVx2Param(program, VX2_PARAM.bass, 70);
  program = setVx2Param(program, VX2_PARAM.nr, 36);
  program = setVx2Param(program, VX2_PARAM.volume, 70);
  if (program.params[VX2_PARAM.treble] !== 70 || program.params[VX2_PARAM.nr] !== 36) {
    throw new Error("Treble or NR wrote the wrong parameter.");
  }
  if (program.params[VX2_PARAM.volume] !== 70 || program.params[VX2_PARAM.middle] !== 70) {
    throw new Error("Volume or middle wrote the wrong parameter.");
  }
  program = setVx2Param(program, VX2_PARAM.amp, 1);
  if (program.params[VX2_PARAM.amp] !== 1 || program.params[VX2_PARAM.gain] !== 70) {
    throw new Error("Amp id write changed a knob.");
  }
  program = setVx2Param(program, VX2_PARAM.amp, 10);
  if (program.params[VX2_PARAM.amp] !== 10) throw new Error("Double Rec id.");
  program = setVx2Param(program, VX2_PARAM.mix, 62);
  if (program.params[VX2_PARAM.mix] !== 62 || program.params[VX2_PARAM.time] !== 40) {
    throw new Error("Mix write moved the time pair.");
  }
  program = setVx2Param(program, VX2_PARAM.mix, 0);
  if (program.params[VX2_PARAM.mix] !== 0) throw new Error("Mix 0.");
  program = setVx2Param(program, VX2_PARAM.mix, 100);
  if (program.params[VX2_PARAM.mix] !== 100) throw new Error("Mix 100.");
  const timed = { ...program, params: writeVx2Pair(program.params, VX2_PARAM.time, 632) };
  if (timed.params[VX2_PARAM.time] !== 120 || timed.params[VX2_PARAM.time + 1] !== 2) {
    throw new Error(`632 ms stored ${timed.params[VX2_PARAM.time]}, ${timed.params[VX2_PARAM.time + 1]}.`);
  }
  if (readVx2Pair(timed.params, VX2_PARAM.time) !== 632) throw new Error("Time did not read back.");
  const ends = writeVx2Pair(timed.params, VX2_PARAM.time, VX2_TIME_MIN);
  if (ends[VX2_PARAM.time] !== 40 || ends[VX2_PARAM.time + 1] !== 0) throw new Error("40 ms encoding.");
  const top = writeVx2Pair(timed.params, VX2_PARAM.time, VX2_TIME_MAX);
  if (top[VX2_PARAM.time] !== 86 || top[VX2_PARAM.time + 1] !== 4) throw new Error("1110 ms encoding.");
}

function assertEffectBytes() {
  const chorus = setVx2Modulation(blankVx2Program(), 1);
  if (chorus.params[VX2_PARAM.modType] !== 1) throw new Error("Chorus type.");
  if (readVx2Pair(chorus.params, VX2_PARAM.modSpeed) !== 300) throw new Error("Chorus default speed.");
  const sped = { ...chorus, params: writeVx2Pair(chorus.params, VX2_PARAM.modSpeed, 2188) };
  if (sped.params[VX2_PARAM.modSpeed] !== 140 || sped.params[VX2_PARAM.modSpeed + 1] !== 8) {
    throw new Error("2.188 Hz encoding.");
  }
  const chorusMax = writeVx2Pair(chorus.params, VX2_PARAM.modSpeed, 7000);
  if (chorusMax[VX2_PARAM.modSpeed] !== 88 || chorusMax[VX2_PARAM.modSpeed + 1] !== 27) {
    throw new Error("7.000 Hz encoding.");
  }
  const flanger = setVx2Modulation(blankVx2Program(), 2);
  if (readVx2Pair(flanger.params, VX2_PARAM.modSpeed) !== 100) throw new Error("Flanger default speed.");
  const moved = { ...flanger, params: writeVx2Pair(flanger.params, VX2_PARAM.modSpeed, 1476) };
  if (moved.params[VX2_PARAM.modSpeed] !== 196 || moved.params[VX2_PARAM.modSpeed + 1] !== 5) {
    throw new Error("1.476 Hz encoding.");
  }
  const flangerMax = writeVx2Pair(flanger.params, VX2_PARAM.modSpeed, 5000);
  if (flangerMax[VX2_PARAM.modSpeed] !== 136 || flangerMax[VX2_PARAM.modSpeed + 1] !== 19) {
    throw new Error("5.000 Hz encoding.");
  }
  const phase = setVx2Modulation(blankVx2Program(), 3);
  if (phase.params[VX2_PARAM.modSpeed] !== 150 || phase.params[VX2_PARAM.modSpeed + 1] !== 0) {
    throw new Error("Org Phase default speed.");
  }
  const phaseMax = writeVx2Pair(phase.params, VX2_PARAM.modSpeed, 9000);
  if (phaseMax[VX2_PARAM.modSpeed] !== 40 || phaseMax[VX2_PARAM.modSpeed + 1] !== 35) {
    throw new Error("9.000 Hz encoding.");
  }
  const trem = setVx2Modulation(blankVx2Program(), 4);
  if (trem.params[VX2_PARAM.modSpeed] !== 196 || trem.params[VX2_PARAM.modSpeed + 1] !== 9) {
    throw new Error("Twin Trem default speed.");
  }
  const tremMax = writeVx2Pair(trem.params, VX2_PARAM.modSpeed, 10000);
  if (tremMax[VX2_PARAM.modSpeed] !== 16 || tremMax[VX2_PARAM.modSpeed + 1] !== 39) {
    throw new Error("10.000 Hz encoding.");
  }
  const kept = setVx2Modulation(sped, 2);
  if (readVx2Pair(kept.params, VX2_PARAM.modSpeed) !== 2188) {
    throw new Error("Changing modulation type from an effect that was already on reset the speed.");
  }
  const off = setVx2Modulation(sped, 0);
  if (off.params[VX2_PARAM.modType] !== 0) throw new Error("Modulation off.");
  if (readVx2Pair(off.params, VX2_PARAM.modSpeed) !== 0) {
    throw new Error("Turning modulation off left the speed pair.");
  }

  for (const [id, name] of [
    [1, "A.Delay"],
    [2, "Tape Echo"],
    [3, "Spring"],
    [4, "Hall"],
  ] as const) {
    const next = setVx2Delay(blankVx2Program(), id);
    if (next.params[VX2_PARAM.delayType] !== id) throw new Error(`${name} type.`);
    if (next.params[VX2_PARAM.mix] !== 0 || readVx2Pair(next.params, VX2_PARAM.time) !== 40) {
      throw new Error(`${name} changed mix or time.`);
    }
  }
  const text = describeVx2Program(chorus);
  if (!text.includes("VOX AC30") || !text.includes("chorus")) {
    throw new Error(`Description was ${text}.`);
  }
}

function assertNamesAndSlots() {
  const saved = parseVx2(writeVx2({ programs: [{ name: "VX2NAME", params: [...VX2_BLANK_PARAMS] }] }));
  if (saved.programs[0].name !== "VX2NAME") throw new Error(`Name was ${saved.programs[0].name}.`);
  const file = writeVx2({ programs: [blankVx2Program("Temp")] });
  const raw = new Uint8Array(file);
  const nameAt = VX2_HEADER_LEN;
  for (let index = 0; index < 16; index++) raw[nameAt + index] = 0x20;
  const hello = "Hello   ";
  for (let index = 0; index < hello.length; index++) raw[nameAt + index] = hello.charCodeAt(index);
  if (parseVx2(raw).programs[0].name !== "Hello") throw new Error("Trailing spaces were kept.");
  if (sanitizeVx2Name("Caf\u00e9\nTone") !== "CafTone") throw new Error("sanitizeVx2Name kept a non-ASCII character.");
  if (sanitizeVx2Name(`${"x".repeat(20)}  `) !== "x".repeat(16)) throw new Error("Name was not truncated.");
  if (vx2DownloadName("My Bank.vx2prog") !== "My_Bank.vx2prog") {
    throw new Error(`vx2DownloadName kept spaces: ${vx2DownloadName("My Bank.vx2prog")}`);
  }
  if (vx2DownloadName("") !== "vx2-bank.vx2prog") throw new Error("vx2DownloadName fallback.");
  if (vx2SlotLabel(0) !== "A1" || vx2SlotLabel(4) !== "B1" || vx2SlotLabel(7) !== "B4") {
    throw new Error("VX II slot labels.");
  }
  if (vx2SlotLabel(8) !== "Extra 9") throw new Error("Extra slot label.");
}

function assertVx2Error(label: string, run: () => void, snippet: string) {
  try {
    run();
  } catch (error) {
    if (error instanceof Vx2Error && error.message.includes(snippet)) return;
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${label} threw ${message}`);
  }
  throw new Error(`${label} did not throw.`);
}

function assertErrorPaths() {
  const good = writeVx2({ programs: [blankVx2Program("Ok")] });
  const magic = new Uint8Array(good);
  magic[0] = 0x58;
  assertVx2Error("bad magic", () => parseVx2(magic), "VX2PROG1000");
  const odd = new Uint8Array(good.length + 10);
  odd.set(good);
  assertVx2Error("bad length", () => parseVx2(odd), "30-byte");
  assertVx2Error("too short", () => parseVx2(new Uint8Array(40)), "too small");
  assertVx2Error("empty bank", () => writeVx2({ programs: [] }), "at least one");
  assertVx2Error(
    "wrong param length",
    () => writeVx2({ programs: [{ name: "X", params: [1, 2, 3] }] }),
    "14 parameters",
  );
  const high = blankVx2Program("High");
  high.params[3] = 256;
  assertVx2Error("high byte", () => writeVx2({ programs: [high] }), "outside 0–255");
}

function assertFamilyDetect() {
  const vx2 = writeVx2({ programs: [blankVx2Program("Vx2")] });
  const vx50 = writeVx50({ programs: [blankVx50Program("Vx50")] });
  const vt = writeVtx({ programs: [blankProgram("Vt")] });
  if (bankFamily(vx2) !== "vx2" || bankFamily(vx50) !== "vx50" || bankFamily(vt) !== "vtx") {
    throw new Error("Family detect.");
  }
  let rejected = false;
  try {
    parseVtx(vx2);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVtx accepted a VX II bank.");
  rejected = false;
  try {
    parseVx50(vx2);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVx50 accepted a VX II bank.");
  rejected = false;
  try {
    parseVx2(vt);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVx2 accepted a VT bank.");
  rejected = false;
  try {
    parseVx2(vx50);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVx2 accepted a VX50 bank.");
  if (VX2_RECORD_LEN !== 30) throw new Error("Record length.");
}
