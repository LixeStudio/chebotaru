import { onBeforeUnmount, onMounted, type Ref } from "vue";

/**
 * Calls `onOutside` when a click lands outside `element` while `isActive()` is true (an open dropdown or panel).
 * - `click`, not `pointerdown`: scrolling the page with a finger must not close anything, and a clicked link still works.
 * - The listener is on the app root, not on document: iOS Safari does not send clicks on plain (non-interactive)
 *   elements when the only listener is on document or body.
 */
export function useOutsideClick(element: Ref<HTMLElement | null>, isActive: () => boolean, onOutside: () => void) {
    let root: HTMLElement | null = null;

    const handleClick = (event: MouseEvent) => {
        if (!isActive() || !element.value) return;
        // composedPath: correct even if the clicked element was removed by its own click handler
        if (!event.composedPath().includes(element.value)) onOutside();
    };

    onMounted(() => {
        root = document.getElementById("__nuxt") ?? document.body;
        root.addEventListener("click", handleClick);
    });
    onBeforeUnmount(() => root?.removeEventListener("click", handleClick));
}
