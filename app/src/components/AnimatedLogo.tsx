import { useEffect, useRef } from "react";
import {
  FIRST_TOSS_MS,
  GRAINS,
  GRAIN_MS,
  GRAIN_ORIGIN,
  TOSS_EVERY_MS,
  WOK_TOSS_MS,
  grainKeyframes,
  wokKeyframes,
} from "../logo/toss";
import logo from "../assets/logo-yellow.webp";

/**
 * The logo, tossing its wok every few seconds with a few yellow dots flying out; a press tosses it
 * at once and restarts the wait.
 * `className` sizes it (it needs a definite width: the toss is measured in cqw).
 */
export function AnimatedLogo({ className }: { className: string }) {
  const wok = useRef<HTMLImageElement>(null);
  const grains = useRef<(HTMLSpanElement | null)[]>([]);

  // Pressing the logo tosses at once and restarts the 10 s wait.
  const press = useRef<() => void>(() => {});

  useEffect(() => {
    let timer = 0;
    const play = () => {
      for (const el of [wok.current, ...grains.current]) {
        el?.getAnimations().forEach((a) => a.cancel());
      }
      wok.current?.animate(wokKeyframes(), {
        duration: WOK_TOSS_MS,
        easing: "ease-out",
      });
      GRAINS.forEach((g, i) => {
        grains.current[i]?.animate(grainKeyframes(g), {
          duration: GRAIN_MS,
          delay: g.delayMs,
          easing: "ease-out",
        });
      });
    };
    const schedule = (ms: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        // Nothing to see (and nothing to spend) while the screen is off or the tab is hidden.
        if (!document.hidden) play();
        schedule(TOSS_EVERY_MS);
      }, ms);
    };
    press.current = () => {
      play();
      schedule(TOSS_EVERY_MS);
    };
    schedule(FIRST_TOSS_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className={`relative [container-type:inline-size] ${className}`}
      onPointerDown={() => press.current()}
    >
      <img
        ref={wok}
        className="size-full origin-[50%_70%]"
        src={logo}
        alt="Rice Republic"
      />
      {GRAINS.map((g, i) => (
        <span
          key={i}
          ref={(el) => {
            grains.current[i] = el;
          }}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full bg-yellow opacity-0"
          style={{
            left: `${GRAIN_ORIGIN.left}%`,
            top: `${GRAIN_ORIGIN.top}%`,
            width: `${g.size}cqw`,
            height: `${g.size}cqw`,
          }}
        />
      ))}
    </div>
  );
}
