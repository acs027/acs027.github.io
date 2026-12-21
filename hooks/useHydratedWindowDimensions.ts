import { useEffect, useLayoutEffect, useState } from "react";
import { Platform, useWindowDimensions, type ScaledSize } from "react-native";

// What react-native-web reports while the static HTML is rendered at build time,
// when no window exists.
const STATIC_RENDER_SIZE: ScaledSize = { width: 0, height: 0, scale: 1, fontScale: 1 };

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * useWindowDimensions that is safe to use in statically rendered pages.
 *
 * The static HTML is rendered without a window, so its layout is computed for a
 * width of 0. If the first client render used the real width instead, React's
 * hydration would see different markup, discard the static HTML and render the
 * whole page again. This hook returns the static size for that first render and
 * switches to the real size in a layout effect, before the browser paints.
 *
 * Every component does this on mount, not only during the first page load, because
 * parts of a page can hydrate at different times. After the first load it costs
 * one extra render, which the browser never paints.
 */
export function useHydratedWindowDimensions(): ScaledSize {
  const dimensions = useWindowDimensions();
  const [isHydrated, setIsHydrated] = useState(Platform.OS !== "web");

  useIsomorphicLayoutEffect(() => {
    if (!isHydrated) setIsHydrated(true);
  }, [isHydrated]);

  return isHydrated ? dimensions : STATIC_RENDER_SIZE;
}
