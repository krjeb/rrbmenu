import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { LangCode } from "../config/languages";
import { useFitLabels } from "../hooks/useFitText";
import { t } from "../i18n";
import { FILTERS, type Filter } from "../menu/types";
import { SLIDE_EASING, SLIDE_MS, photoTimings } from "../sidebar/motion";
import logo from "../assets/logo-yellow.webp";

interface Props {
  lang: LangCode;
  filter: Filter;
  onFilter: (filter: Filter) => void;
  /** Photo shown in the selected filter's pill (its first available dish). */
  thumbnail: string | null;
  dimmed: boolean;
}

const TIMINGS = photoTimings();

/** Vertical offset an element is showing right now (mid-animation included). */
function currentY(el: HTMLElement): number {
  const transform = getComputedStyle(el).transform;
  return transform === "none" ? 0 : new DOMMatrix(transform).m42;
}

/**
 * A category's small dish photo, at the right end of its row. `motion` fades it in from the left
 * or out to the left; it spins only when `motion` is "settled", so a hidden photo never spins.
 */
function RowPhoto({
  src,
  motion,
}: {
  src: string;
  motion: "in" | "out" | "settled";
}) {
  const style =
    motion === "in"
      ? {
          animationDelay: `${TIMINGS.inDelayMs}ms`,
          animationDuration: `${TIMINGS.inMs}ms`,
        }
      : motion === "out"
        ? { animationDuration: `${TIMINGS.outMs}ms` }
        : undefined;
  return (
    <div
      className={`absolute inset-y-0 right-[4px] my-auto size-[clamp(52px,17cqw,60px)] ${
        motion === "in"
          ? "sidebar-photo-in"
          : motion === "out"
            ? "sidebar-photo-out"
            : ""
      }`}
      style={style}
    >
      <img
        className={`size-full rounded-full object-cover ${motion === "settled" ? "sidebar-photo-spin" : ""}`}
        src={src}
        alt=""
      />
    </div>
  );
}

