import Link from "next/link";

import DeleteProductButton from "@/components/dashboard/DeleteProductButton";
import Icon from "@/components/icons";
import type { Product } from "@/types/product";

interface ProductTableProps {
  products: Product[];
  isAdmin: boolean;
  search?: string;
}

function formatMoney(value: number, currency: string) {
  return `${currency} ${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ProductTable({
  products,
  isAdmin,
  search,
}: ProductTableProps) {
  const columnCount = isAdmin ? 7 : 6;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/40">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Product catalog
          </h2>

          <p className="mt-0.5 text-sm text-slate-500">
            {search ? (
              <>
                Showing results for{" "}
                <span className="font-medium text-slate-700">
                  &ldquo;{search}&rdquo;
                </span>
              </>
            ) : (
              "All products in your catalog"
            )}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] uppercase tracking-[0.08em] text-slate-500">
              <th className="px-5 py-3 text-left font-semibold">Product</th>

              <th className="px-5 py-3 text-left font-semibold">Brand</th>

              <th className="px-5 py-3 text-left font-semibold">Category</th>

              <th className="px-5 py-3 text-right font-semibold">MRP</th>

              <th className="px-5 py-3 text-right font-semibold">
                Selling price
              </th>

              <th className="px-5 py-3 text-right font-semibold">Discount</th>

              {isAdmin && (
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {products.length === 0 ? (
              <tr>
                <td colSpan={columnCount} className="px-5 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <Icon name="package" className="h-6 w-6" />
                    </span>

                    <p className="text-sm font-semibold text-slate-700">
                      No products found
                    </p>

                    <p className="max-w-sm text-xs leading-5 text-slate-500">
                      {search
                        ? "Try a different search term or clear the search to see the full catalog."
                        : "Products will appear here once they are added to the catalog."}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr
                  key={product.id}
                  className="group transition-colors hover:bg-indigo-50/40"
                >
                  <td className="px-5 py-4">
                    <div className="font-semibold text-slate-900">
                      {product.product_name}
                    </div>

                    <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                      {product.product_id}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {product.brand_name}
                  </td>

                  <td className="px-5 py-4">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200/70">
                      {product.category}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right text-slate-500 tabular-nums">
                    <span className="line-through decoration-slate-300">
                      {formatMoney(product.mrp, product.currency)}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right font-semibold text-slate-900 tabular-nums">
                    {formatMoney(product.sell_price, product.currency)}
                  </td>

                  <td className="px-5 py-4 text-right tabular-nums">
                    {product.discount > 0 ? (
                      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
                        {product.discount}%
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  {isAdmin && (
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/products/${product.id}/edit`}
                          className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          Edit
                        </Link>

                        <DeleteProductButton productId={product.id} />
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
