"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import {
  useEmployeeEntriesMine,
  useDeleteEmployeeEntry,
} from "@/lib/convexUtil";
import type { Id } from "../../../../convex/_generated/dataModel";
import NewQuoteDialog, { type CustomerDraft } from "./NewQuoteDialog";

function formatDate(ms: number): string {
  return new Date(ms).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

const currencyFormatter = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  maximumFractionDigits: 2,
});

export default function EmployeeEntriesView() {
  const entries = useEmployeeEntriesMine();
  const deleteEntry = useDeleteEmployeeEntry();
  const [dialogOpen, setDialogOpen] = useState(false);

  const loading = entries === undefined;

  async function handleDelete(id: Id<"employeeCalculatorEntries">) {
    if (!window.confirm("Delete this entry? This cannot be undone.")) return;
    try {
      await deleteEntry({ id });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete");
    }
  }

  function handleProceed(draft: CustomerDraft) {
    const params = new URLSearchParams();
    if (draft.name) params.set("customerName", draft.name);
    if (draft.phone) params.set("customerPhone", draft.phone);
    if (draft.email) params.set("customerEmail", draft.email);
    if (draft.street) params.set("street", draft.street);
    if (draft.apartment) params.set("apartment", draft.apartment);
    if (draft.city) params.set("city", draft.city);
    if (draft.province) params.set("province", draft.province);
    if (draft.postalCode) params.set("postalCode", draft.postalCode);
    const qs = params.toString();
    const href = qs
      ? `/dashboard/employee-calculator?${qs}`
      : `/dashboard/employee-calculator`;
    setDialogOpen(false);
    window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <NewQuoteDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onProceed={handleProceed}
      />
      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Office Quotes</h1>
          <button
            onClick={() => setDialogOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors shadow"
          >
            <Plus className="w-4 h-4" />
            New Quote
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider w-48">
                  Updated
                </th>
                {/* <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Created by
                </th> */}
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Customer name
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Customer email
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider w-20 text-center">
                  Sides
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider w-32 text-right">
                  Total
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider w-32 text-center">
                  Status
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider w-32 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    No entries yet. Click <strong>New Quote</strong> to start.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr
                    key={entry._id}
                    className="bg-white hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4 text-gray-500 text-xs">
                      {formatDate(entry.updatedAt)}
                    </td>
                    {/* <td className="py-3 px-4 text-gray-900 truncate">
                      {entry.createdByEmail || (
                        <span className="text-gray-400 italic">unknown</span>
                      )}
                    </td> */}
                    <td className="py-3 px-4 text-gray-900 truncate">
                      {entry.customerName || (
                        <span className="text-gray-400 italic">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-gray-900 truncate">
                      {entry.customerEmail || entry.email || (
                        <span className="text-gray-400 italic">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-center">
                      {entry.numberOfSides || "—"}
                    </td>
                    <td className="py-3 px-4 text-gray-900 text-right font-medium">
                      {typeof entry.quoteTotal === "number" &&
                      entry.quoteTotal > 0 ? (
                        currencyFormatter.format(entry.quoteTotal)
                      ) : (
                        <span className="text-gray-400 italic">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex px-2 py-0.5 text-xs font-medium rounded ${
                          entry.drawingGenerated
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {entry.drawingGenerated ? "Drawing saved" : "Draft"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/dashboard/employee-calculator/${entry._id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
                        >
                          Open
                        </Link>
                        <button
                          onClick={() => handleDelete(entry._id)}
                          className="p-1 rounded hover:bg-red-50 transition-colors"
                          title="Delete entry"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
