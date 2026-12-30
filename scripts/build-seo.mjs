// Generates everything search engines and AI agents read, straight from content/tour.js:
//   stop/<id>/index.html   one plain HTML page per stop (the app itself lives at #/ URLs, which crawlers ignore)
//   sitemap.xml            home page + every stop page
//   llms.txt               short Markdown overview for AI agents (https://llmstxt.org)
//   llms-full.txt          the whole tour as one Markdown file
//   index.html             two generated regions: JSON-LD in <head>, and a text version of the
//                          home page inside #app (hidden once JavaScript runs; the app replaces it)
//
// Run: npm run seo          (rewrites the files)
//      npm run seo -- --check   (fails if they're out of date; `npm run check` does this)

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { meta, stops, parts, themes, themesOutro, beforeYouGo, finish } from "../content/tour.js";
import { photos } from "../content/photos.js";
import { reportUrl } from "../lib/report.js";
import { closureNotice } from "../lib/closure.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.barbicantour.uk";
const REPORT_EMAIL = "reports@barbicantour.uk"; // also in app.js
const LICENCE_URL = "https://creativecommons.org/licenses/by-nc-sa/4.0/";
const SHARE_IMAGE = `${SITE}/images/social.jpg`;
const SHARE_ALT = photos.hero.alt;
const HOME_TITLE = "Barbican Estate · architecture tour";
const ACCESS = { outdoor: null, free: "Free interior", ticketed: "Ticketed", booking: "Free · book ahead", exterior: "Exterior only" };

/* ───────────── small helpers ───────────── */

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const decode = (s) => s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const plain = (s) => decode(String(s).replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
// These pages can't switch by date, so a stop with a closure is described as "closed from <date>"
// and leaves out its directions, opening details and checklist.
const forPage = (s) =>
  s.closure ? { ...s, getThere: null, onArrival: null, practical: null, lookFor: null, tip: null, access: null, duration: closureNotice(s) } : s;
const stopUrl = (id) => `${SITE}/stop/${id}/`;
const stopPath = (id) => `/stop/${id}/`;

// Inline HTML in tour.js may link to other screens of the app ("#/stop/x", "#/map"). In the static
// pages, stop links become real stop pages and everything else opens the app.
const fixLinks = (html) =>
  html.replace(/href="#\/stop\/([a-z0-9-]+)"/g, (_, id) => `href="${stopPath(id)}"`).replace(/href="#\//g, 'href="/#/');

const toMd = (html) =>
  decode(
    html
      .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g, (_, u, t) => `[${plain(t)}](${mdUrl(u)})`)
      .replace(/<(strong|b)>(.*?)<\/\1>/g, "**$2**")
      .replace(/<(em|i)>(.*?)<\/\1>/g, "*$2*")
      .replace(/<[^>]+>/g, ""),
  ).replace(/\s+/g, " ").trim();
const mdUrl = (u) => {
  const m = u.match(/^#\/stop\/([a-z0-9-]+)$/);
  if (m) return stopUrl(m[1]);
  return u.startsWith("#/") ? `${SITE}/${u}` : u;
};

const truncate = (s, n) => {
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};
const firstSentence = (s) => (plain(s).match(/^.*?[.!?](?=\s|$)/) || [plain(s)])[0];

const stopSummary = (s, i) => {
  const lead = s.closure ? `${closureNotice(s)}.` : firstSentence((s.context || s.onArrival || s.getThere)[0]);
  return truncate(`Stop ${i + 1} of ${stops.length} on a self-guided Barbican Estate tour: ${s.tagline.replace(/\.$/, "")}. ${lead}`, 158);
};

const credit = (p) =>
  `Photo: ${esc(p.author)}, <a href="${esc(p.licenseUrl)}" rel="noopener">${esc(p.license)}</a> · <a href="${esc(p.source)}" rel="noopener">Wikimedia Commons</a>`;
const figure = (key, eager) => {
  const p = photos[key];
  if (!p) return "";
  return `<figure><img src="/${esc(p.src)}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" ${eager ? "" : 'loading="lazy" '}decoding="async"><figcaption>${credit(p)}</figcaption></figure>`;
};

const paras = (arr) => (arr || []).map((p) => `<p>${fixLinks(p)}</p>`).join("\n");

/* ───────────── JSON-LD ───────────── */

const geo = ([lat, lng]) => ({ "@type": "GeoCoordinates", latitude: lat, longitude: lng });
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

const tripLd = () => ({
  "@context": "https://schema.org",
  "@type": "TouristTrip",
  "@id": `${SITE}/#trip`,
  name: "Barbican Estate: self-guided architecture walking tour",
  description: plain(meta.intro[2]) + " " + plain(meta.intro[1]),
  url: `${SITE}/`,
  inLanguage: "en-GB",
  isAccessibleForFree: true,
  license: LICENCE_URL,
  image: SHARE_IMAGE,
  touristType: "Architecture enthusiasts",
  itinerary: {
    "@type": "ItemList",
    numberOfItems: stops.length,
    itemListElement: stops.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: { "@type": "TouristAttraction", name: s.title, url: stopUrl(s.id), geo: geo(s.coords) },
    })),
  },
});

