export const VX2_MAGIC = "VX2PROG1000 ";
export const VX2_HEADER_LEN = 32;
export const VX2_NAME_LEN = 16;
export const VX2_PARAM_LEN = 14;
export const VX2_RECORD_LEN = VX2_NAME_LEN + VX2_PARAM_LEN;

export type Vx2Program = {
  name: string;
  params: number[];
};

export type Vx2Bank = {
  programs: Vx2Program[];
  /** Bytes 12–31 of the file. Omitted on a bank created in the editor. */
  headerPad?: number[];
};

export class Vx2Error extends Error {
  constructor(message: string) {
    super(message);
    this.name = "Vx2Error";
  }
}

/**
 * Blank USER PROGRAM slot written by Tone Room 1.4.0 with no amp connected.
 * VOX AC30, every 0–10 knob at 5.0 except NR at 1.6, both effects off.
 * Delay time stays 40 ms while the delay is off.
 */
export const VX2_BLANK_PARAMS: readonly number[] = [
  16, 50, 4, 50, 50, 50, 50, 0, 0, 0, 0, 0, 40, 0,
];

export const VX2_PARAM = {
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

export type Vx2Amp = {
  id: number;
  name: string;
};

/** Tone Room order for the VX II, ids 0 through 10. */
export const VX2_AMPS: Vx2Amp[] = [
  { id: 0, name: "Deluxe CL" },
  { id: 1, name: "Tweed 4x10" },
  { id: 2, name: "Boutique CL" },
  { id: 3, name: "Boutique OD" },
  { id: 4, name: "VOX AC30" },
  { id: 5, name: "VOX AC30TB" },
  { id: 6, name: "Brit 1959" },
  { id: 7, name: "Brit 800" },
  { id: 8, name: "Brit VM" },
  { id: 9, name: "SL-OD" },
  { id: 10, name: "Double Rec" },
];

export type Vx2Effect = {
  id: number;
  name: string;
  /** Speed written when this type is selected from off. */
  defaultSpeed?: number;
};

export const VX2_MODULATION: Vx2Effect[] = [
  { id: 0, name: "Off" },
  { id: 1, name: "Chorus", defaultSpeed: 300 },
  { id: 2, name: "Flanger", defaultSpeed: 100 },
  { id: 3, name: "Org Phase", defaultSpeed: 150 },
  { id: 4, name: "Twin Trem", defaultSpeed: 2500 },
];

export const VX2_DELAY: Vx2Effect[] = [
  { id: 0, name: "Off" },
  { id: 1, name: "A.Delay" },
  { id: 2, name: "Tape Echo" },
  { id: 3, name: "Spring" },
  { id: 4, name: "Hall" },
];

/** Spring time reached 40 ms and 1110 ms. Mix is the 0–10 knob, stored times ten. */
export const VX2_TIME_MIN = 40;
export const VX2_TIME_MAX = 1110;

export function vx2AmpById(id: number): Vx2Amp {
  return VX2_AMPS.find((amp) => amp.id === id) ?? { id, name: `Amp ${id}` };
}

export function vx2EffectById(list: readonly Vx2Effect[], id: number): Vx2Effect {
  return list.find((effect) => effect.id === id) ?? { id, name: `Type ${id}` };
}

export function blankVx2Program(name = ""): Vx2Program {
  return { name, params: [...VX2_BLANK_PARAMS] };
}

export function cloneVx2Program(program: Vx2Program): Vx2Program {
  return { name: program.name, params: [...program.params] };
}

export function parseVx2(data: Uint8Array): Vx2Bank {
  if (data.length < VX2_HEADER_LEN + VX2_RECORD_LEN) {
    throw new Vx2Error("This file is too small to be a VX II program bank.");
  }
  const magic = ascii(data.subarray(0, VX2_MAGIC.length));
  if (magic !== VX2_MAGIC) {
    throw new Vx2Error("This file does not start with a VX2PROG1000 header.");
  }
  const body = data.length - VX2_HEADER_LEN;
  if (body % VX2_RECORD_LEN !== 0) {
    throw new Vx2Error("The program data is not a whole number of 30-byte programs.");
  }
  const programs: Vx2Program[] = [];
  for (let offset = VX2_HEADER_LEN; offset < data.length; offset += VX2_RECORD_LEN) {
    const nameBytes = data.subarray(offset, offset + VX2_NAME_LEN);
    const params = Array.from(data.subarray(offset + VX2_NAME_LEN, offset + VX2_RECORD_LEN));
    programs.push({ name: decodeName(nameBytes), params });
  }
  return { programs, headerPad: Array.from(data.subarray(VX2_MAGIC.length, VX2_HEADER_LEN)) };
}

export function writeVx2(bank: Vx2Bank): Uint8Array {
  if (bank.programs.length === 0) {
    throw new Vx2Error("A bank needs at least one program.");
  }
  const out = new Uint8Array(VX2_HEADER_LEN + bank.programs.length * VX2_RECORD_LEN);
  for (let i = 0; i < VX2_MAGIC.length; i++) out[i] = VX2_MAGIC.charCodeAt(i);
  writeHeaderPad(out, bank.headerPad);
  bank.programs.forEach((program, index) => {
    const offset = VX2_HEADER_LEN + index * VX2_RECORD_LEN;
    out.set(encodeName(program.name), offset);
    if (program.params.length !== VX2_PARAM_LEN) {
      throw new Vx2Error(`Program ${index + 1} does not have ${VX2_PARAM_LEN} parameters.`);
    }
    program.params.forEach((value, paramIndex) => {
      if (!Number.isInteger(value) || value < 0 || value > 255) {
        throw new Vx2Error(`Program ${index + 1} parameter ${paramIndex} is outside 0–255.`);
      }
      out[offset + VX2_NAME_LEN + paramIndex] = value;
    });
  });
  return out;
}

export function vx2BytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export function setVx2Param(program: Vx2Program, index: number, value: number): Vx2Program {
  const params = [...program.params];
  params[index] = clampByte(value);
  return { ...program, params };
}

export function readVx2Pair(params: readonly number[], index: number): number {
  return (params[index] ?? 0) + ((params[index + 1] ?? 0) << 8);
}

export function writeVx2Pair(params: readonly number[], index: number, value: number): number[] {
  const next = [...params];
  const clamped = Math.max(0, Math.min(0xffff, Math.round(value)));
  next[index] = clamped & 0xff;
  next[index + 1] = (clamped >> 8) & 0xff;
  return next;
}

export function setVx2Modulation(program: Vx2Program, typeId: number): Vx2Program {
  const type = Math.max(0, Math.min(4, Math.round(typeId)));
  let params = [...program.params];
  const previous = params[VX2_PARAM.modType] ?? 0;
  params[VX2_PARAM.modType] = type;
  const effect = vx2EffectById(VX2_MODULATION, type);
  if (type === 0) {
    params = writeVx2Pair(params, VX2_PARAM.modSpeed, 0);
  } else if (previous === 0 && effect.defaultSpeed != null) {
    params = writeVx2Pair(params, VX2_PARAM.modSpeed, effect.defaultSpeed);
  }
  return { ...program, params };
}

export function setVx2Delay(program: Vx2Program, typeId: number): Vx2Program {
  const params = [...program.params];
  params[VX2_PARAM.delayType] = Math.max(0, Math.min(4, Math.round(typeId)));
  return { ...program, params };
}

export function describeVx2Program(program: Vx2Program): string {
  const amp = vx2AmpById(program.params[VX2_PARAM.amp] ?? 0);
  const mod = vx2EffectById(VX2_MODULATION, program.params[VX2_PARAM.modType] ?? 0);
  const delay = vx2EffectById(VX2_DELAY, program.params[VX2_PARAM.delayType] ?? 0);
  const parts = [
    amp.name,
    `gain ${((program.params[VX2_PARAM.gain] ?? 0) / 10).toFixed(1)}`,
    `treble ${((program.params[VX2_PARAM.treble] ?? 0) / 10).toFixed(1)}`,
    `middle ${((program.params[VX2_PARAM.middle] ?? 0) / 10).toFixed(1)}`,
    `bass ${((program.params[VX2_PARAM.bass] ?? 0) / 10).toFixed(1)}`,
  ];
  if (mod.id !== 0) {
    const hz = readVx2Pair(program.params, VX2_PARAM.modSpeed) / 1000;
    parts.push(`${mod.name.toLowerCase()} ${hz.toFixed(3)} Hz`);
  }
  if (delay.id !== 0) {
    const mix = ((program.params[VX2_PARAM.mix] ?? 0) / 10).toFixed(1);
    const time = readVx2Pair(program.params, VX2_PARAM.time);
    parts.push(`${delay.name.toLowerCase()} mix ${mix}, ${time} ms`);
  }
  return parts.join(" · ");
}

export function vx2DownloadName(name: string): string {
  const base = name.replace(/\.vx2prog$/i, "").trim() || "vx2-bank";
  const safe = base.replace(/[^\w.-]+/g, "_").replace(/^_+|_+$/g, "");
  return `${safe || "vx2-bank"}.vx2prog`;
}

export function vx2SlotLabel(index: number): string {
  if (index < 8) {
    const bank = index < 4 ? "A" : "B";
    const channel = (index % 4) + 1;
    return `${bank}${channel}`;
  }
  return `Extra ${index + 1}`;
}

/** Printable ASCII, at most 16 characters, with trailing whitespace removed. */
export function sanitizeVx2Name(name: string): string {
  return name.replace(/[^\x20-\x7e]/g, "").replace(/\s+$/g, "").slice(0, VX2_NAME_LEN);
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

const PAD_LEN = VX2_HEADER_LEN - VX2_MAGIC.length;

function writeHeaderPad(out: Uint8Array, headerPad: number[] | undefined) {
  if (!headerPad) return;
  if (headerPad.length !== PAD_LEN) {
    throw new Vx2Error("The header pad must be 20 bytes.");
  }
  headerPad.forEach((value, index) => {
    if (!Number.isInteger(value) || value < 0 || value > 255) {
      throw new Vx2Error(`Header pad byte ${index} is outside 0–255.`);
    }
    out[VX2_MAGIC.length + index] = value;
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
  const bytes = new Uint8Array(VX2_NAME_LEN);
  bytes.fill(0x20);
  const clean = sanitizeVx2Name(name);
  for (let i = 0; i < clean.length; i++) bytes[i] = clean.charCodeAt(i);
  return bytes;
}

function ascii(bytes: Uint8Array): string {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return text;
}
