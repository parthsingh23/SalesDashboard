import ChartCard from "@/components/ChartCard";
import Icon from "@/components/icons";
import type { ChannelSales } from "@/types/analytics";

interface ChannelBreakdownProps {
  data: ChannelSales[];
}

const currencyFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const priceFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const BAR_COLORS = [
  "bg-indigo-600",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-sky-500",
];

export default function ChannelBreakdown({ data }: ChannelBreakdownProps) {
  const sorted = [...data].sort((a, b) => b.total_revenue - a.total_revenue);
  const totalRevenue = sorted.reduce((sum, item) => sum + item.total_revenue, 0);

  return (
    <ChartCard
      title="Sales by Channel"
      description="Revenue share, delivered quantity, and average price across sales channels."
      action={
        sorted.length > 0 ? (
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-100 tabular-nums">
            {currencyFormat.format(totalRevenue)} total
          </span>
        ) : undefined
      }
    >
      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Icon name="package" className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-slate-700">
            No channel data yet
          </p>
          <p className="text-xs text-slate-500">
            Try selecting a different reporting period.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((item, index) => {
            const share =
              totalRevenue > 0 ? (item.total_revenue / totalRevenue) * 100 : 0;
            const barColor = BAR_COLORS[index % BAR_COLORS.length];

            return (
              <div
                key={item.channel}
                className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.channel}
                    </p>
                    <p className="mt-1 text-xl font-bold tracking-tight text-slate-900 tabular-nums">
                      {currencyFormat.format(item.total_revenue)}
                    </p>
                  </div>

                  <span className="inline-flex rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80 tabular-nums">
                    {share.toFixed(1)}%
                  </span>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                  <div
                    className={`h-full rounded-full ${barColor} transition-all duration-300`}
                    style={{ width: `${Math.min(100, Math.max(share, 2))}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="tabular-nums">
                    Delivered:{" "}
                    <strong className="font-semibold text-slate-700">
                      {item.total_delivered_qty.toLocaleString("en-IN")}
                    </strong>
                  </span>

                  <span className="tabular-nums">
                    Avg price:{" "}
                    <strong className="font-semibold text-slate-700">
                      {priceFormat.format(item.average_price)}
                    </strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
}
