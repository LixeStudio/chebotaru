<template>
  <section class="preview">
    <div class="preview__container">
      <h1 class="preview__title">
        <span class="visually-hidden">{{
          t("pages.home.previewSection.titleSpan")
        }}</span>
        <NuxtImg
          src="/images/pages/home/logo.svg"
          :alt="t('pages.home.previewSection.titleImgAlt')"
          width="969"
          height="201"
          fetchpriority="high"
          preload
        />
      </h1>
    </div>
    <!--
      Playback starts from script after hydration (not the autoplay attribute) so the video does not
      compete with the first render, and is skipped for prefers-reduced-motion and Save-Data.
      Phones get a 720p copy of the same clip. The poster (its first frame, small and blurred so it does not
      delay the LCP logo) is the section's background, not the video's poster: the video stays transparent
      and fades in over it once its first real frame is drawn, so the blur dissolves into the sharp clip
      instead of being swapped for it in one frame.
      AV1 sources ship first (smaller); H.264 follows as a fallback for Safari / older browsers.
      The codecs=… in type lets the browser skip AV1 without downloading it.
    -->
    <video
      ref="videoRef"
      preload="none"
      muted
      loop
      playsinline
      disablepictureinpicture
      aria-hidden="true"
      class="preview__video"
      :class="{ 'preview__video--shown': shown }"
    >
      <source
        media="(max-width: 767px)"
        src="/videos/preview-video-720-av1-v3.mp4"
        type='video/mp4; codecs="av01.0.05M.10"'
      />
      <source
        media="(max-width: 767px)"
        src="/videos/preview-video-720-v3.mp4"
        type="video/mp4"
      />
      <source
        src="/videos/preview-video-av1-v3.mp4"
        type='video/mp4; codecs="av01.0.08M.10"'
      />
      <source src="/videos/preview-video-v3.mp4" type="video/mp4" />
      {{ t("pages.home.previewSection.noVideoText") }}
    </video>
  </section>
</template>

<script setup>
const { t } = useI18n();
const videoRef = ref(null);
const shown = ref(false);

// reveal the video only after a frame of it is on screen, so the fade starts from real footage
const revealOnFirstFrame = (video) => {
  if (typeof video.requestVideoFrameCallback === "function") {
    video.requestVideoFrameCallback(() => (shown.value = true));
  } else {
    video.addEventListener("playing", () => (shown.value = true), { once: true });
  }
};

const showStill = (video) => {
  video.poster = "/videos/preview-still.webp";
  shown.value = true;
};

const startVideo = () => {
  const video = videoRef.value;
  if (!video) return;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const saveData = navigator.connection?.saveData === true;
  if (reducedMotion || saveData) {
    // no motion: show a still from the clip instead of its first frame
    showStill(video);
    return;
  }
  video.muted = true;
  revealOnFirstFrame(video);
  video.play().catch(() => showStill(video));
};

onMounted(startVideo);
</script>
