export const LOOKS = ["a", "b", "c"] as const;
export type LookId = (typeof LOOKS)[number];
export type LookTheme = "light" | "dark";

export const LOOK_META: Record<
  LookId,
  { name: string; short: string }
> = {
  a: { name: "Grille", short: "A" },
  b: { name: "Faceplate", short: "B" },
  c: { name: "Studio", short: "C" },
};

export function parseLook(value: string | null): LookId | null {
  if (value === "a" || value === "b" || value === "c") return value;
  return null;
}

export function parseTheme(value: string | null): LookTheme | null {
  if (value === "light" || value === "dark") return value;
  return null;
}

export function applyLook(look: LookId | null, theme: LookTheme | null) {
  const root = document.documentElement;
  if (look) root.setAttribute("data-look", look);
  else root.removeAttribute("data-look");

  if (look === "c") {
    const next = theme ?? "light";
    root.setAttribute("data-theme", next);
    root.classList.toggle("dark", next === "dark");
    root.style.colorScheme = next;
  } else {
    root.removeAttribute("data-theme");
    root.classList.remove("dark");
    root.style.colorScheme = "";
  }
}

export function lookSearch(look: LookId | null, theme: LookTheme | null): string {
  const params = new URLSearchParams(window.location.search);
  if (look) params.set("look", look);
  else params.delete("look");
  if (look === "c" && theme) params.set("theme", theme);
  else params.delete("theme");
  const query = params.toString();
  return query ? `?${query}` : window.location.pathname;
}
