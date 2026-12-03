import { useRef } from "react";
import type { LangCode } from "../config/languages";
import { useFitText } from "../hooks/useFitText";
import { t } from "../i18n";
import { localize, type MenuDish } from "../menu/model";
import { ArrowUpRightIcon, BanIcon } from "./icons";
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
  useFitText(titleRef, name, 1, 20);
  return (
    <div
      role="button"
      tabIndex={soldOut ? -1 : 0}
      // 890×223 card from the 1366×1024 frame (design v1.3).
      className={`relative block h-[194px] w-[890px] flex-none overflow-hidden border-2 border-black bg-white text-left text-black drop-shadow-[2px_2px_0_var(--color-black)] ${
        soldOut
          ? "cursor-default"
          : // Pressed: the card sinks into its shadow, as in the language control.
            "transition-[filter,translate] duration-75 active:translate-x-[2px] active:translate-y-[2px] active:drop-shadow-[0px_0px_0px_black]"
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
          className="absolute top-[-60px] left-[-60px] size-[270px] object-contain"
          src={dish.photo.card}
          alt=""
          loading="lazy"
        />
      )}
      <div className="absolute top-[22px] left-[200px]">
        {/*
          Always one line. A name wider than 640 px shrinks (down to 20 px) until it fits.
        */}
        <h3
          ref={titleRef}
          className="relative max-w-[640px] whitespace-nowrap text-orange-2 t-h3 text-[36px]! uppercase text-stroke-2"
        >
          {name}
        </h3>
        {!isEnglish && (
          // Non-English: the canonical English name, small and black, under the translated name.
          <p
            className="relative mt-[2px] max-w-[620px] truncate font-[family-name:var(--font-en,Inter),sans-serif] text-[17.5px] leading-[1.2] font-semibold tracking-[-0.02em] uppercase"
            lang="en"
          >
            {dish.name.en}
          </p>
        )}
        {dish.description && (
          <p className="relative mt-[8px] line-clamp-4 w-[500px] t-bd-sm">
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
      {!soldOut && (
        <ArrowUpRightIcon
          className="absolute top-[6px] right-[6px] size-[28px]"
          strokeWidth={2}
          aria-hidden="true"
        />
      )}
      <TagIcons
        className="absolute right-[14px] bottom-[10px] flex gap-[6px] [&_img]:size-[24px]"
        tags={dish.tags}
      />
    </div>
  );
}
