import fs from "node:fs";
import path from "node:path";
import { parse, printParseErrorCode } from "jsonc-parser";

export function readJsonc(filePath) {
  const errors = [];
  const text = fs.readFileSync(filePath, "utf8");
  const value = parse(text, errors, {
    allowTrailingComma: true,
    disallowComments: false,
  });

  if (errors.length > 0) {
    const details = errors
      .map((error) => `${printParseErrorCode(error.error)} at offset ${error.offset}`)
      .join(", ");
    throw new Error(`Invalid JSONC in ${filePath}: ${details}`);
  }

  return value;
}

export function loadTheme(themePath, seen = new Set()) {
  const absolutePath = path.resolve(themePath);
  if (seen.has(absolutePath)) {
    throw new Error(`Theme include cycle detected at ${absolutePath}`);
  }

  seen.add(absolutePath);
  const own = readJsonc(absolutePath);
  const parent = own.include
    ? loadTheme(path.resolve(path.dirname(absolutePath), own.include), seen)
    : {
        colors: {},
        tokenColors: [],
        semanticTokenColors: {},
        semanticHighlighting: undefined,
        sources: [],
      };

  seen.delete(absolutePath);

  return {
    colors: { ...parent.colors, ...(own.colors ?? {}) },
    tokenColors: [
      ...parent.tokenColors,
      ...(Array.isArray(own.tokenColors) ? own.tokenColors : []),
    ],
    semanticTokenColors: {
      ...parent.semanticTokenColors,
      ...(own.semanticTokenColors ?? {}),
    },
    semanticHighlighting: Object.hasOwn(own, "semanticHighlighting")
      ? own.semanticHighlighting
      : parent.semanticHighlighting,
    sources: [...parent.sources, absolutePath],
    own,
  };
}
