import { format } from "date-fns";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(date: Date | string | null | undefined, pattern = "yyyy-MM-dd") {
  if (!date) return "-";

  return format(new Date(date), pattern);
}

export function formatDateTime(date: Date | string | null | undefined) {
  if (!date) return "-";

  return format(new Date(date), "yyyy-MM-dd HH:mm");
}

export function formatMoney(value: number | string, currency = "USD") {
  const amount = typeof value === "string" ? Number(value) : value;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function parseTags(input: string) {
  return input
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function generateQuotationNo() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const serial = String(now.getHours() * 60 + now.getMinutes()).padStart(4, "0");

  return `QT-${yyyy}${mm}${dd}-${serial}`;
}
