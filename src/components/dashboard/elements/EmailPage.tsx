"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import QuoteBackend from "./QuoteBackend";
import type { Pricing } from "@/lib/pricing";
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Filter,
  X,
} from "lucide-react";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const DEFAULT_PAGE_SIZE = 20;

const TIME_PRESETS = [
  { label: "Last 1 hour", hours: 1 },
  { label: "Last 3 hours", hours: 3 },
  { label: "Last 24 hours", hours: 24 },
  { label: "Last 7 days", hours: 168 },
  { label: "Last 30 days", hours: 720 },
];

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/New_York",
  });
}

interface SortConfig {
  key: string;
  direction: "asc" | "desc";
}

function SortIcon({
  column,
  sortConfig,
}: {
  column: string;
  sortConfig: SortConfig;
}) {
  if (sortConfig.key !== column) {
    return <ChevronsUpDown className="inline w-4 h-4 ml-1 opacity-40" />;
  }
  return sortConfig.direction === "asc" ? (
    <ChevronUp className="inline w-4 h-4 ml-1" />
  ) : (
    <ChevronDown className="inline w-4 h-4 ml-1" />
  );
}

interface CustomerRecord {
  id: number;
  email: string;
  sizes: number[];
  matt_option: boolean;
  screw_option: boolean;
  created_at: string;
}

interface QuoteOptions {
  lengthOfSidesArray: number[];
  blackMattOption: boolean;
  screwType: boolean;
  email: string;
}

interface ColumnWidths {
  [key: string]: number;
}

