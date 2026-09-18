import { describe, expect, test } from "bun:test";
import {
  createVariableCollectionInput,
  createVariablesInput,
  setBoundVariableInput,
  updateVariableValuesInput,
  deleteVariablesInput,
  deleteVariableCollectionInput,
  createTextStyleInput,
  rpcToArgs,
  toolInputSchemas,
} from "../src/schema";

describe("create_variable_collection schema", () => {
  test("requires a non-empty trimmed name", () => {
    expect(createVariableCollectionInput.safeParse({ name: "  " }).success).toBe(false);
    expect(createVariableCollectionInput.safeParse({ name: "Tokens" }).success).toBe(true);
  });
});

describe("create_variables schema", () => {
  test("accepts a batch of mixed-type tokens with a hex COLOR value", () => {
    const result = createVariablesInput.safeParse({
      collectionId: "VariableCollectionId:1:2",
      variables: [
        { name: "color/primary", resolvedType: "COLOR", value: "#1A5EFF" },
        { name: "radius/md", resolvedType: "FLOAT", value: 0 },
        { name: "font/family", resolvedType: "STRING", value: "Inter" },
        { name: "feature/on", resolvedType: "BOOLEAN", value: true },
      ],
    });
    expect(result.success).toBe(true);
  });

  test("rejects an empty variables array", () => {
    const result = createVariablesInput.safeParse({
      collectionId: "VariableCollectionId:1:2",
      variables: [],
    });
    expect(result.success).toBe(false);
  });

  test("rejects an unknown resolvedType", () => {
    const result = createVariablesInput.safeParse({
      collectionId: "VariableCollectionId:1:2",
      variables: [{ name: "x", resolvedType: "COMPONENT", value: 1 }],
    });
    expect(result.success).toBe(false);
  });
});

describe("set_bound_variable schema", () => {
  test("accepts a colon node id and the fill field", () => {
    expect(
      setBoundVariableInput.safeParse({
        nodeId: "3:2",
        variableId: "VariableID:1:2",
        field: "fill",
      }).success
    ).toBe(true);
  });

  test("accepts a numeric node field", () => {
    expect(
      setBoundVariableInput.safeParse({
        nodeId: "3:2",
        variableId: "VariableID:1:2",
        field: "cornerRadius",
      }).success
    ).toBe(true);
  });

  test("variableId optional for unbind", () => {
    expect(
      setBoundVariableInput.safeParse({
        nodeId: "3:2",
        field: "fill",
      }).success
    ).toBe(true);
  });

  test("accepts a text field (fontFamily)", () => {
    expect(
      setBoundVariableInput.safeParse({
        nodeId: "3:2",
        variableId: "VariableID:1:2",
        field: "fontFamily",
      }).success
    ).toBe(true);
  });

  test("accepts all 8 text fields", () => {
    const textFields = [
      "fontFamily",
      "fontSize",
      "fontStyle",
      "fontWeight",
      "letterSpacing",
      "lineHeight",
      "paragraphSpacing",
      "paragraphIndent",
    ];
    for (const field of textFields) {
      expect(
        setBoundVariableInput.safeParse({
          nodeId: "3:2",
          variableId: "VariableID:1:2",
          field,
        }).success
      ).toBe(true);
    }
  });

  test("rejects an unsupported field", () => {
    expect(
      setBoundVariableInput.safeParse({
        nodeId: "3:2",
        variableId: "VariableID:1:2",
        field: "rotation",
      }).success
    ).toBe(false);
  });

  test("rejects a hyphenated node id", () => {
    expect(
      setBoundVariableInput.safeParse({
        nodeId: "3-2",
        variableId: "VariableID:1:2",
        field: "fill",
      }).success
    ).toBe(false);
  });
});

describe("tool registration contracts", () => {
  test("every new tool has an input schema", () => {
    for (const name of ["create_variable_collection", "create_variables", "set_bound_variable"]) {
      expect(name in toolInputSchemas).toBe(true);
    }
  });

  test("every new tool has an rpcToArgs mapper folding nodeIds into nodeId", () => {
    expect(rpcToArgs.set_bound_variable(["3:2"], { field: "fill", variableId: "v" })).toEqual({
      field: "fill",
      variableId: "v",
      nodeId: "3:2",
    });
    expect(rpcToArgs.create_variable_collection(undefined, { name: "Tokens" })).toEqual({
      name: "Tokens",
    });
  });
});

describe("update_variable_values schema", () => {
  test("accepts a batch of variableId + value pairs", () => {
    const result = updateVariableValuesInput.safeParse({
      updates: [
        { variableId: "VariableID:1:2", value: "#1A5EFF" },
        { variableId: "VariableID:3:4", value: 0 },
        { variableId: "VariableID:5:6", value: "Inter" },
        { variableId: "VariableID:7:8", value: true },
      ],
    });
    expect(result.success).toBe(true);
  });

  test("rejects an empty updates array", () => {
    expect(updateVariableValuesInput.safeParse({ updates: [] }).success).toBe(false);
  });

  test("rejects a blank variableId", () => {
    expect(
      updateVariableValuesInput.safeParse({
        updates: [{ variableId: "   ", value: 1 }],
      }).success
    ).toBe(false);
  });
});

