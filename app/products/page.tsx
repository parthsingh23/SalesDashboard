import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions, getServerToken } from "@/lib/auth";
import { APIError, getProducts } from "@/lib/api";

import AppShell from "@/components/AppShell";
import PageHeader from "@/components/PageHeader";
import ProductManagement from "@/components/dashboard/ProductManagement";
import ProductTable from "@/components/dashboard/ProductTable";
import ProductPagination from "@/components/dashboard/ProductPagination";
import ProductSearch from "@/components/dashboard/ProductSearch";

interface ProductsPageProps {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
  }>;
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const [session, token] = await Promise.all([
    getServerSession(authOptions),
    getServerToken(),
  ]);
  const accessToken = token?.accessToken;

  if (!session || !accessToken) {
    redirect("/login?expired=true");
  }

  const params = await searchParams;
  const page = Math.max(1, Math.floor(Number(params.page) || 1));
  const pageSize = Math.min(
    500,
    Math.max(25, Math.floor(Number(params.pageSize) || 25)),
  );
  const search = params.search?.trim() || "";
  const offset = (page - 1) * pageSize;

  let result;

  try {
    result = await getProducts(offset, pageSize, accessToken, search);
  } catch (error) {
    if (error instanceof APIError && error.status === 401) {
      redirect("/login?expired=true");
    }

    throw error;
  }

  const products = result.items;
  const total = result.total;
  const totalPages = Math.ceil(total / pageSize);
  const isAdmin = session.user?.role === "admin";

  return (
    <AppShell
      userName={
        session.user?.name ?? session.user?.email?.split("@")[0] ?? "User"
      }
      role={session.user?.role ?? "viewer"}
    >
      <PageHeader
        eyebrow="Product catalog"
        title="Product Management"
        description="Browse, search, and manage every product in your catalog."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {!isAdmin && (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-600">
                Read-only view
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-white/80 px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm shadow-indigo-100/50 tabular-nums">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              {total.toLocaleString("en-IN")} products
            </span>
          </div>
        }
      />

      <ProductManagement isAdmin={isAdmin} />

      <section className="mb-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-200/40 sm:p-5">
        <ProductSearch />
      </section>

      <ProductTable products={products} isAdmin={isAdmin} search={search} />

      <ProductPagination
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        total={total}
      />
    </AppShell>
  );
}
