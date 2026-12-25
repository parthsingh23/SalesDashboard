import { NextRequest, NextResponse } from "next/server";

import { getServerToken } from "@/lib/auth";
import { APIError, deleteProduct, updateProduct } from "@/lib/api";

export async function PUT(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  },
) {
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

  const { id } = await context.params;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json(
      { detail: "Invalid product ID" },
      { status: 400 },
    );
  }

  try {
    const body = await request.json();
    const product = await updateProduct(productId, body, token.accessToken);

    return NextResponse.json(product);
  } catch (error) {
    if (error instanceof APIError) {
      return NextResponse.json(
        { detail: error.detail },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { detail: "Failed to update product" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  },
) {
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

  const { id } = await context.params;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json(
      { detail: "Invalid product ID" },
      { status: 400 },
    );
  }

  try {
    const result = await deleteProduct(productId, token.accessToken);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof APIError) {
      return NextResponse.json(
        { detail: error.detail },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { detail: "Failed to delete product" },
      { status: 500 },
    );
  }
}
