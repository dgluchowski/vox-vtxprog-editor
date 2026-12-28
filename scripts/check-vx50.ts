/**
 * Synthetic VX50 GTV programs that lock the bytes the editor writes.
 * This does not open Tone Room or send a program to an amp.
 */
import { parseVtx, writeVtx, blankProgram } from "../src/lib/vtx";
import {
  VX50_BLANK_PARAMS,
  VX50_HEADER_LEN,
  VX50_MAGIC,
  VX50_PARAM,
  VX50_PARAM_LEN,
  VX50_RECORD_LEN,
  VX50_TIME_MAX,
  VX50_TIME_MIN,
  bankFamily,
  blankVx50Program,
  describeVx50Program,
  parseVx50,
  readVx50Pair,
  sanitizeVx50Name,
  setVx50Delay,
  setVx50Modulation,
  setVx50Param,
  vx50BytesEqual,
  vx50DownloadName,
  vx50SlotLabel,
  writeVx50,
  writeVx50Pair,
  Vx50Error,
} from "../src/lib/vx50";

assertRoundTrip();
assertKnobBytes();
assertEffectBytes();
assertNamesAndSlots();
assertErrorPaths();
assertFamilyDetect();

console.log("Checked synthetic VX50 GTV programs.");

function assertRoundTrip() {
  const programs = Array.from({ length: 8 }, (_, index) => blankVx50Program(index === 0 ? "Blank" : ""));
  const bytes = writeVx50({ programs });
  if (bytes.length !== 272) throw new Error(`Eight-program bank is ${bytes.length} bytes.`);
  let magic = "";
  for (let i = 0; i < VX50_MAGIC.length; i++) magic += String.fromCharCode(bytes[i]);
  if (magic !== VX50_MAGIC) throw new Error("Synthetic VX50 header magic.");
  for (let i = VX50_MAGIC.length; i < VX50_HEADER_LEN; i++) {
    if (bytes[i] !== 0) throw new Error(`Header pad byte ${i} is ${bytes[i]}.`);
  }
  const parsed = parseVx50(bytes);
  if (parsed.programs.length !== 8) throw new Error("Parsed program count.");
  if (!vx50BytesEqual(bytes, writeVx50(parsed))) throw new Error("Synthetic VX50 bank did not round-trip.");
  if (parsed.programs[0].params.length !== VX50_PARAM_LEN) throw new Error("Parameter count.");
  VX50_BLANK_PARAMS.forEach((value, index) => {
    if (parsed.programs[0].params[index] !== value) {
      throw new Error(`Blank parameter ${index} is ${parsed.programs[0].params[index]}.`);
    }
  });

  const headerPad = Array.from({ length: 20 }, (_, index) => index + 1);
  const padded = writeVx50({ programs: [blankVx50Program("Pad")], headerPad });
  const paddedParsed = parseVx50(padded);
  if (!paddedParsed.headerPad || paddedParsed.headerPad.some((value, index) => value !== headerPad[index])) {
    throw new Error("VX50 header pad did not round-trip.");
  }
  if (!vx50BytesEqual(padded, writeVx50(paddedParsed))) throw new Error("Padded VX50 bank did not round-trip.");
}