export function Sidebar({ lang, filter, onFilter, thumbnail, dimmed }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLLIElement>(null);
  const filterRef = useRef(filter);
  // Where the labels were laid out last time, to slide them from.
  const lastLabels = useRef<number[] | null>(null);

  // On a switch the old category's photo stays in its row while it fades out; the new one fades in after it.
  const [prev, setPrev] = useState({ filter, thumbnail });
  const [leaving, setLeaving] = useState<{ filter: Filter; src: string } | null>(null);
  const [entering, setEntering] = useState(false);
  if (prev.filter !== filter || prev.thumbnail !== thumbnail) {
    setPrev({ filter, thumbnail });
    if (prev.filter !== filter) {
      setLeaving(prev.thumbnail ? { filter: prev.filter, src: prev.thumbnail } : null);
      setEntering(true);
    }
  }

  // All labels shrink together when the longest one doesn't fit ("РЕКОМЕНДУЕМОЕ").
  useFitLabels(listRef, FILTERS.map((f) => t(lang, `filter.${f}`)).join("|"));

  /** Lays the pill and labels out; with `animate`, slides them from where they were showing. */
  const place = (animate: boolean) => {
    const list = listRef.current;
    const pill = pillRef.current;
    if (!list || !pill) return;
    const buttons = [...list.querySelectorAll<HTMLButtonElement>("button")];
    const labels = buttons.map((b) => b.querySelector<HTMLElement>("[data-fit]")!);
    const before = lastLabels.current;
    const labelFrom = labels.map((l, i) => (before ? before[i]! + currentY(l) : null));
    const pillFrom = currentY(pill);
    for (const el of [pill, ...labels]) el.getAnimations().forEach((a) => a.cancel());

    const selected = buttons[FILTERS.indexOf(filterRef.current)]!;
    const pillTo = selected.offsetTop;
    pill.style.height = `${selected.offsetHeight}px`;
    pill.style.transform = `translateY(${pillTo}px)`;
    const labelTo = labels.map((l, i) => buttons[i]!.offsetTop + l.offsetTop);
    lastLabels.current = labelTo;
    if (!animate) return;

    const timing = { duration: SLIDE_MS, easing: SLIDE_EASING };
    if (pillFrom !== pillTo) {
      pill.animate(
        [{ transform: `translateY(${pillFrom}px)` }, { transform: `translateY(${pillTo}px)` }],
        timing,
      );
    }
    labels.forEach((l, i) => {
      const from = labelFrom[i];
      if (from == null || from === labelTo[i]) return;
      l.animate(
        [{ transform: `translateY(${from - labelTo[i]!}px)` }, { transform: "none" }],
        timing,
      );
    });
  };

  // A new category: slide the pill and the labels. The first run only places them.
  const firstRun = useRef(true);
  useLayoutEffect(() => {
    filterRef.current = filter;
    const first = firstRun.current;
    firstRun.current = false;
    place(!first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  // Remove the fading-out photo, and let the new one spin, once their fades are over.
  useEffect(() => {
    const gone = window.setTimeout(() => setLeaving(null), TIMINGS.outMs);
    const settled = window.setTimeout(() => setEntering(false), TIMINGS.totalMs);
    return () => {
      window.clearTimeout(gone);
      window.clearTimeout(settled);
    };
  }, [filter]);

  // The sidebar's size depends on the screen: re-place the pill and labels where they now belong.
  // Only a change of width counts: the sidebar's width sets every size in it, while the list's height
  // also changes with the selected row's margin (ALL's margin escapes the list), which is no resize.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let width = list.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (list.offsetWidth === width) return;
      width = list.offsetWidth;
      place(false);
    });
    observer.observe(list);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The sidebar's width is --sidebar-width (styles/tokens.css). Text and pills inside it
  // grow with it: 1cqw is 1% of the sidebar's width. In clamp(min, preferred, max),
  // the max keeps the list from running into the language button.
  return (
    <nav className="@container absolute inset-y-0 left-0 z-1 w-(--sidebar-width) border-r-2 border-black bg-orange">
      {/* The list sits below the logo in normal flow, so it moves down as the logo grows. */}
      <div className="mx-auto mt-[40px] grid size-[clamp(200px,67cqw,220px)] place-items-center rounded-full border-2 border-black bg-orange-2 shadow-hard">
        <img className="size-[98%]" src={logo} alt="Rice Republic" />
      </div>
      <div className="mt-[31px]">
        <ul className="relative w-[91cqw]" ref={listRef}>
          {/* One pill that glides to the selected category. It sits behind the labels and photos. */}
          <li
            ref={pillRef}
            className="pointer-events-none absolute top-0 left-0 w-full rounded-r-full bg-yellow"
            aria-hidden="true"
          />
          {FILTERS.map((f) => {
            const selected = f === filter;
            return (
              <li key={f}>
                <button
                  type="button"
                  className={`relative flex w-full items-center pl-[6cqw] text-left text-white ${
                    selected
                      ? "my-[6px] h-[clamp(60px,20cqw,68px)]"
                      : "h-[clamp(48px,16cqw,54px)]"
                  }`}
                  aria-pressed={selected}
                  onClick={() => onFilter(f)}
                >
                  <span
                    data-fit
                    className={`relative z-1 whitespace-nowrap t-subtitle text-[length:calc(clamp(24px,8cqw,28px)*var(--label-scale,1))]! uppercase ${
                      selected
                        ? "text-stroke-2 [filter:drop-shadow(0_2px_0_var(--color-black))]"
                        : "text-stroke-3"
                    }`}
                  >
                    {t(lang, `filter.${f}`)}
                  </span>
                  {/* Behind the label: a long one runs over it, as in the Russian mockup. */}
                  {selected && thumbnail && (
                    <RowPhoto src={thumbnail} motion={entering ? "in" : "settled"} />
                  )}
                  {!selected && leaving?.filter === f && (
                    <RowPhoto src={leaving.src} motion="out" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {/* Follows the list, so taller filter rows never overlap it. */}
        <p className="mt-[24px] ml-[6cqw] w-[85cqw] phrase-wrap text-white t-cp-sm t-cp-md text-stroke-2.5">
          {t(lang, "allergen")}
        </p>
      </div>
      {dimmed && <div className="absolute inset-0 bg-dim-sidebar" />}
    </nav>
  );
}
