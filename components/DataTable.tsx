import type { ReactNode } from "react";

interface DataTableProps {
  headers: ReactNode[];
  children: ReactNode;
}

export default function DataTable({ headers, children }: DataTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50/80">
          <tr>
            {headers.map((header, index) => (
              <th
                key={index}
                className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}
