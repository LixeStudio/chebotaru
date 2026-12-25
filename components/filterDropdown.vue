<template>
  <div
    ref="rootRef"
    class="dropdown-filter"
    :class="{ opened: isOpened }"
    @keydown.esc="closeOnEscape"
  >
    <!-- a disclosure button: it shows and hides the list below (aria-controls points to its id) -->
    <button
      ref="toggleRef"
      type="button"
      class="dropdown-filter__toggle"
      :aria-expanded="isOpened.toString()"
      :aria-controls="dropdownId"
      @click="toggleMenu"
    >
      {{ props.dropDowntitle }}
      <span class="dropdown-filter__icon" aria-hidden="true"></span>
    </button>

    <div :id="dropdownId" class="dropdown-filter__dropdown" :hidden="!isOpened">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useOutsideClick } from "@/composables/useOutsideClick";
const emit = defineEmits(["toggle", "close"]);
const props = defineProps({
  dropDowntitle: {
    type: String,
    required: true,
  },
  dropdownId: {
    type: String,
    required: true,
  },
  isOpened: {
    type: Boolean,
    required: true,
  },
});

const toggleMenu = () => {
  emit("toggle");
};

const rootRef = ref(null);
const toggleRef = ref(null);
useOutsideClick(
  rootRef,
  () => props.isOpened,
  () => emit("close")
);
// Esc closes only this list (not the whole filter panel) and returns the focus to its button
const closeOnEscape = (event) => {
  if (!props.isOpened) return;
  event.stopPropagation();
  emit("close");
  toggleRef.value?.focus();
};
</script>
