import { useState, useEffect } from "react";

/**
 * Custom hook to detect media query matches (responsive viewports).
 *
 * @param query The CSS media query string (e.g. "(min-width: 768px)")
 * @returns boolean indicating if the query currently matches
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const media = window.matchMedia(query);
    setMatches(media.matches);

    const listener = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    if (media.addEventListener) {
      media.addEventListener("change", listener);
    } else {
      // Legacy fallback
      media.addListener(listener);
    }

    return () => {
      if (media.removeEventListener) {
        media.removeEventListener("change", listener);
      } else {
        // Legacy fallback
        media.removeListener(listener);
      }
    };
  }, [query]);

  return matches;
}
