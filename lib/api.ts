import type {
  KPIData,
  SalesTrend,
  RegionSales,
  CategorySales,
  ChannelSales,
  TopProduct,
  Granularity,
} from "@/types/analytics";

import type {
  Product,
  ProductCreate,
  ProductUpdate,
  ProductListResponse,
} from "@/types/product";

function getApiUrl(): string {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) {
    throw new Error("API_URL is not configured");
  }
  return apiUrl;
}

interface DateRange {
  start_date?: string;
  end_date?: string;
}

export class APIError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail?: string) {
    super(detail || `API request failed: ${status}`);
    this.name = "APIError";
    this.status = status;
    this.detail = detail || `API request failed: ${status}`;
  }
}

async function parseErrorDetail(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as {
      detail?: string | Array<{ msg?: string }>;
      error?: string;
    };

    if (typeof data.detail === "string" && data.detail.trim()) {
      return data.detail;
    }

    if (Array.isArray(data.detail) && data.detail.length > 0) {
      const first = data.detail[0];
      if (first && typeof first.msg === "string") {
        return first.msg;
      }
    }

    if (typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
  } catch {
    // Ignore non-JSON error responses
  }

  return `Request failed with status ${response.status}`;
}

function buildQuery(params: Record<string, string | number | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  });

  return searchParams.toString();
}

async function fetchAPI<T>(
  endpoint: string,
  accessToken?: string,
  init?: RequestInit,
): Promise<T> {
  const apiUrl = getApiUrl();
  const headers = new Headers(init?.headers);

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${apiUrl}${endpoint}`, {
    cache: "no-store",
    ...init,
    headers,
  });

  if (!response.ok) {
    const detail = await parseErrorDetail(response);
    throw new APIError(response.status, detail);
  }

  return response.json();
}

export async function getKPIs(
  range: DateRange = {},
  accessToken?: string,
): Promise<KPIData> {
  const query = buildQuery({ ...range });
  const suffix = query ? `?${query}` : "";

  return fetchAPI<KPIData>(`/analytics/kpis${suffix}`, accessToken);
}

export async function getSalesTrend(
  granularity: Granularity,
  range: DateRange = {},
  accessToken?: string,
): Promise<SalesTrend[]> {
  const query = buildQuery({
    granularity,
    ...range,
  });

  return fetchAPI<SalesTrend[]>(`/analytics/sales/trend?${query}`, accessToken);
}

export async function getRegionSales(
  range: DateRange = {},
  accessToken?: string,
): Promise<RegionSales[]> {
  const query = buildQuery({ ...range });
  const suffix = query ? `?${query}` : "";

  return fetchAPI<RegionSales[]>(
    `/analytics/sales/by-region${suffix}`,
    accessToken,
  );
}

export async function getCategorySales(
  range: DateRange = {},
  accessToken?: string,
): Promise<CategorySales[]> {
  const query = buildQuery({ ...range });
  const suffix = query ? `?${query}` : "";

  return fetchAPI<CategorySales[]>(
    `/analytics/sales/by-category${suffix}`,
    accessToken,
  );
}

export async function getChannelSales(
  range: DateRange = {},
  accessToken?: string,
): Promise<ChannelSales[]> {
  const query = buildQuery({ ...range });
  const suffix = query ? `?${query}` : "";

  return fetchAPI<ChannelSales[]>(
    `/analytics/sales/by-channel${suffix}`,
    accessToken,
  );
}

export async function getTopProducts(
  limit: number = 10,
  range: DateRange = {},
  accessToken?: string,
): Promise<TopProduct[]> {
  const query = buildQuery({
    limit,
    ...range,
  });

  return fetchAPI<TopProduct[]>(`/analytics/top?${query}`, accessToken);
}

export async function getProducts(
  offset = 0,
  limit = 100,
  accessToken?: string,
  search?: string,
): Promise<ProductListResponse> {
  const query = buildQuery({
    offset,
    limit,
    search: search || undefined,
  });

  return fetchAPI<ProductListResponse>(`/products/?${query}`, accessToken);
}

export async function getProduct(
  productId: number,
  accessToken?: string,
): Promise<Product> {
  return fetchAPI<Product>(`/products/${productId}`, accessToken);
}

export async function createProduct(
  product: ProductCreate,
  accessToken: string,
): Promise<Product> {
  return fetchAPI<Product>("/products/", accessToken, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  });
}

export async function updateProduct(
  productId: number,
  product: ProductUpdate,
  accessToken: string,
): Promise<Product> {
  return fetchAPI<Product>(`/products/${productId}`, accessToken, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  });
}

export async function deleteProduct(
  productId: number,
  accessToken: string,
): Promise<{ message: string }> {
  return fetchAPI<{ message: string }>(
    `/products/${productId}`,
    accessToken,
    {
      method: "DELETE",
    },
  );
}
