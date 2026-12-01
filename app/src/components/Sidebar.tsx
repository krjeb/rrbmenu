import { useRef } from "react";
import type { LangCode } from "../config/languages";
import { useFitLabels } from "../hooks/useFitText";
import { t } from "../i18n";
import { FILTERS, type Filter } from "../menu/types";
import logo from "../assets/logo-yellow.webp";

interface Props {
  lang: LangCode;
  filter: Filter;
  onFilter: (filter: Filter) => void;
  /** Photo shown in the selected filter's pill (its first available dish). */
  thumbnail: string | null;
  dimmed: boolean;
}

export function Sidebar({ lang, filter, onFilter, thumbnail, dimmed }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  // All labels shrink together when the longest one doesn't fit ("РЕКОМЕНДУЕМОЕ").
  useFitLabels(listRef, FILTERS.map((f) => t(lang, `filter.${f}`)).join("|"));

  // The sidebar's width is --sidebar-width (styles/tokens.css). Text and pills inside it
  // grow with it: 1cqw is 1% of the sidebar's width. In clamp(min, preferred, max),
  // the max keeps the list from running into the language button.
  return (
    <nav className="@container absolute inset-y-0 left-0 z-1 w-(--sidebar-width) border-r-2 border-black bg-orange">
      {/* The list sits below the logo in normal flow, so it moves down as the logo grows. */}
      <div className="mx-auto mt-[40px] grid size-[clamp(200px,67cqw,220px)] place-items-center rounded-full border-2 border-black bg-orange-2 shadow-hard">
        <img className="size-[98%]" src={logo} alt="Rice Republic" />
      </div>
      <div className="mt-[31px]">
        <ul className="w-[91cqw]" ref={listRef}>
          {FILTERS.map((f) => {
            const selected = f === filter;
            return (
              <li key={f}>
                <button
                  type="button"
                  className={`relative flex w-full items-center pl-[6cqw] text-left text-white ${
                    selected
                      ? "my-[6px] h-[clamp(60px,20cqw,68px)] rounded-r-full bg-yellow"
                      : "h-[clamp(48px,16cqw,54px)]"
                  }`}
                  aria-pressed={selected}
                  onClick={() => onFilter(f)}
                >
                  <span
                    data-fit
                    className={`relative z-1 whitespace-nowrap t-subtitle text-[length:calc(clamp(24px,8cqw,28px)*var(--label-scale,1))]! uppercase ${
                      selected
                        ? "text-stroke-2 [filter:drop-shadow(0_2px_0_var(--color-black))]"
                        : "text-stroke-3"
                    }`}
                  >
                    {t(lang, `filter.${f}`)}
                  </span>
                  {/* Behind the label: a long one runs over it, as in the Russian mockup. */}
                  {selected && thumbnail && (
                    <img
                      className="absolute right-[4px] size-[clamp(52px,17cqw,60px)] rounded-full object-cover"
                      src={thumbnail}
                      alt=""
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {/* Follows the list, so taller filter rows never overlap it. */}
        <p className="mt-[24px] ml-[6cqw] w-[85cqw] phrase-wrap text-white t-cp-sm text-[length:clamp(16px,5.4cqw,20px)]! text-stroke-2.5">
          {t(lang, "allergen")}
        </p>
      </div>
      {dimmed && <div className="absolute inset-0 bg-dim-sidebar" />}
    </nav>
  );
}
