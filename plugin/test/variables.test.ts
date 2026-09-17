import { describe, expect, test } from "bun:test";
import { parseHexColor, toVariableValue } from "../src/main/variables";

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
