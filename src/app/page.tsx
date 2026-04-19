import Link from "next/link";

import { Shell } from "@/components/shell";
import { MetricCard, SectionCard, StatusBadge } from "@/components/ui";
import { getDashboardData } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";

export default async function HomePage() {
  const dashboard = await getDashboardData();

  return (
    <Shell
      currentPath="/"
      title="首页总览"
      description="面向中文外贸团队的轻量商务后台，集中处理客户管理、报价流程、任务提醒、内容发布与 AI 辅助写作。"
      actions={
        <>
          <Link href="/customers" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white">
            前往客户管理
          </Link>
          <Link href="/quotations" className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700">
            新建报价单
          </Link>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="客户总数" value={dashboard.metrics.customers} hint="CRM 核心数据" />
        <MetricCard label="产品数量" value={dashboard.metrics.products} hint="可直接用于报价" />
        <MetricCard label="报价单数" value={dashboard.metrics.quotations} hint="已生成业务报价" />
        <MetricCard label="逾期任务" value={dashboard.metrics.overdueTasks} hint="需要尽快处理" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <SectionCard title="即将到期的跟进" description="展示 24 小时内需要处理的客户跟进提醒。">
          <div className="space-y-3">
            {dashboard.dueFollowups.length === 0 ? (
              <p className="text-sm text-slate-500">当前没有紧急跟进提醒。</p>
            ) : (
              dashboard.dueFollowups.map((followup) => (
                <div key={followup.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-slate-950">{followup.customer.companyName}</p>
                      <p className="text-sm text-slate-500">沟通渠道：{followup.communicationVia}</p>
                    </div>
                    <StatusBadge label={formatDateTime(followup.nextFollowupAt)} tone="amber" />
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{followup.summary}</p>
                </div>
              ))
            )}
          </div>
        </SectionCard>

        <SectionCard title="任务队列" description="按截止时间排序，覆盖跟进、报价及其他待办。">
          <div className="space-y-3">
            {dashboard.tasks.map((task) => (
              <div key={task.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-slate-950">{task.title}</p>
                  <StatusBadge label={task.status} tone={task.status === "TODO" ? "amber" : "green"} />
                </div>
                <p className="mt-2 text-sm text-slate-500">{task.customer?.companyName ?? "未关联客户"}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">截止时间：{formatDateTime(task.dueAt)}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <SectionCard title="内容发布动态" description="最近生成的社媒内容草稿，可继续进入发布流程。">
          <div className="space-y-3">
            {dashboard.contentPosts.map((post) => (
              <div key={post.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-slate-950">{post.title}</p>
                  <StatusBadge label={post.status} tone="blue" />
                </div>
                <p className="mt-3 text-sm text-slate-600">{post.brief}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="当前 MVP 能力" description="当前已落地能力与业务重点。">
          <ul className="space-y-3 text-sm leading-6 text-slate-600">
            <li>1. 客户管理：支持增删改查、搜索筛选、标签与跟进记录。</li>
            <li>2. 报价中心：基于客户与产品快速生成正式报价与沟通文案。</li>
            <li>3. 任务提醒：统一管理跟进任务、报价动作与逾期可见性。</li>
            <li>4. 内容发布：支持三平台文案生成与预留发布接口。</li>
            <li>5. AI 助理：已接入可插拔 Provider，支持真实 OpenAI/兼容接口与模拟回退。</li>
          </ul>
        </SectionCard>
      </div>
    </Shell>
  );
}
