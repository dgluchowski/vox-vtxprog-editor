"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  LOOK_META,
  LOOKS,
  applyLook,
  lookSearch,
  parseLook,
  parseTheme,
  type LookId,
  type LookTheme,
} from "@/lib/look";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener("lookchange", onStoreChange);
  return () => {
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener("lookchange", onStoreChange);
  };
}

function getSearch() {
  return window.location.search;
}

function getServerSearch() {
  return "";
}

export function LookSwitch() {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const params = new URLSearchParams(search);
  const look = parseLook(params.get("look"));
  const theme: LookTheme = parseTheme(params.get("theme")) ?? "light";

  useEffect(() => {
    applyLook(look, look === "c" ? theme : null);
  }, [look, theme]);

  function choose(nextLook: LookId | null, nextTheme: LookTheme = theme) {
    const resolvedTheme = nextLook === "c" ? nextTheme : "light";
    applyLook(nextLook, nextLook === "c" ? resolvedTheme : null);
    const href = lookSearch(nextLook, nextLook === "c" ? resolvedTheme : null);
    window.history.replaceState(null, "", href);
    window.dispatchEvent(new Event("lookchange"));
  }

  return (
    <div className="look-switch" role="group" aria-label="Visual direction">
      <p className="look-switch-label">Look</p>
      <div className="look-switch-row">
        <button
          type="button"
          className="look-switch-btn"
          aria-pressed={look === null}
          onClick={() => choose(null)}
        >
          Current
        </button>
        {LOOKS.map((id) => (
          <button
            key={id}
            type="button"
            className="look-switch-btn"
            aria-pressed={look === id}
            onClick={() => choose(id)}
          >
            {LOOK_META[id].short} · {LOOK_META[id].name}
          </button>
        ))}
        {look === "c" ? (
          <>
            <button
              type="button"
              className="look-switch-btn"
              aria-pressed={theme === "light"}
              onClick={() => choose("c", "light")}
            >
              Light
            </button>
            <button
              type="button"
              className="look-switch-btn"
              aria-pressed={theme === "dark"}
              onClick={() => choose("c", "dark")}
            >
              Dark
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