function assertKnobBytes() {
  let program = blankVx50Program("Gain");
  program = setVx50Param(program, VX50_PARAM.gain, 70);
  if (program.params[VX50_PARAM.gain] !== 70) throw new Error("Gain did not store 70.");
  program = setVx50Param(program, VX50_PARAM.treble, 70);
  program = setVx50Param(program, VX50_PARAM.middle, 70);
  program = setVx50Param(program, VX50_PARAM.bass, 70);
  program = setVx50Param(program, VX50_PARAM.nr, 36);
  program = setVx50Param(program, VX50_PARAM.volume, 70);
  if (program.params[VX50_PARAM.treble] !== 70 || program.params[VX50_PARAM.nr] !== 36) {
    throw new Error("Treble or NR wrote the wrong parameter.");
  }
  if (program.params[VX50_PARAM.volume] !== 70 || program.params[VX50_PARAM.middle] !== 70) {
    throw new Error("Volume or middle wrote the wrong parameter.");
  }
  program = setVx50Param(program, VX50_PARAM.amp, 0);
  if (program.params[VX50_PARAM.amp] !== 0 || program.params[VX50_PARAM.gain] !== 70) {
    throw new Error("Amp id write changed a knob.");
  }
  program = setVx50Param(program, VX50_PARAM.mix, 62);
  if (program.params[VX50_PARAM.mix] !== 62 || program.params[VX50_PARAM.time] !== 40) {
    throw new Error("Mix write moved the time pair.");
  }
  program = setVx50Param(program, VX50_PARAM.mix, 0);
  if (program.params[VX50_PARAM.mix] !== 0) throw new Error("Mix 0.");
  program = setVx50Param(program, VX50_PARAM.mix, 100);
  if (program.params[VX50_PARAM.mix] !== 100) throw new Error("Mix 100.");
  const timed = { ...program, params: writeVx50Pair(program.params, VX50_PARAM.time, 632) };
  if (timed.params[VX50_PARAM.time] !== 120 || timed.params[VX50_PARAM.time + 1] !== 2) {
    throw new Error(`632 ms stored ${timed.params[VX50_PARAM.time]}, ${timed.params[VX50_PARAM.time + 1]}.`);
  }
  if (readVx50Pair(timed.params, VX50_PARAM.time) !== 632) throw new Error("Time did not read back.");
  const ends = writeVx50Pair(timed.params, VX50_PARAM.time, VX50_TIME_MIN);
  if (ends[VX50_PARAM.time] !== 40 || ends[VX50_PARAM.time + 1] !== 0) throw new Error("40 ms encoding.");
  const top = writeVx50Pair(timed.params, VX50_PARAM.time, VX50_TIME_MAX);
  if (top[VX50_PARAM.time] !== 86 || top[VX50_PARAM.time + 1] !== 4) throw new Error("1110 ms encoding.");
}

function assertEffectBytes() {
  const chorus = setVx50Modulation(blankVx50Program(), 1);
  if (chorus.params[VX50_PARAM.modType] !== 1) throw new Error("Chorus type.");
  if (readVx50Pair(chorus.params, VX50_PARAM.modSpeed) !== 300) throw new Error("Chorus default speed.");
  const sped = { ...chorus, params: writeVx50Pair(chorus.params, VX50_PARAM.modSpeed, 2188) };
  if (sped.params[VX50_PARAM.modSpeed] !== 140 || sped.params[VX50_PARAM.modSpeed + 1] !== 8) {
    throw new Error("2.188 Hz encoding.");
  }
  const flanger = setVx50Modulation(blankVx50Program(), 2);
  if (readVx50Pair(flanger.params, VX50_PARAM.modSpeed) !== 200) throw new Error("Flanger default speed.");
  const moved = { ...flanger, params: writeVx50Pair(flanger.params, VX50_PARAM.modSpeed, 1576) };
  if (moved.params[VX50_PARAM.modSpeed] !== 40 || moved.params[VX50_PARAM.modSpeed + 1] !== 6) {
    throw new Error("1.576 Hz encoding.");
  }
  const phase = setVx50Modulation(blankVx50Program(), 3);
  if (phase.params[VX50_PARAM.modSpeed] !== 232 || phase.params[VX50_PARAM.modSpeed + 1] !== 3) {
    throw new Error("Org Phase default speed.");
  }
  const trem = setVx50Modulation(blankVx50Program(), 4);
  if (trem.params[VX50_PARAM.modSpeed] !== 136 || trem.params[VX50_PARAM.modSpeed + 1] !== 19) {
    throw new Error("Twin Trem default speed.");
  }
  const kept = setVx50Modulation(sped, 2);
  if (readVx50Pair(kept.params, VX50_PARAM.modSpeed) !== 2188) {
    throw new Error("Changing modulation type from an effect that was already on reset the speed.");
  }
  const off = setVx50Modulation(sped, 0);
  if (off.params[VX50_PARAM.modType] !== 0) throw new Error("Modulation off.");
  if (readVx50Pair(off.params, VX50_PARAM.modSpeed) !== 0) {
    throw new Error("Turning modulation off left the speed pair.");
  }

  for (const [id, name] of [
    [1, "A.Delay"],
    [2, "Tape Echo"],
    [3, "Spring"],
    [4, "Hall"],
  ] as const) {
    const next = setVx50Delay(blankVx50Program(), id);
    if (next.params[VX50_PARAM.delayType] !== id) throw new Error(`${name} type.`);
    if (next.params[VX50_PARAM.mix] !== 0 || readVx50Pair(next.params, VX50_PARAM.time) !== 40) {
      throw new Error(`${name} changed mix or time.`);
    }
  }
  const text = describeVx50Program(chorus);
  if (!text.includes("VOX AC30") || !text.includes("chorus")) {
    throw new Error(`Description was ${text}.`);
  }
}

