/**
 * Synthetic Cambridge50 programs that lock the bytes the editor writes.
 * This does not open Tone Room or send a program to an amp.
 */
import { parseVtx, writeVtx, blankProgram } from "../src/lib/vtx";
import { parseVx50, writeVx50, blankVx50Program } from "../src/lib/vx50";
import {
  CAMBRIDGE50_BLANK_PARAMS,
  CAMBRIDGE50_HEADER_LEN,
  CAMBRIDGE50_MAGIC,
  CAMBRIDGE50_MOD_OFF_SPEED,
  CAMBRIDGE50_PARAM,
  CAMBRIDGE50_PARAM_LEN,
  CAMBRIDGE50_RECORD_LEN,
  CAMBRIDGE50_TIME_MAX,
  CAMBRIDGE50_TIME_MIN,
  blankCambridge50Program,
  cambridge50BytesEqual,
  cambridge50DownloadName,
  cambridge50SlotLabel,
  describeCambridge50Program,
  isCambridge50Bank,
  parseCambridge50,
  readCambridge50Pair,
  sanitizeCambridge50Name,
  setCambridge50Delay,
  setCambridge50Modulation,
  setCambridge50Param,
  writeCambridge50,
  writeCambridge50Pair,
  Cambridge50Error,
} from "../src/lib/cambridge50";

assertRoundTrip();
assertKnobBytes();
assertEffectBytes();
assertNamesAndSlots();
assertErrorPaths();
assertFamilyDetect();

console.log("Checked synthetic Cambridge50 programs.");

function assertRoundTrip() {
  const programs = Array.from({ length: 8 }, (_, index) => blankCambridge50Program(index === 0 ? "Blank" : ""));
  const bytes = writeCambridge50({ programs });
  if (bytes.length !== 272) throw new Error(`Eight-program bank is ${bytes.length} bytes.`);
  let magic = "";
  for (let i = 0; i < CAMBRIDGE50_MAGIC.length; i++) magic += String.fromCharCode(bytes[i]);
  if (magic !== CAMBRIDGE50_MAGIC) throw new Error("Synthetic Cambridge50 header magic.");
  for (let i = CAMBRIDGE50_MAGIC.length; i < CAMBRIDGE50_HEADER_LEN; i++) {
    if (bytes[i] !== 0) throw new Error(`Header pad byte ${i} is ${bytes[i]}.`);
  }
  const parsed = parseCambridge50(bytes);
  if (!cambridge50BytesEqual(bytes, writeCambridge50(parsed))) {
    throw new Error("Synthetic Cambridge50 bank did not round-trip.");
  }
  if (parsed.programs[0].params.length !== CAMBRIDGE50_PARAM_LEN) throw new Error("Parameter count.");
  CAMBRIDGE50_BLANK_PARAMS.forEach((value, index) => {
    if (parsed.programs[0].params[index] !== value) throw new Error(`Blank parameter ${index}.`);
  });
  const pad = Array.from({ length: 20 }, (_, index) => index + 1);
  const padded = writeCambridge50({ programs, headerPad: pad });
  const paddedParsed = parseCambridge50(padded);
  pad.forEach((value, index) => {
    if (paddedParsed.headerPad?.[index] !== value) throw new Error("Cambridge50 header pad did not round-trip.");
  });
  if (!cambridge50BytesEqual(padded, writeCambridge50(paddedParsed))) {
    throw new Error("Padded Cambridge50 bank did not round-trip.");
  }
}

