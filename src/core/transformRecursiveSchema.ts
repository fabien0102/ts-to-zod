import ts, { factory as f } from "typescript";

/**
 * Type hint zod to deal with recursive types.
 *
 * https://github.com/colinhacks/zod/tree/v3#recursive-types
 *
 * The type is asserted rather than annotated: `z.ZodSchema<T>` alone erases the
 * discriminator metadata (`_zod.propValues`) that `z.discriminatedUnion`
 * requires from its options, but not every widened schema is discriminable
 * (intersections are not), so an annotation would not typecheck.
 */
export function transformRecursiveSchema(
  zodImportValue: string,
  zodStatement: ts.VariableStatement,
  typeName: string
): ts.VariableStatement {
  const declaration = zodStatement.declarationList.declarations[0];

  if (!declaration.initializer) {
    throw new Error("Invalid zod statement");
  }

  return f.createVariableStatement(
    zodStatement.modifiers,
    f.createVariableDeclarationList(
      [
        f.createVariableDeclaration(
          declaration.name,
          undefined,
          undefined,
          f.createAsExpression(
            f.createCallExpression(
              f.createPropertyAccessExpression(
                f.createIdentifier(zodImportValue),
                f.createIdentifier("lazy")
              ),
              undefined,
              [
                f.createArrowFunction(
                  undefined,
                  undefined,
                  [],
                  undefined,
                  undefined,
                  declaration.initializer
                ),
              ]
            ),
            f.createIntersectionTypeNode([
              f.createTypeReferenceNode(`${zodImportValue}.ZodSchema`, [
                f.createTypeReferenceNode(typeName),
              ]),
              f.createTypeReferenceNode(
                `${zodImportValue}.core.$ZodTypeDiscriminable`
              ),
            ])
          )
        ),
      ],
      ts.NodeFlags.Const
    )
  );
}
