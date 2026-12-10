import { expect, it } from "vitest";
import { toUnixPath } from "./toUnixPath.js";

it("converts Windows path separators to forward slashes", () => {
  expect(toUnixPath("C:\\src\\types.ts")).toBe("C:/src/types.ts");
});

it("leaves Windows extended-length paths unchanged", () => {
  const path = "\\\\?\\C:\\src\\types.ts";
  expect(toUnixPath(path)).toBe(path);
});
