/**
 * Synthetic Adio BS / Adio Air BS programs that lock the bytes the editor writes.
 * This does not open Tone Room or send a program to an amp.
 */
import { parseVtx, writeVtx, blankProgram } from "../src/lib/vtx";
import { parseVx50, writeVx50, blankVx50Program } from "../src/lib/vx50";
import {
  ADIO_BS_BLANK_PARAMS,
  ADIO_BS_FX1_ON,
  ADIO_BS_FX2_ON,
  ADIO_BS_HEADER_LEN,
  ADIO_BS_MAGIC,
  ADIO_BS_PARAM,
  ADIO_BS_PARAM_LEN,
  ADIO_BS_RECORD_LEN,
  AdioBsError,
  adioBsBytesEqual,
  adioBsDownloadName,
  adioBsFx1On,
  adioBsFx2On,
  adioBsSlotLabel,
  blankAdioBsProgram,
  describeAdioBsProgram,
  formatAdioBsBipolar,
  isAdioBsBank,
  parseAdioBs,
  readAdioBsPair,
  sanitizeAdioBsName,
  setAdioBsEnable,
  setAdioBsFx1Type,
  setAdioBsFx2,
  setAdioBsParam,
  writeAdioBs,
  writeAdioBsPair,
} from "../src/lib/adio-bs";

assertRoundTrip();
assertKnobBytes();
assertEffectBytes();
assertNamesAndSlots();
assertErrorPaths();
assertFamilyDetect();

console.log("Checked synthetic Adio BS programs.");

function assertRoundTrip() {
  const programs = Array.from({ length: 8 }, (_, index) => blankAdioBsProgram(index === 0 ? "Blank" : ""));
  const bytes = writeAdioBs({ programs });
  if (bytes.length !== 528) throw new Error(`Eight-program bank is ${bytes.length} bytes.`);
  let magic = "";
  for (let i = 0; i < ADIO_BS_MAGIC.length; i++) magic += String.fromCharCode(bytes[i]);
  if (magic !== ADIO_BS_MAGIC) throw new Error("Synthetic Adio BS header magic.");
  for (let i = ADIO_BS_MAGIC.length; i < ADIO_BS_HEADER_LEN; i++) {
    if (bytes[i] !== 0) throw new Error(`Header pad byte ${i} is ${bytes[i]}.`);
  }
  const parsed = parseAdioBs(bytes);
  if (parsed.programs.length !== 8) throw new Error("Parsed program count.");
  if (!adioBsBytesEqual(bytes, writeAdioBs(parsed))) throw new Error("Synthetic Adio BS bank did not round-trip.");
  if (parsed.programs[0].params.length !== ADIO_BS_PARAM_LEN) throw new Error("Parameter count.");
  ADIO_BS_BLANK_PARAMS.forEach((value, index) => {
    if (parsed.programs[0].params[index] !== value) {
      throw new Error(`Blank parameter ${index} is ${parsed.programs[0].params[index]}.`);
    }
  });

  const headerPad = Array.from({ length: 20 }, (_, index) => index + 1);
  const padded = writeAdioBs({ programs: [blankAdioBsProgram("Pad")], headerPad });
  const paddedParsed = parseAdioBs(padded);
  if (!paddedParsed.headerPad || paddedParsed.headerPad.some((value, index) => value !== headerPad[index])) {
    throw new Error("Adio BS header pad did not round-trip.");
  }
  if (!adioBsBytesEqual(padded, writeAdioBs(paddedParsed))) throw new Error("Padded Adio BS bank did not round-trip.");
}

