export const CAMBRIDGE50_MAGIC = "CAMBRG50PROG";
export const CAMBRIDGE50_HEADER_LEN = 32;
export const CAMBRIDGE50_NAME_LEN = 16;
export const CAMBRIDGE50_PARAM_LEN = 14;
export const CAMBRIDGE50_RECORD_LEN = CAMBRIDGE50_NAME_LEN + CAMBRIDGE50_PARAM_LEN;

export type Cambridge50Program = {
  name: string;
  params: number[];
};

export type Cambridge50Bank = {
  programs: Cambridge50Program[];
  /** Bytes 12–31 of the file. Omitted on a bank created in the editor. */
  headerPad?: number[];
};

export class Cambridge50Error extends Error {
  constructor(message: string) {
    super(message);
    this.name = "Cambridge50Error";
  }
}

/**
 * Blank USER PROGRAM slot written by Tone Room 1.4.0 with no amp connected.
 * VOX AC30, every 0–10 knob at 5.0 except NR at 1.6, both effects off.
 * Modulation speed stays 0 while the slot has never had modulation on.
 * Delay time stays 40 ms while the delay is off.
 */
export const CAMBRIDGE50_BLANK_PARAMS: readonly number[] = [
  16, 50, 3, 50, 50, 50, 50, 0, 0, 0, 0, 0, 40, 0,
];

export const CAMBRIDGE50_PARAM = {
  nr: 0,
  volume: 1,
  amp: 2,
  gain: 3,
  treble: 4,
  middle: 5,
  bass: 6,
  modType: 7,
  modSpeed: 8,
  delayType: 10,
  mix: 11,
  time: 12,
} as const;

export type Cambridge50Amp = {
  id: number;
  name: string;
};

/** Tone Room order for the Cambridge50, ids 0 through 10. */
export const CAMBRIDGE50_AMPS: Cambridge50Amp[] = [
  { id: 0, name: "Deluxe CL" },
  { id: 1, name: "Boutique CL" },
  { id: 2, name: "Boutique OD" },
  { id: 3, name: "VOX AC30" },
  { id: 4, name: "VOX AC30TB" },
  { id: 5, name: "Brit 1959" },
  { id: 6, name: "Brit 800" },
  { id: 7, name: "Brit VM" },
  { id: 8, name: "SL-OD" },
  { id: 9, name: "Double Rec" },
  { id: 10, name: "LINE" },
];

export type Cambridge50Effect = {
  id: number;
  name: string;
  /** Speed written when this type is selected. */
  defaultSpeed?: number;
  speedMin?: number;
  speedMax?: number;
};

export const CAMBRIDGE50_MODULATION: Cambridge50Effect[] = [
  { id: 0, name: "Off" },
  { id: 1, name: "Chorus", defaultSpeed: 300, speedMin: 300, speedMax: 7000 },
  { id: 2, name: "Flanger", defaultSpeed: 200, speedMin: 100, speedMax: 5000 },
  { id: 3, name: "Org Phase", defaultSpeed: 1000, speedMin: 150, speedMax: 9000 },
  { id: 4, name: "Twin Trem", defaultSpeed: 5000, speedMin: 2500, speedMax: 10000 },
];

export const CAMBRIDGE50_DELAY: Cambridge50Effect[] = [
  { id: 0, name: "Off" },
  { id: 1, name: "A.Delay" },
  { id: 2, name: "Tape Echo" },
  { id: 3, name: "Spring" },
  { id: 4, name: "Hall" },
];

/** Speed Tone Room writes when modulation is turned off after it has been on. */
export const CAMBRIDGE50_MOD_OFF_SPEED = 300;

export const CAMBRIDGE50_TIME_MIN = 40;
export const CAMBRIDGE50_TIME_MAX = 1110;

export function cambridge50AmpById(id: number): Cambridge50Amp {
  return CAMBRIDGE50_AMPS.find((amp) => amp.id === id) ?? { id, name: `Amp ${id}` };
}

export function cambridge50EffectById(
  list: readonly Cambridge50Effect[],
  id: number,
): Cambridge50Effect {
  return list.find((effect) => effect.id === id) ?? { id, name: `Type ${id}` };
}

export function blankCambridge50Program(name = ""): Cambridge50Program {
  return { name, params: [...CAMBRIDGE50_BLANK_PARAMS] };
}

