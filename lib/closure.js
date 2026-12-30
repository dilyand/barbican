// Long-term closures, set per stop in content/tour.js:
//   closure: { from: "2027-01-04", label: "Closed for renovation", outlook: "Expected to reopen…" }
// `from` is the first closed day. Shared by app.js and scripts/build-seo.mjs.

const localDay = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Is the stop closed on this date? Uses the device's own calendar day, so it works offline. */
export const isClosed = (stop, now = new Date()) => Boolean(stop.closure) && localDay(now) >= stop.closure.from;

/** "4 January 2027" */
export const closureDate = (stop) =>
  new Date(`${stop.closure.from}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "Closed for renovation from 4 January 2027": true before and after the date, for the static pages. */
export const closureNotice = (stop) => `${stop.closure.label} from ${closureDate(stop)}`;