describe("delete_variables schema", () => {
  test("accepts a list of variableIds", () => {
    expect(
      deleteVariablesInput.safeParse({
        variableIds: ["VariableID:1:2", "VariableID:3:4"],
      }).success
    ).toBe(true);
  });

  test("rejects an empty variableIds array", () => {
    expect(deleteVariablesInput.safeParse({ variableIds: [] }).success).toBe(false);
  });

  test("rejects a blank variableId", () => {
    expect(deleteVariablesInput.safeParse({ variableIds: ["  "] }).success).toBe(false);
  });
});

describe("delete_variable_collection schema", () => {
  test("accepts a collectionId", () => {
    expect(
      deleteVariableCollectionInput.safeParse({
        collectionId: "VariableCollectionId:6:14",
      }).success
    ).toBe(true);
  });

  test("rejects a blank collectionId", () => {
    expect(deleteVariableCollectionInput.safeParse({ collectionId: "  " }).success).toBe(false);
  });
});

describe("tool registration contracts (lifecycle)", () => {
  test("every lifecycle tool has an input schema", () => {
    for (const name of [
      "update_variable_values",
      "delete_variables",
      "delete_variable_collection",
    ]) {
      expect(name in toolInputSchemas).toBe(true);
    }
  });

  test("rpcToArgs passthrough for lifecycle tools", () => {
    expect(
      rpcToArgs.update_variable_values(undefined, { updates: [{ variableId: "v", value: 1 }] })
    ).toEqual({ updates: [{ variableId: "v", value: 1 }] });
    expect(rpcToArgs.delete_variables(undefined, { variableIds: ["v"] })).toEqual({
      variableIds: ["v"],
    });
    expect(rpcToArgs.delete_variable_collection(undefined, { collectionId: "c" })).toEqual({
      collectionId: "c",
    });
  });
});

describe("create_text_style schema", () => {
  test("accepts a minimal text style with name + font", () => {
    expect(
      createTextStyleInput.safeParse({
        name: "H1",
        fontFamily: "Inter",
        fontStyle: "Bold",
        fontSize: 56,
      }).success
    ).toBe(true);
  });

  test("accepts a full text style with lineHeight, letterSpacing, and variableBindings", () => {
    expect(
      createTextStyleInput.safeParse({
        name: "Body",
        fontFamily: "Inter",
        fontStyle: "Regular",
        fontSize: 16,
        lineHeight: { value: 1.5, unit: "PERCENT" },
        letterSpacing: { value: -0.01, unit: "PERCENT" },
        textDecoration: "NONE",
        textCase: "ORIGINAL",
        paragraphSpacing: 0,
        paragraphIndent: 0,
        variableBindings: {
          fontSize: "VariableID:6:40",
          lineHeight: "VariableID:6:83",
        },
      }).success
    ).toBe(true);
  });

  test("accepts lineHeight AUTO", () => {
    expect(
      createTextStyleInput.safeParse({
        name: "Caption",
        fontFamily: "Inter",
        fontStyle: "Regular",
        fontSize: 12,
        lineHeight: { unit: "AUTO" },
      }).success
    ).toBe(true);
  });

  test("rejects a missing name", () => {
    expect(
      createTextStyleInput.safeParse({
        fontFamily: "Inter",
        fontStyle: "Regular",
        fontSize: 16,
      }).success
    ).toBe(false);
  });

  test("rejects a missing fontFamily", () => {
    expect(
      createTextStyleInput.safeParse({
        name: "H1",
        fontStyle: "Regular",
        fontSize: 56,
      }).success
    ).toBe(false);
  });

  test("rejects a bare number for lineHeight", () => {
    expect(
      createTextStyleInput.safeParse({
        name: "H1",
        fontFamily: "Inter",
        fontStyle: "Regular",
        fontSize: 56,
        lineHeight: 1.5,
      }).success
    ).toBe(false);
  });

  test("rejects an invalid textDecoration", () => {
    expect(
      createTextStyleInput.safeParse({
        name: "H1",
        fontFamily: "Inter",
        fontStyle: "Regular",
        fontSize: 56,
        textDecoration: "WAVY",
      }).success
    ).toBe(false);
  });

  test("create_text_style is in toolInputSchemas", () => {
    expect("create_text_style" in toolInputSchemas).toBe(true);
  });

  test("rpcToArgs passthrough for create_text_style", () => {
    expect(
      rpcToArgs.create_text_style(undefined, { name: "H1", fontFamily: "Inter", fontStyle: "Bold" })
    ).toEqual({ name: "H1", fontFamily: "Inter", fontStyle: "Bold" });
  });
});
