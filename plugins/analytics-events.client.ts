/**
 * Contact clicks: one listener on the whole page, so the templates with the links stay as they are.
 * A click on a Telegram, WhatsApp, e-mail or Instagram link sends the matching contact_* event, and request_contact
 * as well when the link is inside the contacts popup (.contacts-popup). Links inside the text of an article do not count.
 * In the popup the click also sends lead_<messenger>: the popup opens only on the page of a painting, so in GA the page
 * address of that event says about which painting the visitor wrote, and its name says where.
 */
import { contactEvent, leadEvent } from "~/utils/analytics-events";

export default defineNuxtPlugin(() => {
  const { track } = useAnalyticsEvent();

  document.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      if (!link || link.closest(".body__text-block")) return;
      const name = contactEvent(link.getAttribute("href") ?? "");
      if (!name) return;
      track(name);
      if (link.closest(".contacts-popup")) {
        track("request_contact");
        track(leadEvent(name));
      }
    },
    true,
  );
});
