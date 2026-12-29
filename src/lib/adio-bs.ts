export const ADIO_BS_MAGIC = "ABSPROG1000 ";
export const ADIO_BS_HEADER_LEN = 32;
export const ADIO_BS_NAME_LEN = 16;
export const ADIO_BS_PARAM_LEN = 46;
export const ADIO_BS_RECORD_LEN = ADIO_BS_NAME_LEN + ADIO_BS_PARAM_LEN;

export type AdioBsProgram = {
  name: string;
  params: number[];
};

export type AdioBsBank = {
  programs: AdioBsProgram[];
  /** Bytes 12–31 of the file. Omitted on a bank created in the editor. */
  headerPad?: number[];
};

export class AdioBsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdioBsError";
  }
}

/**
 * Blank USER PROGRAM written by Tone Room 1.4.0 with no amp connected.
 * CLASSIC NORMAL, knobs at 5.0, classic EQ at 0.0, MID FREQ 320, ULTRA HI off,
 * NR off, both effects off. FX1 stays on STEREO CHORUS and FX2 stays on A.DLY
 * at 320 ms while those effects are off.
 */
export const ADIO_BS_BLANK_PARAMS: readonly number[] = [
  0, 0, 23, 50, 50, 50, 50, 50, 0, 1, 1, 0, 0, 0, 0, 4, 25, 90, 50, 0, 0, 0, 0, 1, 64, 1, 59, 50, 22,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
];

export const ADIO_BS_PARAM = {
  nr: 0,
  enable: 1,
  amp: 2,
  gain: 3,
  treble: 4,
  middle: 5,
  bass: 6,
  volume: 7,
  presence: 8,
  midFreq: 9,
  modelSwitch: 10,
  blend: 11,
  midBoost: 12,
  fx1Type: 15,
  fx1Speed: 16,
  fx1Depth: 17,
  fx1Mix: 18,
  fx1Manual: 19,
  twahPolarity: 20,
  twahLevel: 21,
  fx2Type: 23,
  fx2Time: 24,
  fx2Feedback: 26,
  fx2Mix: 27,
  fx2HighDamp: 28,
  fx2ModSpeed: 29,
  fx2ModDepth: 30,
} as const;

export const ADIO_BS_FX1_ON = 2;
export const ADIO_BS_FX2_ON = 4;

export type AdioBsLayout =
  | "classic"
  | "slap"
  | "rock1"
  | "rock2"
  | "synth"
  | "guitar"
  | "guitar-tone"
  | "guitar-boost"
  | "flat";

export type AdioBsAmp = {
  id: number;
  name: string;
  layout: AdioBsLayout;
};

/** Tone Room order for Adio BS and Adio Air BS, ids 22 through 38. */
export const ADIO_BS_AMPS: AdioBsAmp[] = [
  { id: 22, name: "Classic Bright", layout: "classic" },
  { id: 23, name: "Classic Normal", layout: "classic" },
  { id: 24, name: "Slap", layout: "slap" },
  { id: 25, name: "Rock 1", layout: "rock1" },
  { id: 26, name: "Rock 2", layout: "rock2" },
  { id: 27, name: "Modern", layout: "classic" },
  { id: 28, name: "Deep", layout: "slap" },
  { id: 29, name: "Tight Synth", layout: "synth" },
  { id: 30, name: "Dirty Synth", layout: "synth" },
  { id: 31, name: "Punchy Synth", layout: "synth" },
  { id: 32, name: "Deluxe CL", layout: "guitar" },
  { id: 33, name: "AC30", layout: "guitar-tone" },
  { id: 34, name: "AC30TB", layout: "guitar-tone" },
  { id: 35, name: "Brit 800", layout: "guitar" },
  { id: 36, name: "Double Rec", layout: "guitar-boost" },
  { id: 37, name: "Erupt III CH3", layout: "guitar-boost" },
  { id: 38, name: "Flat", layout: "flat" },
];

export const ADIO_BS_MID_FREQ = [
  { id: 0, hz: 200 },
  { id: 1, hz: 320 },
  { id: 2, hz: 440 },
  { id: 3, hz: 560 },
  { id: 4, hz: 680 },
  { id: 5, hz: 800 },
] as const;

