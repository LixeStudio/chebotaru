<template>
  <div class="wrapper">
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <CookieConsent v-if="cookieBannerOpen" />
  </div>
</template>

<script setup>
import { useCookieConsent } from "@/composables/useCookieConsent";
import { parsePlerdyConfig, plerdySnippet } from "@/utils/plerdy";

const { t } = useI18n();
// the banner's code is a separate small file, requested only when the banner is shown (plugins/gtag.client.ts
// opens it after hydration for a visitor who has not answered yet)
const CookieConsent = defineAsyncComponent(() => import("@/components/CookieConsent.vue"));
const { bannerOpen: cookieBannerOpen } = useCookieConsent();
// only lang/dir here (reactive, follows the language switcher);
// canonical and hreflang links are set per page by usePageSeo
const i18nHead = useLocaleHead({ seo: false });
// Plerdy marker for its "Check installation": a script that is never run (type text/plain). The tracker itself is
// started by plugins/plerdy.client.ts only after the cookie consent.
const plerdy = parsePlerdyConfig(useRuntimeConfig().public.plerdy);
useHead({
  htmlAttrs: {
    lang: () => i18nHead.value.htmlAttrs?.lang,
    dir: () => i18nHead.value.htmlAttrs?.dir,
  },
  meta: [
    { property: "og:site_name", content: () => t("seo.siteName") },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@chebotaru.a" },
    { name: "twitter:creator", content: "@chebotaru.a" },
    // color of the browser's own top bar (Safari, in-app browsers): the white of the sticky header
    { name: "theme-color", content: "#ffffff" },
  ],
  script: plerdy ? [{ type: "text/plain", "data-plerdy_code": "1", innerHTML: plerdySnippet(plerdy) }] : [],
  // Manrope is self-hosted by @nuxt/fonts (see "fonts" in nuxt.config.ts)
});
</script>

<style lang="scss"></style>
