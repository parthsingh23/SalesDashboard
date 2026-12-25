import { NextRequest, NextResponse } from "next/server";

const MAX_PASSWORD_BYTES = 72;

export async function POST(request: NextRequest) {
  const apiUrl = process.env.API_URL;

  try {
    if (!apiUrl) {
      return NextResponse.json(
        { error: "API_URL is not configured" },
        { status: 500 },
      );
    }

    const body = (await request.json()) as {
      email?: unknown;
      password?: unknown;
    };

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 },
      );
    }

    if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
      return NextResponse.json(
        { error: `Password must not exceed ${MAX_PASSWORD_BYTES} bytes.` },
        { status: 400 },
      );
    }

    const response = await fetch(`${apiUrl}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    const data = (await response.json().catch(() => ({}))) as {
      detail?: string | Array<{ msg?: string }>;
      message?: string;
      user_id?: number;
      email?: string;
      role?: string;
    };

    if (!response.ok) {
      const errorMessage =
        typeof data.detail === "string"
          ? data.detail
          : Array.isArray(data.detail) && data.detail[0]?.msg
            ? data.detail[0].msg
            : "Registration failed.";

      return NextResponse.json(
        { error: errorMessage },
        { status: response.status },
      );
    }

    return NextResponse.json(
      {
        message: data.message ?? "User registered successfully",
        user_id: data.user_id,
        email: data.email,
        role: data.role,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to connect to backend." },
      { status: 500 },
    );
  }
}
