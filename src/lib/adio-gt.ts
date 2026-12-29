export const ADIO_GT_MAGIC = "AGTPROG1000 ";
export const ADIO_GT_HEADER_LEN = 32;
export const ADIO_GT_NAME_LEN = 16;
export const ADIO_GT_PARAM_LEN = 46;
export const ADIO_GT_RECORD_LEN = ADIO_GT_NAME_LEN + ADIO_GT_PARAM_LEN;

export type AdioGtProgram = {
  name: string;
  params: number[];
};

export type AdioGtBank = {
  programs: AdioGtProgram[];
  /** Bytes 12–31 of the file. Omitted on a bank created in the editor. */
  headerPad?: number[];
};

export class AdioGtError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdioGtError";
  }
}

/**
 * Blank USER PROGRAM slot written by Tone Room 1.4.0 with no amp connected.
 * VOX AC30TB, gain through bass and volume at 5.0, tone 5.5, resonance 9.0,
 * bright cap on, noise reduction off, both effects off. FX1 stays Stereo Chorus
 * and FX2 stays Analog Delay at 320 ms.
 */
export const ADIO_GT_BLANK_PARAMS: readonly number[] = [
  0, 0, 7, 50, 50, 50, 50, 50, 55, 90, 1, 0, 0, 0, 0, 4, 25, 90, 50, 0, 0, 0, 0, 1, 64, 1, 59, 50,
  22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
];

export const ADIO_GT_PARAM = {
  nr: 0,
  enable: 1,
  amp: 2,
  gain: 3,
  treble: 4,
  middle: 5,
  bass: 6,
  volume: 7,
  tone: 8,
  resonance: 9,
  bright: 10,
  lowCut: 11,
  midBoost: 12,
  fx1Type: 15,
  fx1Speed: 16,
  fx1Depth: 17,
  fx1Knob3: 18,
  fx1Knob4: 19,
  fx1Knob5: 20,
  fx2Type: 23,
  fx2Time: 24,
  fx2Feedback: 26,
  fx2Mix: 27,
  fx2Knob3: 28,
  fx2Knob4: 29,
  fx2Knob5: 30,
} as const;

export const ADIO_GT_FX1_ON = 2;
export const ADIO_GT_FX2_ON = 4;

export type AdioGtAmp = {
  id: number;
  name: string;
};

/** Tone Room order for the Adio GT and Adio Air GT. FLAT stores 38. */
export const ADIO_GT_AMPS: AdioGtAmp[] = [
  { id: 0, name: "Deluxe CL Vibrato" },
  { id: 1, name: "Deluxe CL Normal" },
  { id: 2, name: "Tweed 4x10 Bright" },
  { id: 3, name: "Tweed 4x10 Normal" },
  { id: 4, name: "Boutique CL" },
  { id: 5, name: "Boutique OD" },
  { id: 6, name: "VOX AC30" },
  { id: 7, name: "VOX AC30TB" },
  { id: 8, name: "Brit 1959 Treble" },
  { id: 9, name: "Brit 1959 Normal" },
  { id: 10, name: "Brit 800" },
  { id: 11, name: "Brit VM" },
  { id: 12, name: "SL-OD" },
  { id: 13, name: "Double Rec" },
  { id: 14, name: "Cali Elation" },
  { id: 15, name: "Erupt III CH2" },
  { id: 16, name: "Erupt III CH3" },
  { id: 17, name: "Boutique Metal" },
  { id: 18, name: "Brit Verb" },
  { id: 19, name: "Original Clean" },
  { id: 20, name: "Texas Lead" },
  { id: 21, name: "Acoustic Simulator" },
  { id: 38, name: "FLAT" },
];

export type AdioGtEffect = {
  id: number;
  name: string;
};

