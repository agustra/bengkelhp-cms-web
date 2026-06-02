import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const LOCAL_API_FALLBACKS = ["http://127.0.0.1:8000", "http://localhost:8000"];

function buildUrl(origin, path, search = "") {
  const normalizedOrigin = String(origin || "").replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedOrigin}${normalizedPath}${search || ""}`;
}

function buildTargetUrl(origin, path, search = "") {
  const normalizedPath = path ? `/api/admin/${path}` : "/api/admin";
  return buildUrl(origin, normalizedPath, search);
}

function unique(values = []) {
  return Array.from(
    new Set(values.filter(Boolean).map((item) => String(item).trim())),
  );
}

function getApiOrigins() {
  return unique([
    process.env.API_ORIGIN,
    process.env.NEXT_PUBLIC_API_ORIGIN,
    ...(process.env.NODE_ENV === "development" ? LOCAL_API_FALLBACKS : []),
  ]);
}

async function fetchJsonWithFallback(origins, path, options) {
  let lastResponse = null;

  for (const origin of origins) {
    try {
      const response = await fetch(buildUrl(origin, path), options);

      if (response.status === 404) {
        lastResponse = response;
        continue;
      }

      return response;
    } catch {
      continue;
    }
  }

  return lastResponse;
}

async function fetchTextWithFallback(origins, path, search, options) {
  let lastResponse = null;

  for (const origin of origins) {
    try {
      const response = await fetch(
        buildTargetUrl(origin, path, search),
        options,
      );

      if (response.status === 404) {
        lastResponse = response;
        continue;
      }

      return response;
    } catch {
      continue;
    }
  }

  return lastResponse;
}

function readMessage(payload) {
  return (
    payload?.message ||
    payload?.error ||
    payload?.errors?.email?.[0] ||
    payload?.errors?.password?.[0] ||
    "Permintaan gagal."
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

function extractUser(payload, email = "") {
  return payload?.user || payload?.data?.user || { email, name: email };
}

async function forward(request, { params }) {
  const apiOrigins = getApiOrigins();

  if (apiOrigins.length === 0) {
    return NextResponse.json(
      { message: "API_ORIGIN belum dikonfigurasi." },
      { status: 500 },
    );
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get("bengkelhp_admin_token")?.value;
  const token = rawToken ? decodeURIComponent(rawToken) : "";

  const resolvedParams = await params;
  const path = Array.isArray(resolvedParams?.path)
    ? resolvedParams.path.join("/")
    : "";

  const useSecureCookie =
    process.env.NODE_ENV === "production" &&
    request.nextUrl.protocol === "https:";

  if (path === "login" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email dan kata sandi wajib diisi." },
        { status: 400 },
      );
    }

    const response = await fetchJsonWithFallback(apiOrigins, "/api/login", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: JSON.stringify({ email, password }),
    });

    if (!response) {
      return NextResponse.json(
        {
          message:
            "Tidak dapat terhubung ke Laravel API. Pastikan backend aktif.",
        },
        { status: 503 },
      );
    }

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { message: readMessage(payload) },
        { status: response.status || 500 },
      );
    }

    const sessionToken = extractToken(payload);
    if (!sessionToken) {
      return NextResponse.json(
        { message: "Token login tidak ditemukan pada respons backend." },
        { status: 502 },
      );
    }

    const nextResponse = NextResponse.json({
      success: true,
      user: extractUser(payload, email),
    });

    nextResponse.cookies.set("bengkelhp_admin_token", sessionToken, {
      httpOnly: true,
      secure: useSecureCookie,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return nextResponse;
  }

  if (path === "logout" && request.method === "POST") {
    if (token) {
      await fetchJsonWithFallback(apiOrigins, "/api/logout", {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          "X-Admin-Token": token,
        },
        cache: "no-store",
      }).catch(() => null);
    }

    const nextResponse = NextResponse.json({ success: true });
    nextResponse.cookies.set("bengkelhp_admin_token", "", {
      httpOnly: true,
      secure: useSecureCookie,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return nextResponse;
  }

  if (!token) {
    return NextResponse.json(
      { message: "Sesi admin tidak ditemukan. Silakan login ulang." },
      { status: 401 },
    );
  }

  const requestBody =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.text();

  const response = await fetchTextWithFallback(
    apiOrigins,
    path,
    request.nextUrl.search,
    {
      method: request.method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "X-Admin-Token": token,
        ...(request.headers.get("content-type")
          ? { "Content-Type": request.headers.get("content-type") }
          : {}),
      },
      body: requestBody,
      cache: "no-store",
    },
  );

  if (!response) {
    return NextResponse.json(
      {
        message:
          "Tidak dapat terhubung ke Laravel API. Pastikan backend aktif.",
      },
      { status: 503 },
    );
  }

  const rawText = await response.text();
  const contentType =
    response.headers.get("content-type") || "application/json";

  const nextResponse = new NextResponse(rawText, {
    status: response.status,
    headers: {
      "content-type": contentType,
    },
  });

  if (response.status === 401) {
    nextResponse.cookies.set("bengkelhp_admin_token", "", {
      httpOnly: true,
      secure: useSecureCookie,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }

  return nextResponse;
}

export async function GET(request, context) {
  return forward(request, context);
}

export async function POST(request, context) {
  return forward(request, context);
}

export async function PUT(request, context) {
  return forward(request, context);
}

export async function PATCH(request, context) {
  return forward(request, context);
}

export async function DELETE(request, context) {
  return forward(request, context);
}
