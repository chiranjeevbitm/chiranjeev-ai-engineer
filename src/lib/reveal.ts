import { scrollRoot } from "./scroll";

/**
 * When a block fades in: once, starting a little before it scrolls into view so
 * that nobody waits for text to appear. The page scrolls inside its own box, so
 * the margin only counts when that box is named as the root.
 */
export const inView = {
  once: true,
  margin: "0px 0px 320px 0px",
  root: {
    get current() {
      return scrollRoot();
    },
  },
};