/** FX1 type ids start at 3. Off is the enable bit, not a type id. */
export const ADIO_GT_FX1: AdioGtEffect[] = [
  { id: 3, name: "CE Chorus" },
  { id: 4, name: "Stereo Chorus" },
  { id: 5, name: "Black Flanger" },
  { id: 6, name: "Stereo Flanger" },
  { id: 7, name: "Org Phaser 1" },
  { id: 8, name: "Org Phaser 2" },
  { id: 9, name: "Small Phase" },
  { id: 10, name: "Duo Phase Free" },
  { id: 11, name: "Duo Phase Sync" },
  { id: 12, name: "Twin Trem" },
  { id: 13, name: "Harmonic Trem" },
];

export const ADIO_GT_FX2: AdioGtEffect[] = [
  { id: 0, name: "Tape" },
  { id: 1, name: "Analog Delay" },
  { id: 2, name: "Wide Delay" },
  { id: 3, name: "Cross Delay" },
  { id: 4, name: "Room" },
  { id: 5, name: "Hall" },
  { id: 6, name: "Spring" },
  { id: 7, name: "Plate" },
];

export const ADIO_GT_DELAY_TIME_MIN = 30;
export const ADIO_GT_DELAY_TIME_MAX = 1000;

/** FX1 speed is one byte, 0–100. Tone Room shows a nonlinear Hz value. */
export const ADIO_GT_SPEED_HZ: readonly number[] = [
  0.1, 0.105, 0.11, 0.115, 0.12, 0.125, 0.13, 0.135, 0.14, 0.145, 0.15, 0.16, 0.17, 0.18, 0.19,
  0.2, 0.21, 0.22, 0.23, 0.24, 0.25, 0.26, 0.27, 0.28, 0.29, 0.3, 0.32, 0.34, 0.36, 0.38, 0.4, 0.42,
  0.44, 0.46, 0.48, 0.5, 0.52, 0.54, 0.56, 0.58, 0.6, 0.64, 0.68, 0.72, 0.76, 0.8, 0.84, 0.88, 0.92,
  0.96, 1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.45, 1.5, 1.6, 1.7, 1.8, 1.9, 2, 2.1, 2.2,
  2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 3, 3.2, 3.4, 3.6, 3.8, 4, 4.2, 4.4, 4.6, 4.8, 5, 5.2, 5.4, 5.6,
  5.8, 6, 6.4, 6.8, 7.2, 7.6, 8, 8.4, 8.8, 9.2, 9.6, 10,
];

export function adioGtAmpById(id: number): AdioGtAmp {
  return ADIO_GT_AMPS.find((amp) => amp.id === id) ?? { id, name: `Amp ${id}` };
}

export function adioGtEffectById(list: readonly AdioGtEffect[], id: number): AdioGtEffect {
  return list.find((effect) => effect.id === id) ?? { id, name: `Type ${id}` };
}

export function adioGtToneLabel(ampId: number): string {
  if (ampId === 21) return "Body";
  if (ampId === 38) return "Tone";
  return "Tone / Presence";
}

