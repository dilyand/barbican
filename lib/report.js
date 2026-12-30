// The "Report a problem" link: an email with the tour, the page and its address already filled in.
// Plain email works without a server, and an email app can hold it until there's signal.

export function reportUrl({ email, tour, page, url }) {
  const subject = `${tour}: ${page}`;
  const body = ["What's wrong or out of date? A photo helps if you have one.", "", "", "", `Page: ${page}`, `Link: ${url}`].join("\r\n");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
