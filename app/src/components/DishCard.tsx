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
      // 890×223 card from the 1366×1024 frame (design v1.3).
      className={`relative block h-[223px] w-[890px] flex-none overflow-hidden border-2 border-black bg-white text-left text-black drop-shadow-[3px_3px_0_var(--color-black)] ${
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
      {/* Transparent plate cutout, cropped by the card's left and top edges. */}
      {dish.photo && (
        <img
          className="absolute top-[-69px] left-[-90px] size-[352px] object-contain"
          src={dish.photo.card}
          alt=""
          loading="lazy"
        />
      )}
      <div className="absolute top-[22px] left-[228px]">
        {/*
          At most 2 lines. 620 px fits the longest English name, "Republic Fried Kway Teow";
          longer translations shrink (down to 28 px) so the name isn't cut off. Japanese breaks
          only where cardNameLines allows, unless the name can't fit that way.
        */}
        <h3
          ref={titleRef}
          className="relative line-clamp-2 max-w-[620px] p-[2px] phrase-wrap text-orange-2 t-h3 uppercase text-stroke-2.5 [&:lang(ja)]:[word-break:keep-all] data-relaxed:[word-break:normal]!"
        >
          {cardNameLines(name).map((line, index) => (
            <Fragment key={index}>
              {index > 0 && <br />}
              {line}
            </Fragment>
          ))}
        </h3>
        {!isEnglish && (
          // Non-English: the canonical English name, small and black, under the translated name.
          <p
            className="relative mt-[8px] max-w-[620px] truncate font-[family-name:var(--font-en,Inter),sans-serif] text-[20px] leading-[1.2] font-bold tracking-[-0.02em] uppercase"
            lang="en"
          >
            {dish.name.en}
          </p>
        )}
        {dish.description && (
          <p className="relative mt-[12px] ml-[2px] line-clamp-4 w-[500px] t-bd-sm text-[length:18px]!">
            {localize(dish.description, lang)}
          </p>
        )}
      </div>
      {soldOut && (
        <>
          {/* Sold out: dimmed card, red ban sign over the photo, translated "SOLD OUT" bottom-left. */}
          <span className="absolute inset-0 bg-dim-sold-out" />
          <BanIcon
            className="absolute top-[-16px] left-[-39px] size-[250px] text-red"
            strokeWidth={0.5}
          />
          <span className="absolute bottom-[2px] left-[8px] whitespace-nowrap text-red t-h3 uppercase text-stroke-3">
            {t(lang, "soldOut")}
          </span>
        </>
      )}
      <TagIcons
        className="absolute right-[14px] bottom-[10px] flex gap-[6px] [&_img]:size-[24px]"
        tags={dish.tags}
      />
    </div>
  );
}
