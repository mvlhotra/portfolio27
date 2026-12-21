"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Shared section reveal observer (DESIGN.md section 9, spec section 11).
 * Mounted once in RootLayout. Pages mark revealable blocks with className="rv".
 * Never hides blocks on screen at load, fails open without JS or on error,
 * stays off under prefers-reduced-motion, and re-observes on route change.
 */
export default function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const failOpen = (targets?: Iterable<HTMLElement>) => {
      root.classList.remove("rv-on");
      if (targets) {
        for (const el of targets) {
          el.classList.remove("below");
        }
      }
    };

    if (reducedMq.matches || !("IntersectionObserver" in window)) {
      failOpen();
      return;
    }

    const main = document.querySelector("main");
    if (!main) {
      root.classList.remove("rv-on");
      return;
    }

    const observed = new Set<HTMLElement>();
    let io: IntersectionObserver | null = null;

    const revealElement = (el: HTMLElement) => {
      el.classList.add("in");
      if (io) io.unobserve(el);
      observed.delete(el);
    };

    const revealImmediately = (el: HTMLElement) => {
      el.classList.remove("below");
      el.classList.add("in");
      if (io) io.unobserve(el);
      observed.delete(el);
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const block = target.closest(".rv.below");
      if (block instanceof HTMLElement) {
        revealImmediately(block);
      }
    };

    const onReducedMotionChange = () => {
      if (!reducedMq.matches) return;
      if (io) io.disconnect();
      root.classList.remove("rv-on");
      for (const el of main.querySelectorAll<HTMLElement>(".rv.below")) {
        el.classList.remove("below");
        el.classList.add("in");
      }
      observed.clear();
    };

    try {
      const candidates = Array.from(
        main.querySelectorAll<HTMLElement>(".rv:not(.in)"),
      ).filter((el) => el.getClientRects().length > 0);

      if (candidates.length === 0) {
        root.classList.remove("rv-on");
        return;
      }

      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.target instanceof HTMLElement) {
              revealElement(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0 },
      );

      main.addEventListener("focusin", onFocusIn);
      reducedMq.addEventListener("change", onReducedMotionChange);

      root.classList.add("rv-on");

      for (const el of candidates) {
        if (
          el.getBoundingClientRect().top < window.innerHeight ||
          el.matches(":focus-within")
        ) {
          el.classList.add("in");
        } else {
          el.classList.add("below");
          observed.add(el);
          io.observe(el);
        }
      }
    } catch {
      if (io) io.disconnect();
      main.removeEventListener("focusin", onFocusIn);
      reducedMq.removeEventListener("change", onReducedMotionChange);
      failOpen(observed);
      observed.clear();
      return;
    }

    return () => {
      if (io) io.disconnect();
      main.removeEventListener("focusin", onFocusIn);
      reducedMq.removeEventListener("change", onReducedMotionChange);
      root.classList.remove("rv-on");
      for (const el of observed) {
        el.classList.remove("below");
      }
      observed.clear();
    };
  }, [pathname]);

  return null;
}