export function adioGtFx1Knobs(typeId: number): { index: number; label: string; min?: number; max?: number }[] {
  if (typeId === 3 || typeId === 4) {
    return [
      { index: ADIO_GT_PARAM.fx1Speed, label: "Speed", max: 100 },
      { index: ADIO_GT_PARAM.fx1Depth, label: "Depth" },
      { index: ADIO_GT_PARAM.fx1Knob3, label: "Mix" },
    ];
  }
  if (typeId === 9) {
    return [
      { index: ADIO_GT_PARAM.fx1Speed, label: "Speed", max: 100 },
      { index: ADIO_GT_PARAM.fx1Depth, label: "Depth" },
      { index: ADIO_GT_PARAM.fx1Knob3, label: "Resonance" },
      { index: ADIO_GT_PARAM.fx1Knob4, label: "Manual" },
    ];
  }
  if (typeId === 10) {
    return [
      { index: ADIO_GT_PARAM.fx1Speed, label: "Speed", max: 100 },
      { index: ADIO_GT_PARAM.fx1Depth, label: "Depth" },
      { index: ADIO_GT_PARAM.fx1Knob3, label: "Resonance" },
      { index: ADIO_GT_PARAM.fx1Knob4, label: "Serial / Parallel" },
      { index: ADIO_GT_PARAM.fx1Knob5, label: "R Speed", max: 100 },
    ];
  }
  if (typeId === 11) {
    return [
      { index: ADIO_GT_PARAM.fx1Speed, label: "Speed", max: 100 },
      { index: ADIO_GT_PARAM.fx1Depth, label: "Depth" },
      { index: ADIO_GT_PARAM.fx1Knob3, label: "Resonance" },
      { index: ADIO_GT_PARAM.fx1Knob5, label: "Spread" },
    ];
  }
  if (typeId === 12) {
    return [
      { index: ADIO_GT_PARAM.fx1Speed, label: "Speed", min: 50, max: 100 },
      { index: ADIO_GT_PARAM.fx1Depth, label: "Depth" },
      { index: ADIO_GT_PARAM.fx1Knob3, label: "Duty" },
      { index: ADIO_GT_PARAM.fx1Knob4, label: "Spread" },
    ];
  }
  if (typeId === 13) {
    return [
      { index: ADIO_GT_PARAM.fx1Speed, label: "Speed", min: 50, max: 100 },
      { index: ADIO_GT_PARAM.fx1Depth, label: "Depth" },
    ];
  }
  return [
    { index: ADIO_GT_PARAM.fx1Speed, label: "Speed", max: 100 },
    { index: ADIO_GT_PARAM.fx1Depth, label: "Depth" },
    { index: ADIO_GT_PARAM.fx1Knob3, label: "Resonance" },
    { index: ADIO_GT_PARAM.fx1Knob4, label: "Manual" },
  ];
}

export function adioGtFx2IsReverb(typeId: number): boolean {
  return typeId >= 4;
}

export function adioGtTimeRange(typeId: number): { min: number; max: number } {
  if (typeId === 4) return { min: 130, max: 1200 };
  if (typeId === 5) return { min: 320, max: 2500 };
  if (typeId === 6) return { min: 460, max: 2000 };
  if (typeId === 7) return { min: 250, max: 2000 };
  return { min: ADIO_GT_DELAY_TIME_MIN, max: ADIO_GT_DELAY_TIME_MAX };
}

export function adioGtSpeedHz(step: number): number {
  const index = Math.max(0, Math.min(100, Math.round(step)));
  return ADIO_GT_SPEED_HZ[index] ?? 0.1;
}

export function blankAdioGtProgram(name = ""): AdioGtProgram {
  return { name, params: [...ADIO_GT_BLANK_PARAMS] };
}

export function cloneAdioGtProgram(program: AdioGtProgram): AdioGtProgram {
  return { name: program.name, params: [...program.params] };
}

export function isAdioGtBank(data: Uint8Array): boolean {
  return ascii(data.subarray(0, ADIO_GT_MAGIC.length)) === ADIO_GT_MAGIC;
}

export function parseAdioGt(data: Uint8Array): AdioGtBank {
  if (data.length < ADIO_GT_HEADER_LEN + ADIO_GT_RECORD_LEN) {
    throw new AdioGtError("This file is too small to be an Adio GT program bank.");
  }
  if (!isAdioGtBank(data)) {
    throw new AdioGtError("This file does not start with an AGTPROG1000 header.");
  }
  const body = data.length - ADIO_GT_HEADER_LEN;
  if (body % ADIO_GT_RECORD_LEN !== 0) {
    throw new AdioGtError("The program data is not a whole number of 62-byte programs.");
  }
  const programs: AdioGtProgram[] = [];
  for (let offset = ADIO_GT_HEADER_LEN; offset < data.length; offset += ADIO_GT_RECORD_LEN) {
    const nameBytes = data.subarray(offset, offset + ADIO_GT_NAME_LEN);
    const params = Array.from(data.subarray(offset + ADIO_GT_NAME_LEN, offset + ADIO_GT_RECORD_LEN));
    programs.push({ name: decodeName(nameBytes), params });
  }
  return { programs, headerPad: Array.from(data.subarray(ADIO_GT_MAGIC.length, ADIO_GT_HEADER_LEN)) };
}

