import { Fragment, useRef } from "react";
import type { LangCode } from "../config/languages";
import { useFitText } from "../hooks/useFitText";
import { t } from "../i18n";
import { cardNameLines } from "../menu/fitText";
import { localize, type MenuDish } from "../menu/model";
import { BanIcon } from "./icons";
import { TagIcons } from "./TagIcons";

interface Props {
  dish: MenuDish;
  lang: LangCode;
  soldOut: boolean;
  onOpen: (id: string) => void;
}

export function DishCard({ dish, lang, soldOut, onOpen }: Props) {
  const isEnglish = lang === "en";
  const name = localize(dish.name, lang);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useFitText(titleRef, name, 2, 28);
  return (
    <div
      role="button"
      tabIndex={soldOut ? -1 : 0}
      // 425×251 card from the 1366×1024 frame.
      className={`relative block h-[251px] w-[425px] overflow-hidden border-2 border-black bg-white text-left text-black drop-shadow-[3px_3px_0_var(--color-black)] ${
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
      {/*
        At most 2 lines. 350 px fits the longest English name, "Republic Fried Kway Teow";
        longer translations shrink (down to 28 px) so the name isn't cut off. Japanese breaks
        only where cardNameLines allows, unless the name can't fit that way.
      */}
      <h3
        ref={titleRef}
        className="relative mt-[14px] ml-[16px] line-clamp-2 max-w-[350px] p-[2px] text-balance phrase-wrap text-orange-2 t-h3 uppercase text-stroke-2.5 [&:lang(ja)]:[word-break:keep-all] data-relaxed:[word-break:normal]!"
      >
        {cardNameLines(name).map((line, index) => (
          <Fragment key={index}>
            {index > 0 && <br />}
            {line}
          </Fragment>
        ))}
      </h3>
      {dish.description && (
        <p className="relative mt-[12px] ml-[18px] line-clamp-5 w-[236px] t-bd-sm">
          {localize(dish.description, lang)}
        </p>
      )}
      {!isEnglish && (
        // Non-English: the canonical English name, small, bottom-left.
        <p
          className="absolute -bottom-[1px] left-[1px] max-w-[340px] truncate font-[family-name:var(--font-en,Inter),sans-serif] text-[20px] leading-none font-bold tracking-[-0.02em] text-orange-2 uppercase text-stroke-1"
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
