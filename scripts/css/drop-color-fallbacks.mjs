/**
 * Vite plugin for the production build. For every see-through colour, such as `bg-mint/10`,
 * Tailwind writes a rule for browsers without `color-mix()` and then the real rule inside
 * `@supports`. Every browser that Tailwind 4 supports has `color-mix()`, so this keeps the real
 * rule only and makes the stylesheet that every page loads about a fifth smaller.
 */
const PAIR =
  /([^{}]+)\{([^{}]*)\}\s*@supports \(color: ?color-mix\(in lab, ?red, ?red\)\) ?\{\s*([^{}]+)\{([^{}]*)\}\s*\}/g;

const properties = (body) =>
  body
    .split(";")
    .map((line) => line.split(":")[0].trim())
    .filter(Boolean)
    .join();

export function dropFallbacks(css) {
  // Only when both rules set the same properties on the same selector, so nothing else is lost.
  return css.replace(PAIR, (pair, selector, fallback, realSelector, real) =>
    selector.trim() === realSelector.trim() && properties(fallback) === properties(real)
      ? `${realSelector}{${real}}`
      : pair,
  );
}

export function dropColorFallbacks() {
  return {
    name: "drop-color-fallbacks",
    apply: "build",
    transform: {
      filter: { id: /\/src\/styles\.css/ },
      handler: (code) => ({ code: dropFallbacks(code), map: null }),
    },
  };
}
