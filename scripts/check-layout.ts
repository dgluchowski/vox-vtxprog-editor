/**
 * Layout and drag-and-drop checks for the static export.
 * Builds synthetic banks in memory. Does not open Tone Room or ship captures.
 */
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type Page } from "playwright";
import { PEDAL1, PEDAL2, pedalLabel } from "../src/lib/amps";
import { ADIO_BS_FX1, ADIO_BS_FX2 } from "../src/lib/adio-bs";
import { ADIO_GT_FX1, ADIO_GT_FX2 } from "../src/lib/adio-gt";
import { CAMBRIDGE50_DELAY, CAMBRIDGE50_MODULATION } from "../src/lib/cambridge50";
import { VX2_DELAY, VX2_MODULATION } from "../src/lib/vx2";
import { VX50_DELAY, VX50_MODULATION } from "../src/lib/vx50";
import { blankAdioBsProgram, writeAdioBs } from "../src/lib/adio-bs";
import { blankAdioGtProgram, writeAdioGt } from "../src/lib/adio-gt";
import { blankCambridge50Program, writeCambridge50 } from "../src/lib/cambridge50";
import { blankProgram, writeVtx } from "../src/lib/vtx";
import { blankVx2Program, writeVx2 } from "../src/lib/vx2";
import { blankVx50Program, writeVx50 } from "../src/lib/vx50";

const BASE = "http://127.0.0.1:4179/vox-vtxprog-editor/";
const WIDTHS = [1440, 1280, 1024, 768, 390, 360];
const FAMILIES = [
  { id: "vtx", label: "VT20/VT40", file: "layout.vtxprog" },
  { id: "vx50", label: "VX50 GTV", file: "layout.vx50gtvprog" },
  { id: "vx2", label: "VX II", file: "layout.vx2prog" },
  { id: "cambridge50", label: "Cambridge50", file: "layout.cam50prog" },
  { id: "adio-gt", label: "Adio GT", file: "layout.agtprog" },
  { id: "adio-bs", label: "Adio BS", file: "layout.absprog" },
] as const;

type Finding = { width: number; family: string; state: string; detail: string };

function bankBytes(family: (typeof FAMILIES)[number]["id"]): Uint8Array {
  if (family === "vx50") return writeVx50({ programs: [blankVx50Program("Layout")] });
  if (family === "vx2") return writeVx2({ programs: [blankVx2Program("Layout")] });
  if (family === "cambridge50") return writeCambridge50({ programs: [blankCambridge50Program("Layout")] });
  if (family === "adio-gt") return writeAdioGt({ programs: [blankAdioGtProgram("Layout")] });
  if (family === "adio-bs") return writeAdioBs({ programs: [blankAdioBsProgram("Layout")] });
  return writeVtx({ programs: [blankProgram("Layout")] });
}

async function waitForPreview(): Promise<ChildProcess | null> {
  try {
    const response = await fetch(BASE);
    if (response.ok) return null;
  } catch {
    // Start the preview below.
  }
  const child = spawn("npm", ["start"], { stdio: "ignore", detached: false });
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      const response = await fetch(BASE);
      if (response.ok) return child;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  child.kill();
  throw new Error("Preview server did not start.");
}