function assertKnobBytes() {
  let program = blankAdioBsProgram("Gain");
  program = setAdioBsParam(program, ADIO_BS_PARAM.gain, 82);
  if (program.params[ADIO_BS_PARAM.gain] !== 82) throw new Error("Gain did not store 82.");
  program = setAdioBsParam(program, ADIO_BS_PARAM.treble, 0);
  program = setAdioBsParam(program, ADIO_BS_PARAM.middle, 100);
  program = setAdioBsParam(program, ADIO_BS_PARAM.bass, 0);
  program = setAdioBsParam(program, ADIO_BS_PARAM.volume, 70);
  program = setAdioBsParam(program, ADIO_BS_PARAM.nr, 4);
  program = setAdioBsParam(program, ADIO_BS_PARAM.midFreq, 5);
  program = setAdioBsParam(program, ADIO_BS_PARAM.modelSwitch, 0);
  if (program.params[ADIO_BS_PARAM.treble] !== 0 || program.params[ADIO_BS_PARAM.nr] !== 4) {
    throw new Error("Treble or NR wrote the wrong parameter.");
  }
  if (formatAdioBsBipolar(0) !== "-10.0" || formatAdioBsBipolar(50) !== "0.0" || formatAdioBsBipolar(100) !== "10.0") {
    throw new Error("Classic EQ display scale.");
  }
  if (program.params[ADIO_BS_PARAM.midFreq] !== 5 || program.params[ADIO_BS_PARAM.modelSwitch] !== 0) {
    throw new Error("MID FREQ or ULTRA HI wrote the wrong parameter.");
  }
  program = setAdioBsParam(program, ADIO_BS_PARAM.amp, 26);
  program = setAdioBsParam(program, ADIO_BS_PARAM.presence, 100);
  program = setAdioBsParam(program, ADIO_BS_PARAM.midFreq, 33);
  if (program.params[ADIO_BS_PARAM.amp] !== 26 || program.params[ADIO_BS_PARAM.gain] !== 82) {
    throw new Error("Amp id write changed a knob.");
  }
  if (program.params[ADIO_BS_PARAM.presence] !== 100 || program.params[ADIO_BS_PARAM.midFreq] !== 33) {
    throw new Error("Rock 2 presence or resonance wrote the wrong parameter.");
  }
  program = setAdioBsParam(program, ADIO_BS_PARAM.amp, 32);
  program = setAdioBsParam(program, ADIO_BS_PARAM.blend, 1);
  program = setAdioBsParam(program, ADIO_BS_PARAM.midBoost, 1);
  program = setAdioBsParam(program, ADIO_BS_PARAM.modelSwitch, 1);
  if (program.params[ADIO_BS_PARAM.blend] !== 1 || program.params[ADIO_BS_PARAM.midBoost] !== 1) {
    throw new Error("Guitar low cut or mid boost wrote the wrong parameter.");
  }
}