function assertKnobBytes() {
  let program = blankCambridge50Program();
  program = setCambridge50Param(program, CAMBRIDGE50_PARAM.gain, 70);
  if (program.params[CAMBRIDGE50_PARAM.gain] !== 70) throw new Error("Gain did not store 70.");
  program = setCambridge50Param(program, CAMBRIDGE50_PARAM.treble, 70);
  program = setCambridge50Param(program, CAMBRIDGE50_PARAM.middle, 70);
  program = setCambridge50Param(program, CAMBRIDGE50_PARAM.bass, 70);
  program = setCambridge50Param(program, CAMBRIDGE50_PARAM.nr, 36);
  program = setCambridge50Param(program, CAMBRIDGE50_PARAM.volume, 70);
  if (program.params[CAMBRIDGE50_PARAM.treble] !== 70 || program.params[CAMBRIDGE50_PARAM.nr] !== 36) {
    throw new Error("Treble or NR.");
  }
  if (program.params[CAMBRIDGE50_PARAM.volume] !== 70 || program.params[CAMBRIDGE50_PARAM.middle] !== 70) {
    throw new Error("Volume or middle.");
  }
  program = setCambridge50Param(program, CAMBRIDGE50_PARAM.amp, 0);
  if (program.params[CAMBRIDGE50_PARAM.amp] !== 0 || program.params[CAMBRIDGE50_PARAM.gain] !== 70) {
    throw new Error("Amp id write moved gain.");
  }
  program = setCambridge50Param(program, CAMBRIDGE50_PARAM.mix, 62);
  if (program.params[CAMBRIDGE50_PARAM.mix] !== 62 || program.params[CAMBRIDGE50_PARAM.time] !== 40) {
    throw new Error("Mix write moved time.");
  }
  program = setCambridge50Param(program, CAMBRIDGE50_PARAM.mix, 0);
  if (program.params[CAMBRIDGE50_PARAM.mix] !== 0) throw new Error("Mix 0.");
  program = setCambridge50Param(program, CAMBRIDGE50_PARAM.mix, 100);
  if (program.params[CAMBRIDGE50_PARAM.mix] !== 100) throw new Error("Mix 100.");
  const timed = { ...program, params: writeCambridge50Pair(program.params, CAMBRIDGE50_PARAM.time, 632) };
  if (timed.params[CAMBRIDGE50_PARAM.time] !== 120 || timed.params[CAMBRIDGE50_PARAM.time + 1] !== 2) {
    throw new Error(`632 ms stored ${timed.params[CAMBRIDGE50_PARAM.time]}, ${timed.params[CAMBRIDGE50_PARAM.time + 1]}.`);
  }
  if (readCambridge50Pair(timed.params, CAMBRIDGE50_PARAM.time) !== 632) throw new Error("Time did not read back.");
  const ends = writeCambridge50Pair(timed.params, CAMBRIDGE50_PARAM.time, CAMBRIDGE50_TIME_MIN);
  if (ends[CAMBRIDGE50_PARAM.time] !== 40 || ends[CAMBRIDGE50_PARAM.time + 1] !== 0) throw new Error("40 ms encoding.");
  const top = writeCambridge50Pair(timed.params, CAMBRIDGE50_PARAM.time, CAMBRIDGE50_TIME_MAX);
  if (top[CAMBRIDGE50_PARAM.time] !== 86 || top[CAMBRIDGE50_PARAM.time + 1] !== 4) throw new Error("1110 ms encoding.");
}

