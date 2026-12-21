"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  DEFAULT_STACK_CATEGORY,
  STACK_GROUPS,
  type StackCategoryId,
  type StackItem,
} from "@/content/stack";

function renderItemLogo(item: StackItem) {
  switch (item.logo.kind) {
    case "sprite":
      return (
        <svg className="logo" aria-hidden="true" focusable="false">
          <use href={`#${item.logo.symbolId}`} />
        </svg>
      );
    case "mask":
      return (
        <span
          className={`logo logo-mask ${item.logo.className}`}
          aria-hidden="true"
        />
      );
    case "fallback":
      return (
        <span className="logo fallback" aria-hidden="true">
          {item.logo.letter}
        </span>
      );
  }
}

function renderItemLabel(item: StackItem) {
  if (item.parts) {
    return (
      <span className="nm">
        {item.parts[0]}
        <wbr />
        {item.parts[1]}
      </span>
    );
  }
  return <span className="nm">{item.name}</span>;
}

type StackFilterElement = HTMLDivElement & {
  __stackFallbackCleanup?: () => void;
};

const STACK_CATEGORY_IDS = new Set<string>(STACK_GROUPS.map((g) => g.id));

function isStackCategoryId(value: string | null | undefined): value is StackCategoryId {
  return typeof value === "string" && STACK_CATEGORY_IDS.has(value);
}

export default function StackFilter() {
  const [activeCat, setActiveCat] = useState<StackCategoryId>(() => {
    if (typeof document === "undefined") return DEFAULT_STACK_CATEGORY;
    const pressed = document
      .querySelector('#stack .stack-btn[aria-pressed="true"]')
      ?.getAttribute("data-cat");
    return isStackCategoryId(pressed) ? pressed : DEFAULT_STACK_CATEGORY;
  });
  const [hasSwitched, setHasSwitched] = useState(false);

  const filterRef = useRef<StackFilterElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const indRef = useRef<HTMLSpanElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<
    Partial<Record<StackCategoryId, HTMLButtonElement | null>>
  >({});
  const activeCatRef = useRef<StackCategoryId>(activeCat);
  const pendingFromHeightRef = useRef<number | null>(null);

  const unsize = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    wrap.classList.remove("sizing");
    wrap.style.height = "";
  }, []);

  const placeStack = useCallback(() => {
    const button = buttonRefs.current[activeCatRef.current];
    const ind = indRef.current;
    const filter = filterRef.current;
    const track = trackRef.current;
    if (!button || !ind || !filter || !button.offsetWidth) return;

    ind.style.setProperty("--x", `${button.offsetLeft + 10}px`);
    ind.style.setProperty("--s", String((button.offsetWidth - 20) / 100));
    if (track && !track.hasAttribute("data-ind-placed")) {
      track.setAttribute("data-ind-placed", "");
    }

    const pad = 20;
    const left = button.offsetLeft - pad;
    const right = button.offsetLeft + button.offsetWidth + pad;
    if (left < filter.scrollLeft) {
      filter.scrollLeft = left;
    } else if (right > filter.scrollLeft + filter.clientWidth) {
      filter.scrollLeft = right - filter.clientWidth;
    }
  }, []);

  useLayoutEffect(() => {
    const filter = filterRef.current;
    if (filter) {
      filter.setAttribute("data-stack-ready", "");
      filter.__stackFallbackCleanup?.();
      delete filter.__stackFallbackCleanup;
    }
  }, []);

  useLayoutEffect(() => {
    activeCatRef.current = activeCat;
    placeStack();

    if (!hasSwitched) {
      let frame1 = 0;
      let frame2 = 0;
      frame1 = window.requestAnimationFrame(() => {
        frame2 = window.requestAnimationFrame(() => {
          indRef.current?.classList.add("ready");
        });
      });
      return () => {
        window.cancelAnimationFrame(frame1);
        window.cancelAnimationFrame(frame2);
      };
    }

    const from = pendingFromHeightRef.current;
    pendingFromHeightRef.current = null;
    const wrap = wrapRef.current;
    if (!wrap) return;

    if (
      from === null ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      unsize();
      return;
    }

    wrap.classList.remove("sizing");
    wrap.style.height = "";
    const to = wrap.getBoundingClientRect().height;
    if (Math.abs(to - from) > 0.5) {
      wrap.style.height = `${from}px`;
      void wrap.offsetHeight;
      wrap.classList.add("sizing");
      wrap.style.height = `${to}px`;
    }
  }, [activeCat, hasSwitched, placeStack, unsize]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;

    const onTransitionDone = (event: TransitionEvent) => {
      if (event.target === wrap && event.propertyName === "height") {
        unsize();
      }
    };

    const onResize = () => {
      unsize();
      placeStack();
    };

    const onReducedChange = () => {
      unsize();
    };

    wrap?.addEventListener("transitionend", onTransitionDone);
    wrap?.addEventListener("transitioncancel", onTransitionDone);
    window.addEventListener("resize", onResize);
    reducedMq.addEventListener("change", onReducedChange);

    if (document.fonts) {
      void document.fonts.ready.then(() => {
        if (!cancelled) placeStack();
      });
    }

    return () => {
      cancelled = true;
      wrap?.removeEventListener("transitionend", onTransitionDone);
      wrap?.removeEventListener("transitioncancel", onTransitionDone);
      window.removeEventListener("resize", onResize);
      reducedMq.removeEventListener("change", onReducedChange);
    };
  }, [placeStack, unsize]);

  const handleSelect = (cat: StackCategoryId) => {
    if (cat === activeCat) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!reduced) {
      const ind = indRef.current;
      if (ind && !ind.classList.contains("ready")) {
        void ind.offsetWidth;
        ind.classList.add("ready");
      }
      pendingFromHeightRef.current =
        wrapRef.current?.getBoundingClientRect().height ?? null;
    } else {
      pendingFromHeightRef.current = null;
      unsize();
    }

    activeCatRef.current = cat;
    setActiveCat(cat);
    setHasSwitched(true);
  };

  return (
    <>
      <div className="stack-filter" ref={filterRef}>
        <div
          className="stack-track"
          role="group"
          aria-label="Stack category"
          ref={trackRef}
        >
          {STACK_GROUPS.map((group) => (
            <button
              key={group.id}
              ref={(el) => {
                buttonRefs.current[group.id] = el;
              }}
              className="stack-btn"
              type="button"
              data-cat={group.id}
              aria-pressed={activeCat === group.id ? "true" : "false"}
              aria-controls={`sg-${group.id}`}
              onClick={() => handleSelect(group.id)}
            >
              {group.label}
            </button>
          ))}
          <span className="stack-ind" aria-hidden="true" ref={indRef} />
        </div>
      </div>

      <div className="stack-groups" ref={wrapRef}>
        {STACK_GROUPS.map((group) => {
          const isActive = activeCat === group.id;
          return (
            <section
              key={group.id}
              className={
                hasSwitched && isActive ? "stack-group enter" : "stack-group"
              }
              id={`sg-${group.id}`}
              aria-labelledby={`g-${group.id}`}
              data-active={isActive ? "" : undefined}
            >
              <h3 className="h3 stack-gh" id={`g-${group.id}`}>
                {group.label}
              </h3>
              <ul className="stack-list">
                {group.items.map((item, index) => (
                  <li
                    key={item.name}
                    style={{ "--i": index } as CSSProperties}
                  >
                    {renderItemLogo(item)}
                    {renderItemLabel(item)}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