export function writeAdioGt(bank: AdioGtBank): Uint8Array {
  if (bank.programs.length === 0) {
    throw new AdioGtError("A bank needs at least one program.");
  }
  const out = new Uint8Array(ADIO_GT_HEADER_LEN + bank.programs.length * ADIO_GT_RECORD_LEN);
  for (let i = 0; i < ADIO_GT_MAGIC.length; i++) out[i] = ADIO_GT_MAGIC.charCodeAt(i);
  writeHeaderPad(out, bank.headerPad);
  bank.programs.forEach((program, index) => {
    const offset = ADIO_GT_HEADER_LEN + index * ADIO_GT_RECORD_LEN;
    out.set(encodeName(program.name), offset);
    if (program.params.length !== ADIO_GT_PARAM_LEN) {
      throw new AdioGtError(`Program ${index + 1} does not have ${ADIO_GT_PARAM_LEN} parameters.`);
    }
    program.params.forEach((value, paramIndex) => {
      if (!Number.isInteger(value) || value < 0 || value > 255) {
        throw new AdioGtError(`Program ${index + 1} parameter ${paramIndex} is outside 0–255.`);
      }
      out[offset + ADIO_GT_NAME_LEN + paramIndex] = value;
    });
  });
  return out;
}

export function adioGtBytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export function setAdioGtParam(program: AdioGtProgram, index: number, value: number): AdioGtProgram {
  const params = [...program.params];
  params[index] = clampByte(value);
  return { ...program, params };
}

export function readAdioGtPair(params: readonly number[], index: number): number {
  return (params[index] ?? 0) + ((params[index + 1] ?? 0) << 8);
}

export function writeAdioGtPair(params: readonly number[], index: number, value: number): number[] {
  const next = [...params];
  const clamped = Math.max(0, Math.min(0xffff, Math.round(value)));
  next[index] = clamped & 0xff;
  next[index + 1] = (clamped >> 8) & 0xff;
  return next;
}

export function setAdioGtEnable(program: AdioGtProgram, fx1: boolean, fx2: boolean): AdioGtProgram {
  const enable = (fx1 ? ADIO_GT_FX1_ON : 0) | (fx2 ? ADIO_GT_FX2_ON : 0);
  return setAdioGtParam(program, ADIO_GT_PARAM.enable, enable);
}

export function setAdioGtFx1Type(program: AdioGtProgram, typeId: number): AdioGtProgram {
  const next = setAdioGtParam(program, ADIO_GT_PARAM.fx1Type, typeId);
  if ((typeId === 12 || typeId === 13) && (next.params[ADIO_GT_PARAM.fx1Speed] ?? 0) < 50) {
    return setAdioGtParam(next, ADIO_GT_PARAM.fx1Speed, 50);
  }
  return next;
}

export function setAdioGtFx2Type(program: AdioGtProgram, typeId: number): AdioGtProgram {
  const params = [...program.params];
  params[ADIO_GT_PARAM.fx2Type] = clampByte(typeId);
  const range = adioGtTimeRange(typeId);
  const time = readAdioGtPair(params, ADIO_GT_PARAM.fx2Time);
  const clamped = Math.max(range.min, Math.min(range.max, time));
  return { ...program, params: writeAdioGtPair(params, ADIO_GT_PARAM.fx2Time, clamped) };
}

