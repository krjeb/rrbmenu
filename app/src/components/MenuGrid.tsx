import { useEffect, useRef, useState, type RefObject } from "react";
import type { LangCode } from "../config/languages";
import { FIXED_EN, t } from "../i18n";
import type { MenuDish } from "../menu/model";
import type { Filter } from "../menu/types";
import { DishCard } from "./DishCard";

interface Props {
  lang: LangCode;
  filter: Filter;
  /** Dishes for the filter, already ordered (sold-out last). */
  dishes: MenuDish[];
  /** Heading count: includes sold-out dishes. */
  count: number;
  soldOut: ReadonlySet<string>;
  onOpen: (id: string) => void;
  scrollRef: RefObject<HTMLDivElement | null>;
}

/*
 * The heading and grid block, centred beside the sidebar: 2 columns (889 px), or
 * 3 columns (1353 px) when there is room for them plus 20 px on each side.
 */
const CONTENT =
  "ml-[max(0px,calc((100%-889px)/2))] w-[889px] @min-[1393px]/menu:ml-[calc((100%-1353px)/2)] @min-[1393px]/menu:w-[1353px]";

export function MenuGrid({
  lang,
  filter,
  dishes,
  count,
  soldOut,
  onOpen,
  scrollRef,
}: Props) {
  return (
    <section className="absolute inset-y-0 right-0 left-[22%]">
      <p
        className="absolute top-[12px] right-[22px] z-1 text-white t-cp-sm text-stroke-2.5"
        lang="en"
      >
        {FIXED_EN.googleReviews}
      </p>
      {/* Everything left of the scroll bar. */}
      <div className="@container/menu absolute inset-y-0 right-[8px] left-0 flex flex-col">
        {/* The heading stays put; only the cards below it scroll. */}
        {/* Cards are clipped at the bottom of this 235 px band as they scroll up. */}
        <header className="h-[235px] flex-none">
          <div className={CONTENT}>
            <h2 className="-ml-[4px] pt-[126px] whitespace-nowrap text-white t-h2 uppercase [filter:drop-shadow(0_4px_0_var(--color-black))] text-stroke-2">
              {t(lang, `filter.${filter}`)} ({count})
            </h2>
          </div>
        </header>
        <div
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          ref={scrollRef}
        >
          <div className={CONTENT}>
            {/* 425 px columns, 39 px apart; rows 36 px apart. The first row starts 275 px from the top. */}
            <div className="grid grid-cols-[repeat(2,425px)] gap-x-[39px] gap-y-[36px] pt-[40px] pb-[140px] @min-[1393px]/menu:grid-cols-[repeat(3,425px)]">
              {dishes.map((d) => (
                <DishCard
                  key={d.id}
                  dish={d}
                  lang={lang}
                  soldOut={soldOut.has(d.id)}
                  onOpen={onOpen}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <ScrollIndicator scrollRef={scrollRef} />
    </section>
  );
}

/** Custom scroll bar (Android Chrome ignores scrollbar styling): white track, black thumb. */
function ScrollIndicator({
  scrollRef,
}: {
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const [thumb, setThumb] = useState({ top: 0, height: 0 });
  const frame = useRef(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const { scrollTop, scrollHeight, clientHeight } = el;
        if (scrollHeight <= clientHeight)
          return setThumb({ top: 0, height: 0 });
        // The track is the full menu height; the scrolling area starts below the heading.
        const trackHeight = el.offsetTop + clientHeight;
        const height = Math.max(
          80,
          (clientHeight / scrollHeight) * trackHeight,
        );
        const top =
          (scrollTop / (scrollHeight - clientHeight)) * (trackHeight - height);
        setThumb({ top, height });
      });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [scrollRef]);

  if (thumb.height === 0) return null;
  return (
    <div
      className="absolute inset-y-0 right-0 w-[8px] bg-white"
      aria-hidden="true"
    >
      <div
        className="absolute left-0 w-[8px] bg-black"
        style={{ top: thumb.top, height: thumb.height }}
      />
    </div>
  );
}
