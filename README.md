# Custom-OpenAPI

A proof of concept: **define custom, strongly-typed fields on an OpenAPI spec in TypeScript, then consume them in your handlers.**

The OpenAPI document becomes the single source of truth for more than just shapes and routes — it can also carry your own metadata (here, the permissions an endpoint requires), with full type safety end to end.

## The idea

OpenAPI lets you add custom `x-` vendor extensions anywhere in a spec. On their own those fields are untyped (`any`). This PoC keeps them **typed** by extending the document type, so:

1. **Declare** a custom field on the spec's types — `x_permissions: Permission[]`.
2. **Set** it on an operation when you author the spec.
3. **Consume** it in a handler, reading the field straight off the operation with autocomplete and compile-time checks.

A typo'd permission won't compile, and the requirement lives in exactly one place.

> Authorization is just the example used here. The same mechanism works for any custom field.

## How it works

### 1. Declare the typed extension — [`src/custom-openapi.ts`](src/custom-openapi.ts)

The custom field is attached to the operation object only, via a type alias:

```ts
export type Permission = "users:read" | "users:write" | "admin";

export type AuthorizationExtension = { x_permissions?: Permission[] };

type AuthOperationObject = OpenAPIV3_1.OperationObject & AuthorizationExtension;
```

`openapi-types` (rather than `@scalar/openapi-types`) is used deliberately: it has no catch-all index signature, so placing `x_permissions` anywhere but an operation is a **compile error**.

### 2. Set it on the spec — [`src/spec.ts`](src/spec.ts)

```ts
get: {
  operationId: "getUserProfile",
  x_permissions: ["users:read"],
  // ...
}
```

### 3. Consume it in the handler — [`src/example.ts`](src/example.ts)

```ts
function authorize(operation: AuthorizationExtension, userPermissions: Permission[]) {
  const missing = operation.x_permissions!.filter((p) => !userPermissions.includes(p));
  if (missing.length) throw new Error(`Forbidden: missing ${missing.join(", ")}`);
}

function getProfile(userPermissions: Permission[]) {
  authorize(profile.get!, userPermissions);
  return { status: 200, body: "Fetched user profile" };
}
```

## Generating the YAML

The spec is a plain TypeScript object, so emitting OpenAPI is just serialization. The generator also rewrites snake_case keys to kebab-case, so `x_permissions` becomes the spec-valid `x-permissions` in the output ([`openapi.yaml`](openapi.yaml)).

```bash
pnpm run generate
```

## Running the example

```bash
pnpm run start
```

Prints the two authorized calls, then the `Forbidden: missing users:write` message from the unauthorized one (caught and logged).

## Layout

| File                                             | Purpose                                                                                  |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| [`src/custom-openapi.ts`](src/custom-openapi.ts) | Extends the OpenAPI 3.1 types with the typed `x_permissions` field, scoped to operations |
| [`src/spec.ts`](src/spec.ts)                     | The example OpenAPI document                                                             |
| [`src/example.ts`](src/example.ts)               | Handlers that consume the custom field                                                   |
| [`src/openapi.yaml.ts`](src/openapi.yaml.ts)     | Serializes the spec to YAML (snake_case → kebab-case)                                    |
| [`openapi.yaml`](openapi.yaml)                   | Generated output                                                                         |
