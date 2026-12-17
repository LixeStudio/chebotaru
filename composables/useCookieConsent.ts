// The visitor's answer to the cookie banner: Google Analytics (plugins/gtag.client.ts) and Plerdy
// (plugins/plerdy.client.ts) load only after "Accept".
// The answer lives in localStorage, not in a cookie, so the server-rendered HTML stays the same for everyone
// and the banner (components/CookieConsent.vue) is only decided in the browser.

import { parsePlerdyConfig } from "../utils/plerdy.ts";

export type ConsentChoice = "granted" | "denied";

const STORAGE_KEY = "chebotaru-cookie-consent";
// ask again after a year, as EU regulators recommend
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

export function readStoredConsent(): ConsentChoice | null {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        if (!saved || (saved.analytics !== "granted" && saved.analytics !== "denied")) return null;
        if (typeof saved.at !== "number" || Date.now() - saved.at > MAX_AGE_MS) return null;
        return saved.analytics;
    } catch {
        // private mode or blocked storage: ask again on every visit, analytics stays off until "Accept"
        return null;
    }
}

function storeConsent(choice: ConsentChoice) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ analytics: choice, at: Date.now() }));
    } catch {
        // the choice still applies for this visit
    }
}

export function useCookieConsent() {
    // null = not answered yet (or not read yet: the server never knows)
    const choice = useState<ConsentChoice | null>("cookie-consent", () => null);
    const bannerOpen = useState<boolean>("cookie-consent-banner", () => false);
    // the banner and the footer link exist only when the site has something to ask about: a Google Analytics ID or Plerdy
    const publicConfig = useRuntimeConfig().public;
    const analyticsEnabled = !!publicConfig.gtag?.id || !!parsePlerdyConfig(publicConfig.plerdy);
    // the stored answer is read once per visit: the plugins of both trackers ask, the first one does it
    const answerRead = useState<boolean>("cookie-consent-read", () => false);
    const readConsent = () => {
        if (answerRead.value) return;
        answerRead.value = true;
        choice.value = readStoredConsent();
        bannerOpen.value = choice.value === null;
    };

    const decide = (value: ConsentChoice) => {
        storeConsent(value);
        choice.value = value;
        bannerOpen.value = false;
    };

    return {
        choice,
        bannerOpen,
        analyticsEnabled,
        readConsent,
        accept: () => decide("granted"),
        decline: () => decide("denied"),
        openSettings: () => {
            bannerOpen.value = true;
        },
    };
}
