type Surface = "editor" | "sidebar" | "panel" | "terminal";

interface ThemeResult {
  surface: Surface;
  background: `#${string}`;
  preservedStates: readonly string[];
}

export function createResult(surface: Surface): ThemeResult {
  return {
    surface,
    background: "#000000",
    preservedStates: ["selection", "hover", "diff", "diagnostic"] as const,
  };
}