export default function EmailPage({ pricing }: { pricing: Pricing }) {
  const [emailList, setEmailList] = useState<CustomerRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: "created_at",
    direction: "desc",
  });

  const [showFilters, setShowFilters] = useState(false);
  const [emailFilter, setEmailFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [activeTimePreset, setActiveTimePreset] = useState<number | null>(null);

  const [quoteOptions, setQuoteOptions] = useState<QuoteOptions>({
    lengthOfSidesArray: [14],
    blackMattOption: false,
    screwType: false,
    email: "",
  });
  const [expandQuote, setExpandQuote] = useState(false);

  const [columnWidths, setColumnWidths] = useState<ColumnWidths>({
    id: 80,
    email: 220,
    sizes: 250,
    created_at: 180,
    matt_option: 110,
    screw_option: 110,
    expand: 90,
  });
  const [resizing, setResizing] = useState<{
    key: string;
    startX: number;
    startWidth: number;
  } | null>(null);

  useEffect(() => {
    if (expandQuote) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [expandQuote]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const from = page * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from("customerInformation")
      .select("*", { count: "exact" })
      .order(sortConfig.key, { ascending: sortConfig.direction === "asc" })
      .range(from, to);

    if (emailFilter.trim()) {
      query = query.ilike("email", `%${emailFilter.trim()}%`);
    }

    if (startDate) {
      query = query.gte("created_at", `${startDate}T05:00:00.000Z`);
    }

    if (endDate) {
      query = query.lte("created_at", `${endDate}T04:59:59.999Z`);
    }

    const { data, error, count } = await query;

    if (error) {
      console.error("Fetch error:", error);
      setLoading(false);
      return;
    }

    setEmailList((data as CustomerRecord[]) || []);
    setTotalCount(count || 0);
    setLoading(false);
  }, [page, pageSize, sortConfig, emailFilter, startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function handleSort(key: string) {
    setSortConfig((prev) => ({
      key,
      direction:
        prev.key === key && prev.direction === "desc" ? "asc" : "desc",
    }));
    setPage(0);
  }

  function handleTimePreset(hours: number) {
    const now = new Date();
    const start = new Date(now.getTime() - hours * 60 * 60 * 1000);
    setStartDate(start.toISOString().slice(0, 10));
    setEndDate(now.toISOString().slice(0, 10));
    setActiveTimePreset(hours);
    setPage(0);
  }

  function clearFilters() {
    setEmailFilter("");
    setStartDate("");
    setEndDate("");
    setActiveTimePreset(null);
    setPage(0);
  }

  function setQuotationData(
    railingSize: number[],
    spiotMattOption: boolean,
    email: string,
    screw_option: boolean
  ) {
    setQuoteOptions({
      lengthOfSidesArray: railingSize,
      blackMattOption: spiotMattOption,
      screwType: screw_option,
      email: email,
    });
    setExpandQuote(true);
  }

  function handleMouseDown(e: React.MouseEvent, colKey: string) {
    e.preventDefault();
    setResizing({
      key: colKey,
      startX: e.clientX,
      startWidth: columnWidths[colKey],
    });
  }

  useEffect(() => {
    if (!resizing) return;

    function handleMouseMove(e: MouseEvent) {
      if (!resizing) return;
      const diff = e.clientX - resizing.startX;
      const newWidth = Math.max(60, resizing.startWidth + diff);
      setColumnWidths((prev) => ({ ...prev, [resizing.key]: newWidth }));
    }

    function handleMouseUp() {
      setResizing(null);
    }

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [resizing]);

  const totalPages = Math.ceil(totalCount / pageSize);
  const hasFilters = emailFilter || startDate || endDate;

  const columns = [
    { key: "id", label: "ID", sortable: false },
    { key: "email", label: "Email", sortable: true },
    { key: "sizes", label: "Quotation", sortable: false },
    { key: "created_at", label: "Date", sortable: true },
    { key: "matt_option", label: "Black Matt", sortable: false },
    { key: "screw_option", label: "Screw Opt", sortable: false },
    { key: "expand", label: "", sortable: false },
  ];

  return (
    <div>
      {expandQuote && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-10 pb-10 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black bg-opacity-40"
            onClick={() => setExpandQuote(false)}
          />
          <div className="relative z-10 w-full max-w-3xl max-h-[85vh] bg-white rounded-xl shadow-2xl overflow-auto mx-4">
            <button
              className="absolute top-3 right-3 p-1.5 rounded-md hover:bg-gray-100 transition-colors"
              onClick={() => setExpandQuote(false)}
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Quote</h2>

              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Details
              </h3>
              <div className="mb-6 grid grid-cols-2 gap-3 text-sm">
                <div className="px-3 py-2 bg-gray-50 rounded-md border border-gray-200">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Email
                  </span>
                  <div className="text-gray-900 mt-0.5">
                    {quoteOptions.email}
                  </div>
                </div>
                <div className="px-3 py-2 bg-gray-50 rounded-md border border-gray-200">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Sides
                  </span>
                  <div className="text-gray-900 mt-0.5">
                    {quoteOptions.lengthOfSidesArray.map((size, i) => (
                      <span
                        key={i}
                        className="inline-flex mr-1 px-1.5 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded border border-gray-200"
                      >
                        {size}&quot;
                      </span>
                    ))}
                  </div>
                </div>
                <div className="px-3 py-2 bg-gray-50 rounded-md border border-gray-200">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Spigot Finish
                  </span>
                  <div className="mt-0.5">
                    <span
                      className={`inline-flex px-2 py-0.5 text-xs font-medium rounded ${
                        quoteOptions.blackMattOption
                          ? "bg-gray-900 text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {quoteOptions.blackMattOption ? "Black Matt" : "Satin"}
                    </span>
                  </div>
                </div>
                <div className="px-3 py-2 bg-gray-50 rounded-md border border-gray-200">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Screw Type
                  </span>
                  <div className="text-gray-900 mt-0.5">
                    {quoteOptions.screwType ? "Concrete" : "Wood"}
                  </div>
                </div>
              </div>

              <QuoteBackend
                pricing={pricing}
                lengthOfSidesArray={quoteOptions.lengthOfSidesArray}
                blackMattOption={quoteOptions.blackMattOption}
                screwType={quoteOptions.screwType}
                email={quoteOptions.email}
              />
            </div>
          </div>
        </div>
      )}

      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">
            Customer Quote Requests
          </h1>
          <div className="flex items-center gap-3">
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Clear filters
              </button>
            )}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                showFilters
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="text"
                  value={emailFilter}
                  onChange={(e) => {
                    setEmailFilter(e.target.value);
                    setPage(0);
                  }}
                  placeholder="Search by email..."
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setActiveTimePreset(null);
                    setPage(0);
                  }}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setActiveTimePreset(null);
                    setPage(0);
                  }}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {TIME_PRESETS.map((preset) => (
                <button
                  key={preset.hours}
                  onClick={() => handleTimePreset(preset.hours)}
                  className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors ${
                    activeTimePreset === preset.hours
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="overflow-x-auto border-t border-gray-200">
          <table
            className="w-full text-sm text-left"
            style={{ tableLayout: "fixed" }}
          >
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className="relative py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider select-none"
                      style={{ width: columnWidths[col.key] }}
                    >
                      <span
                        className={
                          col.sortable
                            ? "cursor-pointer hover:text-gray-900 transition-colors"
                            : ""
                        }
                        onClick={() => col.sortable && handleSort(col.key)}
                      >
                        {col.label}
                        {col.sortable && (
                          <SortIcon column={col.key} sortConfig={sortConfig} />
                        )}
                      </span>
                      <div
                        className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-blue-400 transition-colors"
                        onMouseDown={(e) => handleMouseDown(e, col.key)}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-12 text-center text-gray-400"
                    >
                      Loading...
                    </td>
                  </tr>
                ) : emailList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-12 text-center text-gray-400"
                    >
                      No results found
                    </td>
                  </tr>
                ) : (
                  emailList.map(
                    ({
                      id,
                      email,
                      sizes,
                      matt_option,
                      screw_option,
                      created_at,
                    }) => (
                      <tr
                        key={id}
                        className="bg-white hover:bg-gray-50 transition-colors"
                      >
                        <td
                          className="py-3 px-4 text-gray-500 font-mono text-xs"
                          style={{ width: columnWidths.id }}
                        >
                          {id}
                        </td>
                        <td
                          className="py-3 px-4 text-gray-900 truncate"
                          style={{ width: columnWidths.email }}
                          title={email}
                        >
                          {email}
                        </td>
                        <td
                          className="py-3 px-4"
                          style={{ width: columnWidths.sizes }}
                        >
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="inline-flex px-2 py-0.5 text-xs font-semibold bg-blue-600 text-white rounded">
                              {sizes.length}{" "}
                              {sizes.length === 1 ? "side" : "sides"}
                            </span>
                            {sizes.map((size, index) => (
                              <span
                                key={index}
                                className="inline-flex px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded border border-gray-200"
                              >
                                {size}&quot;
                              </span>
                            ))}
                          </div>
                        </td>
                        <td
                          className="py-3 px-4 text-gray-500 text-xs"
                          style={{ width: columnWidths.created_at }}
                        >
                          {formatDate(created_at)}
                        </td>
                        <td
                          className="py-3 px-4"
                          style={{ width: columnWidths.matt_option }}
                        >
                          <span
                            className={`inline-flex px-2 py-0.5 text-xs font-medium rounded ${
                              matt_option
                                ? "bg-gray-900 text-white"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {matt_option ? "Matt" : "Satin"}
                          </span>
                        </td>
                        <td
                          className="py-3 px-4"
                          style={{ width: columnWidths.screw_option }}
                        >
                          <span className="text-xs text-gray-600">
                            {screw_option ? "Concrete" : "Wood"}
                          </span>
                        </td>
                        <td
                          className="py-3 px-4"
                          style={{ width: columnWidths.expand }}
                        >
                          <button
                            className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
                            onClick={() =>
                              setQuotationData(
                                sizes,
                                matt_option,
                                email,
                                screw_option
                              )
                            }
                          >
                            Expand
                          </button>
                        </td>
                      </tr>
                    )
                  )
                )}
              </tbody>
            </table>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(0);
              }}
              className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span className="ml-2 text-gray-400">
              {totalCount === 0
                ? "No results"
                : `${page * pageSize + 1}\u2013${Math.min(
                    (page + 1) * pageSize,
                    totalCount
                  )} of ${totalCount}`}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(0)}
              disabled={page === 0}
              className="p-1.5 rounded-md border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-1.5 rounded-md border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 text-sm text-gray-600">
              Page {page + 1} of {totalPages || 1}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="p-1.5 rounded-md border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage(totalPages - 1)}
              disabled={page >= totalPages - 1}
              className="p-1.5 rounded-md border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
