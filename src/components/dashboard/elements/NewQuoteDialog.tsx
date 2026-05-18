"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { formatPhone, phoneDigits } from "@/lib/phone";

const CANADIAN_PROVINCES = [
  "Ontario",
  "Alberta",
  "British Columbia",
  "Manitoba",
  "New Brunswick",
  "Newfoundland and Labrador",
  "Northwest Territories",
  "Nova Scotia",
  "Nunavut",
  "Prince Edward Island",
  "Quebec",
  "Saskatchewan",
  "Yukon",
];

export type CustomerDraft = {
  name: string;
  phone: string;
  email: string;
  street: string;
  apartment: string;
  city: string;
  province: string;
  postalCode: string;
};

const EMPTY_DRAFT: CustomerDraft = {
  name: "",
  phone: "",
  email: "",
  street: "",
  apartment: "",
  city: "",
  province: "Ontario",
  postalCode: "",
};

export default function NewQuoteDialog({
  open,
  onClose,
  onProceed,
}: {
  open: boolean;
  onClose: () => void;
  onProceed: (draft: CustomerDraft) => void;
}) {
  const [draft, setDraft] = useState<CustomerDraft>(EMPTY_DRAFT);

  useEffect(() => {
    if (open) setDraft(EMPTY_DRAFT);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  if (typeof document === "undefined") return null;

  const update = <K extends keyof CustomerDraft>(
    key: K,
    value: CustomerDraft[K],
  ) => setDraft((prev) => ({ ...prev, [key]: value }));

  const handleContinue = () => onProceed(draft);
  const handleSkip = () => onProceed(EMPTY_DRAFT);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      aria-modal="true"
      role="dialog"
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg mx-4 bg-white rounded-lg shadow-xl border border-gray-200">
        <div className="flex items-start justify-between px-6 pt-5 pb-3 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Customer details
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Add customer info now, or skip and fill it in later.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-gray-100 text-gray-500"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
          <Field label="Name">
            <input
              type="text"
              value={draft.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Jane Doe"
              className="input"
            />
          </Field>

          <Field label="Phone">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 pointer-events-none">
                +1
              </span>
              <input
                type="tel"
                inputMode="numeric"
                value={formatPhone(draft.phone)}
                onChange={(e) =>
                  update("phone", phoneDigits(e.target.value))
                }
                placeholder="(555) 123 - 4567"
                className="input"
                style={{ paddingLeft: 34 }}
              />
            </div>
          </Field>

          <Field label="Email">
            <input
              type="email"
              value={draft.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="jane@example.com"
              className="input"
            />
          </Field>

          <div className="pt-2">
            <div className="text-sm font-medium text-gray-900 mb-2">
              Address
            </div>
            <div className="grid grid-cols-1 gap-3">
              <Field label="Street">
                <input
                  type="text"
                  value={draft.street}
                  onChange={(e) => update("street", e.target.value)}
                  placeholder="123 Main St"
                  className="input"
                />
              </Field>

              <Field label="Apartment / Suite (optional)">
                <input
                  type="text"
                  value={draft.apartment}
                  onChange={(e) => update("apartment", e.target.value)}
                  placeholder="Apt 4B"
                  className="input"
                />
              </Field>

              <Field label="City">
                <input
                  type="text"
                  value={draft.city}
                  onChange={(e) => update("city", e.target.value)}
                  placeholder="Toronto"
                  className="input"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Province">
                  <select
                    value={draft.province}
                    onChange={(e) => update("province", e.target.value)}
                    className="input"
                  >
                    {CANADIAN_PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Postal code">
                  <input
                    type="text"
                    value={draft.postalCode}
                    onChange={(e) =>
                      update("postalCode", e.target.value.toUpperCase())
                    }
                    placeholder="M5V 2T6"
                    className="input"
                  />
                </Field>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-lg">
          <button
            onClick={handleSkip}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
          >
            Skip
          </button>
          <button
            onClick={handleContinue}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          >
            Continue
          </button>
        </div>
      </div>

      <style jsx>{`
        :global(.input) {
          width: 100%;
          height: 38px;
          padding: 0 12px;
          font-size: 14px;
          color: #111827;
          background: #fff;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        :global(.input:focus) {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
        }
        :global(select.input) {
          padding-right: 28px;
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>");
          background-repeat: no-repeat;
          background-position: right 10px center;
          appearance: none;
        }
      `}</style>
    </div>,
    document.body,
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-gray-700 mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}
