import { useEffect, useRef } from "react";

const TABBABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function isVisible(el: HTMLElement) {
  if (el.hasAttribute("disabled")) return false;
  if (el.getAttribute("aria-hidden") === "true") return false;
  if (el.tabIndex < 0) return false;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;
  const style = window.getComputedStyle(el);
  if (style.visibility === "hidden" || style.display === "none") return false;
  return true;
}

/**
 * Focus trap for modal-like containers.
 * - On activate: saves the previously focused element, focuses the first tabbable in the container.
 * - While active: wraps Tab / Shift+Tab so focus stays inside.
 * - On deactivate: restores focus to the original trigger.
 */
export function useFocusTrap<T extends HTMLElement>(active: boolean) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (!active) return;
    const container = ref.current;
    if (!container) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const tabbables = () =>
      Array.from(container.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)).filter(
        isVisible
      );

    // Move focus inside on activation
    const first = tabbables()[0];
    if (first) first.focus();
    else container.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const els = tabbables();
      if (els.length === 0) {
        e.preventDefault();
        return;
      }
      const current = document.activeElement as HTMLElement | null;
      const idx = current ? els.indexOf(current) : -1;
      if (e.shiftKey) {
        if (idx <= 0) {
          e.preventDefault();
          els[els.length - 1].focus();
        }
      } else {
        if (idx === -1 || idx === els.length - 1) {
          e.preventDefault();
          els[0].focus();
        }
      }
    };

    // Listen on document so we catch the key before it escapes the container
    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      previouslyFocused?.focus?.();
    };
  }, [active]);

  return ref;
}