export function setAdioGtTime(program: AdioGtProgram, time: number): AdioGtProgram {
  const range = adioGtTimeRange(program.params[ADIO_GT_PARAM.fx2Type] ?? 1);
  const clamped = Math.max(range.min, Math.min(range.max, Math.round(time)));
  return { ...program, params: writeAdioGtPair(program.params, ADIO_GT_PARAM.fx2Time, clamped) };
}

export function describeAdioGtProgram(program: AdioGtProgram): string {
  const amp = adioGtAmpById(program.params[ADIO_GT_PARAM.amp] ?? 0);
  const fx1 = adioGtEffectById(ADIO_GT_FX1, program.params[ADIO_GT_PARAM.fx1Type] ?? 4);
  const fx2 = adioGtEffectById(ADIO_GT_FX2, program.params[ADIO_GT_PARAM.fx2Type] ?? 1);
  const enable = program.params[ADIO_GT_PARAM.enable] ?? 0;
  const parts = [
    amp.name,
    `gain ${((program.params[ADIO_GT_PARAM.gain] ?? 0) / 10).toFixed(1)}`,
    `treble ${((program.params[ADIO_GT_PARAM.treble] ?? 0) / 10).toFixed(1)}`,
    `middle ${((program.params[ADIO_GT_PARAM.middle] ?? 0) / 10).toFixed(1)}`,
    `bass ${((program.params[ADIO_GT_PARAM.bass] ?? 0) / 10).toFixed(1)}`,
  ];
  if (enable & ADIO_GT_FX1_ON) {
    parts.push(`${fx1.name.toLowerCase()} ${adioGtSpeedHz(program.params[ADIO_GT_PARAM.fx1Speed] ?? 0).toFixed(2)} Hz`);
  }
  if (enable & ADIO_GT_FX2_ON) {
    const mix = ((program.params[ADIO_GT_PARAM.fx2Mix] ?? 0) / 10).toFixed(1);
    const time = readAdioGtPair(program.params, ADIO_GT_PARAM.fx2Time);
    parts.push(`${fx2.name.toLowerCase()} mix ${mix}, ${time} ms`);
  }
  return parts.join(" · ");
}

export function adioGtDownloadName(name: string): string {
  const base = name.replace(/\.agtprog$/i, "").trim() || "adio-gt-bank";
  const safe = base.replace(/[^\w.-]+/g, "_").replace(/^_+|_+$/g, "");
  return `${safe || "adio-gt-bank"}.agtprog`;
}

export function adioGtSlotLabel(index: number): string {
  if (index < 8) {
    const bank = index < 4 ? "A" : "B";
    const channel = (index % 4) + 1;
    return `${bank}${channel}`;
  }
  return `Extra ${index + 1}`;
}

/** Printable ASCII, at most 16 characters, with trailing whitespace removed. */
export function sanitizeAdioGtName(name: string): string {
  return name.replace(/[^\x20-\x7e]/g, "").replace(/\s+$/g, "").slice(0, ADIO_GT_NAME_LEN);
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

const PAD_LEN = ADIO_GT_HEADER_LEN - ADIO_GT_MAGIC.length;

function writeHeaderPad(out: Uint8Array, headerPad: number[] | undefined) {
  if (!headerPad) return;
  if (headerPad.length !== PAD_LEN) {
    throw new AdioGtError("The header pad must be 20 bytes.");
  }
  headerPad.forEach((value, index) => {
    if (!Number.isInteger(value) || value < 0 || value > 255) {
      throw new AdioGtError(`Header pad byte ${index} is outside 0–255.`);
    }
    out[ADIO_GT_MAGIC.length + index] = value;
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
  const bytes = new Uint8Array(ADIO_GT_NAME_LEN);
  bytes.fill(0x20);
  const clean = sanitizeAdioGtName(name);
  for (let i = 0; i < clean.length; i++) bytes[i] = clean.charCodeAt(i);
  return bytes;
}

function ascii(bytes: Uint8Array): string {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return text;
}
