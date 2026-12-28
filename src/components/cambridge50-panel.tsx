"use client";

import {
  CAMBRIDGE50_AMPS,
  CAMBRIDGE50_DELAY,
  CAMBRIDGE50_MODULATION,
  CAMBRIDGE50_PARAM,
  CAMBRIDGE50_TIME_MAX,
  CAMBRIDGE50_TIME_MIN,
  cambridge50AmpById,
  cambridge50EffectById,
  describeCambridge50Program,
  readCambridge50Pair,
  setCambridge50Delay,
  setCambridge50Modulation,
  setCambridge50Param,
  writeCambridge50Pair,
  type Cambridge50Program,
} from "@/lib/cambridge50";
import { Knob } from "@/components/knob";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function Cambridge50Panel({
  program,
  onProgram,
}: {
  program: Cambridge50Program;
  onProgram: (next: Cambridge50Program, coalesce?: boolean) => void;
}) {
  const modType = program.params[CAMBRIDGE50_PARAM.modType] ?? 0;
  const delayType = program.params[CAMBRIDGE50_PARAM.delayType] ?? 0;
  const speed = readCambridge50Pair(program.params, CAMBRIDGE50_PARAM.modSpeed);
  const time = readCambridge50Pair(program.params, CAMBRIDGE50_PARAM.time);
  const mod = cambridge50EffectById(CAMBRIDGE50_MODULATION, modType);
  const speedMin = mod.speedMin ?? 0;
  const speedMax = mod.speedMax ?? 10000;

  function setKnob(index: number, value: number) {
    onProgram(setCambridge50Param(program, index, value), true);
  }

  return (
    <div className="rounded-2xl bg-card p-4 text-card-foreground shadow-lg sm:p-5">
      <p className="text-sm">{describeCambridge50Program(program)}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div className="space-y-1.5">
          <Label>Amp model</Label>
          <Select
            value={String(program.params[CAMBRIDGE50_PARAM.amp])}
            items={CAMBRIDGE50_AMPS.map((amp) => ({ value: String(amp.id), label: amp.name }))}
            onValueChange={(value) => {
              if (value == null) return;
              onProgram(setCambridge50Param(program, CAMBRIDGE50_PARAM.amp, Number(value)));
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CAMBRIDGE50_AMPS.map((amp) => (
                <SelectItem key={amp.id} value={String(amp.id)}>
                  {amp.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {cambridge50AmpById(program.params[CAMBRIDGE50_PARAM.amp] ?? 0).name}. Changing the model
            here writes the amp id. Tone Room also loads that model’s preset knobs and
            effects.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Knob label="Gain" value={program.params[CAMBRIDGE50_PARAM.gain]} onChange={(value) => setKnob(CAMBRIDGE50_PARAM.gain, value)} />
        <Knob label="Treble" value={program.params[CAMBRIDGE50_PARAM.treble]} onChange={(value) => setKnob(CAMBRIDGE50_PARAM.treble, value)} />
        <Knob label="Middle" value={program.params[CAMBRIDGE50_PARAM.middle]} onChange={(value) => setKnob(CAMBRIDGE50_PARAM.middle, value)} />
        <Knob label="Bass" value={program.params[CAMBRIDGE50_PARAM.bass]} onChange={(value) => setKnob(CAMBRIDGE50_PARAM.bass, value)} />
        <Knob label="NR" value={program.params[CAMBRIDGE50_PARAM.nr]} onChange={(value) => setKnob(CAMBRIDGE50_PARAM.nr, value)} />
        <Knob label="Volume" value={program.params[CAMBRIDGE50_PARAM.volume]} onChange={(value) => setKnob(CAMBRIDGE50_PARAM.volume, value)} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border p-3">
          <h3 className="text-sm font-medium">Modulation</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Chorus, flanger, org phase, and twin trem. Speed is little-endian millihertz.
            Selecting a type writes that type’s default speed. Turning modulation off writes
            speed 0.300 Hz.
          </p>
          <div className="mt-3 space-y-1.5">
            <Label>Type</Label>
            <Select
              value={String(modType)}
              items={CAMBRIDGE50_MODULATION.map((effect) => ({ value: String(effect.id), label: effect.name }))}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setCambridge50Modulation(program, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CAMBRIDGE50_MODULATION.map((effect) => (
                  <SelectItem key={effect.id} value={String(effect.id)}>
                    {effect.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3">
            <Knob
              label="Speed"
              min={speedMin}
              max={speedMax}
              value={speed}
              format={(next) => `${(next / 1000).toFixed(3)} Hz`}
              onChange={(value) =>
                onProgram({ ...program, params: writeCambridge50Pair(program.params, CAMBRIDGE50_PARAM.modSpeed, value) }, true)
              }
            />
          </div>
        </div>

        <div className="rounded-xl border border-border p-3">
          <h3 className="text-sm font-medium">Delay / reverb</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Mix is the 0–10 knob. Time is little-endian milliseconds. Each delay and reverb
            type reached 40 ms and 1110 ms. Changing or turning off the type leaves mix and
            time as they are.
          </p>
          <div className="mt-3 space-y-1.5">
            <Label>Type</Label>
            <Select
              value={String(delayType)}
              items={CAMBRIDGE50_DELAY.map((effect) => ({ value: String(effect.id), label: effect.name }))}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setCambridge50Delay(program, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CAMBRIDGE50_DELAY.map((effect) => (
                  <SelectItem key={effect.id} value={String(effect.id)}>
                    {effect.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Knob label="Mix" value={program.params[CAMBRIDGE50_PARAM.mix]} onChange={(value) => setKnob(CAMBRIDGE50_PARAM.mix, value)} />
            <Knob
              label="Time"
              min={CAMBRIDGE50_TIME_MIN}
              max={CAMBRIDGE50_TIME_MAX}
              value={time}
              format={(next) => `${next} ms`}
              onChange={(value) =>
                onProgram({ ...program, params: writeCambridge50Pair(program.params, CAMBRIDGE50_PARAM.time, value) }, true)
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