export type AdioBsEffect = {
  id: number;
  name: string;
};

export const ADIO_BS_FX1: AdioBsEffect[] = [
  { id: 0, name: "Comp" },
  { id: 1, name: "T.Wah" },
  { id: 2, name: "Fuzz" },
  { id: 3, name: "CE Chorus" },
  { id: 4, name: "Stereo Chorus" },
  { id: 5, name: "Black Flanger" },
  { id: 6, name: "Stereo Flanger" },
  { id: 7, name: "Org Phaser" },
  { id: 9, name: "Small Phase" },
  { id: 12, name: "Twin Trem" },
  { id: 13, name: "Harmonic Trem" },
];

export type AdioBsFx2 = AdioBsEffect & {
  reverb: boolean;
  defaultTime: number;
  timeMin: number;
  timeMax: number;
};

export const ADIO_BS_FX2: AdioBsFx2[] = [
  { id: 0, name: "Tape", reverb: false, defaultTime: 100, timeMin: 30, timeMax: 1000 },
  { id: 1, name: "A.Dly", reverb: false, defaultTime: 320, timeMin: 30, timeMax: 1000 },
  { id: 2, name: "Wide Dly", reverb: false, defaultTime: 100, timeMin: 30, timeMax: 1000 },
  { id: 3, name: "Cross Delay", reverb: false, defaultTime: 100, timeMin: 30, timeMax: 1000 },
  { id: 4, name: "Room", reverb: true, defaultTime: 1200, timeMin: 130, timeMax: 1200 },
  { id: 5, name: "Hall", reverb: true, defaultTime: 320, timeMin: 320, timeMax: 2500 },
  { id: 6, name: "Spring", reverb: true, defaultTime: 460, timeMin: 460, timeMax: 2000 },
  { id: 7, name: "Plate", reverb: true, defaultTime: 250, timeMin: 250, timeMax: 2000 },
];

export const ADIO_BS_PREDELAY_MAX = 70;

export function adioBsAmpById(id: number): AdioBsAmp {
  return ADIO_BS_AMPS.find((amp) => amp.id === id) ?? { id, name: `Amp ${id}`, layout: "classic" };
}

export function adioBsEffectById(list: readonly AdioBsEffect[], id: number): AdioBsEffect {
  return list.find((effect) => effect.id === id) ?? { id, name: `Type ${id}` };
}

export function adioBsFx2ById(id: number): AdioBsFx2 {
  return (
    ADIO_BS_FX2.find((effect) => effect.id === id) ?? {
      id,
      name: `Type ${id}`,
      reverb: false,
      defaultTime: 320,
      timeMin: 30,
      timeMax: 2500,
    }
  );
}

export function adioBsUsesBipolarEq(layout: AdioBsLayout): boolean {
  return layout === "classic" || layout === "slap" || layout === "rock1" || layout === "flat";
}

export function blankAdioBsProgram(name = ""): AdioBsProgram {
  return { name, params: [...ADIO_BS_BLANK_PARAMS] };
}

export function cloneAdioBsProgram(program: AdioBsProgram): AdioBsProgram {
  return { name: program.name, params: [...program.params] };
}

export function parseAdioBs(data: Uint8Array): AdioBsBank {
  if (data.length < ADIO_BS_HEADER_LEN + ADIO_BS_RECORD_LEN) {
    throw new AdioBsError("This file is too small to be an Adio BS program bank.");
  }
  const magic = ascii(data.subarray(0, ADIO_BS_MAGIC.length));
  if (magic !== ADIO_BS_MAGIC) {
    throw new AdioBsError("This file does not start with an ABSPROG1000 header.");
  }
  const body = data.length - ADIO_BS_HEADER_LEN;
  if (body % ADIO_BS_RECORD_LEN !== 0) {
    throw new AdioBsError("The program data is not a whole number of 62-byte programs.");
  }
  const programs: AdioBsProgram[] = [];
  for (let offset = ADIO_BS_HEADER_LEN; offset < data.length; offset += ADIO_BS_RECORD_LEN) {
    const nameBytes = data.subarray(offset, offset + ADIO_BS_NAME_LEN);
    const params = Array.from(data.subarray(offset + ADIO_BS_NAME_LEN, offset + ADIO_BS_RECORD_LEN));
    programs.push({ name: decodeName(nameBytes), params });
  }
  return { programs, headerPad: Array.from(data.subarray(ADIO_BS_MAGIC.length, ADIO_BS_HEADER_LEN)) };
}