function assertEffectBytes() {
  let program = blankAdioBsProgram("Fx");
  program = setAdioBsEnable(program, true, false);
  if (program.params[ADIO_BS_PARAM.enable] !== ADIO_BS_FX1_ON || !adioBsFx1On(program) || adioBsFx2On(program)) {
    throw new Error("FX1 enable bit.");
  }
  program = setAdioBsEnable(program, true, true);
  if (program.params[ADIO_BS_PARAM.enable] !== ADIO_BS_FX1_ON + ADIO_BS_FX2_ON) {
    throw new Error("Both effect enable bits.");
  }
  program = setAdioBsParam(program, ADIO_BS_PARAM.fx1Type, 1);
  program = setAdioBsParam(program, ADIO_BS_PARAM.fx1Speed, 0);
  program = setAdioBsParam(program, ADIO_BS_PARAM.fx1Manual, 1);
  program = setAdioBsParam(program, ADIO_BS_PARAM.twahPolarity, 1);
  program = setAdioBsParam(program, ADIO_BS_PARAM.twahLevel, 80);
  if (program.params[ADIO_BS_PARAM.fx1Type] !== 1 || program.params[ADIO_BS_PARAM.twahLevel] !== 80) {
    throw new Error("T.Wah bytes.");
  }
  program = setAdioBsParam(program, ADIO_BS_PARAM.fx1Type, 0);
  program = setAdioBsParam(program, ADIO_BS_PARAM.fx1Manual, 2);
  if (program.params[ADIO_BS_PARAM.fx1Manual] !== 2) throw new Error("Comp voice.");
  program = setAdioBsParam(program, ADIO_BS_PARAM.fx1Type, 9);
  program = setAdioBsParam(program, ADIO_BS_PARAM.fx1Mix, 0);
  if (program.params[ADIO_BS_PARAM.fx1Mix] !== 0) throw new Error("Small Phase resonance off.");
  const trem = setAdioBsFx1Type(blankAdioBsProgram(), 12);
  if (trem.params[ADIO_BS_PARAM.fx1Type] !== 12 || trem.params[ADIO_BS_PARAM.fx1Speed] !== 50) {
    throw new Error("Twin Trem speed floor.");
  }
  const harmonic = setAdioBsFx1Type(blankAdioBsProgram(), 13);
  if (harmonic.params[ADIO_BS_PARAM.fx1Speed] !== 50) throw new Error("Harmonic Trem speed floor.");

  const tape = setAdioBsFx2(blankAdioBsProgram(), 0);
  if (tape.params[ADIO_BS_PARAM.fx2Type] !== 0) throw new Error("Tape type.");
  if (readAdioBsPair(tape.params, ADIO_BS_PARAM.fx2Time) !== 100) throw new Error("Tape default time.");
  if (tape.params[ADIO_BS_PARAM.fx2Time] !== 100 || tape.params[ADIO_BS_PARAM.fx2Time + 1] !== 0) {
    throw new Error("100 ms encoding.");
  }
  const room = setAdioBsFx2(blankAdioBsProgram(), 4);
  if (readAdioBsPair(room.params, ADIO_BS_PARAM.fx2Time) !== 1200) throw new Error("Room default time.");
  if (room.params[ADIO_BS_PARAM.fx2Time] !== 176 || room.params[ADIO_BS_PARAM.fx2Time + 1] !== 4) {
    throw new Error("1200 ms encoding.");
  }
  const hall = setAdioBsFx2(blankAdioBsProgram(), 5);
  const hallMax = { ...hall, params: writeAdioBsPair(hall.params, ADIO_BS_PARAM.fx2Time, 2500) };
  if (hallMax.params[ADIO_BS_PARAM.fx2Time] !== 196 || hallMax.params[ADIO_BS_PARAM.fx2Time + 1] !== 9) {
    throw new Error("2500 ms encoding.");
  }
  const spring = setAdioBsFx2(blankAdioBsProgram(), 6);
  if (readAdioBsPair(spring.params, ADIO_BS_PARAM.fx2Time) !== 460) throw new Error("Spring default time.");
  const plate = setAdioBsFx2(blankAdioBsProgram(), 7);
  if (readAdioBsPair(plate.params, ADIO_BS_PARAM.fx2Time) !== 250) throw new Error("Plate default time.");
  const delayed = setAdioBsFx2(blankAdioBsProgram(), 1);
  if (readAdioBsPair(delayed.params, ADIO_BS_PARAM.fx2Time) !== 320) throw new Error("A.Dly default time.");
  if (delayed.params[ADIO_BS_PARAM.fx2Mix] !== 50 || delayed.params[ADIO_BS_PARAM.fx2Feedback] !== 59) {
    throw new Error("Selecting A.Dly changed mix or feedback.");
  }
  const pre = setAdioBsParam(room, ADIO_BS_PARAM.fx2HighDamp, 70);
  if (pre.params[ADIO_BS_PARAM.fx2HighDamp] !== 70) throw new Error("Reverb pre-delay.");

  const text = describeAdioBsProgram(setAdioBsEnable(blankAdioBsProgram(), true, true));
  if (!text.includes("Classic Normal") || !text.includes("stereo chorus") || !text.includes("320 ms")) {
    throw new Error(`Description was ${text}.`);
  }
}

