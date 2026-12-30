/**
 * Parse, clamp, and snap typed knob values. This does not open Tone Room.
 */
import { parseKnobInput } from "../src/lib/knob-value";

function expectValue(label: string, text: string, unit: Parameters<typeof parseKnobInput>[1], min: number, max: number, value: number) {
  const parsed = parseKnobInput(text, unit, min, max);
  if (!parsed.ok || parsed.value !== value) {
    throw new Error(`${label}: ${text} -> ${parsed.ok ? parsed.value : "invalid"}, expected ${value}.`);
  }
}

function expectInvalid(label: string, text: string, unit: Parameters<typeof parseKnobInput>[1], min: number, max: number) {
  const parsed = parseKnobInput(text, unit, min, max);
  if (parsed.ok) throw new Error(`${label}: ${text} should be invalid.`);
}

expectValue("knob tenth", "3.5", "knob", 0, 100, 35);
expectValue("knob snap", "3.54", "knob", 0, 100, 35);
expectValue("knob clamp high", "12", "knob", 0, 100, 100);
expectValue("knob clamp low", "-1", "knob", 0, 100, 0);
expectInvalid("knob text", "loud", "knob", 0, 100);

expectValue("hz", "0.768 Hz", "hz", 100, 10000, 768);
expectValue("hz bare", "2", "hz", 100, 10000, 2000);
expectValue("hz clamp", "20", "hz", 100, 10000, 10000);
expectValue("hz snap", "1.0004", "hz", 100, 5000, 1000);

expectValue("ms", "117 ms", "ms", 30, 1200, 117);
expectValue("ms clamp", "10", "ms", 30, 1200, 30);
expectValue("ms snap", "117.6", "ms", 30, 1200, 118);

expectValue("raw pre-delay", "80", "raw", 0, 70, 70);
expectValue("bipolar", "-10.0", "bipolar", 0, 100, 0);
expectValue("bipolar mid", "0.0", "bipolar", 0, 100, 50);
expectValue("bipolar high", "10", "bipolar", 0, 100, 100);
expectValue("voice", "2", "voice", 0, 2, 1);
expectValue("serial", "Parallel", "serial", 0, 1, 1);
expectValue("speed step", "1.00 Hz", "speed-step", 0, 100, 50);
expectInvalid("empty", "", "knob", 0, 100);

console.log("Checked typed knob values.");
