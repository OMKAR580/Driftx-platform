import { cookies } from "next/headers";
import { getIronSession, type IronSession, type SessionOptions } from "iron-session";

import { requiredEnv } from "@/lib/env";

export type AdminSession = {
  adminId?: string;
  role?: "SUPERADMIN" | "ADMIN";
};

function getSessionOptions(): SessionOptions {
  return {
    cookieName: "dx_admin",
    ttl: 60 * 60 * 8,
    password: requiredEnv("SESSION_SECRET"),
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    },
  };
}

export async function getAdminSession(): Promise<IronSession<AdminSession>> {
  return getIronSession<AdminSession>(await cookies(), getSessionOptions());
}

export async function destroyAdminSession() {
  const session = await getAdminSession();
  session.destroy();
}

