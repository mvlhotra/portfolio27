"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

type Theme = "dark" | "light";

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function readSavedTheme(): Theme | null {
  try {
    const saved = window.localStorage.getItem("theme");
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

function getEffectiveTheme(): Theme {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function getServerSnapshot(): Theme | null {
  return null;
}

function subscribe(callback: () => void) {
  listeners.add(callback);

  const mq = window.matchMedia("(prefers-color-scheme: light)");
  const onMediaChange = () => callback();
  mq.addEventListener("change", onMediaChange);

  const onStorage = (event: StorageEvent) => {
    if (event.key !== "theme" && event.key !== null) return;
    const saved = readSavedTheme();
    if (saved) {
      document.documentElement.setAttribute("data-theme", saved);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    callback();
  };
  window.addEventListener("storage", onStorage);

  const observer = new MutationObserver(() => callback());
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  return () => {
    listeners.delete(callback);
    mq.removeEventListener("change", onMediaChange);
    window.removeEventListener("storage", onStorage);
    observer.disconnect();
  };
}

export default function ThemeFlip() {
  const theme = useSyncExternalStore(
    subscribe,
    getEffectiveTheme,
    getServerSnapshot,
  );

  // Re-apply after React Strict Mode dev remounts that reset <html> attributes.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const saved = readSavedTheme();
    if (saved && root.getAttribute("data-theme") !== saved) {
      root.setAttribute("data-theme", saved);
      notify();
    }
  }, []);

  function handleClick() {
    const next: Theme = getEffectiveTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem("theme", next);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
    notify();
  }

  const label =
    theme === null
      ? "Switch theme"
      : theme === "dark"
        ? "Switch to light theme"
        : "Switch to dark theme";

  return (
    <button
      className="icon-btn theme-flip"
      type="button"
      aria-label={label}
      onClick={handleClick}
    >
      <svg
        className="sun"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <g className="stroke">
          <circle cx="12" cy="12" r="4.25" />
          <path d="M12 2.5v2.25M12 19.25v2.25M2.5 12h2.25M19.25 12h2.25M5.28 5.28l1.6 1.6M17.12 17.12l1.6 1.6M5.28 18.72l1.6-1.6M17.12 6.88l1.6-1.6" />
        </g>
      </svg>
      <svg
        className="moon"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path
          className="stroke"
          d="M20.25 14.6A8.5 8.5 0 0 1 9.4 3.75a8.5 8.5 0 1 0 10.85 10.85Z"
        />
      </svg>
    </button>
  );
}