async function scan(page: Page): Promise<string[]> {
  return page.evaluate(`(() => {
    const findings = [];
    const doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth + 0.5) {
      findings.push("horizontal page scroll " + doc.scrollWidth + " > " + doc.clientWidth);
    }

    const visible = (el) => {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
      if (el.getAttribute("aria-hidden") === "true" || el.classList.contains("sr-only")) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    const nearestClip = (el) => {
      let node = el.parentElement;
      while (node && node !== document.body) {
        const style = getComputedStyle(node);
        const bordered = style.borderTopWidth !== "0px" || style.borderRightWidth !== "0px" || style.borderBottomWidth !== "0px" || style.borderLeftWidth !== "0px";
        const rounded = style.borderRadius !== "0px";
        const clipped = style.overflowX !== "visible" || style.overflowY !== "visible";
        if (bordered || rounded || clipped) return node;
        node = node.parentElement;
      }
      return null;
    };

    for (const el of Array.from(document.querySelectorAll("body *"))) {
      if (!visible(el)) continue;
      const text = (el.textContent || "").trim();
      if (el.childElementCount === 0 && text.length > 0 && el.scrollWidth > el.clientWidth + 0.5) {
        findings.push('clipped text "' + text.slice(0, 40) + '"');
      }
      const ancestor = nearestClip(el);
      if (ancestor) {
        const rect = el.getBoundingClientRect();
        const box = ancestor.getBoundingClientRect();
        const ancestorStyle = getComputedStyle(ancestor);
        const scrollX = ancestorStyle.overflowX === "auto" || ancestorStyle.overflowX === "scroll";
        const scrollY = ancestorStyle.overflowY === "auto" || ancestorStyle.overflowY === "scroll";
        const outsideX = !scrollX && (rect.left < box.left - 1 || rect.right > box.right + 1);
        const outsideY = !scrollY && (rect.top < box.top - 1 || rect.bottom > box.bottom + 1);
        if (outsideX || outsideY) {
          const label = text.slice(0, 40) || el.tagName.toLowerCase();
          findings.push('"' + label + '" extends outside ' + ancestor.tagName.toLowerCase());
        }
      }
    }

    const controls = Array.from(document.querySelectorAll("button, a, input, select, textarea, [role='slider'], [role='combobox']")).filter(visible);
    for (let i = 0; i < controls.length; i++) {
      const a = controls[i].getBoundingClientRect();
      for (let j = i + 1; j < controls.length; j++) {
        if (controls[i].contains(controls[j]) || controls[j].contains(controls[i])) continue;
        const b = controls[j].getBoundingClientRect();
        const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (overlapX > 1 && overlapY > 1) {
          const left = (controls[i].textContent || controls[i].getAttribute("aria-label") || controls[i].tagName).trim().slice(0, 24);
          const right = (controls[j].textContent || controls[j].getAttribute("aria-label") || controls[j].tagName).trim().slice(0, 24);
          findings.push('overlapping controls "' + left + '" and "' + right + '"');
        }
      }
    }

    const focused = document.activeElement;
    if (focused && focused !== document.body) {
      const rect = focused.getBoundingClientRect();
      const style = getComputedStyle(focused);
      const outline = Number.parseFloat(style.outlineOffset || "0") + Number.parseFloat(style.outlineWidth || "0") + 4;
      let node = focused.parentElement;
      while (node && node !== document.body) {
        const parentStyle = getComputedStyle(node);
        if (parentStyle.overflowX !== "visible" || parentStyle.overflowY !== "visible") {
          const box = node.getBoundingClientRect();
          if (rect.left - outline < box.left - 0.5 || rect.right + outline > box.right + 0.5 || rect.top - outline < box.top - 0.5 || rect.bottom + outline > box.bottom + 0.5) {
            findings.push("clipped focus ring on " + focused.tagName.toLowerCase());
            break;
          }
        }
        node = node.parentElement;
      }
    }

    for (const popup of Array.from(document.querySelectorAll("[data-slot='select-content'], [data-slot='dialog-content']"))) {
      if (!visible(popup)) continue;
      const rect = popup.getBoundingClientRect();
      if (rect.left < -1 || rect.top < -1 || rect.right > window.innerWidth + 1 || rect.bottom > window.innerHeight + 1) {
        findings.push(popup.getAttribute("data-slot") + " opens outside the viewport");
      }
    }

    const thumbs = Array.from(document.querySelectorAll("[data-slot='slider-thumb']")).filter(visible);
    const knobText = Array.from(document.querySelectorAll("[data-knob-label], [data-knob-value]")).filter(visible);
    for (const thumb of thumbs) {
      const thumbBox = thumb.getBoundingClientRect();
      for (const text of knobText) {
        const textBox = text.getBoundingClientRect();
        const overlapX = Math.min(thumbBox.right, textBox.right) - Math.max(thumbBox.left, textBox.left);
        const overlapY = Math.min(thumbBox.bottom, textBox.bottom) - Math.max(thumbBox.top, textBox.top);
        if (overlapX > 0.5 && overlapY > 0.5) {
          const label = (text.textContent || "").trim().slice(0, 24) || "knob text";
          findings.push('slider thumb overlaps "' + label + '"');
        }
      }
    }

    return findings;
  })()`);
}

async function record(findings: Finding[], page: Page, width: number, family: string, state: string) {
  const details = await scan(page);
  for (const detail of details) findings.push({ width, family, state, detail });
}

const LAYER_OPEN = `(() => {
  const visible = (el) => {
    if (!(el instanceof HTMLElement)) return false;
    if (el.closest("[hidden]")) return false;
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  if (document.querySelector("[aria-haspopup][aria-expanded='true']")) return true;
  for (const el of Array.from(document.querySelectorAll("[data-slot='select-content'], [data-slot='dialog-content'], [role='dialog']"))) {
    if (visible(el)) return true;
  }
  for (const el of Array.from(document.querySelectorAll("[data-base-ui-inert]"))) {
    if (visible(el)) return true;
  }
  return false;
})()`;

