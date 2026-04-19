"use client";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="mt-6 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white print:hidden">
      打印 / 导出 PDF
    </button>
  );
}
