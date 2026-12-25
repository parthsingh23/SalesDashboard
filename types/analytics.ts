export interface KPIData {
  total_revenue: number;
  sales_records: number;
  average_revenue_per_record: number;
  top_category: string;
}

export interface SalesTrend {
  date: string;
  units_sold: number;
  sales_records: number;
  total_revenue: number;
  total_delivered_qty: number;
}

export interface RegionSales {
  region: string;
  units_sold: number;
}

export interface CategorySales {
  category: string;
  units_sold: number;
}

export interface ChannelSales {
  channel: string;
  total_revenue: number;
  total_delivered_qty: number;
  average_price: number;
}

export interface TopProduct {
  product_id: string;
  product_name: string | null;
  units_sold: number;
}

export type Granularity = "daily" | "weekly" | "monthly" | "yearly";
