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

/** Effect fields a variable can be bound to (Figma `VariableBindableEffectField`). */
export type EffectBindableField = "color" | "radius" | "spread" | "offsetX" | "offsetY";

/** Raw effect entry as it arrives from the server, before conversion to a Figma `Effect`. */
export type RawEffectInput = {
  type?: unknown;
  color?: unknown;
  opacity?: unknown;
  offset?: unknown;
  radius?: unknown;
  spread?: unknown;
  blendMode?: unknown;
  visible?: unknown;
  showShadowBehindNode?: unknown;
};

/**
 * Converts one server-side effect entry into a Figma `Effect`.
 *
 * Shared by `set_effects` and `create_effect_style` so the two tools accept exactly the same
 * dialect — a payload can move between them unchanged. Deliberately free of the `figma` global:
 * the field checks are the whole point, and they are only reachable in a test if this stays pure.
 *
 * @param raw - The entry as received.
 * @param path - Label used in error messages, e.g. `effects[0]`.
 * @returns A `DROP_SHADOW`/`INNER_SHADOW`/`LAYER_BLUR`/`BACKGROUND_BLUR` effect.
 */
export const buildEffect = (raw: RawEffectInput, path: string): Effect => {
  const type = raw.type;

  if (type === "DROP_SHADOW" || type === "INNER_SHADOW") {
    if (typeof raw.color !== "string") {
      throw new Error(`${path}.color must be a hex string`);
    }
    const offset = raw.offset as { x?: unknown; y?: unknown } | undefined;
    if (!offset || typeof offset.x !== "number" || typeof offset.y !== "number") {
      throw new Error(`${path}.offset must be {x,y} numbers`);
    }
    if (typeof raw.radius !== "number") {
      throw new Error(`${path}.radius must be a number`);
    }
    const rgb = parseHexColor(raw.color);
    const alpha = typeof raw.opacity === "number" ? raw.opacity : 1;
    // Every shadow field is `readonly` in the typings, so the effect is built by spread at
    // construction rather than assigned field-by-field.
    const base = {
      color: { r: rgb.r, g: rgb.g, b: rgb.b, a: alpha },
      offset: { x: offset.x, y: offset.y },
      radius: raw.radius,
      spread: typeof raw.spread === "number" ? raw.spread : 0,
      visible: raw.visible === undefined ? true : Boolean(raw.visible),
      blendMode: typeof raw.blendMode === "string" ? (raw.blendMode as BlendMode) : "NORMAL",
    };
    // `showShadowBehindNode` exists on DropShadowEffect only, never on InnerShadowEffect.
    if (type === "DROP_SHADOW") {
      return typeof raw.showShadowBehindNode === "boolean"
        ? { type, ...base, showShadowBehindNode: raw.showShadowBehindNode }
        : { type, ...base };
    }
    return { type: "INNER_SHADOW", ...base };
  }

  if (type === "LAYER_BLUR" || type === "BACKGROUND_BLUR") {
    if (typeof raw.radius !== "number") {
      throw new Error(`${path}.radius must be a number`);
    }
    return {
      type,
      radius: raw.radius,
      visible: raw.visible === undefined ? true : Boolean(raw.visible),
    } as Effect;
  }

  throw new Error(`Unsupported effect type at ${path}: ${String(type)}`);
};
