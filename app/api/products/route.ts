import { NextRequest, NextResponse } from "next/server";

import { getServerToken } from "@/lib/auth";
import { APIError, createProduct } from "@/lib/api";

export async function POST(request: NextRequest) {
  const token = await getServerToken(request);

  if (!token?.accessToken) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  if (token.role !== "admin") {
    return NextResponse.json(
      { detail: "Admin access required" },
      { status: 403 },
    );
  }

  try {
    const body = await request.json();
    const product = await createProduct(body, token.accessToken);

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    if (error instanceof APIError) {
      return NextResponse.json(
        { detail: error.detail },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { detail: "Failed to create product" },
      { status: 500 },
    );
  }
}
