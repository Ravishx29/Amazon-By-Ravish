import { authHandler } from "encore.dev/auth";
import { Gateway, Header, APIError } from "encore.dev/api";

interface AuthParams {
  userID: Header<"x-user-id">;
  userRole: Header<"x-user-role">;
}

export interface AuthData {
  userID: string;
  role: string;
  name: string;
  email: string;
}

export const authHandlerFn = authHandler<AuthParams, AuthData>(
  async (params) => {
    if (!params.userID) {
      throw APIError.unauthenticated("no user id provided");
    }
    return {
      userID: params.userID,
      role: params.userRole || "user",
      name: "User",
      email: `${params.userID}@example.com`,
    };
  }
);

export const gateway = new Gateway({ authHandler: authHandlerFn });
