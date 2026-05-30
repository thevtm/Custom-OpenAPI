import type { CustomOpenAPIDocument } from "./custom-openapi.ts";

// A minimal OpenAPI 3.1 document describing a User Profile API, typed with
// CustomOpenAPIDocument so the custom `x_permissions` field is allowed.
export const userProfileApi: CustomOpenAPIDocument = {
  openapi: "3.1.0",
  info: {
    title: "User Profile API",
    version: "1.0.0",
  },
  components: {
    schemas: {
      UserProfile: {
        type: "object",
        required: ["id", "username", "email"],
        properties: {
          id: { type: "string", format: "uuid" },
          username: { type: "string" },
          email: { type: "string", format: "email" },
          bio: { type: "string" },
        },
      },
    },
  },
  paths: {
    "/users/{id}/profile": {
      get: {
        operationId: "getUserProfile",
        summary: "Get a user's profile",
        x_permissions: ["users:read"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          "200": {
            description: "The user's profile",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UserProfile" },
              },
            },
          },
          "404": {
            description: "User not found",
          },
        },
      },
      post: {
        operationId: "updateUserProfile",
        summary: "Update a user's profile",
        x_permissions: ["users:write"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  username: { type: "string" },
                  email: { type: "string", format: "email" },
                  bio: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "The updated profile",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UserProfile" },
              },
            },
          },
          "400": {
            description: "Invalid input",
          },
        },
      },
    },
  },
};
