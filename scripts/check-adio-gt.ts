/**
 * Synthetic Adio GT programs that lock the bytes the editor writes.
 * This does not open Tone Room or send a program to an amp.
 */
import { parseVtx, writeVtx, blankProgram } from "../src/lib/vtx";
import { parseVx50, writeVx50, blankVx50Program } from "../src/lib/vx50";
import {
  ADIO_GT_BLANK_PARAMS,
  ADIO_GT_DELAY_TIME_MAX,
  ADIO_GT_DELAY_TIME_MIN,
  ADIO_GT_FX1_ON,
  ADIO_GT_FX2_ON,
  ADIO_GT_HEADER_LEN,
  ADIO_GT_MAGIC,
  ADIO_GT_PARAM,
  ADIO_GT_PARAM_LEN,
  ADIO_GT_RECORD_LEN,
  AdioGtError,
  adioGtBytesEqual,
  adioGtDownloadName,
  adioGtSlotLabel,
  adioGtSpeedHz,
  blankAdioGtProgram,
  describeAdioGtProgram,
  isAdioGtBank,
  parseAdioGt,
  readAdioGtPair,
  sanitizeAdioGtName,
  setAdioGtEnable,
  setAdioGtFx1Type,
  setAdioGtFx2Type,
  setAdioGtParam,
  setAdioGtTime,
  writeAdioGt,
  writeAdioGtPair,
} from "../src/lib/adio-gt";

assertRoundTrip();
assertKnobBytes();
assertEffectBytes();
assertNamesAndSlots();
assertErrorPaths();
assertFamilyDetect();

console.log("Checked synthetic Adio GT programs.");

function assertRoundTrip() {
  const programs = Array.from({ length: 8 }, (_, index) => blankAdioGtProgram(index === 0 ? "Blank" : ""));
  const bytes = writeAdioGt({ programs });
  if (bytes.length !== 528) throw new Error(`Eight-program bank is ${bytes.length} bytes.`);
  let magic = "";
  for (let i = 0; i < ADIO_GT_MAGIC.length; i++) magic += String.fromCharCode(bytes[i]);
  if (magic !== ADIO_GT_MAGIC) throw new Error("Synthetic Adio GT header magic.");
  for (let i = ADIO_GT_MAGIC.length; i < ADIO_GT_HEADER_LEN; i++) {
    if (bytes[i] !== 0) throw new Error(`Header pad byte ${i} is ${bytes[i]}.`);
  }
  const parsed = parseAdioGt(bytes);
  if (parsed.programs.length !== 8) throw new Error("Parsed program count.");
  if (!adioGtBytesEqual(bytes, writeAdioGt(parsed))) throw new Error("Synthetic Adio GT bank did not round-trip.");
  if (parsed.programs[0].params.length !== ADIO_GT_PARAM_LEN) throw new Error("Parameter count.");
  ADIO_GT_BLANK_PARAMS.forEach((value, index) => {
    if (parsed.programs[0].params[index] !== value) {
      throw new Error(`Blank parameter ${index} is ${parsed.programs[0].params[index]}.`);
    }
  });

  const headerPad = Array.from({ length: 20 }, (_, index) => index + 1);
  const padded = writeAdioGt({ programs: [blankAdioGtProgram("Pad")], headerPad });
  const paddedParsed = parseAdioGt(padded);
  if (!paddedParsed.headerPad || paddedParsed.headerPad.some((value, index) => value !== headerPad[index])) {
    throw new Error("Adio GT header pad did not round-trip.");
  }
  if (!adioGtBytesEqual(padded, writeAdioGt(paddedParsed))) throw new Error("Padded Adio GT bank did not round-trip.");
}

