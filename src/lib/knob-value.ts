import { ADIO_GT_SPEED_HZ } from "./adio-gt";
import { clampKnob } from "./vtx";

export type KnobUnit = "knob" | "hz" | "speed-step" | "ms" | "raw" | "bipolar" | "voice" | "serial";

export type KnobParseResult =
  | { ok: true; value: number }
  | { ok: false };

const NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

export function inferKnobUnit(options: {
  min: number;
  max: number;
  shown: string;
}): KnobUnit {
  const shown = options.shown.trim();
  if (shown === "Serial" || shown === "Parallel") return "serial";
  if (shown.endsWith(" Hz")) return options.max === 100 && options.min === 0 ? "speed-step" : "hz";
  if (shown.endsWith(" ms")) return "ms";
  if (options.min === 0 && options.max === 2 && /^[123]$/.test(shown)) return "voice";
  if (options.min === 0 && options.max === 100 && shown.startsWith("-")) return "bipolar";
  if (options.min === 0 && options.max === 100 && shown.includes(".")) return "knob";
  return "raw";
}

function parseNumber(text: string): number | null {
  const cleaned = text.trim().replace(/,/g, "");
  if (!NUMBER.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

function stripUnit(text: string, unit: string): string {
  const trimmed = text.trim();
  const suffix = new RegExp(`\\s*${unit}$`, "i");
  return trimmed.replace(suffix, "").trim();
}

function nearestSpeedStep(hz: number): number {
  let best = 0;
  let bestDelta = Number.POSITIVE_INFINITY;
  for (let index = 0; index < ADIO_GT_SPEED_HZ.length; index++) {
    const delta = Math.abs((ADIO_GT_SPEED_HZ[index] ?? 0) - hz);
    if (delta < bestDelta) {
      best = index;
      bestDelta = delta;
    }
  }
  return best;
}

/** Parse a typed knob value in the units shown, then clamp and snap to the stored step. */
export function parseKnobInput(
  text: string,
  unit: KnobUnit,
  min: number,
  max: number,
): KnobParseResult {
  if (unit === "serial") {
    const word = text.trim().toLowerCase();
    if (word === "serial" || word === "0") return { ok: true, value: 0 };
    if (word === "parallel" || word === "1") return { ok: true, value: 1 };
    return { ok: false };
  }

  const raw =
    unit === "hz" || unit === "speed-step"
      ? parseNumber(stripUnit(text, "hz"))
      : unit === "ms"
        ? parseNumber(stripUnit(text, "ms"))
        : parseNumber(text);
  if (raw == null) return { ok: false };

  if (unit === "knob") {
    return { ok: true, value: clampKnob(raw * 10, max) };
  }
  if (unit === "bipolar") {
    return { ok: true, value: clampKnob(raw * 5 + 50, max) };
  }
  if (unit === "voice") {
    const shown = Math.round(raw);
    return { ok: true, value: Math.max(min, Math.min(max, shown - 1)) };
  }
  if (unit === "hz") {
    const millihertz = Math.round(raw * 1000);
    return { ok: true, value: Math.max(min, Math.min(max, millihertz)) };
  }
  if (unit === "speed-step") {
    return { ok: true, value: clampKnob(nearestSpeedStep(raw), max) };
  }
  if (unit === "ms" || unit === "raw") {
    return { ok: true, value: Math.max(min, Math.min(max, Math.round(raw))) };
  }
  return { ok: false };
}
