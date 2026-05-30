import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { stringify } from "yaml";
import { userProfileApi } from "./spec.ts";

const snakeToKebab = (key: string): string => key.replace(/_/g, "-");

// Recursively rewrite object keys from snake_case to kebab-case.
const kebabizeKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(kebabizeKeys);
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, val]) => [snakeToKebab(key), kebabizeKeys(val)]));
  }
  return value;
};

// The typed document is a plain object at runtime (types are erased),
// so generating OpenAPI YAML is just serializing it.
const yaml = stringify(kebabizeKeys(userProfileApi));

const outFile = join(dirname(fileURLToPath(import.meta.url)), "..", "openapi.yaml");
writeFileSync(outFile, yaml);

console.log(`Wrote ${outFile}`);
