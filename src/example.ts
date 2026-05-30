import { userProfileApi } from "./spec.ts";
import type { AuthorizationExtension, Permission } from "./custom-openapi.ts";

const profile = userProfileApi.paths!["/users/{id}/profile"]!;

// Throws if the caller is missing any permission the operation required.
function authorize(operation: AuthorizationExtension, userPermissions: Permission[]) {
  const missing = operation.x_permissions!.filter((p) => !userPermissions.includes(p));
  if (missing.length) throw new Error(`Forbidden: missing ${missing.join(", ")}`);
}

function getProfile(userPermissions: Permission[]) {
  authorize(profile.get!, userPermissions);
  return { status: 200, body: "Fetched user profile" };
}

function updateProfile(userPermissions: Permission[]) {
  authorize(profile.post!, userPermissions);
  return { status: 200, body: "Updated user profile" };
}

console.log(getProfile(["users:read"])); // ok
console.log(updateProfile(["users:read", "users:write"])); // ok

try {
  updateProfile(["users:read"]); // throws: Forbidden: missing users:write
} catch (e) {
  console.log((e as Error).message);
}
