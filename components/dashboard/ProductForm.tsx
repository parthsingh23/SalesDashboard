"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Icon from "@/components/icons";
import type { Product } from "@/types/product";

interface ProductFormProps {
  mode: "create" | "edit";
  product?: Product;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const inputClasses =
  "min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

export default function ProductForm({
  mode,
  product,
  onSuccess,
  onCancel,
}: ProductFormProps) {
  const router = useRouter();

  const [form, setForm] = useState({
    product_id: product?.product_id ?? "",
    product_name: product?.product_name ?? "",
    brand_name: product?.brand_name ?? "",
    brand_desc: product?.brand_desc ?? "",
    category: product?.category ?? "",
    product_size: product?.product_size ?? "",
    currency: product?.currency ?? "Rs.",
    mrp: product ? String(product.mrp) : "",
    sell_price: product ? String(product.sell_price) : "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const mrpValue = Number(form.mrp);
    const sellPriceValue = Number(form.sell_price);

    if (!Number.isFinite(mrpValue) || mrpValue <= 0) {
      setError("MRP must be a positive number.");
      setLoading(false);
      return;
    }

    if (!Number.isFinite(sellPriceValue) || sellPriceValue <= 0) {
      setError("Selling price must be a positive number.");
      setLoading(false);
      return;
    }

    if (sellPriceValue > mrpValue) {
      setError("Selling price cannot be greater than MRP.");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        product_name: form.product_name.trim(),
        brand_name: form.brand_name.trim(),
        brand_desc: form.brand_desc.trim(),
        category: form.category.trim(),
        product_size: form.product_size.trim(),
        currency: form.currency.trim(),
        mrp: mrpValue,
        sell_price: sellPriceValue,
      };

      const url =
        mode === "create" ? "/api/products" : `/api/products/${product?.id}`;

      const method = mode === "create" ? "POST" : "PUT";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          mode === "create"
            ? {
                ...payload,
                product_id: form.product_id,
              }
            : payload,
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to save product");
      }

      if (onSuccess) {
        onSuccess();
      } else {
        router.push("/products");
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleCancel() {
    if (onCancel) {
      onCancel();
    } else {
      router.push("/products");
    }
  }

  const fields = [
    ["product_id", "Product ID"],
    ["product_name", "Product Name"],
    ["brand_name", "Brand"],
    ["brand_desc", "Description"],
    ["category", "Category"],
    ["product_size", "Size"],
    ["currency", "Currency"],
    ["mrp", "MRP"],
    ["sell_price", "Selling Price"],
  ] as const;

  const mrpNum = Number(form.mrp);
  const sellNum = Number(form.sell_price);
  const previewDiscount =
    Number.isFinite(mrpNum) &&
    Number.isFinite(sellNum) &&
    mrpNum > 0 &&
    sellNum > 0 &&
    sellNum <= mrpNum
      ? Math.round(((mrpNum - sellNum) / mrpNum) * 100)
      : null;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
            <Icon name={mode === "create" ? "plus" : "package"} className="h-5 w-5" />
          </span>

          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              {mode === "create" ? "Add a new product" : "Edit product details"}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {mode === "create"
                ? "Fill in the product information to add it to your catalog."
                : "Update the information below and save your changes."}
            </p>
          </div>
        </div>

        {previewDiscount !== null && (
          <span className="inline-flex shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100 tabular-nums">
            {previewDiscount}% discount
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([name, label]) => (
          <div key={name}>
            <label
              htmlFor={name}
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              {label}
            </label>

            <input
              id={name}
              name={name}
              value={form[name]}
              onChange={handleChange}
              required
              disabled={mode === "edit" && name === "product_id"}
              type={name === "mrp" || name === "sell_price" ? "number" : "text"}
              step={
                name === "mrp" || name === "sell_price" ? "0.01" : undefined
              }
              className={inputClasses}
            />

            {mode === "edit" && name === "product_id" && (
              <p className="mt-1.5 text-xs text-slate-400">
                The product ID cannot be changed.
              </p>
            )}
          </div>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-600"
        >
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
        >
          {loading
            ? "Saving..."
            : mode === "create"
              ? "Create product"
              : "Save changes"}
        </button>

        <button
          type="button"
          onClick={handleCancel}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
