"use client";

import {
  ADIO_BS_AMPS,
  ADIO_BS_FX1,
  ADIO_BS_FX2,
  ADIO_BS_MID_FREQ,
  ADIO_BS_PARAM,
  ADIO_BS_PREDELAY_MAX,
  adioBsAmpById,
  adioBsFx1On,
  adioBsFx2ById,
  adioBsFx2On,
  adioBsUsesBipolarEq,
  describeAdioBsProgram,
  formatAdioBsBipolar,
  readAdioBsPair,
  setAdioBsEnable,
  setAdioBsFx1Type,
  setAdioBsFx2,
  setAdioBsParam,
  writeAdioBsPair,
  type AdioBsLayout,
  type AdioBsProgram,
} from "@/lib/adio-bs";
import { Knob } from "@/components/knob";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function AdioBsPanel({
  program,
  onProgram,
}: {
  program: AdioBsProgram;
  onProgram: (next: AdioBsProgram, coalesce?: boolean) => void;
}) {
  const amp = adioBsAmpById(program.params[ADIO_BS_PARAM.amp] ?? 0);
  const fx1Type = program.params[ADIO_BS_PARAM.fx1Type] ?? 0;
  const fx2 = adioBsFx2ById(program.params[ADIO_BS_PARAM.fx2Type] ?? 0);
  const time = readAdioBsPair(program.params, ADIO_BS_PARAM.fx2Time);
  const bipolar = adioBsUsesBipolarEq(amp.layout);

  function setKnob(index: number, value: number) {
    onProgram(setAdioBsParam(program, index, value), true);
  }

  return (
    <div>
      <p className="text-sm">{describeAdioBsProgram(program)}</p>
      <h3 className="mt-5 text-sm font-medium">Amp</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div className="space-y-1.5">
          <Label>Amp model</Label>
          <Select
            value={String(program.params[ADIO_BS_PARAM.amp])}
            items={ADIO_BS_AMPS.map((item) => ({ value: String(item.id), label: item.name }))}
            onValueChange={(value) => {
              if (value == null) return;
              onProgram(setAdioBsParam(program, ADIO_BS_PARAM.amp, Number(value)));
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ADIO_BS_AMPS.map((item) => (
                <SelectItem key={item.id} value={String(item.id)}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {amp.name}. Changing the model here writes the amp id. Tone Room can also load
            that model’s preset name, knobs, and effects.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label>NR sens</Label>
          <Select
            value={String(program.params[ADIO_BS_PARAM.nr] ?? 0)}
            items={[
              { value: "0", label: "Off" },
              { value: "1", label: "1" },
              { value: "2", label: "2" },
              { value: "3", label: "3" },
              { value: "4", label: "4" },
            ]}
            onValueChange={(value) => {
              if (value == null) return;
              onProgram(setAdioBsParam(program, ADIO_BS_PARAM.nr, Number(value)));
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Off</SelectItem>
              <SelectItem value="1">1</SelectItem>
              <SelectItem value="2">2</SelectItem>
              <SelectItem value="3">3</SelectItem>
              <SelectItem value="4">4</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <ModelControls program={program} layout={amp.layout} bipolar={bipolar} onProgram={onProgram} />

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border p-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium">FX1</h3>
            <Button
              type="button"
              size="sm"
              variant={adioBsFx1On(program) ? "default" : "secondary"}
              onClick={() => onProgram(setAdioBsEnable(program, !adioBsFx1On(program), adioBsFx2On(program)))}
            >
              {adioBsFx1On(program) ? "On" : "Off"}
            </Button>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Speed is one byte. Most FX1 types reach 0 and 100. Twin Trem and Harmonic Trem stop at 50. Tone Room shows hertz on a curve that depends on the type.
          </p>
          <div className="mt-3 space-y-1.5">
            <Label>Type</Label>
            <Select
              value={String(fx1Type)}
              items={fx1Items(fx1Type)}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setAdioBsFx1Type(program, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fx1Items(fx1Type).map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Fx1Controls program={program} typeId={fx1Type} onKnob={setKnob} onProgram={onProgram} />
        </div>

        <div className="rounded-xl border border-border p-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium">FX2</h3>
            <Button
              type="button"
              size="sm"
              variant={adioBsFx2On(program) ? "default" : "secondary"}
              onClick={() => onProgram(setAdioBsEnable(program, adioBsFx1On(program), !adioBsFx2On(program)))}
            >
              {adioBsFx2On(program) ? "On" : "Off"}
            </Button>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Time is little-endian milliseconds. Selecting a type writes that type’s default time.
          </p>
          <div className="mt-3 space-y-1.5">
            <Label>Type</Label>
            <Select
              value={String(fx2.id)}
              items={ADIO_BS_FX2.map((effect) => ({ value: String(effect.id), label: effect.name }))}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setAdioBsFx2(program, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ADIO_BS_FX2.map((effect) => (
                  <SelectItem key={effect.id} value={String(effect.id)}>
                    {effect.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Knob
              label="Time"
              min={fx2.timeMin}
              max={fx2.timeMax}
              value={time}
              format={(next) => `${next} ms`}
              onChange={(value) =>
                onProgram({ ...program, params: writeAdioBsPair(program.params, ADIO_BS_PARAM.fx2Time, value) }, true)
              }
            />
            <Knob
              label="Mix"
              value={program.params[ADIO_BS_PARAM.fx2Mix] ?? 0}
              onChange={(value) => setKnob(ADIO_BS_PARAM.fx2Mix, value)}
            />
            {fx2.reverb ? (
              <>
                <Knob
                  label="Pre delay"
                  min={0}
                  max={ADIO_BS_PREDELAY_MAX}
                  value={program.params[ADIO_BS_PARAM.fx2HighDamp] ?? 0}
                  format={(next) => `${next} ms`}
                  onChange={(value) => setKnob(ADIO_BS_PARAM.fx2HighDamp, value)}
                />
                <Knob
                  label="High damp"
                  value={program.params[ADIO_BS_PARAM.fx2ModSpeed] ?? 0}
                  onChange={(value) => setKnob(ADIO_BS_PARAM.fx2ModSpeed, value)}
                />
                <Knob
                  label="Low damp"
                  value={program.params[ADIO_BS_PARAM.fx2ModDepth] ?? 0}
                  onChange={(value) => setKnob(ADIO_BS_PARAM.fx2ModDepth, value)}
                />
              </>
            ) : (
              <>
                <Knob
                  label="Feedback"
                  value={program.params[ADIO_BS_PARAM.fx2Feedback] ?? 0}
                  onChange={(value) => setKnob(ADIO_BS_PARAM.fx2Feedback, value)}
                />
                <Knob
                  label="High damp"
                  value={program.params[ADIO_BS_PARAM.fx2HighDamp] ?? 0}
                  onChange={(value) => setKnob(ADIO_BS_PARAM.fx2HighDamp, value)}
                />
                <Knob
                  label="Mod speed"
                  value={program.params[ADIO_BS_PARAM.fx2ModSpeed] ?? 0}
                  onChange={(value) => setKnob(ADIO_BS_PARAM.fx2ModSpeed, value)}
                />
                <Knob
                  label="Mod depth"
                  value={program.params[ADIO_BS_PARAM.fx2ModDepth] ?? 0}
                  onChange={(value) => setKnob(ADIO_BS_PARAM.fx2ModDepth, value)}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ModelControls({
  program,
  layout,
  bipolar,
  onProgram,
}: {
  program: AdioBsProgram;
  layout: AdioBsLayout;
  bipolar: boolean;
  onProgram: (next: AdioBsProgram, coalesce?: boolean) => void;
}) {
  function setKnob(index: number, value: number) {
    onProgram(setAdioBsParam(program, index, value), true);
  }

  const eqFormat = bipolar ? formatAdioBsBipolar : undefined;
  const synth = layout === "synth";
  const showMidFreq = layout === "classic" || layout === "slap" || layout === "rock1";
  const showPresence = layout === "rock1" || layout === "rock2" || layout === "guitar" || layout === "guitar-tone" || layout === "guitar-boost";
  const presenceLabel = layout === "guitar-tone" ? "Tone" : "Presence";
  const showResonance = layout === "rock2" || layout === "guitar" || layout === "guitar-tone" || layout === "guitar-boost";

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap gap-2">
        {layout === "classic" ? (
          <Toggle
            label="Ultra hi"
            on={(program.params[ADIO_BS_PARAM.modelSwitch] ?? 1) === 0}
            onClick={() =>
              onProgram(
                setAdioBsParam(
                  program,
                  ADIO_BS_PARAM.modelSwitch,
                  (program.params[ADIO_BS_PARAM.modelSwitch] ?? 1) === 0 ? 1 : 0,
                ),
              )
            }
          />
        ) : null}
        {synth ? (
          <Toggle
            label={(program.params[ADIO_BS_PARAM.modelSwitch] ?? 1) === 0 ? "Polarity up" : "Polarity down"}
            on={(program.params[ADIO_BS_PARAM.modelSwitch] ?? 1) === 0}
            onClick={() =>
              onProgram(
                setAdioBsParam(
                  program,
                  ADIO_BS_PARAM.modelSwitch,
                  (program.params[ADIO_BS_PARAM.modelSwitch] ?? 1) === 0 ? 1 : 0,
                ),
              )
            }
          />
        ) : null}
        {layout === "guitar" || layout === "guitar-tone" ? (
          <Toggle
            label="Bright cap"
            on={(program.params[ADIO_BS_PARAM.modelSwitch] ?? 0) === 1}
            onClick={() =>
              onProgram(
                setAdioBsParam(
                  program,
                  ADIO_BS_PARAM.modelSwitch,
                  (program.params[ADIO_BS_PARAM.modelSwitch] ?? 0) === 1 ? 0 : 1,
                ),
              )
            }
          />
        ) : null}
        {layout === "guitar" || layout === "guitar-tone" || layout === "guitar-boost" ? (
          <>
            <Toggle
              label="Low cut"
              on={(program.params[ADIO_BS_PARAM.blend] ?? 0) === 1}
              onClick={() =>
                onProgram(setAdioBsParam(program, ADIO_BS_PARAM.blend, (program.params[ADIO_BS_PARAM.blend] ?? 0) === 1 ? 0 : 1))
              }
            />
            <Toggle
              label="Mid boost"
              on={(program.params[ADIO_BS_PARAM.midBoost] ?? 0) === 1}
              onClick={() =>
                onProgram(
                  setAdioBsParam(program, ADIO_BS_PARAM.midBoost, (program.params[ADIO_BS_PARAM.midBoost] ?? 0) === 1 ? 0 : 1),
                )
              }
            />
          </>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Knob label="Gain" value={program.params[ADIO_BS_PARAM.gain] ?? 0} onChange={(value) => setKnob(ADIO_BS_PARAM.gain, value)} />
        <Knob
          label={synth ? "Frequency" : "Treble"}
          value={program.params[ADIO_BS_PARAM.treble] ?? 0}
          format={synth ? undefined : eqFormat}
          unit={synth || !bipolar ? undefined : "bipolar"}
          onChange={(value) => setKnob(ADIO_BS_PARAM.treble, value)}
        />
        <Knob
          label={synth ? "Decay" : "Middle"}
          value={program.params[ADIO_BS_PARAM.middle] ?? 0}
          format={synth ? undefined : eqFormat}
          unit={synth || !bipolar ? undefined : "bipolar"}
          onChange={(value) => setKnob(ADIO_BS_PARAM.middle, value)}
        />
        {showMidFreq ? (
          <div className="space-y-1.5">
            <Label>Mid freq</Label>
            <Select
              value={String(program.params[ADIO_BS_PARAM.midFreq] ?? 0)}
              items={ADIO_BS_MID_FREQ.map((item) => ({ value: String(item.id), label: String(item.hz) }))}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setAdioBsParam(program, ADIO_BS_PARAM.midFreq, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ADIO_BS_MID_FREQ.map((item) => (
                  <SelectItem key={item.id} value={String(item.id)}>
                    {item.hz}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
        <Knob
          label={synth ? "Depth" : "Bass"}
          value={program.params[ADIO_BS_PARAM.bass] ?? 0}
          format={synth ? undefined : eqFormat}
          unit={synth || !bipolar ? undefined : "bipolar"}
          onChange={(value) => setKnob(ADIO_BS_PARAM.bass, value)}
        />
        {showPresence ? (
          <Knob
            label={presenceLabel}
            value={program.params[ADIO_BS_PARAM.presence] ?? 0}
            onChange={(value) => setKnob(ADIO_BS_PARAM.presence, value)}
          />
        ) : null}
        {showResonance || synth ? (
          <Knob
            label={synth ? "Sens" : "Resonance"}
            value={program.params[ADIO_BS_PARAM.midFreq] ?? 0}
            onChange={(value) => setKnob(ADIO_BS_PARAM.midFreq, value)}
          />
        ) : null}
        {layout === "rock1" || synth ? (
          <Knob
            label={synth ? "Mix" : "Blend"}
            value={program.params[ADIO_BS_PARAM.blend] ?? 0}
            onChange={(value) => setKnob(ADIO_BS_PARAM.blend, value)}
          />
        ) : null}
        <Knob label="Volume" value={program.params[ADIO_BS_PARAM.volume] ?? 0} onChange={(value) => setKnob(ADIO_BS_PARAM.volume, value)} />
      </div>
    </div>
  );
}

function Fx1Controls({
  program,
  typeId,
  onKnob,
  onProgram,
}: {
  program: AdioBsProgram;
  typeId: number;
  onKnob: (index: number, value: number) => void;
  onProgram: (next: AdioBsProgram, coalesce?: boolean) => void;
}) {
  const speed = program.params[ADIO_BS_PARAM.fx1Speed] ?? 0;
  const depth = program.params[ADIO_BS_PARAM.fx1Depth] ?? 0;
  const mix = program.params[ADIO_BS_PARAM.fx1Mix] ?? 0;
  const manual = program.params[ADIO_BS_PARAM.fx1Manual] ?? 0;

  if (typeId === 0) {
    return (
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Knob label="Sens" value={speed} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Speed, value)} />
        <Knob label="Attack" value={depth} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Depth, value)} />
        <Knob label="Level" value={mix} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Mix, value)} />
        <Knob
          label="Voice"
          min={0}
          max={2}
          value={manual}
          format={(next) => String(next + 1)}
          onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Manual, value)}
        />
      </div>
    );
  }

  if (typeId === 1) {
    return (
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Knob label="Sens" value={speed} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Speed, value)} />
        <Knob label="Depth" value={depth} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Depth, value)} />
        <Knob label="Resonance" value={mix} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Mix, value)} />
        <Toggle
          label={manual === 1 ? "Fast" : "Slow"}
          on={manual === 1}
          onClick={() => onProgram(setAdioBsParam(program, ADIO_BS_PARAM.fx1Manual, manual === 1 ? 0 : 1))}
        />
        <Toggle
          label={(program.params[ADIO_BS_PARAM.twahPolarity] ?? 0) === 1 ? "Polarity down" : "Polarity up"}
          on={(program.params[ADIO_BS_PARAM.twahPolarity] ?? 0) === 1}
          onClick={() =>
            onProgram(
              setAdioBsParam(
                program,
                ADIO_BS_PARAM.twahPolarity,
                (program.params[ADIO_BS_PARAM.twahPolarity] ?? 0) === 1 ? 0 : 1,
              ),
            )
          }
        />
        <Knob
          label="Level"
          value={program.params[ADIO_BS_PARAM.twahLevel] ?? 0}
          onChange={(value) => onKnob(ADIO_BS_PARAM.twahLevel, value)}
        />
      </div>
    );
  }

  if (typeId === 2) {
    return (
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Knob label="Gain" value={speed} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Speed, value)} />
        <Knob label="Tone" value={depth} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Depth, value)} />
        <Knob label="Volume" value={mix} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Mix, value)} />
        <Knob label="Blend" value={manual} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Manual, value)} />
      </div>
    );
  }

  if (typeId === 9) {
    return (
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Knob label="Speed" value={speed} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Speed, value)} />
        <Knob label="Depth" value={depth} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Depth, value)} />
        <Toggle
          label={mix === 0 ? "Resonance off" : "Resonance on"}
          on={mix !== 0}
          onClick={() => onProgram(setAdioBsParam(program, ADIO_BS_PARAM.fx1Mix, mix === 0 ? 50 : 0))}
        />
        <Knob label="Manual" value={manual} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Manual, value)} />
      </div>
    );
  }

  if (typeId === 12) {
    return (
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Knob label="Speed" min={50} value={speed} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Speed, value)} />
        <Knob label="Depth" value={depth} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Depth, value)} />
        <Knob label="Duty" value={mix} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Mix, value)} />
        <Knob label="Spread" value={manual} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Manual, value)} />
      </div>
    );
  }

  if (typeId === 13) {
    return (
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Knob label="Speed" min={50} value={speed} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Speed, value)} />
        <Knob label="Depth" value={depth} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Depth, value)} />
      </div>
    );
  }

  const flanger = typeId === 5 || typeId === 6 || typeId === 7;
  return (
    <div className="mt-3 grid grid-cols-2 gap-3">
      <Knob label="Speed" value={speed} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Speed, value)} />
      <Knob label="Depth" value={depth} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Depth, value)} />
      {typeId === 3 || typeId === 4 ? (
        <Knob label="Mix" value={mix} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Mix, value)} />
      ) : null}
      {flanger ? (
        <>
          <Knob label="Resonance" value={mix} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Mix, value)} />
          <Knob label="Manual" value={manual} onChange={(value) => onKnob(ADIO_BS_PARAM.fx1Manual, value)} />
        </>
      ) : null}
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <Button type="button" size="sm" variant={on ? "default" : "secondary"} onClick={onClick}>
      {label}
    </Button>
  );
}

function fx1Items(current: number): { value: string; label: string }[] {
  const items = ADIO_BS_FX1.map((effect) => ({ value: String(effect.id), label: effect.name }));
  if (!ADIO_BS_FX1.some((effect) => effect.id === current)) {
    items.push({ value: String(current), label: `Type ${current}` });
  }
  return items;
}