function assertEffectBytes() {
  const program = blankCambridge50Program();
  const chorus = setCambridge50Modulation(program, 1);
  if (chorus.params[CAMBRIDGE50_PARAM.modType] !== 1) throw new Error("Chorus type.");
  if (readCambridge50Pair(chorus.params, CAMBRIDGE50_PARAM.modSpeed) !== 300) throw new Error("Chorus default speed.");
  const sped = { ...chorus, params: writeCambridge50Pair(chorus.params, CAMBRIDGE50_PARAM.modSpeed, 2188) };
  if (sped.params[CAMBRIDGE50_PARAM.modSpeed] !== 140 || sped.params[CAMBRIDGE50_PARAM.modSpeed + 1] !== 8) {
    throw new Error("2188 mHz encoding.");
  }
  const flanger = setCambridge50Modulation(sped, 2);
  if (readCambridge50Pair(flanger.params, CAMBRIDGE50_PARAM.modSpeed) !== 200) throw new Error("Flanger default speed.");
  const moved = { ...flanger, params: writeCambridge50Pair(flanger.params, CAMBRIDGE50_PARAM.modSpeed, 1576) };
  if (moved.params[CAMBRIDGE50_PARAM.modSpeed] !== 40 || moved.params[CAMBRIDGE50_PARAM.modSpeed + 1] !== 6) {
    throw new Error("1576 mHz encoding.");
  }
  const phase = setCambridge50Modulation(program, 3);
  if (phase.params[CAMBRIDGE50_PARAM.modSpeed] !== 232 || phase.params[CAMBRIDGE50_PARAM.modSpeed + 1] !== 3) {
    throw new Error("Org Phase default speed.");
  }
  const trem = setCambridge50Modulation(program, 4);
  if (trem.params[CAMBRIDGE50_PARAM.modSpeed] !== 136 || trem.params[CAMBRIDGE50_PARAM.modSpeed + 1] !== 19) {
    throw new Error("Twin Trem default speed.");
  }
  const kept = setCambridge50Modulation(sped, 1);
  if (readCambridge50Pair(kept.params, CAMBRIDGE50_PARAM.modSpeed) !== 300) {
    throw new Error("Selecting Chorus again did not write the default speed.");
  }
  const off = setCambridge50Modulation(sped, 0);
  if (off.params[CAMBRIDGE50_PARAM.modType] !== 0) throw new Error("Modulation off.");
  if (readCambridge50Pair(off.params, CAMBRIDGE50_PARAM.modSpeed) !== CAMBRIDGE50_MOD_OFF_SPEED) {
    throw new Error("Turning modulation off did not write 300.");
  }
  const chorusCeil = writeCambridge50Pair(chorus.params, CAMBRIDGE50_PARAM.modSpeed, 7000);
  if (chorusCeil[CAMBRIDGE50_PARAM.modSpeed] !== 88 || chorusCeil[CAMBRIDGE50_PARAM.modSpeed + 1] !== 27) {
    throw new Error("7.000 Hz encoding.");
  }
  for (const [id, name] of [
    [1, "A.Delay"],
    [2, "Tape Echo"],
    [3, "Spring"],
    [4, "Hall"],
  ] as const) {
    const next = setCambridge50Delay(program, id);
    if (next.params[CAMBRIDGE50_PARAM.delayType] !== id) throw new Error(`${name} type.`);
    if (next.params[CAMBRIDGE50_PARAM.mix] !== 0 || readCambridge50Pair(next.params, CAMBRIDGE50_PARAM.time) !== 40) {
      throw new Error(`${name} changed mix or time.`);
    }
  }
  const raised = setCambridge50Delay(
    { ...program, params: writeCambridge50Pair(setCambridge50Param(program, CAMBRIDGE50_PARAM.mix, 60).params, CAMBRIDGE50_PARAM.time, 610) },
    1,
  );
  const hall = setCambridge50Delay(raised, 4);
  if (hall.params[CAMBRIDGE50_PARAM.mix] !== 60 || readCambridge50Pair(hall.params, CAMBRIDGE50_PARAM.time) !== 610) {
    throw new Error("Switching delay type moved mix or time.");
  }
  const delayOff = setCambridge50Delay(hall, 0);
  if (delayOff.params[CAMBRIDGE50_PARAM.delayType] !== 0) throw new Error("Delay off.");
  if (delayOff.params[CAMBRIDGE50_PARAM.mix] !== 60 || readCambridge50Pair(delayOff.params, CAMBRIDGE50_PARAM.time) !== 610) {
    throw new Error("Turning delay off moved mix or time.");
  }
  if (!describeCambridge50Program(chorus).includes("chorus")) throw new Error("Describe missed chorus.");
}

