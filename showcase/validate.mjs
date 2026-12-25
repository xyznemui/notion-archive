import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (scripts.length !== 1) {
  throw new Error(`Expected exactly one inline script; found ${scripts.length}.`);
}

const scriptPath = join(tmpdir(), "ruang-ui-lab-inline.js");
writeFileSync(scriptPath, scripts[0][1], "utf8");
const syntax = spawnSync(process.execPath, ["--check", scriptPath], { stdio: "inherit" });
if (syntax.status !== 0) process.exit(syntax.status ?? 1);

const demos = [...html.matchAll(/<article class="demo-card"/g)];
if (demos.length < 13) {
  throw new Error(`Expected at least 13 interactive demos; found ${demos.length}.`);
}

const requirements = [
  ["reduced-motion support", /prefers-reduced-motion/],
  ["manual motion control", /id="motionToggle"/],
  ["theme control", /id="themeToggle"/],
  ["command palette", /id="paletteBackdrop"/],
  ["live search", /id="demoSearch"/],
  ["modal dialog", /role="dialog" aria-modal="true"/],
  ["focus management", /keepFocusInside/],
  ["hidden overlay behavior", /\[hidden\]\{display:none!important\}/],
  ["accessible status region", /aria-live="polite"/]
];
for (const [label, pattern] of requirements) {
  if (!pattern.test(html)) throw new Error(`Missing requirement: ${label}.`);
}

if (/<script\s+src=/i.test(html) || /<link[^>]+href=["']https?:/i.test(html)) {
  throw new Error("The showcase must remain free of external runtime scripts and stylesheets.");
}

console.log(`Showcase validation passed: ${demos.length} demos, inline JavaScript syntax valid, accessibility and dependency checks passed.`);
