export const VX50_MAGIC = "VX50GTVPROG ";
export const VX50_HEADER_LEN = 32;
export const VX50_NAME_LEN = 16;
export const VX50_PARAM_LEN = 14;
export const VX50_RECORD_LEN = VX50_NAME_LEN + VX50_PARAM_LEN;

export type Vx50Program = {
  name: string;
  params: number[];
};

export type Vx50Bank = {
  programs: Vx50Program[];
  /** Bytes 12–31 of the file. Omitted on a bank created in the editor. */
  headerPad?: number[];
};

export class Vx50Error extends Error {
  constructor(message: string) {
    super(message);
    this.name = "Vx50Error";
  }
}

/**
 * Blank USER PROGRAM slot written by Tone Room 1.4.0 with no amp connected.
 * VOX AC30, every 0–10 knob at 5.0 except NR at 1.6, both effects off.
 * Delay time stays 40 ms while the delay is off.
 */
export const VX50_BLANK_PARAMS: readonly number[] = [
  16, 50, 3, 50, 50, 50, 50, 0, 0, 0, 0, 0, 40, 0,
];

export const VX50_PARAM = {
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

export type Vx50Amp = {
  id: number;
  name: string;
};

/** Tone Room order for the VX50 GTV, ids 0 through 10. */
export const VX50_AMPS: Vx50Amp[] = [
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

export type Vx50Effect = {
  id: number;
  name: string;
  /** Speed written when this type is selected from off. */
  defaultSpeed?: number;
};

export const VX50_MODULATION: Vx50Effect[] = [
  { id: 0, name: "Off" },
  { id: 1, name: "Chorus", defaultSpeed: 300 },
  { id: 2, name: "Flanger", defaultSpeed: 200 },
  { id: 3, name: "Org Phase", defaultSpeed: 1000 },
  { id: 4, name: "Twin Trem", defaultSpeed: 5000 },
];

export const VX50_DELAY: Vx50Effect[] = [
  { id: 0, name: "Off" },
  { id: 1, name: "A.Delay" },
  { id: 2, name: "Tape Echo" },
  { id: 3, name: "Spring" },
  { id: 4, name: "Hall" },
];

/** Spring time reached 40 ms and 1110 ms. Mix is the 0–10 knob, stored times ten. */
export const VX50_TIME_MIN = 40;
export const VX50_TIME_MAX = 1110;

export function vx50AmpById(id: number): Vx50Amp {
  return VX50_AMPS.find((amp) => amp.id === id) ?? { id, name: `Amp ${id}` };
}

export function vx50EffectById(list: readonly Vx50Effect[], id: number): Vx50Effect {
  return list.find((effect) => effect.id === id) ?? { id, name: `Type ${id}` };
}

export function blankVx50Program(name = ""): Vx50Program {
  return { name, params: [...VX50_BLANK_PARAMS] };
}

export function cloneVx50Program(program: Vx50Program): Vx50Program {
  return { name: program.name, params: [...program.params] };
}

export function parseVx50(data: Uint8Array): Vx50Bank {
  if (data.length < VX50_HEADER_LEN + VX50_RECORD_LEN) {
    throw new Vx50Error("This file is too small to be a VX50 GTV program bank.");
  }
  const magic = ascii(data.subarray(0, VX50_MAGIC.length));
  if (magic !== VX50_MAGIC) {
    throw new Vx50Error("This file does not start with a VX50GTVPROG header.");
  }
  const body = data.length - VX50_HEADER_LEN;
  if (body % VX50_RECORD_LEN !== 0) {
    throw new Vx50Error("The program data is not a whole number of 30-byte programs.");
  }
  const programs: Vx50Program[] = [];
  for (let offset = VX50_HEADER_LEN; offset < data.length; offset += VX50_RECORD_LEN) {
    const nameBytes = data.subarray(offset, offset + VX50_NAME_LEN);
    const params = Array.from(data.subarray(offset + VX50_NAME_LEN, offset + VX50_RECORD_LEN));
    programs.push({ name: decodeName(nameBytes), params });
  }
  return { programs, headerPad: Array.from(data.subarray(VX50_MAGIC.length, VX50_HEADER_LEN)) };
}

export function writeVx50(bank: Vx50Bank): Uint8Array {
  if (bank.programs.length === 0) {
    throw new Vx50Error("A bank needs at least one program.");
  }
  const out = new Uint8Array(VX50_HEADER_LEN + bank.programs.length * VX50_RECORD_LEN);
  for (let i = 0; i < VX50_MAGIC.length; i++) out[i] = VX50_MAGIC.charCodeAt(i);
  writeHeaderPad(out, bank.headerPad);
  bank.programs.forEach((program, index) => {
    const offset = VX50_HEADER_LEN + index * VX50_RECORD_LEN;
    out.set(encodeName(program.name), offset);
    if (program.params.length !== VX50_PARAM_LEN) {
      throw new Vx50Error(`Program ${index + 1} does not have ${VX50_PARAM_LEN} parameters.`);
    }
    program.params.forEach((value, paramIndex) => {
      if (!Number.isInteger(value) || value < 0 || value > 255) {
        throw new Vx50Error(`Program ${index + 1} parameter ${paramIndex} is outside 0–255.`);
      }
      out[offset + VX50_NAME_LEN + paramIndex] = value;
    });
  });
  return out;
}

export function vx50BytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export function setVx50Param(program: Vx50Program, index: number, value: number): Vx50Program {
  const params = [...program.params];
  params[index] = clampByte(value);
  return { ...program, params };
}

export function readVx50Pair(params: readonly number[], index: number): number {
  return (params[index] ?? 0) + ((params[index + 1] ?? 0) << 8);
}

export function writeVx50Pair(params: readonly number[], index: number, value: number): number[] {
  const next = [...params];
  const clamped = Math.max(0, Math.min(0xffff, Math.round(value)));
  next[index] = clamped & 0xff;
  next[index + 1] = (clamped >> 8) & 0xff;
  return next;
}

export function setVx50Modulation(program: Vx50Program, typeId: number): Vx50Program {
  const type = Math.max(0, Math.min(4, Math.round(typeId)));
  let params = [...program.params];
  const previous = params[VX50_PARAM.modType] ?? 0;
  params[VX50_PARAM.modType] = type;
  const effect = vx50EffectById(VX50_MODULATION, type);
  if (type === 0) {
    params = writeVx50Pair(params, VX50_PARAM.modSpeed, 0);
  } else if (previous === 0 && effect.defaultSpeed != null) {
    params = writeVx50Pair(params, VX50_PARAM.modSpeed, effect.defaultSpeed);
  }
  return { ...program, params };
}

export function setVx50Delay(program: Vx50Program, typeId: number): Vx50Program {
  const params = [...program.params];
  params[VX50_PARAM.delayType] = Math.max(0, Math.min(4, Math.round(typeId)));
  return { ...program, params };
}

export function describeVx50Program(program: Vx50Program): string {
  const amp = vx50AmpById(program.params[VX50_PARAM.amp] ?? 0);
  const mod = vx50EffectById(VX50_MODULATION, program.params[VX50_PARAM.modType] ?? 0);
  const delay = vx50EffectById(VX50_DELAY, program.params[VX50_PARAM.delayType] ?? 0);
  const parts = [
    amp.name,
    `gain ${((program.params[VX50_PARAM.gain] ?? 0) / 10).toFixed(1)}`,
    `treble ${((program.params[VX50_PARAM.treble] ?? 0) / 10).toFixed(1)}`,
    `middle ${((program.params[VX50_PARAM.middle] ?? 0) / 10).toFixed(1)}`,
    `bass ${((program.params[VX50_PARAM.bass] ?? 0) / 10).toFixed(1)}`,
  ];
  if (mod.id !== 0) {
    const hz = readVx50Pair(program.params, VX50_PARAM.modSpeed) / 1000;
    parts.push(`${mod.name.toLowerCase()} ${hz.toFixed(3)} Hz`);
  }
  if (delay.id !== 0) {
    const mix = ((program.params[VX50_PARAM.mix] ?? 0) / 10).toFixed(1);
    const time = readVx50Pair(program.params, VX50_PARAM.time);
    parts.push(`${delay.name.toLowerCase()} mix ${mix}, ${time} ms`);
  }
  return parts.join(" · ");
}

export function vx50DownloadName(name: string): string {
  const base = name.replace(/\.vx50gtvprog$/i, "").trim() || "vx50-bank";
  const safe = base.replace(/[^\w.-]+/g, "_").replace(/^_+|_+$/g, "");
  return `${safe || "vx50-bank"}.vx50gtvprog`;
}

export function vx50SlotLabel(index: number): string {
  if (index < 8) {
    const bank = index < 4 ? "A" : "B";
    const channel = (index % 4) + 1;
    return `${bank}${channel}`;
  }
  return `Extra ${index + 1}`;
}

/** Printable ASCII, at most 16 characters, with trailing whitespace removed. */
export function sanitizeVx50Name(name: string): string {
  return name.replace(/[^\x20-\x7e]/g, "").replace(/\s+$/g, "").slice(0, VX50_NAME_LEN);
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

const PAD_LEN = VX50_HEADER_LEN - VX50_MAGIC.length;

function writeHeaderPad(out: Uint8Array, headerPad: number[] | undefined) {
  if (!headerPad) return;
  if (headerPad.length !== PAD_LEN) {
    throw new Vx50Error("The header pad must be 20 bytes.");
  }
  headerPad.forEach((value, index) => {
    if (!Number.isInteger(value) || value < 0 || value > 255) {
      throw new Vx50Error(`Header pad byte ${index} is outside 0–255.`);
    }
    out[VX50_MAGIC.length + index] = value;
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
  const bytes = new Uint8Array(VX50_NAME_LEN);
  bytes.fill(0x20);
  const clean = sanitizeVx50Name(name);
  for (let i = 0; i < clean.length; i++) bytes[i] = clean.charCodeAt(i);
  return bytes;
}

function ascii(bytes: Uint8Array): string {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return text;
}

export function bankFamily(data: Uint8Array): "vtx" | "vx50" | "vx2" | null {
  const text = ascii(data.subarray(0, 12));
  if (text === "VTXPROG1000 ") return "vtx";
  if (text === VX50_MAGIC) return "vx50";
  if (text === "VX2PROG1000 ") return "vx2";
  return null;
}
