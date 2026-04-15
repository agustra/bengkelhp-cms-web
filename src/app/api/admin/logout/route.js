import { NextResponse } from "next/server";

export async function POST(request) {
  const response = NextResponse.json({ success: true });
  const useSecureCookie =
    process.env.NODE_ENV === "production" &&
    request.nextUrl.protocol === "https:";

  response.cookies.set("bengkelhp_admin_token", "", {
    httpOnly: true,
    secure: useSecureCookie,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}