export function cloneCambridge50Program(program: Cambridge50Program): Cambridge50Program {
  return { name: program.name, params: [...program.params] };
}

export function isCambridge50Bank(data: Uint8Array): boolean {
  return ascii(data.subarray(0, CAMBRIDGE50_MAGIC.length)) === CAMBRIDGE50_MAGIC;
}

export function parseCambridge50(data: Uint8Array): Cambridge50Bank {
  if (data.length < CAMBRIDGE50_HEADER_LEN + CAMBRIDGE50_RECORD_LEN) {
    throw new Cambridge50Error("This file is too small to be a Cambridge50 program bank.");
  }
  const magic = ascii(data.subarray(0, CAMBRIDGE50_MAGIC.length));
  if (magic !== CAMBRIDGE50_MAGIC) {
    throw new Cambridge50Error("This file does not start with a CAMBRG50PROG header.");
  }
  const body = data.length - CAMBRIDGE50_HEADER_LEN;
  if (body % CAMBRIDGE50_RECORD_LEN !== 0) {
    throw new Cambridge50Error("The program data is not a whole number of 30-byte programs.");
  }
  const programs: Cambridge50Program[] = [];
  for (let offset = CAMBRIDGE50_HEADER_LEN; offset < data.length; offset += CAMBRIDGE50_RECORD_LEN) {
    const nameBytes = data.subarray(offset, offset + CAMBRIDGE50_NAME_LEN);
    const params = Array.from(data.subarray(offset + CAMBRIDGE50_NAME_LEN, offset + CAMBRIDGE50_RECORD_LEN));
    programs.push({ name: decodeName(nameBytes), params });
  }
  return { programs, headerPad: Array.from(data.subarray(CAMBRIDGE50_MAGIC.length, CAMBRIDGE50_HEADER_LEN)) };
}

export function writeCambridge50(bank: Cambridge50Bank): Uint8Array {
  if (bank.programs.length === 0) {
    throw new Cambridge50Error("A bank needs at least one program.");
  }
  const out = new Uint8Array(CAMBRIDGE50_HEADER_LEN + bank.programs.length * CAMBRIDGE50_RECORD_LEN);
  for (let i = 0; i < CAMBRIDGE50_MAGIC.length; i++) out[i] = CAMBRIDGE50_MAGIC.charCodeAt(i);
  writeHeaderPad(out, bank.headerPad);
  bank.programs.forEach((program, index) => {
    const offset = CAMBRIDGE50_HEADER_LEN + index * CAMBRIDGE50_RECORD_LEN;
    out.set(encodeName(program.name), offset);
    if (program.params.length !== CAMBRIDGE50_PARAM_LEN) {
      throw new Cambridge50Error(`Program ${index + 1} does not have ${CAMBRIDGE50_PARAM_LEN} parameters.`);
    }
    program.params.forEach((value, paramIndex) => {
      if (!Number.isInteger(value) || value < 0 || value > 255) {
        throw new Cambridge50Error(`Program ${index + 1} parameter ${paramIndex} is outside 0–255.`);
      }
      out[offset + CAMBRIDGE50_NAME_LEN + paramIndex] = value;
    });
  });
  return out;
}

export function cambridge50BytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export function setCambridge50Param(
  program: Cambridge50Program,
  index: number,
  value: number,
): Cambridge50Program {
  const params = [...program.params];
  params[index] = clampByte(value);
  return { ...program, params };
}

export function readCambridge50Pair(params: readonly number[], index: number): number {
  return (params[index] ?? 0) + ((params[index + 1] ?? 0) << 8);
}

export function writeCambridge50Pair(params: readonly number[], index: number, value: number): number[] {
  const next = [...params];
  const clamped = Math.max(0, Math.min(0xffff, Math.round(value)));
  next[index] = clamped & 0xff;
  next[index + 1] = (clamped >> 8) & 0xff;
  return next;
}

