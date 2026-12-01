import type { Ref } from "react";
import type { LangCode } from "../config/languages";
import { t } from "../i18n";
import { localize, type MenuDish } from "../menu/model";
import { BanIcon } from "./icons";
import { TagIcons } from "./TagIcons";

interface Props {
  dish: MenuDish;
  lang: LangCode;
  soldOut: boolean;
  onOpen: (id: string) => void;
}

/*
 * 425×251 in the 1366×1024 frame. A card grows when its text needs more than
 * that; the bottom padding keeps the text clear of the small English name.
 */
const CARD_BOX = "min-h-[251px] w-[425px] border-2 border-black pb-[28px]";

/** The text in the card's flow, which decides how tall the card must be. */
function DishCardText({ dish, lang }: Pick<Props, "dish" | "lang">) {
  return (
    <>
      {/* At most 2 lines. 350 px fits the longest English name, "Republic Fried Kway Teow". */}
      <h3 className="relative mt-[14px] ml-[16px] line-clamp-2 max-w-[350px] p-[2px] text-balance text-orange-2 t-h3 uppercase text-stroke-2.5">
        {localize(dish.name, lang)}
      </h3>
      {dish.description && (
        <p className="relative mt-[12px] ml-[18px] w-[236px] t-bd-sm">
          {localize(dish.description, lang)}
        </p>
      )}
    </>
  );
}

/**
 * Invisible copies of every card, stacked in one grid cell, so this element is
 * as tall as the tallest card in the language.
 */
export function DishCardSizer({
  dishes,
  lang,
  ref,
}: {
  dishes: MenuDish[];
  lang: LangCode;
  ref: Ref<HTMLDivElement>;
}) {
  return (
    <div className="grid w-max items-start" ref={ref}>
      {dishes.map((d) => (
        <div key={d.id} className={`${CARD_BOX} [grid-area:1/1]`}>
          <DishCardText dish={d} lang={lang} />
        </div>
      ))}
    </div>
  );
}

export function DishCard({ dish, lang, soldOut, onOpen }: Props) {
  const isEnglish = lang === "en";
  return (
    <div
      role="button"
      tabIndex={soldOut ? -1 : 0}
      className={`${CARD_BOX} relative block overflow-hidden bg-white text-left text-black drop-shadow-[3px_3px_0_var(--color-black)] ${
        soldOut ? "cursor-default" : ""
      }`}
      onClick={() => !soldOut && onOpen(dish.id)}
      aria-disabled={soldOut}
      aria-label={
        soldOut
          ? `${localize(dish.name, lang)}, ${t(lang, "soldOut")}`
          : undefined
      }
    >
      {/* Transparent plate cutout, cropped by the card's right edge. */}
      {dish.photo && (
        <img
          className="absolute top-[-63px] left-[151px] size-[352px] object-contain"
          src={dish.photo.card}
          alt=""
          loading="lazy"
        />
      )}
      <DishCardText dish={dish} lang={lang} />
      {!isEnglish && (
        // Non-English: the canonical English name, small, bottom-left.
        <p
          className="absolute -bottom-[1px] left-[1px] max-w-[340px] truncate font-[Inter,sans-serif] text-[20px] leading-none font-bold tracking-[-0.02em] text-orange-2 uppercase text-stroke-1"
          lang="en"
        >
          {dish.name.en}
        </p>
      )}
      {soldOut && (
        <>
          {/* Sold out: dimmed card, red ban sign over the photo, translated "SOLD OUT" bottom-left. */}
          <span className="absolute inset-0 bg-dim-sold-out" />
          <BanIcon
            className="absolute top-[-10px] left-[202px] size-[250px] text-red"
            strokeWidth={0.5}
          />
          {/* In other languages it may cover the small English name (spec section 5). */}
          <span className="absolute bottom-[2px] left-[8px] whitespace-nowrap text-red t-h3 uppercase text-stroke-3">
            {t(lang, "soldOut")}
          </span>
        </>
      )}
      <TagIcons
        className="absolute right-[10px] bottom-[12px] flex gap-[8px] [&_img]:size-[28px]"
        tags={dish.tags}
      />
    </div>
  );
}