const stopLd = (s, i) => ({
  "@context": "https://schema.org",
  "@type": "TouristAttraction",
  name: s.title,
  description: stopSummary(s, i),
  url: stopUrl(s.id),
  inLanguage: "en-GB",
  geo: geo(s.coords),
  image: photos[s.id] ? `${SITE}/${photos[s.id].src}` : SHARE_IMAGE,
  isAccessibleForFree: s.access === "outdoor" || s.access === "free" || s.access === "exterior" || s.access === "booking",
  isPartOf: { "@id": `${SITE}/#trip` },
});

/* ───────────── shared page <head> ───────────── */

const social = ({ title, description, url }) => `  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Barbican Estate tour">
  <meta property="og:locale" content="en_GB">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SHARE_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(SHARE_ALT)}">
  <meta name="twitter:card" content="summary_large_image">`;

/* ───────────── stop pages ───────────── */

const footer = (s, i) => `<footer class="credits"><p>Something wrong or out of date? <a href="${esc(reportUrl({ email: REPORT_EMAIL, tour: "Barbican Estate tour", page: `${i + 1}. ${s.title}`, url: stopUrl(s.id) }))}">Report a problem</a></p><p><b>Free to use, forever.</b> © 2026 Dilyan Damyanov. An independent guide, not affiliated with the Barbican Centre or the City of London. Tour text: <a href="${LICENCE_URL}" rel="license noopener">CC BY-NC-SA 4.0</a>. Code: <a href="https://github.com/dilyand/barbican" rel="noopener">AGPL-3.0, on GitHub</a>.</p></footer>`;

