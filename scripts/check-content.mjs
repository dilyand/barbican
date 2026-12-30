// Validates content/tour.js. Run: node scripts/check-content.mjs
// Exits non-zero with a list of problems, so it can also run in CI.

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { meta, stops, parts, themes, beforeYouGo, finish } from "../content/tour.js";
import { photos } from "../content/photos.js";
import { closureDate } from "../lib/closure.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);

const ACCESS = new Set(["outdoor", "free", "ticketed", "booking", "exterior"]);
const themeIds = new Set(themes.map((t) => t.id));
const partNs = new Set(parts.map((p) => p.n));
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

// Roughly the City of London fringe; catches swapped lat/lng and typos.
const inLondon = ([lat, lng]) => lat > 51.49 && lat < 51.57 && lng > -0.18 && lng < -0.07;

if (!HHMM.test(meta.plannedStart)) fail("meta", `plannedStart "${meta.plannedStart}" is not HH:MM`);
if (!inLondon(meta.start.coords)) fail("meta.start", "coords outside London");
if (!inLondon(meta.finish.coords)) fail("meta.finish", "coords outside London");

const ids = new Set();
const itemIds = new Set();
let lastPlan = -1;
let lastPart = 0;

stops.forEach((s, i) => {
  const at = `stop ${i + 1} (${s.id ?? "no id"})`;
  for (const f of ["id", "part", "title", "tagline", "duration", "plan", "coords", "access", "getThere"]) {
    if (s[f] == null || s[f] === "") fail(at, `missing ${f}`);
  }
  if (ids.has(s.id)) fail(at, "duplicate id");
  ids.add(s.id);
  if (s.id && !/^[a-z0-9-]+$/.test(s.id)) fail(at, "id must be lowercase-kebab (it appears in URLs)");
  if (!partNs.has(s.part)) fail(at, `unknown part ${s.part}`);
  if (s.part < lastPart) fail(at, "parts are out of order");
  lastPart = s.part;
  if (typeof s.plan !== "number" || s.plan < lastPlan) fail(at, `plan (${s.plan}) must be a number, not earlier than the previous stop (${lastPlan})`);
  lastPlan = s.plan;
  if (!Array.isArray(s.coords) || s.coords.length !== 2 || !inLondon(s.coords)) fail(at, `coords ${JSON.stringify(s.coords)} look wrong`);
  if (!ACCESS.has(s.access)) fail(at, `access "${s.access}" must be one of ${[...ACCESS].join(", ")}`);
  if (!Array.isArray(s.getThere) || !s.getThere.length) fail(at, "getThere needs at least one paragraph");

  for (const it of s.lookFor?.items || []) {
    if (!it.id || itemIds.has(it.id)) fail(at, `look-for item id "${it.id}" missing or duplicated (ids keep ticks saved)`);
    itemIds.add(it.id);
    if (!it.text) fail(at, `item ${it.id} has no text`);
    for (const th of it.themes || []) if (!themeIds.has(th)) fail(at, `item ${it.id} uses unknown theme "${th}"`);
  }
  if (s.lookFor && !s.lookFor.label) fail(at, "lookFor needs a label");

  const r = s.rules;
  if (r) {
    for (const d of r.closedDays || []) if (!Number.isInteger(d) || d < 0 || d > 6) fail(at, `closedDays has ${d}; use 0 (Sun) to 6 (Sat)`);
    for (const k of ["opens", "closes"]) if (r[k] && !HHMM.test(r[k])) fail(at, `rules.${k} "${r[k]}" is not HH:MM`);
  }
  if (s.closure) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.closure.from || "") || closureDate(s) === "Invalid Date") fail(at, `closure.from "${s.closure.from}" is not a YYYY-MM-DD date`);
    for (const f of ["label", "outlook"]) if (!s.closure[f]) fail(at, `closure needs ${f}`);
  }
  for (const src of s.sources || []) if (!/^https:\/\//.test(src.url)) fail(at, `source URL must be https: ${src.url}`);
});

if (meta.finishPlan < lastPlan) fail("meta", "finishPlan is earlier than the last stop");
for (const b of beforeYouGo) if (!b.id || !b.title || !b.text) fail(`beforeYouGo ${b.id}`, "needs id, title and text");
for (const e of finish.extensions.items) if (!inLondon(e.coords)) fail(`extension ${e.name}`, "coords outside London");

