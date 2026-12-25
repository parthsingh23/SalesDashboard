import { NextRequest, NextResponse } from "next/server";

import { getServerToken } from "@/lib/auth";
import { isValidIsoDate, parseGranularity } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const apiUrl = process.env.API_URL;
  const token = await getServerToken(request);

  if (!token?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    if (!apiUrl) {
      return NextResponse.json(
        { error: "API_URL is not configured" },
        { status: 500 },
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const granularity = parseGranularity(searchParams.get("granularity"), "monthly");
    const startDate = searchParams.get("start_date");
    const endDate = searchParams.get("end_date");

    if ((startDate && !isValidIsoDate(startDate)) || (endDate && !isValidIsoDate(endDate))) {
      return NextResponse.json(
        { error: "Invalid date format. Expected YYYY-MM-DD." },
        { status: 400 },
      );
    }

    if (startDate && endDate && startDate > endDate) {
      return NextResponse.json(
        { error: "start_date cannot be later than end_date." },
        { status: 400 },
      );
    }

    const params = new URLSearchParams();
    params.set("granularity", granularity);

    if (startDate) {
      params.set("start_date", startDate);
    }

    if (endDate) {
      params.set("end_date", endDate);
    }

    const response = await fetch(
      `${apiUrl}/analytics/sales/trend?${params.toString()}`,
      {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
        },
      },
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Backend request failed" },
        { status: response.status },
      );
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch sales trend" },
      { status: 500 },
    );
  }
}
