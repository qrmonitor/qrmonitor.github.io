// Page views and /go/ clicks for GoatCounter (no cookies, no third-party script).
// Same protocol as GoatCounter's count.js: one request to <endpoint>?p=&t=&r=&...
// Configured by the script tag (see src/components/Counter.astro):
//   data-goatcounter="https://<code>.goatcounter.com/count", data-host="<site host>".
// A /go/<id>/ page counts an event "go/<id>" with referrer "src:<page>" and must load
// this script synchronously before its meta refresh.
(() => {
  const script = document.currentScript;
  const endpoint = script?.dataset.goatcounter;
  if (!endpoint || location.hostname !== script.dataset.host) return; // previews, localhost
  if (navigator.webdriver) return; // headless browsers, tests, most bots

  const go = /^\/go\/([a-z0-9-]+)\/$/.exec(location.pathname);
  const src = new URLSearchParams(location.search).get("src");
  /** @type {Record<string, string>} */
  const data = go
    ? { p: `go/${go[1]}`, t: document.title, r: `src:${src || "unknown"}`, e: "true" }
    : { p: location.pathname, t: document.title, r: document.referrer, q: location.search };
  data.s = String(screen.width);
  data.rnd = Math.random().toString(36).slice(2, 7);

  const query = Object.entries(data)
    .filter(([, value]) => value)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
  const url = `${endpoint}?${query}`;
  if (!navigator.sendBeacon?.(url)) new Image().src = url;
})();