function assertNamesAndSlots() {
  const saved = parseVx50(writeVx50({ programs: [{ name: "PILOTNAME", params: [...VX50_BLANK_PARAMS] }] }));
  if (saved.programs[0].name !== "PILOTNAME") throw new Error(`Name was ${saved.programs[0].name}.`);
  const file = writeVx50({ programs: [blankVx50Program("Temp")] });
  const raw = new Uint8Array(file);
  const nameAt = VX50_HEADER_LEN;
  for (let index = 0; index < 16; index++) raw[nameAt + index] = 0x20;
  const hello = "Hello   ";
  for (let index = 0; index < hello.length; index++) raw[nameAt + index] = hello.charCodeAt(index);
  if (parseVx50(raw).programs[0].name !== "Hello") throw new Error("Trailing spaces were kept.");
  if (sanitizeVx50Name("Caf\u00e9\nTone") !== "CafTone") throw new Error("sanitizeVx50Name kept a non-ASCII character.");
  if (sanitizeVx50Name(`${"x".repeat(20)}  `) !== "x".repeat(16)) throw new Error("Name was not truncated.");
  if (vx50DownloadName("My Bank.vx50gtvprog") !== "My_Bank.vx50gtvprog") {
    throw new Error(`vx50DownloadName kept spaces: ${vx50DownloadName("My Bank.vx50gtvprog")}`);
  }
  if (vx50DownloadName("") !== "vx50-bank.vx50gtvprog") throw new Error("vx50DownloadName fallback.");
  if (vx50SlotLabel(0) !== "A1" || vx50SlotLabel(4) !== "B1" || vx50SlotLabel(7) !== "B4") {
    throw new Error("VX50 slot labels.");
  }
  if (vx50SlotLabel(8) !== "Extra 9") throw new Error("Extra slot label.");
}

function assertVtxError(label: string, run: () => void, snippet: string) {
  try {
    run();
  } catch (error) {
    if (error instanceof Vx50Error && error.message.includes(snippet)) return;
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${label} threw ${message}`);
  }
  throw new Error(`${label} did not throw.`);
}

function assertErrorPaths() {
  const good = writeVx50({ programs: [blankVx50Program("Ok")] });
  const magic = new Uint8Array(good);
  magic[0] = 0x58;
  assertVtxError("bad magic", () => parseVx50(magic), "VX50GTVPROG");
  const odd = new Uint8Array(good.length + 10);
  odd.set(good);
  assertVtxError("bad length", () => parseVx50(odd), "30-byte");
  assertVtxError("too short", () => parseVx50(new Uint8Array(40)), "too small");
  assertVtxError("empty bank", () => writeVx50({ programs: [] }), "at least one");
  assertVtxError(
    "wrong param length",
    () => writeVx50({ programs: [{ name: "X", params: [1, 2, 3] }] }),
    "14 parameters",
  );
  const high = blankVx50Program("High");
  high.params[3] = 256;
  assertVtxError("high byte", () => writeVx50({ programs: [high] }), "outside 0–255");
}

function assertFamilyDetect() {
  const vx = writeVx50({ programs: [blankVx50Program("Vx")] });
  const vt = writeVtx({ programs: [blankProgram("Vt")] });
  if (bankFamily(vx) !== "vx50" || bankFamily(vt) !== "vtx") throw new Error("Family detect.");
  let rejected = false;
  try {
    parseVtx(vx);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVtx accepted a VX50 bank.");
  rejected = false;
  try {
    parseVx50(vt);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVx50 accepted a VT bank.");
  if (VX50_RECORD_LEN !== 30) throw new Error("Record length.");
}
