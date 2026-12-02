import { describe, expect, test } from "bun:test";
import { parseHexColor, toVariableValue, buildEffect } from "../src/main/variables";

describe("parseHexColor", () => {
  test("expands 3-digit hex and normalises to 0-1 floats", () => {
    expect(parseHexColor("#fff")).toEqual({ r: 1, g: 1, b: 1 });
  });

  test("parses 6-digit hex with a leading # and without one", () => {
    const withHash = parseHexColor("#1A5EFF");
    expect(withHash.r).toBeCloseTo(0.10196078431372549, 10);
    expect(withHash.g).toBeCloseTo(0.3686274509803922, 10);
    expect(withHash.b).toBeCloseTo(1, 10);
    expect(parseHexColor("1A5EFF")).toEqual(withHash);
  });

  test("rejects malformed hex", () => {
    expect(() => parseHexColor("#12345")).toThrow("Invalid hex color");
    expect(() => parseHexColor("#zzzzzz")).toThrow("Invalid hex color");
  });
});

describe("toVariableValue", () => {
  test("COLOR converts a hex string to RGBA with alpha 1", () => {
    expect(toVariableValue("COLOR", "#000000")).toEqual({ r: 0, g: 0, b: 0, a: 1 });
  });

  test("FLOAT passes a finite number through", () => {
    expect(toVariableValue("FLOAT", 1.5)).toBe(1.5);
    expect(toVariableValue("FLOAT", 0)).toBe(0);
  });

  test("STRING and BOOLEAN pass their types through", () => {
    expect(toVariableValue("STRING", "Inter")).toBe("Inter");
    expect(toVariableValue("BOOLEAN", true)).toBe(true);
  });

  test("COLOR rejects a non-string", () => {
    expect(() => toVariableValue("COLOR", 1)).toThrow("COLOR variable expects a hex string");
  });

  test("FLOAT rejects a non-finite number", () => {
    expect(() => toVariableValue("FLOAT", "1.5")).toThrow("FLOAT variable expects a finite number");
    expect(() => toVariableValue("FLOAT", Number.NaN)).toThrow(
      "FLOAT variable expects a finite number"
    );
  });

  test("BOOLEAN rejects a string", () => {
    expect(() => toVariableValue("BOOLEAN", "true")).toThrow("BOOLEAN variable expects a boolean");
  });
});

describe("buildEffect", () => {
  const shadow = {
    type: "DROP_SHADOW",
    color: "#000000",
    offset: { x: 0, y: 4 },
    radius: 8,
  };

  test("builds a drop shadow with Figma defaults applied", () => {
    expect(buildEffect(shadow, "effects[0]")).toEqual({
      type: "DROP_SHADOW",
      color: { r: 0, g: 0, b: 0, a: 1 },
      offset: { x: 0, y: 4 },
      radius: 8,
      spread: 0,
      visible: true,
      blendMode: "NORMAL",
    });
  });

  test("omits showShadowBehindNode when not supplied", () => {
    expect("showShadowBehindNode" in buildEffect(shadow, "effects[0]")).toBe(false);
  });

  test("carries showShadowBehindNode on a drop shadow", () => {
    expect(buildEffect({ ...shadow, showShadowBehindNode: true }, "effects[0]")).toMatchObject({
      type: "DROP_SHADOW",
      showShadowBehindNode: true,
    });
  });

  test("never puts showShadowBehindNode on an inner shadow", () => {
    const built = buildEffect(
      { ...shadow, type: "INNER_SHADOW", showShadowBehindNode: true },
      "effects[0]"
    );
    expect(built.type).toBe("INNER_SHADOW");
    expect("showShadowBehindNode" in built).toBe(false);
  });

  test("applies opacity and blendMode when supplied", () => {
    expect(
      buildEffect({ ...shadow, opacity: 0.25, blendMode: "MULTIPLY", spread: 2 }, "effects[0]")
    ).toMatchObject({
      color: { r: 0, g: 0, b: 0, a: 0.25 },
      blendMode: "MULTIPLY",
      spread: 2,
    });
  });

  test("builds a blur from type and radius only", () => {
    expect(buildEffect({ type: "LAYER_BLUR", radius: 12 }, "effects[0]")).toEqual({
      type: "LAYER_BLUR",
      radius: 12,
      visible: true,
    });
  });

  test("names the failing entry in the error message", () => {
    expect(() => buildEffect({ type: "LAYER_BLUR" }, "effects[2]")).toThrow(
      "effects[2].radius must be a number"
    );
    expect(() => buildEffect({ type: "DROP_SHADOW", color: "#000" }, "effects[1]")).toThrow(
      "effects[1].offset must be {x,y} numbers"
    );
  });

  test("rejects an unsupported effect type", () => {
    expect(() => buildEffect({ type: "NOISE" }, "effects[0]")).toThrow(
      "Unsupported effect type at effects[0]: NOISE"
    );
  });
});
