"use client";

import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import {
  useEmployeeEntriesMine,
  useDeleteEmployeeEntry,
} from "@/lib/convexUtil";
import type { Id } from "../../../../convex/_generated/dataModel";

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

export default function EmployeeEntriesView() {
  const entries = useEmployeeEntriesMine();
  const deleteEntry = useDeleteEmployeeEntry();

  const loading = entries === undefined;

  async function handleDelete(id: Id<"employeeCalculatorEntries">) {
    if (!window.confirm("Delete this entry? This cannot be undone.")) return;
    try {
      await deleteEntry({ id });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete");
    }
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Employee Entries</h1>
          <Link
            href="/dashboard/employee-calculator"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors shadow"
          >
            <Plus className="w-4 h-4" />
            New Quote
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider w-48">
                  Updated
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Email
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider w-32 text-center">
                  Sides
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
                  <td colSpan={5} className="py-12 text-center text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400">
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
                    <td className="py-3 px-4 text-gray-900 truncate">
                      {entry.email || (
                        <span className="text-gray-400 italic">no email</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-center">
                      {entry.numberOfSides || "—"}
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
