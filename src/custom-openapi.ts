import type { OpenAPIV3_1 } from "openapi-types";

// The set of permissions recognized by the API. Extend this union as you add
// permissions — usage sites get autocomplete and compile-time typo catching.
export type Permission = "users:read" | "users:write" | "admin";

// Operation-level authorization. All listed permissions are required (AND).
// Emitted as the `x-permissions` vendor extension (snake_case is kebab-cased
// by the generator).
export type AuthorizationExtension = {
  x_permissions?: Permission[];
};

// Attach the authorization extension to operations ONLY. Unlike threading a
// generic into Document<T> (which leaks the field to the document and path-item
// levels), this re-types just the operation object. Because openapi-types has
// no catch-all index signature, placing `x_permissions` anywhere else is a
// compile error.
type AuthOperationObject = OpenAPIV3_1.OperationObject & AuthorizationExtension;

type AuthPathItemObject = OpenAPIV3_1.PathItemObject & {
  [Method in OpenAPIV3_1.HttpMethods]?: AuthOperationObject;
};

// Extend the OpenAPI 3.1 Document, re-typing paths so operations carry the
// custom authorization field.
export type CustomOpenAPIDocument = OpenAPIV3_1.Document & {
  paths?: Record<string, AuthPathItemObject | undefined>;
};