const LAYER_CLOSED = `(() => {
  const visible = (el) => {
    if (!(el instanceof HTMLElement)) return false;
    if (el.closest("[hidden]")) return false;
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  if (document.querySelector("[aria-haspopup][aria-expanded='true']")) return false;
  for (const el of Array.from(document.querySelectorAll("[data-slot='select-content'], [data-slot='dialog-content'], [role='dialog']"))) {
    if (visible(el)) return false;
  }
  for (const el of Array.from(document.querySelectorAll("[data-base-ui-inert]"))) {
    if (visible(el)) return false;
  }
  return true;
})()`;

async function waitForLayerOpen(page: Page, slot: "select-content" | "dialog-content") {
  await page.locator(`[data-slot='${slot}'][data-open]`).waitFor({ state: "visible" });
}

async function waitForLayerClosed(page: Page) {
  await page.waitForFunction(LAYER_CLOSED);
}

async function closeOpenLayer(page: Page) {
  if (await page.evaluate(LAYER_OPEN)) {
    await page.keyboard.press("Escape");
  }
  await waitForLayerClosed(page);
}

async function chooseFamily(page: Page, label: string) {
  await closeOpenLayer(page);
  await page.getByRole("button", { name: `New ${label} bank`, exact: true }).click();
  await page.waitForTimeout(80);
}

async function loadBank(page: Page, path: string) {
  await closeOpenLayer(page);
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file" }).first().click();
  await (await chooser).setFiles(path);
  await page.waitForTimeout(80);
}

async function selectType(page: Page, index: number, option: string) {
  await closeOpenLayer(page);
  const boxes = page.getByRole("combobox");
  const count = await boxes.count();
  if (index >= count) {
    throw new Error(`No combobox ${index} for ${option}.`);
  }
  await boxes.nth(index).click();
  await waitForLayerOpen(page, "select-content");
  const item = page.locator("[data-slot='select-content'][data-open]").getByRole("option", { name: option, exact: true });
  await item.click();
  await waitForLayerClosed(page);
}

async function exerciseTypes(page: Page, family: (typeof FAMILIES)[number]["id"]) {
  if (family === "vtx") {
    for (const effect of PEDAL1) await selectType(page, 2, pedalLabel("pedal1", effect.id));
    for (const effect of PEDAL2) await selectType(page, 3, pedalLabel("pedal2", effect.id));
    return;
  }
  if (family === "vx50") {
    for (const effect of VX50_MODULATION) await selectType(page, 2, effect.name);
    for (const effect of VX50_DELAY) await selectType(page, 3, effect.name);
    return;
  }
  if (family === "vx2") {
    for (const effect of VX2_MODULATION) await selectType(page, 2, effect.name);
    for (const effect of VX2_DELAY) await selectType(page, 3, effect.name);
    return;
  }
  if (family === "cambridge50") {
    for (const effect of CAMBRIDGE50_MODULATION) await selectType(page, 2, effect.name);
    for (const effect of CAMBRIDGE50_DELAY) await selectType(page, 3, effect.name);
    return;
  }
  if (family === "adio-gt") {
    for (const effect of ADIO_GT_FX1) await selectType(page, 3, effect.name);
    for (const effect of ADIO_GT_FX2) await selectType(page, 4, effect.name);
    return;
  }
  for (const effect of ADIO_BS_FX1) await selectType(page, 4, effect.name);
  for (const effect of ADIO_BS_FX2) await selectType(page, 5, effect.name);
}

async function readKnobSliders(page: Page) {
  return page.locator("[data-slot='slider'] input[type='range']").evaluateAll((els) =>
    els.map((el) => {
      const range = el as HTMLInputElement;
      return {
        label: range.closest("[data-slot='slider']")?.getAttribute("aria-label") ?? "knob",
        value: Number(range.value),
        min: Number(range.min),
        max: Number(range.max),
      };
    }),
  );
}

