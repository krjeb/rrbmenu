import { useState } from "react";
import { RELEASED_LANGUAGES, type LangCode } from "../config/languages";
import logo from "../assets/logo-yellow.webp";

interface Props {
  onPick: (lang: LangCode) => void;
  /** "Last updated …" text (English, before a language is chosen), or null before the first sync. */
  lastUpdated: string | null;
}

/** S1: nothing is preselected; the yellow rounded style is the pressed state only. */
export function LanguagePicker({ onPick, lastUpdated }: Props) {
  const [pressed, setPressed] = useState<LangCode | null>(null);

  return (
    <main
      className="absolute inset-0 flex flex-col items-center pt-[232px]"
      lang="en"
    >
      {lastUpdated && (
        // Styled like the menu's "Rate us 5 stars on Google Reviews".
        <p className="absolute top-[12px] right-[14px] text-white t-cp-sm text-stroke-2.5">
          {lastUpdated}
        </p>
      )}
      {/* The logo file has transparent padding; at 328 px its artwork matches the 1366×1024 frame. */}
      <img className="size-[328px]" src={logo} alt="Rice Republic" />
      {/* Four buttons per row, as designed for 8 languages: 4 × 200 px + 3 × 60 px. */}
      <ul className="mt-[17px] flex max-w-[980px] flex-wrap justify-center gap-x-[60px] gap-y-[32px]">
        {RELEASED_LANGUAGES.map((l) => (
          <li key={l.code}>
            <button
              type="button"
              lang={l.htmlLang}
              // The yellow rounded style shows only while the button is pressed.
              className={`h-[60px] w-[200px] border-3 border-black t-subtitle pt-0.5 ${
                pressed === l.code
                  ? "rounded-[30px] bg-yellow text-black drop-shadow-[3px_4px_0px_black]"
                  : "bg-orange-2 text-white shadow-hard"
              }`}
              onPointerDown={() => setPressed(l.code)}
              onPointerLeave={() => setPressed(null)}
              onPointerCancel={() => setPressed(null)}
              onClick={() => {
                setPressed(null);
                onPick(l.code);
              }}
            >
              {l.endonym}
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