export function writeAdioBs(bank: AdioBsBank): Uint8Array {
  if (bank.programs.length === 0) {
    throw new AdioBsError("A bank needs at least one program.");
  }
  const out = new Uint8Array(ADIO_BS_HEADER_LEN + bank.programs.length * ADIO_BS_RECORD_LEN);
  for (let i = 0; i < ADIO_BS_MAGIC.length; i++) out[i] = ADIO_BS_MAGIC.charCodeAt(i);
  writeHeaderPad(out, bank.headerPad);
  bank.programs.forEach((program, index) => {
    const offset = ADIO_BS_HEADER_LEN + index * ADIO_BS_RECORD_LEN;
    out.set(encodeName(program.name), offset);
    if (program.params.length !== ADIO_BS_PARAM_LEN) {
      throw new AdioBsError(`Program ${index + 1} does not have ${ADIO_BS_PARAM_LEN} parameters.`);
    }
    program.params.forEach((value, paramIndex) => {
      if (!Number.isInteger(value) || value < 0 || value > 255) {
        throw new AdioBsError(`Program ${index + 1} parameter ${paramIndex} is outside 0–255.`);
      }
      out[offset + ADIO_BS_NAME_LEN + paramIndex] = value;
    });
  });
  return out;
}

export function adioBsBytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export function isAdioBsBank(data: Uint8Array): boolean {
  return ascii(data.subarray(0, ADIO_BS_MAGIC.length)) === ADIO_BS_MAGIC;
}

export function setAdioBsParam(program: AdioBsProgram, index: number, value: number): AdioBsProgram {
  const params = [...program.params];
  params[index] = clampByte(value);
  return { ...program, params };
}

export function readAdioBsPair(params: readonly number[], index: number): number {
  return (params[index] ?? 0) + ((params[index + 1] ?? 0) << 8);
}

export function writeAdioBsPair(params: readonly number[], index: number, value: number): number[] {
  const next = [...params];
  const clamped = Math.max(0, Math.min(0xffff, Math.round(value)));
  next[index] = clamped & 0xff;
  next[index + 1] = (clamped >> 8) & 0xff;
  return next;
}

/** Twin Trem and Harmonic Trem speed stops at 50. Other FX1 types reach 0. */
export function setAdioBsFx1Type(program: AdioBsProgram, typeId: number): AdioBsProgram {
  const next = setAdioBsParam(program, ADIO_BS_PARAM.fx1Type, typeId);
  if ((typeId === 12 || typeId === 13) && (next.params[ADIO_BS_PARAM.fx1Speed] ?? 0) < 50) {
    return setAdioBsParam(next, ADIO_BS_PARAM.fx1Speed, 50);
  }
  return next;
}

export function setAdioBsEnable(program: AdioBsProgram, fx1: boolean, fx2: boolean): AdioBsProgram {
  const kept = (program.params[ADIO_BS_PARAM.enable] ?? 0) & ~(ADIO_BS_FX1_ON | ADIO_BS_FX2_ON);
  const enable = kept | (fx1 ? ADIO_BS_FX1_ON : 0) | (fx2 ? ADIO_BS_FX2_ON : 0);
  return setAdioBsParam(program, ADIO_BS_PARAM.enable, enable);
}

export function adioBsFx1On(program: AdioBsProgram): boolean {
  return ((program.params[ADIO_BS_PARAM.enable] ?? 0) & ADIO_BS_FX1_ON) !== 0;
}

