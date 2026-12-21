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

  const filterRef = useRef<StackFilterElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const indRef = useRef<HTMLSpanElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<
    Partial<Record<StackCategoryId, HTMLButtonElement | null>>
  >({});
  const groupRefs = useRef<
    Partial<Record<StackCategoryId, HTMLElement | null>>
  >({});
  const activeCatRef = useRef<StackCategoryId>(activeCat);
  const pendingFromHeightRef = useRef<number | null>(null);
  const pendingEnterRef = useRef(false);
  const heightTokenRef = useRef(0);
  const heightAnimRef = useRef<Animation | null>(null);
  const heightCleanupListenerRef = useRef<(() => void) | null>(null);
  const enterTokenRef = useRef(0);
  const pointerDownRef = useRef(false);

  const clearHeightTracking = useCallback(() => {
    heightTokenRef.current += 1;
    heightAnimRef.current = null;
    heightCleanupListenerRef.current?.();
    heightCleanupListenerRef.current = null;
  }, []);

  const unsize = useCallback(() => {
    clearHeightTracking();
    const wrap = wrapRef.current;
    if (!wrap) return;
    wrap.classList.remove("sizing");
    wrap.style.height = "";
  }, [clearHeightTracking]);

  const clearEnter = useCallback(() => {
    enterTokenRef.current += 1;
    for (const group of Object.values(groupRefs.current)) {
      group?.classList.remove("enter");
    }
  }, []);

  const scrollButtonIntoView = useCallback(
    (button: HTMLButtonElement | null) => {
      const filter = filterRef.current;
      if (!button || !filter || !button.offsetWidth) return;

      const pad = 20;
      const maxScroll = Math.max(0, filter.scrollWidth - filter.clientWidth);
      const left = Math.max(0, button.offsetLeft - pad);
      const right = button.offsetLeft + button.offsetWidth + pad;
      if (left < filter.scrollLeft) {
        filter.scrollLeft = left;
      } else if (right > filter.scrollLeft + filter.clientWidth) {
        filter.scrollLeft = Math.min(maxScroll, right - filter.clientWidth);
      }
    },
    [],
  );

  const placeStack = useCallback(() => {
    const button = buttonRefs.current[activeCatRef.current];
    const ind = indRef.current;
    const track = trackRef.current;
    if (!button || !ind || !button.offsetWidth) return;

    ind.style.setProperty("--x", `${button.offsetLeft + 10}px`);
    ind.style.setProperty("--s", String((button.offsetWidth - 20) / 100));
    if (track && !track.hasAttribute("data-ind-placed")) {
      track.setAttribute("data-ind-placed", "");
    }

    scrollButtonIntoView(button);
  }, [scrollButtonIntoView]);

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

    const shouldEnter = pendingEnterRef.current;
    const from = pendingFromHeightRef.current;
    pendingEnterRef.current = false;
    pendingFromHeightRef.current = null;

    if (!shouldEnter && from === null) {
      clearEnter();
      unsize();
      if (!indRef.current?.classList.contains("ready")) {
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
      return;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    clearEnter();
    if (shouldEnter && !reduced) {
      const activeGroup = groupRefs.current[activeCat];
      if (activeGroup) {
        const enterToken = enterTokenRef.current;
        activeGroup.classList.add("enter");
        if (typeof activeGroup.getAnimations === "function") {
          const anims = activeGroup
            .getAnimations({ subtree: true })
            .filter((anim) => anim.playState !== "finished");
          if (anims.length === 0) {
            activeGroup.classList.remove("enter");
          } else {
            void Promise.allSettled(anims.map((anim) => anim.finished)).then(
              () => {
                if (enterTokenRef.current === enterToken) {
                  activeGroup.classList.remove("enter");
                }
              },
            );
          }
        } else {
          const count = activeGroup.querySelectorAll("li").length;
          const fallbackMs = Math.max(0, count - 1) * 30 + 260;
          window.setTimeout(() => {
            if (enterTokenRef.current === enterToken) {
              activeGroup.classList.remove("enter");
            }
          }, fallbackMs);
        }
      }
    }

    const wrap = wrapRef.current;
    if (!wrap) return;

    if (from === null || reduced) {
      unsize();
      return;
    }

    const prevAnim = heightAnimRef.current;
    clearHeightTracking();
    const token = heightTokenRef.current;

    wrap.classList.remove("sizing");
    wrap.style.height = "";
    const to = wrap.getBoundingClientRect().height;
    if (Math.abs(to - from) > 0.5) {
      wrap.style.height = `${from}px`;
      void wrap.offsetHeight;
      wrap.classList.add("sizing");
      wrap.style.height = `${to}px`;

      if (typeof wrap.getAnimations === "function") {
        const anim =
          wrap
            .getAnimations()
            .find(
              (candidate) =>
                candidate !== prevAnim &&
                "transitionProperty" in candidate &&
                (candidate as CSSTransition).transitionProperty === "height",
            ) ?? null;

        if (anim) {
          heightAnimRef.current = anim;
          const finishHeight = () => {
            if (
              heightTokenRef.current === token &&
              heightAnimRef.current === anim
            ) {
              heightAnimRef.current = null;
              wrap.classList.remove("sizing");
              wrap.style.height = "";
            }
          };
          void anim.finished.then(finishHeight, finishHeight);
        } else {
          wrap.classList.remove("sizing");
          wrap.style.height = "";
        }
      } else {
        const onDone = (event: TransitionEvent) => {
          if (event.target === wrap && event.propertyName === "height") {
            if (heightTokenRef.current === token) {
              unsize();
            }
          }
        };
        wrap.addEventListener("transitionend", onDone);
        wrap.addEventListener("transitioncancel", onDone);
        heightCleanupListenerRef.current = () => {
          wrap.removeEventListener("transitionend", onDone);
          wrap.removeEventListener("transitioncancel", onDone);
        };
      }
    }
  }, [activeCat, clearEnter, clearHeightTracking, placeStack, unsize]);

  useEffect(() => {
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;

    const onResize = () => {
      unsize();
      placeStack();
    };

    const onReducedChange = () => {
      clearEnter();
      unsize();
      placeStack();
    };

    const onPointerEnd = () => {
      pointerDownRef.current = false;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("pointerup", onPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onPointerEnd, { passive: true });
    reducedMq.addEventListener("change", onReducedChange);

    if (document.fonts) {
      void document.fonts.ready.then(() => {
        if (!cancelled) placeStack();
      });
    }

    return () => {
      cancelled = true;
      clearEnter();
      unsize();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      reducedMq.removeEventListener("change", onReducedChange);
    };
  }, [clearEnter, placeStack, unsize]);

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
      pendingEnterRef.current = true;
    } else {
      pendingFromHeightRef.current = null;
      pendingEnterRef.current = false;
      clearEnter();
      unsize();
    }

    activeCatRef.current = cat;
    setActiveCat(cat);
  };

  return (
    <>
      <div
        className="stack-filter"
        ref={filterRef}
        onPointerDown={() => {
          pointerDownRef.current = true;
        }}
        onPointerUp={() => {
          pointerDownRef.current = false;
        }}
        onPointerCancel={() => {
          pointerDownRef.current = false;
        }}
        onKeyDown={() => {
          pointerDownRef.current = false;
        }}
      >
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
              onFocus={(event) => {
                if (!pointerDownRef.current) {
                  scrollButtonIntoView(event.currentTarget);
                }
              }}
              onClick={() => {
                pointerDownRef.current = false;
                handleSelect(group.id);
              }}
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
              ref={(el) => {
                groupRefs.current[group.id] = el;
              }}
              className="stack-group"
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
