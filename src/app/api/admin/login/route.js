import { NextResponse } from "next/server";

function buildUrl(origin, path) {
  if (!path) return origin;
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedOrigin = String(origin || "").replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedOrigin}${normalizedPath}`;
}

function readMessage(payload) {
  return (
    payload?.message ||
    payload?.error ||
    payload?.errors?.email?.[0] ||
    payload?.errors?.password?.[0] ||
    "Login gagal. Periksa kembali data Anda."
  );
}

function extractToken(payload) {
  return (
    payload?.token ||
    payload?.access_token ||
    payload?.data?.token ||
    payload?.data?.access_token ||
    ""
  );
}

function extractUser(payload, email) {
  return (
    payload?.user ||
    payload?.data?.user || {
      email,
      name: email,
    }
  );
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const useSecureCookie =
    process.env.NODE_ENV === "production" &&
    request.nextUrl.protocol === "https:";

  if (!email || !password) {
    return NextResponse.json(
      { message: "Email dan kata sandi wajib diisi." },
      { status: 400 },
    );
  }

  const apiOrigin =
    process.env.API_ORIGIN || process.env.NEXT_PUBLIC_API_ORIGIN || "";
  const loginEndpoint =
    process.env.ADMIN_LOGIN_ENDPOINT ||
    process.env.NEXT_PUBLIC_ADMIN_LOGIN_ENDPOINT ||
    "/api/login";

  if (!apiOrigin) {
    return NextResponse.json(
      { message: "API_ORIGIN belum dikonfigurasi." },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(buildUrl(apiOrigin, loginEndpoint), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: JSON.stringify({ email, password }),
    });

    const payload = await response.json().catch(() => null);

    if (response.status === 404) {
      return NextResponse.json(
        {
          message:
            "Endpoint login Laravel belum tersedia. Route autentikasi backend masih perlu dibuat.",
        },
        { status: 503 },
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { message: readMessage(payload) },
        { status: response.status || 500 },
      );
    }

    const token = extractToken(payload);
    if (!token) {
      return NextResponse.json(
        {
          message:
            "Backend merespons, tetapi token login tidak ditemukan pada payload.",
        },
        { status: 502 },
      );
    }

    const user = extractUser(payload, email);
    const nextResponse = NextResponse.json({ success: true, user });

    nextResponse.cookies.set("bengkelhp_admin_token", token, {
      httpOnly: true,
      secure: useSecureCookie,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return nextResponse;
  } catch {
    return NextResponse.json(
      {
        message:
          "Tidak dapat terhubung ke Laravel API. Pastikan backend aktif dan route login tersedia.",
      },
      { status: 503 },
    );
  }
}