function assertNamesAndSlots() {
  const saved = parseAdioBs(writeAdioBs({ programs: [{ name: "BASSMAP", params: [...ADIO_BS_BLANK_PARAMS] }] }));
  if (saved.programs[0].name !== "BASSMAP") throw new Error(`Name was ${saved.programs[0].name}.`);
  const file = writeAdioBs({ programs: [blankAdioBsProgram("Temp")] });
  const raw = new Uint8Array(file);
  const nameAt = ADIO_BS_HEADER_LEN;
  for (let index = 0; index < 16; index++) raw[nameAt + index] = 0x20;
  const hello = "Hello   ";
  for (let index = 0; index < hello.length; index++) raw[nameAt + index] = hello.charCodeAt(index);
  if (parseAdioBs(raw).programs[0].name !== "Hello") throw new Error("Trailing spaces were kept.");
  if (sanitizeAdioBsName("Caf\u00e9\nTone") !== "CafTone") throw new Error("sanitizeAdioBsName kept a non-ASCII character.");
  if (sanitizeAdioBsName(`${"x".repeat(20)}  `) !== "x".repeat(16)) throw new Error("Name was not truncated.");
  if (adioBsDownloadName("My Bank.absprog") !== "My_Bank.absprog") {
    throw new Error(`adioBsDownloadName kept spaces: ${adioBsDownloadName("My Bank.absprog")}`);
  }
  if (adioBsDownloadName("") !== "adio-bs-bank.absprog") throw new Error("adioBsDownloadName fallback.");
  if (adioBsSlotLabel(0) !== "A1" || adioBsSlotLabel(4) !== "B1" || adioBsSlotLabel(7) !== "B4") {
    throw new Error("Adio BS slot labels.");
  }
  if (adioBsSlotLabel(8) !== "Extra 9") throw new Error("Extra slot label.");
}

function assertAdioError(label: string, run: () => void, snippet: string) {
  try {
    run();
  } catch (error) {
    if (error instanceof AdioBsError && error.message.includes(snippet)) return;
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${label} threw ${message}`);
  }
  throw new Error(`${label} did not throw.`);
}

function assertErrorPaths() {
  const good = writeAdioBs({ programs: [blankAdioBsProgram("Ok")] });
  const magic = new Uint8Array(good);
  magic[0] = 0x58;
  assertAdioError("bad magic", () => parseAdioBs(magic), "ABSPROG1000");
  const odd = new Uint8Array(good.length + 10);
  odd.set(good);
  assertAdioError("bad length", () => parseAdioBs(odd), "62-byte");
  assertAdioError("too short", () => parseAdioBs(new Uint8Array(40)), "too small");
  assertAdioError("empty bank", () => writeAdioBs({ programs: [] }), "at least one");
  assertAdioError(
    "wrong param length",
    () => writeAdioBs({ programs: [{ name: "X", params: [1, 2, 3] }] }),
    "46 parameters",
  );
  const high = blankAdioBsProgram("High");
  high.params[3] = 256;
  assertAdioError("high byte", () => writeAdioBs({ programs: [high] }), "outside 0–255");
}

function assertFamilyDetect() {
  const adio = writeAdioBs({ programs: [blankAdioBsProgram("Bs")] });
  const vx = writeVx50({ programs: [blankVx50Program("Vx")] });
  const vt = writeVtx({ programs: [blankProgram("Vt")] });
  if (!isAdioBsBank(adio) || isAdioBsBank(vx) || isAdioBsBank(vt)) throw new Error("Adio BS family detect.");
  let rejected = false;
  try {
    parseVtx(adio);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVtx accepted an Adio BS bank.");
  rejected = false;
  try {
    parseVx50(adio);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVx50 accepted an Adio BS bank.");
  rejected = false;
  try {
    parseAdioBs(vt);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseAdioBs accepted a VT bank.");
  rejected = false;
  try {
    parseAdioBs(vx);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseAdioBs accepted a VX50 bank.");
  if (ADIO_BS_RECORD_LEN !== 62) throw new Error("Record length.");
}