function assertKnobBytes() {
  let program = blankAdioGtProgram("Gain");
  program = setAdioGtParam(program, ADIO_GT_PARAM.gain, 70);
  if (program.params[ADIO_GT_PARAM.gain] !== 70) throw new Error("Gain did not store 70.");
  program = setAdioGtParam(program, ADIO_GT_PARAM.treble, 70);
  program = setAdioGtParam(program, ADIO_GT_PARAM.middle, 70);
  program = setAdioGtParam(program, ADIO_GT_PARAM.bass, 70);
  program = setAdioGtParam(program, ADIO_GT_PARAM.volume, 70);
  program = setAdioGtParam(program, ADIO_GT_PARAM.tone, 75);
  program = setAdioGtParam(program, ADIO_GT_PARAM.resonance, 100);
  program = setAdioGtParam(program, ADIO_GT_PARAM.nr, 4);
  if (program.params[ADIO_GT_PARAM.treble] !== 70 || program.params[ADIO_GT_PARAM.nr] !== 4) {
    throw new Error("Treble or NR wrote the wrong parameter.");
  }
  program = setAdioGtParam(program, ADIO_GT_PARAM.amp, 6);
  if (program.params[ADIO_GT_PARAM.amp] !== 6 || program.params[ADIO_GT_PARAM.gain] !== 70) {
    throw new Error("Amp id write changed a knob.");
  }
  program = setAdioGtParam(program, ADIO_GT_PARAM.amp, 15);
  if (program.params[ADIO_GT_PARAM.amp] !== 15) throw new Error("Erupt III CH2 id.");
  program = setAdioGtParam(program, ADIO_GT_PARAM.amp, 38);
  if (program.params[ADIO_GT_PARAM.amp] !== 38) throw new Error("FLAT id.");
  program = setAdioGtParam(program, ADIO_GT_PARAM.bright, 0);
  program = setAdioGtParam(program, ADIO_GT_PARAM.lowCut, 1);
  program = setAdioGtParam(program, ADIO_GT_PARAM.midBoost, 1);
  if (program.params[ADIO_GT_PARAM.bright] !== 0 || program.params[ADIO_GT_PARAM.lowCut] !== 1) {
    throw new Error("Switch bytes.");
  }
  program = setAdioGtParam(program, ADIO_GT_PARAM.fx2Mix, 62);
  if (program.params[ADIO_GT_PARAM.fx2Mix] !== 62 || readAdioGtPair(program.params, ADIO_GT_PARAM.fx2Time) !== 320) {
    throw new Error("Mix write moved the time pair.");
  }
  const timed = setAdioGtTime(program, 30);
  if (timed.params[ADIO_GT_PARAM.fx2Time] !== 30 || timed.params[ADIO_GT_PARAM.fx2Time + 1] !== 0) {
    throw new Error("30 ms encoding.");
  }
  const top = setAdioGtTime(timed, ADIO_GT_DELAY_TIME_MAX);
  if (top.params[ADIO_GT_PARAM.fx2Time] !== 232 || top.params[ADIO_GT_PARAM.fx2Time + 1] !== 3) {
    throw new Error("1000 ms encoding.");
  }
  if (ADIO_GT_DELAY_TIME_MIN !== 30) throw new Error("Delay floor.");
}

