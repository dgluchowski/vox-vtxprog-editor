"use client";

import {
  VX50_AMPS,
  VX50_DELAY,
  VX50_MODULATION,
  VX50_PARAM,
  VX50_TIME_MAX,
  VX50_TIME_MIN,
  describeVx50Program,
  readVx50Pair,
  setVx50Delay,
  setVx50Modulation,
  setVx50Param,
  vx50AmpById,
  writeVx50Pair,
  type Vx50Program,
} from "@/lib/vx50";
import { Knob } from "@/components/knob";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function Vx50Panel({
  program,
  onProgram,
}: {
  program: Vx50Program;
  onProgram: (next: Vx50Program, coalesce?: boolean) => void;
}) {
  const modType = program.params[VX50_PARAM.modType] ?? 0;
  const delayType = program.params[VX50_PARAM.delayType] ?? 0;
  const speed = readVx50Pair(program.params, VX50_PARAM.modSpeed);
  const time = readVx50Pair(program.params, VX50_PARAM.time);
  const speedMin = modType === 1 ? 300 : modType === 2 ? 200 : modType === 3 ? 1000 : modType === 4 ? 5000 : 0;
  const speedMax = modType === 1 ? 7000 : modType === 2 ? 5000 : modType === 3 ? 9000 : modType === 4 ? 10000 : 0;

  function setKnob(index: number, value: number) {
    onProgram(setVx50Param(program, index, value), true);
  }

  return (
    <div>
      <p className="text-sm">{describeVx50Program(program)}</p>
      <h3 className="mt-5 text-sm font-medium">Amp</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div className="space-y-1.5">
          <Label>Amp model</Label>
          <Select
            value={String(program.params[VX50_PARAM.amp])}
            items={VX50_AMPS.map((amp) => ({ value: String(amp.id), label: amp.name }))}
            onValueChange={(value) => {
              if (value == null) return;
              onProgram(setVx50Param(program, VX50_PARAM.amp, Number(value)));
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {VX50_AMPS.map((amp) => (
                <SelectItem key={amp.id} value={String(amp.id)}>
                  {amp.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {vx50AmpById(program.params[VX50_PARAM.amp] ?? 0).name}. Changing the model
            here writes the amp id. Tone Room also loads that model’s preset knobs and
            effects.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Knob label="Gain" value={program.params[VX50_PARAM.gain]} onChange={(value) => setKnob(VX50_PARAM.gain, value)} />
        <Knob label="Treble" value={program.params[VX50_PARAM.treble]} onChange={(value) => setKnob(VX50_PARAM.treble, value)} />
        <Knob label="Middle" value={program.params[VX50_PARAM.middle]} onChange={(value) => setKnob(VX50_PARAM.middle, value)} />
        <Knob label="Bass" value={program.params[VX50_PARAM.bass]} onChange={(value) => setKnob(VX50_PARAM.bass, value)} />
        <Knob label="NR" value={program.params[VX50_PARAM.nr]} onChange={(value) => setKnob(VX50_PARAM.nr, value)} />
        <Knob label="Volume" value={program.params[VX50_PARAM.volume]} onChange={(value) => setKnob(VX50_PARAM.volume, value)} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border p-3">
          <h3 className="text-sm font-medium">Modulation</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Chorus, flanger, org phase, and twin trem. Speed is little-endian millihertz.
          </p>
          <div className="mt-3 space-y-1.5">
            <Label>Type</Label>
            <Select
              value={String(modType)}
              items={VX50_MODULATION.map((effect) => ({ value: String(effect.id), label: effect.name }))}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setVx50Modulation(program, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VX50_MODULATION.map((effect) => (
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
                onProgram({ ...program, params: writeVx50Pair(program.params, VX50_PARAM.modSpeed, value) }, true)
              }
            />
          </div>
        </div>

        <div className="rounded-xl border border-border p-3">
          <h3 className="text-sm font-medium">Delay / reverb</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Mix is the 0–10 knob. Time is little-endian milliseconds. Spring reached 40 ms
            and 1110 ms.
          </p>
          <div className="mt-3 space-y-1.5">
            <Label>Type</Label>
            <Select
              value={String(delayType)}
              items={VX50_DELAY.map((effect) => ({ value: String(effect.id), label: effect.name }))}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setVx50Delay(program, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VX50_DELAY.map((effect) => (
                  <SelectItem key={effect.id} value={String(effect.id)}>
                    {effect.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Knob label="Mix" value={program.params[VX50_PARAM.mix]} onChange={(value) => setKnob(VX50_PARAM.mix, value)} />
            <Knob
              label="Time"
              min={VX50_TIME_MIN}
              max={VX50_TIME_MAX}
              value={time}
              format={(next) => `${next} ms`}
              onChange={(value) =>
                onProgram({ ...program, params: writeVx50Pair(program.params, VX50_PARAM.time, value) }, true)
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
