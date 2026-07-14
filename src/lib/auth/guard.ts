import { getAdminSession } from "./get-session";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

/** 页面端：未登录重定向到 /login */
export async function requireAdminAuth() {
  const session = await getAdminSession();
  if (!session?.user) {
    redirect("/login");
  }
  return session;
}

/** API 端：未登录返回 401 */
export async function requireAdminApi() {
  const session = await getAdminSession();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "请先登录" }, { status: 401 }), session: null };
  }
  return { error: null, session };
}
