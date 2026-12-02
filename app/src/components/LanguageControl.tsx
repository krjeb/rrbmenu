import { useEffect, useState } from "react";
import {
  RELEASED_LANGUAGES,
  languageConfig,
  type LangCode,
} from "../config/languages";
import { t } from "../i18n";
import { accordionDelays, accordionDuration } from "../langcontrol/accordion";
import { ChevronDownIcon } from "./icons";

interface Props {
  lang: LangCode;
  open: boolean;
  onToggle: (open: boolean) => void;
  onChange: (lang: LangCode) => void;
}

const LABEL_CLASS = "t-subtitle text-[length:clamp(24px,9.2cqw,30px)]!";

/** The pill's language name. A new language slides the old name out downwards and the new one in from the top. */
function PillLabel({ lang }: { lang: LangCode }) {
  const [shown, setShown] = useState(lang);
  const [leaving, setLeaving] = useState<LangCode | null>(null);
  if (lang !== shown) {
    setLeaving(shown);
    setShown(lang);
  }
  const label = (code: LangCode, cls: string, onEnd?: () => void) => (
    <span
      key={`${code}-${cls}`}
      className={`absolute inset-0 flex items-center justify-center pt-0.5 ${cls} ${LABEL_CLASS}`}
      lang={languageConfig(code).htmlLang}
      onAnimationEnd={onEnd}
    >
      {languageConfig(code).endonym}
    </span>
  );
  return (
    <span className="absolute inset-0 overflow-hidden rounded-full">
      {leaving && label(leaving, "lang-label-out", () => setLeaving(null))}
      {label(lang, leaving ? "lang-label-in" : "")}
    </span>
  );
}

/** Persistent bottom-left language button. Changing language keeps the current view. */
export function LanguageControl({ lang, open, onToggle, onChange }: Props) {
  const [phase, setPhase] = useState<"closed" | "open" | "closing">(
    open ? "open" : "closed",
  );
  // The list keeps the languages it opened with, so it doesn't reshuffle while it folds away.
  const [listed, setListed] = useState<LangCode[]>(() =>
    RELEASED_LANGUAGES.filter((l) => l.code !== lang).map((l) => l.code),
  );
  if (open && phase !== "open") {
    setPhase("open");
    setListed(
      RELEASED_LANGUAGES.filter((l) => l.code !== lang).map((l) => l.code),
    );
  } else if (!open && phase === "open") {
    setPhase("closing");
  }

  useEffect(() => {
    if (phase !== "closing") return;
    const timer = window.setTimeout(
      () => setPhase("closed"),
      accordionDuration(listed.length, "close"),
    );
    return () => window.clearTimeout(timer);
  }, [phase, listed.length]);

  const direction = phase === "open" ? "open" : "close";
  const delays = accordionDelays(listed.length, direction);

  return (
    <>
      {open && (
        <div
          className="absolute inset-0 z-20"
          onClick={() => onToggle(false)}
        />
      )}
      {/* Same share of the sidebar as in Figma (20 and 260 of 300), so it grows with the sidebar. */}
      <div className="@container absolute bottom-[16px] left-[calc(var(--sidebar-width)/15)] z-21 w-[calc(var(--sidebar-width)*13/15)]">
        {phase !== "closed" && (
          <ul
            className={`mb-[10px] flex flex-col gap-[8px] ${phase === "closing" ? "pointer-events-none" : ""}`}
          >
            {listed.map((code, i) => {
              const l = languageConfig(code);
              return (
                <li
                  key={code}
                  className="lang-item"
                  data-dir={direction}
                  style={{ animationDelay: `${delays[i]}ms` }}
                >
                  <button
                    type="button"
                    lang={l.htmlLang}
                    className="h-[clamp(58px,22cqw,64px)] w-full border-2 border-black bg-orange-2 text-white shadow-hard transition-[box-shadow,translate] duration-75 active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0px_0px_0px_black] t-subtitle text-[length:clamp(24px,9.2cqw,30px)]! pb-0.5"
                    onClick={() => {
                      onChange(l.code);
                      onToggle(false);
                    }}
                  >
                    {l.endonym}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <button
          type="button"
          className="relative flex h-[clamp(60px,23cqw,68px)] w-full items-center justify-center rounded-full border-2 border-black bg-yellow text-black drop-shadow-[3px_4px_0px_black] transition-[filter,translate] duration-75 active:translate-x-[3px] active:translate-y-[4px] active:drop-shadow-[0px_0px_0px_black]"
          aria-expanded={open}
          aria-label={t(lang, "a11y.changeLanguage")}
          onClick={() => onToggle(!open)}
        >
          <PillLabel lang={lang} />
          {/* One chevron: closed it points up (180°); opening turns it a further 180° to point down, closing turns it back. */}
          <ChevronDownIcon
            className="absolute right-[7.7cqw] size-[clamp(26px,10cqw,32px)] transition-transform duration-300 ease-out"
            style={{ transform: `rotate(${open ? 360 : 180}deg)` }}
          />
        </button>
      </div>
    </>
  );
}
