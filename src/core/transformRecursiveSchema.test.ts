import { describe, expect, it } from "vitest";
import ts from "typescript";
import { findNode } from "../utils/findNode.js";
import { transformRecursiveSchema } from "./transformRecursiveSchema.js";

describe("transformRecursiveSchema", () => {
  it("should wrap the variable declaration with the appropriate syntax", () => {
    const sourceFile = ts.createSourceFile(
      "index.ts",
      `export const categorySchema = z.object({
      name: z.string(),
      subcategories: z.array(categorySchema),
    })`,
      ts.ScriptTarget.Latest
    );

    const declaration = findNode(sourceFile, ts.isVariableStatement);
    if (!declaration) {
      throw new Error("should have a variable declaration");
    }

    const output = transformRecursiveSchema("z", declaration, "Category");

    const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });

    expect(printer.printNode(ts.EmitHint.Unspecified, output, sourceFile))
      .toMatchInlineSnapshot(`
        "export const categorySchema = z.lazy(() => z.object({
            name: z.string(),
            subcategories: z.array(categorySchema),
        })) as z.ZodSchema<Category> & z.core.$ZodTypeDiscriminable;"
      `);
  });

  it("should assert the type so non-discriminable schemas still typecheck", () => {
    const sourceFile = ts.createSourceFile(
      "index.ts",
      `export const heroSchema = personSchema.and(heroExtraFieldsSchema)`,
      ts.ScriptTarget.Latest
    );

    const declaration = findNode(sourceFile, ts.isVariableStatement);
    if (!declaration) {
      throw new Error("should have a variable declaration");
    }

    const output = transformRecursiveSchema("z", declaration, "Hero");

    const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });

    expect(
      printer.printNode(ts.EmitHint.Unspecified, output, sourceFile)
    ).toMatchInlineSnapshot(
      `"export const heroSchema = z.lazy(() => personSchema.and(heroExtraFieldsSchema)) as z.ZodSchema<Hero> & z.core.$ZodTypeDiscriminable;"`
    );
  });

  it("should throw if the statement is not valid", () => {
    const sourceFile = ts.createSourceFile(
      "index.ts",
      `export const categorySchema;
    })`,
      ts.ScriptTarget.Latest
    );

    const declaration = findNode(sourceFile, ts.isVariableStatement);
    if (!declaration) {
      throw new Error("should have a variable declaration");
    }

    expect(() =>
      transformRecursiveSchema("z", declaration, "Category")
    ).toThrowErrorMatchingInlineSnapshot(`[Error: Invalid zod statement]`);
  });
});