async function setKnobSliders(page: Page, position: "min" | "mid" | "max") {
  const inputs = page.locator("[data-slot='slider'] input[type='range']");
  const count = await inputs.count();
  if (count === 0) {
    throw new Error("No knob sliders to exercise.");
  }
  for (let index = 0; index < count; index++) {
    const input = inputs.nth(index);
    await input.scrollIntoViewIfNeeded();
    await input.focus();
    if (position === "min") {
      await page.keyboard.press("Home");
      continue;
    }
    if (position === "max") {
      await page.keyboard.press("End");
      continue;
    }
    await input.evaluate((el) => {
      const range = el as HTMLInputElement;
      const mid = String(Math.round((Number(range.min) + Number(range.max)) / 2));
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
      setter?.call(range, mid);
      range.dispatchEvent(new Event("input", { bubbles: true }));
      range.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  const values = await readKnobSliders(page);
  for (const range of values) {
    if (range.value < range.min || range.value > range.max) {
      throw new Error(`${range.label} landed at ${range.value}, outside ${range.min}–${range.max} for ${position}.`);
    }
  }
  return values;
}

async function checkKnobSliderClearance(
  page: Page,
  findings: Finding[],
  width: number,
  family: string,
) {
  if ((await page.locator("[data-slot='slider']").count()) === 0) {
    findings.push({ width, family, state: "knob-clearance", detail: "no knob sliders to exercise" });
    return;
  }
  try {
    const atMin = await setKnobSliders(page, "min");
    await record(findings, page, width, family, "knob-min");
    const atMid = await setKnobSliders(page, "mid");
    await record(findings, page, width, family, "knob-mid");
    const atMax = await setKnobSliders(page, "max");
    await record(findings, page, width, family, "knob-max");
    for (let index = 0; index < atMin.length; index++) {
      const low = atMin[index];
      const mid = atMid[index];
      const high = atMax[index];
      if (!low || !mid || !high) {
        throw new Error("knob slider count changed while checking clearance");
      }
      if (high.value < low.value) {
        throw new Error(`${low.label} max ${high.value} is below min ${low.value}`);
      }
      if (mid.value < low.value || mid.value > high.value) {
        throw new Error(`${low.label} mid ${mid.value} is outside ${low.value}–${high.value}`);
      }
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`${width}px ${family}: ${detail}`);
  }
}

async function dropBank(page: Page, name: string, bytes: Uint8Array) {
  await page.evaluate(
    ({ name: fileName, data }) => {
      const file = new File([new Uint8Array(data)], fileName);
      const transfer = new DataTransfer();
      transfer.items.add(file);
      const root = document.querySelector("[data-drop-root]") ?? document.body;
      root.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true, dataTransfer: transfer }));
      root.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: transfer }));
      root.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: transfer }));
    },
    { name, data: Array.from(bytes) },
  );
  await page.waitForTimeout(80);
}

async function main() {
  const findings: Finding[] = [];
  const preview = await waitForPreview();
  const dir = await mkdtemp(join(tmpdir(), "vox-layout-"));
  const bankPaths = new Map<string, string>();
  for (const family of FAMILIES) {
    const path = join(dir, family.file);
    await writeFile(path, bankBytes(family.id));
    bankPaths.set(family.id, path);
  }

  const browser = await chromium.launch();
  try {
    for (const width of WIDTHS) {
      const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 } });
      const page = await context.newPage();
      page.on("dialog", (dialog) => dialog.accept());
      await page.goto(BASE, { waitUntil: "networkidle" });
      await record(findings, page, width, "vtx", "first-run");

      await page.getByRole("button", { name: "How the file works" }).click();
      await waitForLayerOpen(page, "dialog-content");
      await record(findings, page, width, "vtx", "help-dialog");
      await closeOpenLayer(page);

      const amp = page.getByRole("combobox").nth(1);
      if (await amp.count()) {
        await amp.click();
        await waitForLayerOpen(page, "select-content");
        await record(findings, page, width, "vtx", "amp-menu");
        await closeOpenLayer(page);
      }

      await page.getByRole("button", { name: "Standard" }).focus();
      await record(findings, page, width, "vtx", "bias-focus");

      await page.getByRole("button", { name: /Gain value/ }).first().click();
      await record(findings, page, width, "vtx", "knob-edit");
      await page.keyboard.press("Escape");

      for (const family of FAMILIES) {
        await chooseFamily(page, family.label);
        await record(findings, page, width, family.id, "new-bank");
        await loadBank(page, bankPaths.get(family.id)!);
        await record(findings, page, width, family.id, "loaded-bank");
        await checkKnobSliderClearance(page, findings, width, family.id);
        await exerciseTypes(page, family.id);
        await record(findings, page, width, family.id, "effect-types");
      }

      await dropBank(page, "dropped.vx50gtvprog", bankBytes("vx50"));
      const heading = await page.locator("header p").first().innerText();
      if (!heading.includes("VX50 GTV")) {
        findings.push({ width, family: "vx50", state: "drop", detail: `drop did not select VX50 GTV (${heading})` });
      }
      await dropBank(page, "notes.txt", new Uint8Array([1, 2, 3, 4]));
      const error = await page.locator('p[role="alert"]').innerText();
      if (!error.includes("not a Tone Room bank")) {
        findings.push({ width, family: "vtx", state: "drop-bad", detail: `unsupported drop message was ${error}` });
      }

      await context.close();
    }
  } finally {
    await browser.close();
    preview?.kill();
  }

  if (findings.length > 0) {
    for (const finding of findings) {
      console.log(`${finding.width}px ${finding.family} ${finding.state}: ${finding.detail}`);
    }
    console.log(`${findings.length} layout findings`);
    process.exit(1);
  }

  console.log("0 layout findings");
}

void main();
