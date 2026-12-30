"use client";

import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function Choice({
  value,
  options,
  onChange,
}: {
  value: number;
  options: { id: number; name: string }[];
  onChange: (value: number) => void;
}) {
  const known = options.some((option) => option.id === value);
  const items = known ? options : [{ id: value, name: String(value) }, ...options];
  if (known && options.length >= 2 && options.length <= 3) {
    return (
      <div
        role="group"
        className="flex w-full min-w-0 flex-wrap gap-1 rounded-lg border border-border bg-background p-1"
      >
        {options.map((option) => {
          const selected = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              title={option.name}
              className={cn(
                "min-h-7 min-w-max flex-1 whitespace-nowrap rounded-md px-2.5 py-1 text-xs focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted",
              )}
              onClick={() => onChange(option.id)}
            >
              {option.name}
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <Select
      value={String(value)}
      items={items.map((option) => ({ value: String(option.id), label: option.name }))}
      onValueChange={(next) => {
        if (next != null) onChange(Number(next));
      }}
    >
      <SelectTrigger className="h-auto min-h-8 w-full min-w-0 *:data-[slot=select-value]:whitespace-normal *:data-[slot=select-value]:break-words">
        <SelectValue className="whitespace-normal" />
      </SelectTrigger>
      <SelectContent>
        {items.map((option) => (
          <SelectItem key={option.id} value={String(option.id)}>
            {option.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
