/**
 * Plerdy (heatmaps) loads only with the visitor's consent, exactly like Google Analytics (plugins/gtag.client.ts):
 * nothing is requested from plerdy.com until "Accept" in the cookie banner, and then only after the visitor interacts
 * or after ~3.5 s, so it never sits on the critical path (LCP / TBT / PageSpeed).
 *
 * Never on the subscription pages: the settings page is opened with a private token in the address (?token=…), and a
 * tracker would send the whole address to a third party. If the visitor reaches such a page inside the open site,
 * it is opened as a fresh page load, without the tracker.
 *
 * Needs NUXT_PUBLIC_PLERDY_SUID and NUXT_PUBLIC_PLERDY_HASH (the two numbers of the Plerdy snippet); empty = off.
 */
import { useCookieConsent } from "~/composables/useCookieConsent";
import { isNewsletterPath } from "~/utils/newsletter";
import { isPlerdyCookieName, parsePlerdyConfig, PLERDY_SCRIPT } from "~/utils/plerdy";

type PlerdyWindow = Window & {
  __plerdyCode?: number;
  _protocol?: string;
  _site_hash_code?: string;
  _suid?: number;
};

export default defineNuxtPlugin((nuxtApp) => {
  const config = parsePlerdyConfig(useRuntimeConfig().public.plerdy);
  if (!config) return;

  const { choice, readConsent } = useCookieConsent();
  const interactionEvents = ["pointerdown", "keydown", "scroll", "touchstart"] as const;

  let loaded = false;
  let waiting = false;
  let fallbackTimer = 0;

  // the same snippet that Plerdy shows in its dashboard, but injected by us and only after consent
  const inject = () => {
    const w = window as PlerdyWindow;
    if (w.__plerdyCode) return;
    w.__plerdyCode = 1;
    w._protocol = w.location.protocol === "https:" ? "https://" : "http://";
    w._site_hash_code = config.hash;
    w._suid = config.suid;
    const script = document.createElement("script");
    script.async = true;
    script.referrerPolicy = "strict-origin-when-cross-origin";
    script.setAttribute("data-plerdy_code", "1");
    script.src = `${PLERDY_SCRIPT}?v=${Math.random()}`;
    document.head.appendChild(script);
  };

  const start = () => {
    if (choice.value !== "granted" || loaded || isNewsletterPath(location.pathname)) return;
    loaded = true;
    inject();
  };

  const load = () => {
    clearTimeout(fallbackTimer);
    for (const type of interactionEvents) window.removeEventListener(type, load);
    // after the current frame so the click/scroll handler finishes first
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => start(), { timeout: 2000 });
    else setTimeout(start, 0);
  };

  // a returning visitor who accepted earlier: after the first interaction or ~3.5 s
  const loadWhenIdle = () => {
    if (waiting) return;
    waiting = true;
    for (const type of interactionEvents) window.addEventListener(type, load, { once: true, passive: true });
    const scheduleFallback = () => {
      fallbackTimer = window.setTimeout(load, 3500);
    };
    if (document.readyState === "complete") scheduleFallback();
    else window.addEventListener("load", scheduleFallback, { once: true });
  };

  // consent withdrawn ("Cookie settings" → "Decline"): a tracker that is already running cannot be unloaded,
  // so its cookies are removed and the page is loaded again without it
  const stop = () => {
    removePlerdyCookies();
    if (loaded) location.reload();
  };

  nuxtApp.hook("app:mounted", () => {
    readConsent();
    if (choice.value === "granted") loadWhenIdle();

    watch(choice, (value, previous) => {
      // "Accept" was a click, so no need to wait for another interaction
      if (value === "granted") load();
      else if (value === "denied" && previous === "granted") stop();
    });

    // moving inside the open site to a subscription page while the tracker runs: open that page as a fresh load
    // (without the tracker) before the address in the browser changes, so the tracker never sees it
    nuxtApp.$router.beforeEach((to) => {
      if (!loaded || !isNewsletterPath(to.path)) return;
      location.assign(to.fullPath);
      return false;
    });
  });
});

function removePlerdyCookies() {
  const names = document.cookie
    .split(";")
    .map((part) => part.split("=")[0]?.trim() ?? "")
    .filter(isPlerdyCookieName);
  const parts = location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}
