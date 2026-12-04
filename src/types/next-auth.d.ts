import type { DefaultSession } from "next-auth";
import type { Role } from "@/generated/prisma/enums";

// Adds our own fields to the Auth.js session and token types.
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string;
      role: Role;
    } & DefaultSession["user"];
  }

  interface User {
    username: string;
    role: Role;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    username: string;
    role: Role;
  }
}