function assertNamesAndSlots() {
  const saved = parseCambridge50(writeCambridge50({ programs: [{ name: "MAPNAME", params: [...CAMBRIDGE50_BLANK_PARAMS] }] }));
  if (saved.programs[0].name !== "MAPNAME") throw new Error("Name did not round-trip.");
  const bytes = writeCambridge50({ programs: [{ name: "Cafe Tone", params: [...CAMBRIDGE50_BLANK_PARAMS] }] });
  const nameAt = CAMBRIDGE50_HEADER_LEN;
  if (bytes[nameAt] !== 67 || bytes[nameAt + 4] !== 32 || bytes[nameAt + 9] !== 32) {
    throw new Error("Name was not space-padded.");
  }
  if (sanitizeCambridge50Name("ABCDEFGHIJKLMNOPQRST") !== "ABCDEFGHIJKLMNOP") {
    throw new Error("Name longer than 16 characters.");
  }
  if (cambridge50DownloadName("My Bank.cam50prog") !== "My_Bank.cam50prog") {
    throw new Error(`cambridge50DownloadName kept spaces: ${cambridge50DownloadName("My Bank.cam50prog")}`);
  }
  if (cambridge50DownloadName("") !== "cambridge50-bank.cam50prog") throw new Error("cambridge50DownloadName fallback.");
  if (cambridge50SlotLabel(0) !== "A1" || cambridge50SlotLabel(4) !== "B1" || cambridge50SlotLabel(7) !== "B4") {
    throw new Error("Cambridge50 slot labels.");
  }
  if (cambridge50SlotLabel(8) !== "Extra 9") throw new Error("Extra slot label.");
}

function assertErrorPaths() {
  const good = writeCambridge50({ programs: [blankCambridge50Program()] });
  const magic = new Uint8Array(good);
  magic[0] = 0;
  assertCambridge50Error("bad magic", () => parseCambridge50(magic), "CAMBRG50PROG");
  assertCambridge50Error("short file", () => parseCambridge50(good.subarray(0, 20)), "too small");
  const odd = new Uint8Array(good.length + 1);
  odd.set(good);
  assertCambridge50Error("odd body", () => parseCambridge50(odd), "30-byte");
  assertCambridge50Error("empty bank", () => writeCambridge50({ programs: [] }), "at least one");
  assertCambridge50Error(
    "short params",
    () => writeCambridge50({ programs: [{ name: "", params: [1, 2, 3] }] }),
    "14 parameters",
  );
  assertCambridge50Error(
    "bad param",
    () => writeCambridge50({ programs: [{ name: "", params: [...CAMBRIDGE50_BLANK_PARAMS.slice(0, 13), 300] }] }),
    "0–255",
  );
}

function assertFamilyDetect() {
  const cam = writeCambridge50({ programs: [blankCambridge50Program()] });
  const vx = writeVx50({ programs: [blankVx50Program()] });
  const vt = writeVtx({ programs: [blankProgram()] });
  if (!isCambridge50Bank(cam) || isCambridge50Bank(vx) || isCambridge50Bank(vt)) {
    throw new Error("Cambridge50 detect.");
  }
  let rejected = false;
  try {
    parseCambridge50(vx);
  } catch (caught) {
    rejected = caught instanceof Cambridge50Error;
  }
  if (!rejected) throw new Error("parseCambridge50 accepted a VX50 bank.");
  rejected = false;
  try {
    parseCambridge50(vt);
  } catch (caught) {
    rejected = caught instanceof Cambridge50Error;
  }
  if (!rejected) throw new Error("parseCambridge50 accepted a VT bank.");
  rejected = false;
  try {
    parseVx50(cam);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVx50 accepted a Cambridge50 bank.");
  rejected = false;
  try {
    parseVtx(cam);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("parseVtx accepted a Cambridge50 bank.");
  if (CAMBRIDGE50_RECORD_LEN !== 30) throw new Error("Record length.");
}

function assertCambridge50Error(label: string, run: () => void, fragment: string) {
  try {
    run();
  } catch (caught) {
    if (caught instanceof Cambridge50Error && caught.message.includes(fragment)) return;
    throw new Error(`${label}: ${caught instanceof Error ? caught.message : String(caught)}`);
  }
  throw new Error(`${label} did not throw.`);
}
