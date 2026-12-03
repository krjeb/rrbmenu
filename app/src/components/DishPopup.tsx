import { useRef, useState } from "react";
import type { LangCode } from "../config/languages";
import { useFitText } from "../hooks/useFitText";
import { t } from "../i18n";
import { localize, type MenuData, type MenuDish } from "../menu/model";
import type { PopupPosition } from "../menu/navigation";
import { TAGS } from "../menu/types";
import {
  CLOSE_ICON_TURN_DEG,
  POPUP_CLOSE_MS,
  POPUP_OPEN_MS,
} from "../popup/presence";
import {
  PHOTO_IN_DELAY_MS,
  PHOTO_IN_MS,
  PHOTO_OUT_MS,
  photoShifts,
  type StepDirection,
} from "../popup/stepMotion";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./icons";
import { TAG_ICONS } from "./tagIconUrls";

interface Props {
  dish: MenuDish;
  menu: MenuData;
  lang: LangCode;
  position: PopupPosition | null;
  /** True while the popup fades out after closing. */
  exiting: boolean;
  onStep: (direction: 1 | -1) => void;
  onClose: () => void;
}

const SWIPE_MIN_PX = 60;

/** Full-screen dish detail. Closes only with the X; swipe or arrows move within the active filter. */
export function DishPopup({
  dish,
  menu,
  lang,
  position,
  exiting,
  onStep: stepDish,
  onClose,
}: Props) {
  const start = useRef<{ x: number; y: number } | null>(null);
  // Stepping (buttons or swipe) sets the direction the photos travel in.
  const [direction, setDirection] = useState<StepDirection>(1);
  const onStep = (dir: StepDirection) => {
    setDirection(dir);
    stepDish(dir);
  };
  // After a step the old photo stays on screen while it fades out; the new one fades in.
  const [shownDish, setShownDish] = useState(dish);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [arrived, setArrived] = useState(false);
  if (dish.id !== shownDish.id) {
    setLeaving(shownDish.photo?.popup ?? null);
    setShownDish(dish);
    setArrived(true);
  }
  const shifts = photoShifts(direction);
  const isEnglish = lang === "en";
  const note = dish.noteId ? menu.notes[dish.noteId] : undefined;
  const addOns = dish.addOnIds.map((id) => menu.addOns[id]).filter(Boolean);
  const tags = TAGS.filter((tag) => dish.tags.includes(tag));
  const canStep = (position?.total ?? 0) > 1;
  const name = localize(dish.name, lang);
  // One line: the photo would cover a second one.
  const nameRef = useRef<HTMLHeadingElement>(null);
  useFitText(nameRef, name, 1, 48);

  return (
    <div
      className={`absolute inset-0 z-10 touch-none bg-dim-popup text-white ${
        exiting ? "popup-fade-out" : "popup-fade-in"
      }`}
      style={{
        animationDuration: `${exiting ? POPUP_CLOSE_MS : POPUP_OPEN_MS}ms`,
      }}
      role="dialog"
      aria-modal="true"
      aria-label={dish.name.en}
      onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        const s = start.current;
        start.current = null;
        if (!s || !canStep) return;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        if (Math.abs(dx) >= SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy))
          onStep(dx < 0 ? 1 : -1);
      }}
    >
      {/* Positions from the 1366×1024 frame, centred on wider screens. */}
      <div className="absolute inset-y-0 left-1/2 -ml-[683px] w-[1366px]">
        {/* Layers: the large dish name is behind the photo; the row above it (z-2) stays in front. */}
        {leaving && (
          <img
            key={`out-${shownDish.id}`}
            className="sidebar-none popup-photo-out absolute top-[154px] left-[-28px] z-1 size-[716px] max-w-none object-contain"
            style={
              {
                "--shift": `${shifts.leavingTo}px`,
                animationDuration: `${PHOTO_OUT_MS}ms`,
              } as React.CSSProperties
            }
            src={leaving}
            alt=""
            onAnimationEnd={() => setLeaving(null)}
          />
        )}
        {dish.photo && (
          <img
            key={dish.id}
            className={`absolute top-[154px] left-[-28px] z-1 size-[716px] max-w-none object-contain ${
              arrived ? "popup-photo-in" : ""
            }`}
            style={
              arrived
                ? ({
                    "--shift": `${shifts.arrivingFrom}px`,
                    animationDelay: `${PHOTO_IN_DELAY_MS}ms`,
                    animationDuration: `${PHOTO_IN_MS}ms`,
                  } as React.CSSProperties)
                : undefined
            }
            src={dish.photo.popup}
            alt=""
          />
        )}
        <div className="absolute top-[164px] right-[120px] left-[83px]">
          <div className="relative z-2 flex min-h-[36px] flex-wrap items-center gap-[10px]">
            {!isEnglish && (
              <p
                className="mr-[8px] text-white t-h4 font-[family-name:var(--font-en,Inter),sans-serif]! uppercase text-stroke-3 drop-shadow-[3px_3px_0_var(--color-black)]"
                lang="en"
              >
                {dish.name.en}
              </p>
            )}
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex h-[40px] items-center gap-[6px] rounded-[100px] border-2 border-black bg-white pr-[12px] pl-[12px] pt-[4px] text-black text-[19px] font-semibold uppercase"
              >
                <img
                  className="size-[22px] -mt-1"
                  src={TAG_ICONS[tag]}
                  alt=""
                />
                {t(lang, `tag.${tag}`)}
              </span>
            ))}
          </div>
          <h2
            ref={nameRef}
            className="relative mt-[4px] text-orange-2 t-h2 uppercase text-shadow-hard text-stroke-6"
          >
            {name}
          </h2>
        </div>
        <div className="absolute top-[348px] left-[653px] flex w-[536px] flex-col gap-[20px]">
          {note && <p className="t-bd-md">{localize(note, lang)}</p>}
          {dish.description && (
            <p className="t-bd-md">{localize(dish.description, lang)}</p>
          )}
          {addOns.length > 0 && (
            <>
              <h3 className="mt-[20px] text-yellow t-h5 text-stroke-4">
                {t(lang, "addOns.heading")}
              </h3>
              <ul className="-mt-[8px] list-disc pl-[1.2em] t-bd-md">
                {addOns.map((a) => (
                  <li key={a.en}>{localize(a, lang)}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <button
        type="button"
        className="absolute top-[28px] right-[28px] size-[56px] text-white"
        aria-label={t(lang, "a11y.close")}
        onClick={onClose}
      >
        {/* Turns a quarter as the popup fades out. */}
        <CloseIcon
          className="size-[56px]"
          style={{
            transform: `rotate(${exiting ? CLOSE_ICON_TURN_DEG : 0}deg)`,
            transition: `transform ${POPUP_CLOSE_MS}ms ease-in`,
          }}
        />
      </button>

      {canStep && (
        <div className="absolute right-[120px] bottom-[120px] flex gap-[20px]">
          <button
            type="button"
            className="grid size-[80px] place-items-center rounded-full bg-white text-black"
            aria-label={t(lang, "a11y.previousDish")}
            onClick={() => onStep(-1)}
          >
            <ChevronLeftIcon
              className="size-[52px] -ml-1 mt-1"
              strokeWidth={2.5}
            />
          </button>
          <button
            type="button"
            className="grid size-[80px] place-items-center rounded-full bg-white text-black"
            aria-label={t(lang, "a11y.nextDish")}
            onClick={() => onStep(1)}
          >
            <ChevronRightIcon
              className="size-[52px] -mr-1 mt-1"
              strokeWidth={2.5}
            />
          </button>
        </div>
      )}
      {position && (
        <p className="absolute -left-[36px] top-[18px] w-[148px] text-center text-[20px]">
          {position.index} / {position.total}
        </p>
      )}
      {/* Centred, and clear of the language button: long translations take two lines. */}
      <p className="absolute inset-x-[calc(var(--sidebar-width)+8px)] bottom-[36px] text-center text-balance phrase-wrap t-cp-sm text-[20px]! text-stroke-2.5">
        {t(lang, "allergen")}
      </p>
    </div>
  );
}
