import { describe, expect, test } from "bun:test";
import {
  createVariableCollectionInput,
  createVariablesInput,
  setBoundVariableInput,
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