export function adioBsFx2On(program: AdioBsProgram): boolean {
  return ((program.params[ADIO_BS_PARAM.enable] ?? 0) & ADIO_BS_FX2_ON) !== 0;
}

/** Selecting an FX2 type writes that type’s default time. Other FX2 bytes stay put. */
export function setAdioBsFx2(program: AdioBsProgram, typeId: number): AdioBsProgram {
  const effect = adioBsFx2ById(typeId);
  const params = writeAdioBsPair(program.params, ADIO_BS_PARAM.fx2Time, effect.defaultTime);
  params[ADIO_BS_PARAM.fx2Type] = clampByte(effect.id);
  return { ...program, params };
}

export function describeAdioBsProgram(program: AdioBsProgram): string {
  const amp = adioBsAmpById(program.params[ADIO_BS_PARAM.amp] ?? 0);
  const fx1 = adioBsEffectById(ADIO_BS_FX1, program.params[ADIO_BS_PARAM.fx1Type] ?? 0);
  const fx2 = adioBsFx2ById(program.params[ADIO_BS_PARAM.fx2Type] ?? 0);
  const parts = [
    amp.name,
    `gain ${((program.params[ADIO_BS_PARAM.gain] ?? 0) / 10).toFixed(1)}`,
    `volume ${((program.params[ADIO_BS_PARAM.volume] ?? 0) / 10).toFixed(1)}`,
  ];
  if (adioBsFx1On(program)) parts.push(fx1.name.toLowerCase());
  if (adioBsFx2On(program)) {
    const time = readAdioBsPair(program.params, ADIO_BS_PARAM.fx2Time);
    parts.push(`${fx2.name.toLowerCase()} ${time} ms`);
  }
  return parts.join(" · ");
}

export function adioBsDownloadName(name: string): string {
  const base = name.replace(/\.absprog$/i, "").trim() || "adio-bs-bank";
  const safe = base.replace(/[^\w.-]+/g, "_").replace(/^_+|_+$/g, "");
  return `${safe || "adio-bs-bank"}.absprog`;
}

export function adioBsSlotLabel(index: number): string {
  if (index < 8) {
    const bank = index < 4 ? "A" : "B";
    const channel = (index % 4) + 1;
    return `${bank}${channel}`;
  }
  return `Extra ${index + 1}`;
}

/** Printable ASCII, at most 16 characters, with trailing whitespace removed. */
export function sanitizeAdioBsName(name: string): string {
  return name.replace(/[^\x20-\x7e]/g, "").replace(/\s+$/g, "").slice(0, ADIO_BS_NAME_LEN);
}

export function formatAdioBsKnob(value: number): string {
  return (value / 10).toFixed(1);
}

/** Classic bass EQ stores 0–100 and Tone Room shows −10.0 through +10.0. */
export function formatAdioBsBipolar(value: number): string {
  return ((value - 50) / 5).toFixed(1);
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

const PAD_LEN = ADIO_BS_HEADER_LEN - ADIO_BS_MAGIC.length;

function writeHeaderPad(out: Uint8Array, headerPad: number[] | undefined) {
  if (!headerPad) return;
  if (headerPad.length !== PAD_LEN) {
    throw new AdioBsError("The header pad must be 20 bytes.");
  }
  headerPad.forEach((value, index) => {
    if (!Number.isInteger(value) || value < 0 || value > 255) {
      throw new AdioBsError(`Header pad byte ${index} is outside 0–255.`);
    }
    out[ADIO_BS_MAGIC.length + index] = value;
  });
}

function decodeName(bytes: Uint8Array): string {
  let text = "";
  for (const byte of bytes) {
    if (byte !== 0) text += String.fromCharCode(byte);
  }
  return text.replace(/\s+$/g, "");
}

function encodeName(name: string): Uint8Array {
  const bytes = new Uint8Array(ADIO_BS_NAME_LEN);
  bytes.fill(0x20);
  const clean = sanitizeAdioBsName(name);
  for (let i = 0; i < clean.length; i++) bytes[i] = clean.charCodeAt(i);
  return bytes;
}

function ascii(bytes: Uint8Array): string {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return text;
}
