import { useLayoutEffect } from "react";

// Loads a page's own CSS only while that page is on screen,
// exactly like the old site, where each HTML page loaded only its own CSS file.
// Usage:  import css from "./my-vehicle.css?inline";
//         usePageStyles(css);
export default function usePageStyles(...cssTexts) {
  useLayoutEffect(() => {
    const tags = cssTexts.map((css) => {
      const tag = document.createElement("style");
      tag.textContent = css;
      document.head.appendChild(tag);
      return tag;
    });
    return () => tags.forEach((tag) => tag.remove());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}