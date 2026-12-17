// Plerdy (heatmaps): what the site needs to know about it, as pure code with no Nuxt imports,
// so it runs in the unit tests (tests/plerdy.test.ts). The plugin that loads it is plugins/plerdy.client.ts.

export type PlerdyConfig = { suid: number; hash: string };

/** The script Plerdy asks to install (its own snippet loads exactly this file). */
export const PLERDY_SCRIPT = "https://a.plerdy.com/public/js/click/main.js";

/**
 * The two numbers of the Plerdy snippet (`_suid` and `_site_hash_code`) from the runtime config.
 * Anything that is not a positive whole number and a 32-character hex hash means "Plerdy is off", so a half-filled
 * environment never loads a broken tracker.
 */
export function parsePlerdyConfig(raw: { suid?: unknown; hash?: unknown } | null | undefined): PlerdyConfig | null {
    const suid = Number(raw?.suid);
    const hash = String(raw?.hash ?? "").trim().toLowerCase();
    if (!Number.isInteger(suid) || suid <= 0 || !/^[a-f0-9]{32}$/.test(hash)) return null;
    return { suid, hash };
}

/** A cookie that Plerdy set (the names are not documented, so by name): removed when consent is withdrawn. */
export const isPlerdyCookieName = (name: string) => /plerdy/i.test(name);

/**
 * The snippet exactly as Plerdy hands it out, for a marker in the page head: a `text/plain` script, which a browser
 * never runs, so nothing is loaded and no consent is bypassed. Plerdy's "Check installation" reads the page source and
 * looks for its code there; the real tracker is started by plugins/plerdy.client.ts, only after "Accept".
 */
export function plerdySnippet(config: PlerdyConfig): string {
    return [
        "(function(w,d){",
        "  if(w.__plerdyCode)return;",
        "  w.__plerdyCode=1;",
        '  w._protocol=w.location.protocol=="https:"?"https://":"http://";',
        `  w._site_hash_code="${config.hash}";`,
        `  w._suid=${config.suid};`,
        '  var s=d.createElement("script");',
        "  s.async=true;",
        '  s.referrerPolicy="strict-origin-when-cross-origin";',
        `  s.src="${PLERDY_SCRIPT}?v="+Math.random();`,
        "  d.head.appendChild(s);",
        "})(window,document);",
    ].join("\n");
}