function assertEffectBytes() {
  const both = setAdioGtEnable(blankAdioGtProgram(), true, true);
  if (both.params[ADIO_GT_PARAM.enable] !== ADIO_GT_FX1_ON + ADIO_GT_FX2_ON) {
    throw new Error("Both effects on.");
  }
  const fx1 = setAdioGtEnable(blankAdioGtProgram(), true, false);
  if (fx1.params[ADIO_GT_PARAM.enable] !== 2) throw new Error("FX1 enable bit.");
  const fx2 = setAdioGtEnable(blankAdioGtProgram(), false, true);
  if (fx2.params[ADIO_GT_PARAM.enable] !== 4) throw new Error("FX2 enable bit.");

  const chorus = setAdioGtFx1Type(blankAdioGtProgram(), 3);
  if (chorus.params[ADIO_GT_PARAM.fx1Type] !== 3) throw new Error("CE Chorus type.");
  if (chorus.params[ADIO_GT_PARAM.enable] !== 0) throw new Error("Selecting FX1 type turned the effect on.");
  const sped = setAdioGtParam(chorus, ADIO_GT_PARAM.fx1Speed, 50);
  if (sped.params[ADIO_GT_PARAM.fx1Speed] !== 50) throw new Error("Speed byte.");
  if (adioGtSpeedHz(0) !== 0.1 || adioGtSpeedHz(50) !== 1 || adioGtSpeedHz(100) !== 10) {
    throw new Error("Speed curve.");
  }
  const trem = setAdioGtFx1Type(blankAdioGtProgram(), 12);
  if (trem.params[ADIO_GT_PARAM.fx1Type] !== 12) throw new Error("Twin Trem type.");
  if (trem.params[ADIO_GT_PARAM.fx1Speed] !== 50) throw new Error("Twin Trem speed floor.");
  const harmonic = setAdioGtFx1Type(blankAdioGtProgram(), 13);
  if (harmonic.params[ADIO_GT_PARAM.fx1Type] !== 13) throw new Error("Harmonic Trem type.");
  if (harmonic.params[ADIO_GT_PARAM.fx1Speed] !== 50) throw new Error("Harmonic Trem speed floor.");

  const hall = setAdioGtFx2Type(blankAdioGtProgram(), 5);
  if (hall.params[ADIO_GT_PARAM.fx2Type] !== 5) throw new Error("Hall type.");
  if (readAdioGtPair(hall.params, ADIO_GT_PARAM.fx2Time) !== 320) throw new Error("Hall kept 320 ms.");
  const hallTop = setAdioGtTime(hall, 2500);
  if (readAdioGtPair(hallTop.params, ADIO_GT_PARAM.fx2Time) !== 2500) throw new Error("Hall 2500 ms.");
  if (hallTop.params[ADIO_GT_PARAM.fx2Time] !== 196 || hallTop.params[ADIO_GT_PARAM.fx2Time + 1] !== 9) {
    throw new Error("2500 ms encoding.");
  }
  const room = setAdioGtFx2Type(blankAdioGtProgram(), 4);
  if (readAdioGtPair(room.params, ADIO_GT_PARAM.fx2Time) !== 320) {
    throw new Error("Room clamp should keep 320 ms.");
  }
  const roomFloor = setAdioGtTime(room, 130);
  if (readAdioGtPair(roomFloor.params, ADIO_GT_PARAM.fx2Time) !== 130) throw new Error("Room 130 ms.");
  const roomBelow = setAdioGtTime(room, 129);
  if (readAdioGtPair(roomBelow.params, ADIO_GT_PARAM.fx2Time) !== 130) throw new Error("Room below 130 ms.");
  const spring = setAdioGtFx2Type(blankAdioGtProgram(), 6);
  if (readAdioGtPair(spring.params, ADIO_GT_PARAM.fx2Time) !== 460) {
    throw new Error("Spring clamp from 320 ms.");
  }
  const plate = setAdioGtFx2Type(setAdioGtTime(blankAdioGtProgram(), 1000), 7);
  if (readAdioGtPair(plate.params, ADIO_GT_PARAM.fx2Time) !== 1000) throw new Error("Plate kept 1000 ms.");
  const tape = setAdioGtFx2Type(blankAdioGtProgram(), 0);
  if (tape.params[ADIO_GT_PARAM.fx2Type] !== 0) throw new Error("Tape type.");
  if (readAdioGtPair(tape.params, ADIO_GT_PARAM.fx2Time) !== 320) throw new Error("Tape kept 320 ms.");

  const pair = writeAdioGtPair(blankAdioGtProgram().params, ADIO_GT_PARAM.fx2Time, 1200);
  if (pair[ADIO_GT_PARAM.fx2Time] !== 176 || pair[ADIO_GT_PARAM.fx2Time + 1] !== 4) {
    throw new Error("1200 ms encoding.");
  }
  const text = describeAdioGtProgram(setAdioGtEnable(chorus, true, false));
  if (!text.includes("VOX AC30TB") || !text.includes("ce chorus")) {
    throw new Error(`Description was ${text}.`);
  }
}

