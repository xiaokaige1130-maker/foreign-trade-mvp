import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "首页总览" },
  { href: "/customers", label: "客户管理" },
  { href: "/products", label: "产品中心" },
  { href: "/quotations", label: "报价中心" },
  { href: "/tasks", label: "任务提醒" },
  { href: "/content", label: "内容发布" },
  { href: "/ai-assistant", label: "AI 助理" },
];

export function Shell({
  title,
  description,
  currentPath,
  actions,
  children,
}: {
  title: string;
  description: string;
  currentPath: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-7xl gap-6 px-4 py-6 lg:px-6">
        <aside className="hidden w-72 shrink-0 rounded-3xl border border-slate-200 bg-slate-950 p-6 text-white shadow-xl lg:block">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Foreign Trade CRM</p>
            <h1 className="mt-3 text-2xl font-semibold">外贸商务后台</h1>
            <p className="mt-2 text-sm text-slate-400">统一管理客户、报价、任务、内容发布与 AI 生成能力。</p>
          </div>
          <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">运营概览</p>
            <p className="mt-2 text-sm text-slate-300">适合外贸团队日常跟进、报价协作与营销内容生产。</p>
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "block rounded-2xl px-4 py-3 text-sm transition",
                  currentPath === item.href
                    ? "bg-white text-slate-950"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">业务运营</p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-950">{title}</h2>
                <p className="mt-2 max-w-3xl text-sm text-slate-600">{description}</p>
              </div>
              {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
            </div>
            <div className="pt-6">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
