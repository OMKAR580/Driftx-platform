import { cookies } from "next/headers";
import { getIronSession, type IronSession, type SessionOptions } from "iron-session";

export type AdminSession = {
  adminId?: string;
  role?: "SUPERADMIN" | "ADMIN";
};

const sessionOptions: SessionOptions = {
  cookieName: "dx_admin",
  password:
    process.env.SESSION_SECRET ??
    "dev-only-change-me-dev-only-change-me-dev-only-change-me",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  },
};

export async function getAdminSession(): Promise<IronSession<AdminSession>> {
  return getIronSession<AdminSession>(await cookies(), sessionOptions);
}

export async function destroyAdminSession() {
  const session = await getAdminSession();
  session.destroy();
}

