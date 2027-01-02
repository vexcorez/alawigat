'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Shared scroll controller state so wheel inertia and programmatic anchor
 * animations never fight each other or snap back.
 */
const controller = {
  currentY: 0,
  targetY: 0,
  wheelRafId: null as number | null,
  anchorRafId: null as number | null,
  lastTime: 0,
  isProgrammatic: false,
};

function getMaxScroll(): number {
  if (typeof window === 'undefined') return 0;
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function stopWheelLoop() {
  if (controller.wheelRafId !== null) {
    cancelAnimationFrame(controller.wheelRafId);
    controller.wheelRafId = null;
  }
}

function stopAnchorLoop() {
  if (controller.anchorRafId !== null) {
    cancelAnimationFrame(controller.anchorRafId);
    controller.anchorRafId = null;
  }
}

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

/**
 * Smoothly animates the window to a target DOM element with velocity-like
 * acceleration and a gentle friction stop below the sticky header.
 */
export function smoothScrollToElement(el: HTMLElement, offset = 76): void {
  if (typeof window === 'undefined') return;

  stopWheelLoop();
  stopAnchorLoop();

  const rect = el.getBoundingClientRect();
  const maxScroll = getMaxScroll();
  const destY = Math.max(0, Math.min(maxScroll, window.scrollY + rect.top - offset));

  if (prefersReducedMotion()) {
    controller.currentY = destY;
    controller.targetY = destY;
    window.scrollTo({ top: destY, behavior: 'auto' });
    return;
  }

  const startY = window.scrollY;
  const distance = destY - startY;
  if (Math.abs(distance) < 2) {
    controller.currentY = destY;
    controller.targetY = destY;
    return;
  }

  // Scale duration cleanly with distance (650ms to 1050ms)
  const duration = Math.max(650, Math.min(1050, 520 + Math.abs(distance) * 0.28));
  const startTime = performance.now();

  const tick = (now: number) => {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / duration);
    // Blend ease-in-out acceleration with crisp quintic glide to rest
    const eased = Math.abs(distance) > 500 ? easeInOutQuart(t) : easeOutQuint(t);
    const nextY = startY + distance * eased;

    controller.isProgrammatic = true;
    controller.currentY = nextY;
    controller.targetY = nextY;
    window.scrollTo({ top: nextY, behavior: 'auto' });
    controller.isProgrammatic = false;

    if (t < 1) {
      controller.anchorRafId = requestAnimationFrame(tick);
    } else {
      controller.currentY = destY;
      controller.targetY = destY;
      controller.anchorRafId = null;
    }
  };

  controller.anchorRafId = requestAnimationFrame(tick);
}

/**
 * Smoothly animates the window to an element by its HTML `id`.
 */
export function smoothScrollToId(id: string, offset = 76): boolean {
  if (typeof window === 'undefined') return false;
  const cleanId = id.replace(/^#/, '');
  const el = document.getElementById(cleanId);
  if (!el) return false;
  smoothScrollToElement(el, offset);
  return true;
}

function hasScrollableAncestor(node: EventTarget | null, deltaY: number): boolean {
  let el = node instanceof HTMLElement ? node : null;

  while (el && el !== document.body && el !== document.documentElement) {
    // Allow native scrolling/zooming inside dialogs, editors, canvases, and marked opt-out zones
    const tag = el.tagName;
    if (
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      tag === 'CANVAS' ||
      el.hasAttribute('data-native-scroll') ||
      el.getAttribute('role') === 'dialog'
    ) {
      // Only let dialogs trap wheel if they or a child actually scroll; keep checking up
      if (tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'CANVAS' || el.hasAttribute('data-native-scroll')) {
        return true;
      }
    }

    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollable = overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay';

    if (isScrollable && el.scrollHeight > el.clientHeight + 2) {
      const canScrollDown = deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      const canScrollUp = deltaY < 0 && el.scrollTop > 1;
      if (canScrollDown || canScrollUp) {
        return true;
      }
      // Inside a dialog with a scrollable pane, do not scroll the background page
      if (el.closest('[role="dialog"]')) {
        return true;
      }
    }

    el = el.parentElement;
  }

  return false;
}

export default function SmoothScrollProvider() {
  const pathname = usePathname();

  // Keep inertial scroll coordinates synced on route navigation
  useEffect(() => {
    stopWheelLoop();
    stopAnchorLoop();
    const y = window.scrollY;
    controller.currentY = y;
    controller.targetY = y;
  }, [pathname]);

  useEffect(() => {
    controller.currentY = window.scrollY;
    controller.targetY = window.scrollY;

    const isTouchPrimary = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const reduced = prefersReducedMotion();

    const startWheelLoop = () => {
      if (controller.wheelRafId !== null) return;
      controller.lastTime = performance.now();

      const step = (now: number) => {
        const dt = Math.max(0.001, Math.min(0.05, (now - controller.lastTime) / 1000));
        controller.lastTime = now;

        const maxScroll = getMaxScroll();
        controller.targetY = Math.max(0, Math.min(maxScroll, controller.targetY));

        const diff = controller.targetY - controller.currentY;
        if (Math.abs(diff) < 0.35) {
          controller.isProgrammatic = true;
          controller.currentY = controller.targetY;
          window.scrollTo({ top: controller.targetY, behavior: 'auto' });
          controller.isProgrammatic = false;
          controller.wheelRafId = null;
          return;
        }

        // Frame-rate-independent exponential friction glide (smooth acceleration + gentle stop)
        const factor = 1 - Math.exp(-7.5 * dt);
        controller.currentY += diff * factor;

        controller.isProgrammatic = true;
        window.scrollTo({ top: controller.currentY, behavior: 'auto' });
        controller.isProgrammatic = false;

        controller.wheelRafId = requestAnimationFrame(step);
      };

      controller.wheelRafId = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (reduced || isTouchPrimary) return;
      if (e.ctrlKey || e.metaKey) return; // preserve browser pinch-to-zoom
      if (Math.abs(e.deltaY) < 0.5) return;
      if (hasScrollableAncestor(e.target, e.deltaY)) return;

      // User wheel always takes priority over any running anchor glide
      stopAnchorLoop();

      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 16; // line mode
      else if (e.deltaMode === 2) delta *= window.innerHeight; // page mode

      const maxScroll = getMaxScroll();
      if (maxScroll <= 0) return;

      // If idle, sync targetY to real window.scrollY first
      if (controller.wheelRafId === null) {
        controller.currentY = window.scrollY;
        controller.targetY = window.scrollY;
      }

      controller.targetY = Math.max(0, Math.min(maxScroll, controller.targetY + delta * 1.05));
      e.preventDefault();
      startWheelLoop();
    };

    const onScroll = () => {
      if (controller.isProgrammatic) return;
      if (controller.wheelRafId === null && controller.anchorRafId === null) {
        controller.currentY = window.scrollY;
        controller.targetY = window.scrollY;
      }
    };

    const onResize = () => {
      const maxScroll = getMaxScroll();
      controller.targetY = Math.min(controller.targetY, maxScroll);
      if (controller.wheelRafId === null && controller.anchorRafId === null) {
        controller.currentY = window.scrollY;
        controller.targetY = window.scrollY;
      }
    };

    // Global smooth interceptor for same-page #hash links
    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === '_blank') return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const targetId = href.slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      e.preventDefault();
      smoothScrollToElement(targetEl, 76);
      window.history.pushState(null, '', `#${targetId}`);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('click', onDocumentClick);

    return () => {
      stopWheelLoop();
      stopAnchorLoop();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('click', onDocumentClick);
    };
  }, []);

  return null;
}
