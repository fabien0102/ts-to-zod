export function toUnixPath(path: string): string {
  // Windows extended-length paths require backslashes.
  return path.startsWith("\\\\?\\") ? path : path.replace(/\\/g, "/");
}
