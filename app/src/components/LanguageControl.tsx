import {
  RELEASED_LANGUAGES,
  languageConfig,
  type LangCode,
} from "../config/languages";
import { t } from "../i18n";
import { ChevronDownIcon, ChevronUpIcon } from "./icons";

interface Props {
  lang: LangCode;
  open: boolean;
  onToggle: (open: boolean) => void;
  onChange: (lang: LangCode) => void;
}

/** Persistent bottom-left language button. Changing language keeps the current view. */
export function LanguageControl({ lang, open, onToggle, onChange }: Props) {
  const current = languageConfig(lang);
  const others = RELEASED_LANGUAGES.filter((l) => l.code !== lang);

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
        {open && (
          <ul className="mb-[10px] flex flex-col gap-[8px]">
            {others.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  lang={l.htmlLang}
                  className="h-[clamp(58px,22cqw,64px)] w-full border-2 border-black bg-orange-2 text-white shadow-hard t-subtitle text-[length:clamp(24px,9.2cqw,30px)]! pt-0.5"
                  onClick={() => {
                    onChange(l.code);
                    onToggle(false);
                  }}
                >
                  {l.endonym}
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          className="relative flex h-[clamp(60px,23cqw,68px)] w-full items-center justify-center rounded-full border-2 border-black bg-yellow text-black drop-shadow-[3px_4px_0px_black] pt-0.5"
          aria-expanded={open}
          aria-label={t(lang, "a11y.changeLanguage")}
          onClick={() => onToggle(!open)}
        >
          <span
            className="t-subtitle text-[length:clamp(24px,9.2cqw,30px)]!"
            lang={current.htmlLang}
          >
            {current.endonym}
          </span>
          {open ? (
            <ChevronDownIcon className="absolute right-[7.7cqw] size-[clamp(26px,10cqw,32px)]" />
          ) : (
            <ChevronUpIcon className="absolute right-[7.7cqw] size-[clamp(26px,10cqw,32px)]" />
          )}
        </button>
      </div>
    </>
  );
}
