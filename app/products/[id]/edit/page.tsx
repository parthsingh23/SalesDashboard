import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { authOptions, getServerToken } from "@/lib/auth";
import { APIError, getProduct } from "@/lib/api";

import AppShell from "@/components/AppShell";
import PageHeader from "@/components/PageHeader";
import Icon from "@/components/icons";
import ProductForm from "@/components/dashboard/ProductForm";

interface EditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const [session, token] = await Promise.all([
    getServerSession(authOptions),
    getServerToken(),
  ]);
  const accessToken = token?.accessToken;

  if (!session || !accessToken) {
    redirect("/login?expired=true");
  }

  if (session.user?.role !== "admin") {
    redirect("/products");
  }

  const { id } = await params;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId <= 0) {
    notFound();
  }

  let product;

  try {
    product = await getProduct(productId, accessToken);
  } catch (error) {
    if (error instanceof APIError && error.status === 401) {
      redirect("/login?expired=true");
    }

    notFound();
  }

  return (
    <AppShell
      userName={
        session.user?.name ?? session.user?.email?.split("@")[0] ?? "User"
      }
      role={session.user?.role ?? "viewer"}
      width="narrow"
    >
      <Link
        href="/products"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
      >
        <Icon name="arrow-left" className="h-4 w-4" />
        Back to products
      </Link>

      <PageHeader
        eyebrow="Edit product"
        title="Edit Product"
        description="Update the product details below. Changes are applied immediately."
      />

      <ProductForm mode="edit" product={product} />
    </AppShell>
  );
}
