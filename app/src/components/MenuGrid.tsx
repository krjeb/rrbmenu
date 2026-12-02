import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import type { LangCode } from "../config/languages";
import { FIXED_EN, t } from "../i18n";
import {
  ENTRANCE_MS,
  ENTRANCE_SHIFT_PX,
  ENTRANCE_START_OPACITY,
  entranceDelays,
} from "../menu/cardEntrance";
import { CARD_WIDTH, gridLayout, ROW_GAP } from "../menu/gridLayout";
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
  /** Changes when the cards should rise in again (the doors opening on a new visit). */
  enterKey: string;
}

export function MenuGrid({
  lang,
  filter,
  dishes,
  count,
  soldOut,
  onOpen,
  scrollRef,
  enterKey,
}: Props) {
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  useCardEntrance(listRef, filter, enterKey);
  const { scale, margin } = useGridLayout(menuRef);
  // The heading and the grid share their side margins.
  const sides = { marginInline: margin };

  return (
    <section className="absolute inset-y-0 right-0 left-(--sidebar-width)">
      <p
        className="absolute top-[12px] right-[22px] z-1 text-white t-cp-sm text-[22px]! text-stroke-2.5"
        lang="en"
      >
        {FIXED_EN.googleReviews}
      </p>
      {/* Everything left of the scroll bar. */}
      <div
        className="absolute inset-y-0 right-[8px] left-0 flex flex-col"
        ref={menuRef}
      >
        {/* The heading stays put; only the cards below it scroll. */}
        {/* Cards are clipped at the bottom of this 235 px band as they scroll up. */}
        <header className="h-[235px] flex-none">
          <div style={sides}>
            <h2 className="-ml-[4px] pt-[98px] whitespace-nowrap text-white t-h2 uppercase [filter:drop-shadow(0_4px_0_var(--color-black))] text-stroke-2">
              {t(lang, `filter.${filter}`)} ({count})
            </h2>
          </div>
        </header>
        <div
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          ref={scrollRef}
        >
          <div className="pb-[80px]" style={sides}>
            {/* One column, drawn at design size, then zoomed to fill the width. The first card starts 235 px from the top. */}
            <div
              ref={listRef}
              className="flex flex-col"
              style={{ width: CARD_WIDTH, rowGap: ROW_GAP, zoom: scale }}
            >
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

/**
 * The first few cards rise in one after another whenever the filter or `enterKey` changes.
 * Not on the first render: a new visit's cards animate when the doors start to open, not
 * while they are still shut.
 */
function useCardEntrance(
  listRef: RefObject<HTMLDivElement | null>,
  filter: Filter,
  enterKey: string,
) {
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const cards = [...(listRef.current?.children ?? [])];
    entranceDelays(cards.length).forEach((delay, i) => {
      const card = cards[i]!;
      // Leave press transitions alone; restart an earlier entrance.
      card
        .getAnimations()
        .filter((a) => !(a instanceof CSSTransition))
        .forEach((a) => a.cancel());
      card.animate(
        [
          {
            opacity: ENTRANCE_START_OPACITY,
            transform: `translateY(${ENTRANCE_SHIFT_PX}px)`,
          },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: ENTRANCE_MS,
          delay,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          fill: "backwards",
        },
      );
    });
  }, [listRef, filter, enterKey]);
}

/** The card layout for the current width of the element. */
function useGridLayout(ref: RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(0);

  // Measured before the first paint, so the cards never appear at the wrong size.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return gridLayout(width);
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
