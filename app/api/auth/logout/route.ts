import { NextRequest, NextResponse } from "next/server";

import { getServerToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const apiUrl = process.env.API_URL;
  const token = await getServerToken(request);

  if (!apiUrl || !token?.accessToken) {
    return NextResponse.json({ message: "Logged out" }, { status: 200 });
  }

  try {
    await fetch(`${apiUrl}/auth/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token.accessToken}`,
      },
      body: JSON.stringify(
        token.refreshToken ? { refresh_token: token.refreshToken } : {},
      ),
      cache: "no-store",
    });
  } catch {
    // Still proceed with client sign-out if the backend is unreachable
  }

  return NextResponse.json({ message: "Logged out" }, { status: 200 });
}