export function setCambridge50Modulation(program: Cambridge50Program, typeId: number): Cambridge50Program {
  const type = Math.max(0, Math.min(4, Math.round(typeId)));
  let params = [...program.params];
  const previous = params[CAMBRIDGE50_PARAM.modType] ?? 0;
  params[CAMBRIDGE50_PARAM.modType] = type;
  const effect = cambridge50EffectById(CAMBRIDGE50_MODULATION, type);
  if (type === 0) {
    if (previous !== 0) {
      params = writeCambridge50Pair(params, CAMBRIDGE50_PARAM.modSpeed, CAMBRIDGE50_MOD_OFF_SPEED);
    }
  } else if (effect.defaultSpeed != null) {
    params = writeCambridge50Pair(params, CAMBRIDGE50_PARAM.modSpeed, effect.defaultSpeed);
  }
  return { ...program, params };
}

export function setCambridge50Delay(program: Cambridge50Program, typeId: number): Cambridge50Program {
  const params = [...program.params];
  params[CAMBRIDGE50_PARAM.delayType] = Math.max(0, Math.min(4, Math.round(typeId)));
  return { ...program, params };
}

export function describeCambridge50Program(program: Cambridge50Program): string {
  const amp = cambridge50AmpById(program.params[CAMBRIDGE50_PARAM.amp] ?? 0);
  const mod = cambridge50EffectById(CAMBRIDGE50_MODULATION, program.params[CAMBRIDGE50_PARAM.modType] ?? 0);
  const delay = cambridge50EffectById(CAMBRIDGE50_DELAY, program.params[CAMBRIDGE50_PARAM.delayType] ?? 0);
  const parts = [
    amp.name,
    `gain ${((program.params[CAMBRIDGE50_PARAM.gain] ?? 0) / 10).toFixed(1)}`,
    `treble ${((program.params[CAMBRIDGE50_PARAM.treble] ?? 0) / 10).toFixed(1)}`,
    `middle ${((program.params[CAMBRIDGE50_PARAM.middle] ?? 0) / 10).toFixed(1)}`,
    `bass ${((program.params[CAMBRIDGE50_PARAM.bass] ?? 0) / 10).toFixed(1)}`,
  ];
  if (mod.id !== 0) {
    const hz = readCambridge50Pair(program.params, CAMBRIDGE50_PARAM.modSpeed) / 1000;
    parts.push(`${mod.name.toLowerCase()} ${hz.toFixed(3)} Hz`);
  }
  if (delay.id !== 0) {
    const mix = ((program.params[CAMBRIDGE50_PARAM.mix] ?? 0) / 10).toFixed(1);
    const time = readCambridge50Pair(program.params, CAMBRIDGE50_PARAM.time);
    parts.push(`${delay.name.toLowerCase()} mix ${mix}, ${time} ms`);
  }
  return parts.join(" · ");
}

export function cambridge50DownloadName(name: string): string {
  const base = name.replace(/\.cam50prog$/i, "").trim() || "cambridge50-bank";
  const safe = base.replace(/[^\w.-]+/g, "_").replace(/^_+|_+$/g, "");
  return `${safe || "cambridge50-bank"}.cam50prog`;
}

export function cambridge50SlotLabel(index: number): string {
  if (index < 8) {
    const bank = index < 4 ? "A" : "B";
    const channel = (index % 4) + 1;
    return `${bank}${channel}`;
  }
  return `Extra ${index + 1}`;
}

/** Printable ASCII, at most 16 characters, with trailing whitespace removed. */
export function sanitizeCambridge50Name(name: string): string {
  return name.replace(/[^\x20-\x7e]/g, "").replace(/\s+$/g, "").slice(0, CAMBRIDGE50_NAME_LEN);
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

const PAD_LEN = CAMBRIDGE50_HEADER_LEN - CAMBRIDGE50_MAGIC.length;

function writeHeaderPad(out: Uint8Array, headerPad: number[] | undefined) {
  if (!headerPad) return;
  if (headerPad.length !== PAD_LEN) {
    throw new Cambridge50Error("The header pad must be 20 bytes.");
  }
  headerPad.forEach((value, index) => {
    if (!Number.isInteger(value) || value < 0 || value > 255) {
      throw new Cambridge50Error(`Header pad byte ${index} is outside 0–255.`);
    }
    out[CAMBRIDGE50_MAGIC.length + index] = value;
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
  const bytes = new Uint8Array(CAMBRIDGE50_NAME_LEN);
  bytes.fill(0x20);
  const clean = sanitizeCambridge50Name(name);
  for (let i = 0; i < clean.length; i++) bytes[i] = clean.charCodeAt(i);
  return bytes;
}

function ascii(bytes: Uint8Array): string {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return text;
}
