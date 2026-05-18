// 10-digit North American phone formatting.
// Stored value is digits only; UI and PDF render `+1 (123) 456 - 7890`.

export function phoneDigits(value: string | undefined): string {
  if (!value) return "";
  return value.replace(/\D/g, "").slice(0, 10);
}

export function formatPhone(value: string | undefined): string {
  const d = phoneDigits(value);
  if (d.length === 0) return "";
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)} - ${d.slice(6, 10)}`;
}

export function formatPhoneWithCountry(value: string | undefined): string {
  const formatted = formatPhone(value);
  return formatted ? `+1 ${formatted}` : "";
}
