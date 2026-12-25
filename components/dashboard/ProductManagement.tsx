"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Icon from "@/components/icons";
import ProductForm from "@/components/dashboard/ProductForm";

interface ProductManagementProps {
  isAdmin: boolean;
}

export default function ProductManagement({ isAdmin }: ProductManagementProps) {
  const [showForm, setShowForm] = useState(false);
  const router = useRouter();

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="mb-5">
      {showForm ? (
        <ProductForm
          mode="create"
          onSuccess={() => {
            setShowForm(false);
            router.refresh();
          }}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
        >
          <Icon name="plus" className="h-4 w-4" />
          Add product
        </button>
      )}
    </div>
  );
}