function stopPage(stop, i) {
  const s = forPage(stop);
  const part = parts.find((p) => p.n === s.part);
  const prev = stops[i - 1];
  const next = stops[i + 1];
  const title = `${s.title} · Barbican Estate tour`;
  const desc = stopSummary(s, i);
  const url = stopUrl(s.id);
  const items = s.lookFor?.items || [];
  const access = ACCESS[s.access];
  const nav = (st, label) => (st ? `<a href="${stopPath(st.id)}"><small>${label}</small><b>${esc(st.title)}</b></a>` : "<span></span>");

  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#1a1918">
  <link rel="icon" href="/icons/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/icons/icon-180.png">
  <link rel="stylesheet" href="/static-page.css">
${social({ title, description: desc, url })}
  ${ld(stopLd(stop, i))}
</head>
<body>
  <header class="top"><a href="/">← Barbican Estate tour</a></header>
  <main>
    <article>
      <p class="kicker">Stop ${i + 1} of ${stops.length} · Part ${s.part}: ${esc(part.title)}</p>
      <h1>${esc(s.title)}</h1>
      <p class="tagline">${esc(s.tagline)}</p>
      <p class="facts">${esc(s.duration)}${access ? ` · ${access}` : ""}${s.optional ? " · optional detour" : ""}${s.grid ? ` · estate map ${esc(s.grid)}` : ""}</p>
      <p><a class="btn" href="/#/stop/${s.id}">Open this stop in the interactive tour</a></p>
      ${figure(s.id, true)}
${s.closure ? `\n      <aside class="tip"><b>${esc(closureNotice(s))}.</b> ${esc(s.closure.outlook)}</aside>\n      ${(stop.lookFor?.items || []).map((it) => figure(`${s.id}--${it.id}`)).join("")}` : ""}
${s.getThere ? `      <h2>Getting here</h2>\n      ${paras(s.getThere)}` : "      <h2>Where it is</h2>"}
      <p><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${s.coords[0]},${s.coords[1]}&amp;travelmode=walking" rel="noopener">Walking directions ↗</a></p>
${s.onArrival ? `\n      <h2>When you arrive</h2>\n      ${paras(s.onArrival)}` : ""}
${s.levels ? `\n      <h2>Level by level</h2>\n      <ul>${s.levels.map((l) => `<li><b>${fixLinks(l.level)}</b> ${fixLinks(l.text)}</li>`).join("")}</ul>` : ""}
${items.length ? `\n      <h2>${esc(s.lookFor.label)}</h2>\n      <ul class="look">${items.map((it) => `<li>${fixLinks(it.text)}${figure(`${s.id}--${it.id}`)}</li>`).join("\n")}</ul>` : ""}
${s.tip ? `\n      <aside class="tip"><b>${esc(s.tip.label)}</b> ${fixLinks(s.tip.text)}</aside>` : ""}
${s.context ? `\n      <h2>Background</h2>\n      ${paras(s.context)}` : ""}
${s.practical ? `\n      <h2>Practical</h2>\n      ${paras(s.practical)}` : ""}
${s.nearby ? `\n      <h2>Also here</h2>\n      <ul>${s.nearby.map((n) => `<li><b>${fixLinks(n.title)}</b> ${fixLinks(n.text)}</li>`).join("")}</ul>` : ""}
${s.sources ? `\n      <h2>Sources</h2>\n      <ul>${s.sources.map((x) => `<li><a href="${esc(x.url)}" rel="noopener">${esc(x.label)} ↗</a></li>`).join("")}</ul>` : ""}
      <nav class="pager" aria-label="Previous and next stop">${nav(prev, `← Stop ${i}`)}${nav(next, `Stop ${i + 2} →`)}</nav>
      <p><a class="btn" href="/#/stop/${s.id}">Open this stop in the interactive tour</a></p>
    </article>
  </main>
  ${footer(s, i)}
</body>
</html>
`;
}

/* ───────────── home page: JSON-LD + text version inside #app ───────────── */

function homeFallback() {
  return `<div class="seo-fallback">
      <h1>Barbican Estate: a self-guided architecture walking tour</h1>
      <noscript><p>The interactive guide (map, checklist, offline use) needs JavaScript. The text version below works without it.</p></noscript>
      ${meta.intro.map((p) => `<p>${fixLinks(p)}</p>`).join("\n      ")}
      <ul>${meta.facts.map((f) => `<li><b>${esc(f.label)}:</b> ${esc(f.value)}</li>`).join("")}</ul>
      <h2>The route, stop by stop</h2>
      ${parts
        .map(
          (p) => `<h3>Part ${p.n}: ${esc(p.title)}</h3>
      <p>${esc(p.blurb)}</p>
      <ol start="${stops.findIndex((s) => s.part === p.n) + 1}">${stops
            .filter((s) => s.part === p.n)
            .map((s) => `<li><a href="${stopPath(s.id)}">${esc(s.title)}</a>: ${esc(s.tagline)}${s.closure ? ` . ${esc(closureNotice(s))}` : ""}</li>`)
            .join("")}</ol>`,
        )
        .join("\n      ")}
      <p>Tour text: <a href="${LICENCE_URL}" rel="license noopener">CC BY-NC-SA 4.0</a>. © 2026 Dilyan Damyanov. <a href="/llms.txt">llms.txt</a></p>
    </div>`;
}

function patchIndex(html) {
  const region = (name, body, indent) => {
    const re = new RegExp(`(<!-- ${name}:start[^>]*-->)[\\s\\S]*?(<!-- ${name}:end -->)`);
    if (!re.test(html)) throw new Error(`index.html is missing the <!-- ${name}:start --> / <!-- ${name}:end --> markers`);
    html = html.replace(re, (_, a, b) => `${a}\n${body}\n${indent}${b}`);
  };
  region("seo-ld", `  ${ld(tripLd())}`, "  ");
  region("seo-text", `    ${homeFallback()}`, "    ");
  return html;
}

/* ───────────── sitemap, llms.txt, llms-full.txt ───────────── */

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc></url>
${stops.map((s) => `  <url><loc>${stopUrl(s.id)}</loc></url>`).join("\n")}
</urlset>
`;

const LICENCE_NOTE = `Tour text is CC BY-NC-SA 4.0 (${LICENCE_URL}): quote and share it with a link back to ${SITE}/, non-commercially. The author asks that it is not used to train AI models. Photos are from Wikimedia Commons under free licences and are credited on each page.`;

const llmsTxt = () => `# Barbican Estate: self-guided architecture walking tour

> A free, phone-first walking guide to the Barbican Estate in London (Brutalist, 1960s–70s): ${stops.length} stops from ${meta.start.name} to ${meta.finish.name}, with directions, what to look for, background and opening information at each stop. ${meta.facts.find((f) => f.label === "Duration").value}, about ${meta.facts.find((f) => f.label === "Distance").value.replace("About ", "")}.

${LICENCE_NOTE}

## The tour, in walking order

${stops.map((s, i) => `- [${i + 1}. ${s.title}](${stopUrl(s.id)}): ${s.tagline}. ${forPage(s).duration}${s.optional ? ", optional detour" : ""}`).join("\n")}

## Optional

- [The whole tour as one Markdown file](${SITE}/llms-full.txt): every stop, in order, with practical details and sources
- [Interactive app](${SITE}/): map, checklist and offline use, for people on the route
- [Source code and content on GitHub](https://github.com/dilyand/barbican)
`;

function llmsFull() {
  const out = [];
  out.push(`# Barbican Estate: ${meta.subtitle.toLowerCase()}`, "");
  out.push(`Source: ${SITE}/ · ${LICENCE_NOTE}`, "");
  out.push(...meta.intro.flatMap((p) => [toMd(p), ""]));
  out.push("## At a glance", "", ...meta.facts.map((f) => `- **${f.label}:** ${f.value}`), "");
  out.push("## Before you go", "");
  for (const b of beforeYouGo) out.push(`- **${b.title}.** ${toMd(b.text)}${b.link ? ` [${b.link.label}](${b.link.url})` : ""}`);
  out.push("", "## What to look for: seven recurring themes", "", ...themes.map((t) => `- **${t.name}:** ${t.text}`), "", themesOutro, "");
  for (const p of parts) {
    out.push(`## Part ${p.n}: ${p.title}`, "", p.blurb, "");
    stops.map(forPage).forEach((s, i) => {
      if (s.part !== p.n) return;
      out.push(`### ${i + 1}. ${s.title}: ${s.tagline}`, "", `URL: ${stopUrl(s.id)}`);
      out.push(`${s.closure ? "Status" : "Time"}: ${s.duration}${s.closure ? `. ${s.closure.outlook}` : ""}${ACCESS[s.access] ? ` · ${ACCESS[s.access]}` : ""}${s.optional ? " · optional detour" : ""}${s.grid ? ` · official estate map ${s.grid}` : ""}`);
      out.push(`Location: ${s.coords[0]}, ${s.coords[1]}`, "");
      const block = (label, arr) => arr?.length && out.push(`**${label}**`, "", ...arr.flatMap((t) => [toMd(t), ""]));
      block("Getting here", s.getThere);
      block("When you arrive", s.onArrival);
      if (s.levels) out.push("**Level by level**", "", ...s.levels.map((l) => `- ${toMd(l.level)} ${toMd(l.text)}`), "");
      if (s.lookFor?.items.length) out.push(`**${s.lookFor.label}**`, "", ...s.lookFor.items.map((it) => `- ${toMd(it.text)}`), "");
      if (s.tip) out.push(`**${s.tip.label}** ${toMd(s.tip.text)}`, "");
      block("Background", s.context);
      block("Practical", s.practical);
      if (s.nearby) out.push("**Also here**", "", ...s.nearby.map((n) => `- ${toMd(n.title)}: ${toMd(n.text)}`), "");
      if (s.sources) out.push("Sources: " + s.sources.map((x) => `[${x.label}](${x.url})`).join(" · "), "");
    });
  }
  out.push("## Finishing", "", ...finish.getThere.flatMap((t) => [toMd(t), ""]));
  out.push(finish.extensions.intro, "", ...finish.extensions.items.map((e) => `- **${e.name}** (${e.distance}): ${e.text}`), "", finish.extensions.outro, "");
  return out.join("\n");
}

/* ───────────── assemble, then write or check ───────────── */

export function buildAll() {
  const files = new Map();
  stops.forEach((s, i) => files.set(`stop/${s.id}/index.html`, stopPage(s, i)));
  files.set("sitemap.xml", sitemap());
  files.set("llms.txt", llmsTxt());
  files.set("llms-full.txt", llmsFull());
  files.set("index.html", patchIndex(readFileSync(join(root, "index.html"), "utf8")));
  return files;
}

const staleDirs = (files) => {
  const dir = join(root, "stop");
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !files.has(`stop/${d.name}/index.html`))
    .map((d) => d.name);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const files = buildAll();
  const problems = [];
  for (const [path, content] of files) {
    const abs = join(root, path);
    const current = existsSync(abs) ? readFileSync(abs, "utf8") : null;
    if (current === content) continue;
    if (check) problems.push(`${path} is out of date`);
    else {
      mkdirSync(dirname(abs), { recursive: true });
      writeFileSync(abs, content);
    }
  }
  for (const name of staleDirs(files)) {
    if (check) problems.push(`stop/${name}/ belongs to a stop that no longer exists`);
    else rmSync(join(root, "stop", name), { recursive: true });
  }
  if (check && problems.length) {
    console.error(`${problems.join("\n")}\nRun: npm run seo`);
    process.exit(1);
  }
  console.log(check ? "SEO files are up to date." : `Wrote ${files.size} files (${stops.length} stop pages).`);
}