function assertNamesAndSlots() {
  const saved = parseAdioGt(writeAdioGt({ programs: [{ name: "GT MAP NAME 01", params: [...ADIO_GT_BLANK_PARAMS] }] }));
  if (saved.programs[0].name !== "GT MAP NAME 01") throw new Error(`Name was ${saved.programs[0].name}.`);
  const file = writeAdioGt({ programs: [blankAdioGtProgram("Temp")] });
  const raw = new Uint8Array(file);
  const nameAt = ADIO_GT_HEADER_LEN;
  for (let index = 0; index < 16; index++) raw[nameAt + index] = 0x20;
  const hello = "Hello   ";
  for (let index = 0; index < hello.length; index++) raw[nameAt + index] = hello.charCodeAt(index);
  if (parseAdioGt(raw).programs[0].name !== "Hello") throw new Error("Trailing spaces were kept.");
  if (sanitizeAdioGtName("Caf\u00e9\nTone") !== "CafTone") throw new Error("sanitizeAdioGtName kept a non-ASCII character.");
  if (sanitizeAdioGtName(`${"x".repeat(20)}  `) !== "x".repeat(16)) throw new Error("Name was not truncated.");
  if (adioGtDownloadName("My Bank.agtprog") !== "My_Bank.agtprog") {
    throw new Error(`adioGtDownloadName kept spaces: ${adioGtDownloadName("My Bank.agtprog")}`);
  }
  if (adioGtDownloadName("") !== "adio-gt-bank.agtprog") throw new Error("adioGtDownloadName fallback.");
  if (adioGtSlotLabel(0) !== "A1" || adioGtSlotLabel(4) !== "B1" || adioGtSlotLabel(7) !== "B4") {
    throw new Error("Adio GT slot labels.");
  }
  if (adioGtSlotLabel(8) !== "Extra 9") throw new Error("Extra slot label.");
}

function assertAdioError(label: string, run: () => void, snippet: string) {
  try {
    run();
  } catch (error) {
    if (error instanceof AdioGtError && error.message.includes(snippet)) return;
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${label} threw ${message}`);
  }
  throw new Error(`${label} did not throw.`);
}

function assertErrorPaths() {
  const good = writeAdioGt({ programs: [blankAdioGtProgram("Ok")] });
  const magic = new Uint8Array(good);
  magic[0] = 0x58;
  assertAdioError("bad magic", () => parseAdioGt(magic), "AGTPROG1000");
  const odd = new Uint8Array(good.length + 10);
  odd.set(good);
  assertAdioError("bad length", () => parseAdioGt(odd), "62-byte");
  assertAdioError("too short", () => parseAdioGt(new Uint8Array(40)), "too small");
  assertAdioError("empty bank", () => writeAdioGt({ programs: [] }), "at least one");
  assertAdioError(
    "wrong param length",
    () => writeAdioGt({ programs: [{ name: "X", params: [1, 2, 3] }] }),
    "46 parameters",
  );
  const high = blankAdioGtProgram("High");
  high.params[3] = 256;
  assertAdioError("high byte", () => writeAdioGt({ programs: [high] }), "outside 0–255");
}

function assertFamilyDetect() {
  const adio = writeAdioGt({ programs: [blankAdioGtProgram("Adio")] });
  const vx = writeVx50({ programs: [blankVx50Program("Vx")] });
  const vt = writeVtx({ programs: [blankProgram("Vt")] });
  if (!isAdioGtBank(adio) || isAdioGtBank(vx) || isAdioGtBank(vt)) throw new Error("Adio GT detect.");
  let rejected = false;
  try {
    parseVtx(adio);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVtx accepted an Adio GT bank.");
  rejected = false;
  try {
    parseVx50(adio);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVx50 accepted an Adio GT bank.");
  rejected = false;
  try {
    parseAdioGt(vt);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseAdioGt accepted a VT bank.");
  rejected = false;
  try {
    parseAdioGt(vx);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseAdioGt accepted a VX50 bank.");
  if (ADIO_GT_RECORD_LEN !== 62) throw new Error("Record length.");
}
