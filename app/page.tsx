import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import AppShell from "@/components/AppShell";
import BreakdownChart from "@/components/BreakdownChart";
import ChannelBreakdown from "@/components/ChannelBreakdown";
import DateRangeFilter from "@/components/DateRangeFilter";
import Icon from "@/components/icons";
import KPICard from "@/components/KPICard";
import PageHeader from "@/components/PageHeader";
import RevenueChart from "@/components/RevenueChart";
import TopProductsTable from "@/components/TopProductsTable";
import DashboardAnalytics from "@/components/analytics/DashboardAnalytics";
import { authOptions, getServerToken } from "@/lib/auth";
import { isValidIsoDate } from "@/lib/validation";

import {
  APIError,
  getKPIs,
  getSalesTrend,
  getRegionSales,
  getCategorySales,
  getChannelSales,
  getTopProducts,
} from "@/lib/api";

interface HomeProps {
  searchParams: Promise<{
    start_date?: string;
    end_date?: string;
  }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const [session, token] = await Promise.all([
    getServerSession(authOptions),
    getServerToken(),
  ]);
  const accessToken = token?.accessToken;

  if (!session || !accessToken) {
    redirect("/login?expired=true");
  }

  const params = await searchParams;
  const startDate = isValidIsoDate(params.start_date)
    ? params.start_date
    : undefined;
  const endDate = isValidIsoDate(params.end_date) ? params.end_date : undefined;

  const range = {
    start_date: startDate,
    end_date: endDate,
  };

  let kpis;
  let trend;
  let regions;
  let categories;
  let channels;
  let topProducts;

  try {
    [kpis, trend, regions, categories, channels, topProducts] =
      await Promise.all([
        getKPIs(range, accessToken),
        getSalesTrend("monthly", range, accessToken),
        getRegionSales(range, accessToken),
        getCategorySales(range, accessToken),
        getChannelSales(range, accessToken),
        getTopProducts(10, range, accessToken),
      ]);
  } catch (error) {
    if (error instanceof APIError && error.status === 401) {
      redirect("/login?expired=true");
    }

    throw error;
  }

  const rangeKey = `${startDate ?? ""}|${endDate ?? ""}`;

  const periodLabel =
    startDate && endDate
      ? `${startDate} to ${endDate}`
      : startDate
        ? `From ${startDate}`
        : endDate
          ? `Up to ${endDate}`
          : "All available data (2022–2024)";

  return (
    <AppShell
      userName={
        session.user?.name ?? session.user?.email?.split("@")[0] ?? "User"
      }
      role={session.user?.role ?? "viewer"}
    >
      <DashboardAnalytics />

      <PageHeader
        eyebrow="Sales overview"
        title="Sales Analytics Dashboard"
        description="Track revenue, monitor sales performance, and discover your best-performing products and channels."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-white/80 px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm shadow-indigo-100/50">
            <Icon name="calendar" className="h-3.5 w-3.5" />
            {periodLabel}
          </span>
        }
      />

      <DateRangeFilter key={rangeKey} />

      <section
        aria-label="Key performance indicators"
        className="mt-6 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KPICard
          title="Total Revenue"
          value={`₹${kpis.total_revenue.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
          accent="indigo"
          icon={<Icon name="revenue" className="h-5 w-5" />}
          hint="Gross revenue for the period"
        />

        <KPICard
          title="Sales Records"
          value={kpis.sales_records.toLocaleString("en-IN")}
          accent="violet"
          icon={<Icon name="orders" className="h-5 w-5" />}
          hint="Transactions recorded in the period"
        />

        <KPICard
          title="Avg. Revenue / Record"
          value={`₹${kpis.average_revenue_per_record.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
          accent="emerald"
          icon={<Icon name="average" className="h-5 w-5" />}
          hint="Average value per sales record"
        />

        <KPICard
          title="Top Category"
          value={kpis.top_category}
          accent="amber"
          icon={<Icon name="category" className="h-5 w-5" />}
          hint="Highest volume category"
        />
      </section>

      <section className="mt-6 min-w-0">
        <RevenueChart
          key={rangeKey}
          initialData={trend}
          startDate={startDate}
          endDate={endDate}
        />
      </section>

      <section className="mt-6 min-w-0">
        <ChannelBreakdown data={channels} />
      </section>

      <section className="mt-6 grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-2">
        <BreakdownChart
          title="Units Sold by Region"
          data={regions.map((item) => ({
            name: item.region,
            value: item.units_sold,
          }))}
        />

        <BreakdownChart
          title="Units Sold by Category"
          data={categories.map((item) => ({
            name: item.category,
            value: item.units_sold,
          }))}
        />
      </section>

      <section className="mt-6 min-w-0">
        <TopProductsTable
          key={rangeKey}
          initialProducts={topProducts}
          startDate={startDate}
          endDate={endDate}
        />
      </section>
    </AppShell>
  );
}
