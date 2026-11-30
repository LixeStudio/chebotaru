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