// Every theme should be illustrated somewhere on the route.
for (const t of themes) {
  const n = stops.flatMap((s) => s.lookFor?.items || []).filter((it) => it.themes?.includes(t.id)).length;
  if (!n) fail(`theme ${t.id}`, "no look-for items are tagged with it");
}

// The service worker must precache every file the app shell needs.
const sw = readFileSync(join(root, "sw.js"), "utf8");
const precached = [...sw.matchAll(/"\.\/([^"]*)"/g)].map((m) => m[1]).filter(Boolean);
for (const f of precached) if (!existsSync(join(root, f))) fail("sw.js", `precaches ./${f}, which doesn't exist`);
for (const f of ["index.html", "styles.css", "app.js", "content/tour.js", "lib/report.js", "lib/closure.js", "vendor/leaflet.js"]) {
  if (!precached.includes(f)) fail("sw.js", `doesn't precache ./${f}`);
}

// Photos: every one must attach to something, exist on disk, and carry a usable credit.
const FREE_LICENCE = /^(CC0|Public domain|CC BY(-SA)? [0-9.]+)$/;
const stopById = Object.fromEntries(stops.map((s) => [s.id, s]));
for (const [key, p] of Object.entries(photos)) {
  const at = `photo "${key}"`;
  const [stopId, itemId] = key.split("--");
  if (key !== "hero") {
    if (!stopById[stopId]) fail(at, `no stop with id "${stopId}"`);
    else if (itemId && !stopById[stopId].lookFor?.items.some((it) => it.id === itemId)) fail(at, `stop "${stopId}" has no look-for item "${itemId}"`);
  }
  if (!p.src || !existsSync(join(root, p.src))) fail(at, `image file ${p.src} not found`);
  if (!(p.w > 0 && p.h > 0)) fail(at, "needs w and h (prevents the page jumping while it loads)");
  if (p.w % 2 || p.h % 2) fail(at, `${p.w}x${p.h}: odd dimensions; Chrome may not paint this AVIF`);
  if (!p.alt || p.alt.length < 15 || /^TODO/i.test(p.alt)) fail(at, "needs a descriptive alt text");
  if (!p.author) fail(at, "missing author (licence requires credit)");
  if (!FREE_LICENCE.test(p.license || "")) fail(at, `licence "${p.license}" isn't one we can use`);
  if (!/^CC0|Public domain/.test(p.license) && !/^https?:\/\/creativecommons\.org\//.test(p.licenseUrl || "")) fail(at, "missing licenseUrl");
  if (!/^https:\/\//.test(p.source || "")) fail(at, "missing source URL");
}
// Firefox can't show AVIFs stored as a grid of tiles (which `sips` writes).
for (const [key, p] of Object.entries(photos)) {
  if (!p.src || !existsSync(join(root, p.src))) continue;
  const bytes = readFileSync(join(root, p.src), "latin1");
  // An "infe" box declares each item's type, after a 2-byte (v2) or 4-byte (v3) id.
  if (/infe(\x02[\s\S]{7}|\x03[\s\S]{9})grid/.test(bytes)) fail(`photo "${key}"`, "tiled (grid) AVIF, which Firefox can't show: re-encode it as in the README");
}
const swPhotos = [...(sw.match(/\.\.\.\[([\s\S]*?)\]\.map/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const photoKeys = Object.keys(photos);
for (const k of photoKeys) if (!swPhotos.includes(k)) fail("sw.js", `doesn't precache photo "${k}"`);
for (const k of swPhotos) if (!photos[k]) fail("sw.js", `precaches photo "${k}", which isn't in content/photos.js`);
for (const k of swPhotos) if (!existsSync(join(root, "images", `${k}.avif`))) fail("sw.js", `images/${k}.avif doesn't exist`);
if (!precached.includes("content/photos.js")) fail("sw.js", "doesn't precache ./content/photos.js");

if (problems.length) {
  console.error(`✗ ${problems.length} problem(s) in tour content:\n  ` + problems.join("\n  "));
  process.exit(1);
}
const items = stops.reduce((n, s) => n + (s.lookFor?.items.length || 0), 0);
console.log(`✓ ${stops.length} stops, ${items} look-for items, ${themes.length} themes, ${photoKeys.length} photos, all good.`);
