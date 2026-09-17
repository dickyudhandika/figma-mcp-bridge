/**
 * Pure value helpers shared by the fill and variable request handlers.
 *
 * Deliberately free of the `figma` global so the logic stays unit-testable — the
 * plugin runs inside Figma, but `bun test` does not.
 */

export const parseHexColor = (hex: string): RGB => {
  const normalized = hex.trim().replace(/^#/, "");
  if (normalized.length !== 3 && normalized.length !== 6) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  const expanded =
    normalized.length === 3
      ? normalized
          .split("")
          .map((char) => `${char}${char}`)
          .join("")
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  return {
    r: parseInt(expanded.slice(0, 2), 16) / 255,
    g: parseInt(expanded.slice(2, 4), 16) / 255,
    b: parseInt(expanded.slice(4, 6), 16) / 255,
  };
};

export type VariableResolvedType = "BOOLEAN" | "COLOR" | "FLOAT" | "STRING";

/** Shape `Variable.setValueForMode` accepts for the given resolved type. */
export type VariableValueInput = boolean | string | number | RGBA;

/**
 * Converts a JSON-friendly token value into the shape `Variable.setValueForMode`
 * expects for the given resolved type.
 *
 * COLOR accepts a hex string — matching `set_solid_fill`'s `hex` input — and returns
 * RGBA floats, so a tokens file (`{"value": "#1A5EFF"}`) can be pushed without
 * pre-converting anything.
 */
export const toVariableValue = (
  resolvedType: VariableResolvedType,
  raw: unknown
): VariableValueInput => {
  switch (resolvedType) {
    case "COLOR": {
      if (typeof raw !== "string") {
        throw new Error(`COLOR variable expects a hex string, received ${typeof raw}`);
      }
      const { r, g, b } = parseHexColor(raw);
      return { r, g, b, a: 1 };
    }
    case "FLOAT": {
      if (typeof raw !== "number" || !Number.isFinite(raw)) {
        throw new Error(`FLOAT variable expects a finite number, received ${String(raw)}`);
      }
      return raw;
    }
    case "STRING": {
      if (typeof raw !== "string") {
        throw new Error(`STRING variable expects a string, received ${typeof raw}`);
      }
      return raw;
    }
    case "BOOLEAN": {
      if (typeof raw !== "boolean") {
        throw new Error(`BOOLEAN variable expects a boolean, received ${typeof raw}`);
      }
      return raw;
    }
  }
};
