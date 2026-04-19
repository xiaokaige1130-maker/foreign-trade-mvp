import { CustomerLevel, FollowupStatus, Prisma, TaskStatus } from "@prisma/client";
import { isBefore, isToday } from "date-fns";

import { createCustomer, createFollowup, deleteCustomer, updateCustomer } from "@/app/actions";
import { EmptyState, SectionCard, StatusBadge } from "@/components/ui";
import { customerLevelOptions, followupStatusOptions } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";

type CustomerWithRelations = Prisma.CustomerGetPayload<{
  include: {
    followups: true;
    tasks: true;
    quotations: true;
  };
}>;

export function CustomerFilters({
  query,
  level,
  status,
  tag,
}: {
  query?: string;
  level?: string;
  status?: string;
  tag?: string;
}) {
  return (
    <form className="grid gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4 lg:grid-cols-5">
      <input
        type="text"
        name="query"
        defaultValue={query}
        placeholder="搜索公司 / 联系人 / 国家"
        className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
      />
      <select name="level" defaultValue={level} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none">
        <option value="">全部等级</option>
        {customerLevelOptions.map((item) => (
          <option key={item} value={item}>
            {item} 级客户
          </option>
        ))}
      </select>
      <select name="status" defaultValue={status} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none">
        <option value="">全部跟进状态</option>
        {followupStatusOptions.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <input
        type="text"
        name="tag"
        defaultValue={tag}
        placeholder="按标签筛选"
        className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
      />
      <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white">
        应用筛选
      </button>
    </form>
  );
}

export function CustomerForm({ customer }: { customer?: CustomerWithRelations }) {
  const action = customer ? updateCustomer : createCustomer;

  return (
    <form action={action} className="grid gap-4 lg:grid-cols-2">
      {customer ? <input type="hidden" name="id" value={customer.id} /> : null}
      <label className="grid gap-2 text-sm text-slate-600">
        公司名称
        <input name="companyName" defaultValue={customer?.companyName} required className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        联系人
        <input name="contactName" defaultValue={customer?.contactName} required className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        国家/地区
        <input name="country" defaultValue={customer?.country} required className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        电话
        <input name="phone" defaultValue={customer?.phone ?? ""} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        邮箱
        <input name="email" type="email" defaultValue={customer?.email ?? ""} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        来源平台
        <input name="platformSource" defaultValue={customer?.platformSource ?? ""} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        主营需求/产品
        <input name="mainProducts" defaultValue={customer?.mainProducts ?? ""} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        客户等级
        <select name="customerLevel" defaultValue={customer?.customerLevel ?? CustomerLevel.B} className="rounded-2xl border border-slate-200 px-4 py-3">
          {customerLevelOptions.map((item) => (
            <option key={item} value={item}>
              {item} 级客户
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        跟进状态
        <select name="followupStatus" defaultValue={customer?.followupStatus ?? FollowupStatus.NEW} className="rounded-2xl border border-slate-200 px-4 py-3">
          {followupStatusOptions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-slate-600 lg:col-span-2">
        标签
        <input name="tags" defaultValue={customer?.tags.join(", ") ?? ""} placeholder="如：VIP, OEM, 经销商" className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600 lg:col-span-2">
        备注
        <textarea name="notes" defaultValue={customer?.notes ?? ""} rows={4} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white lg:col-span-2">
        {customer ? "更新客户" : "创建客户"}
      </button>
    </form>
  );
}

export function FollowupForm({ customers }: { customers: Array<{ id: string; companyName: string; contactName: string }> }) {
  return (
    <form action={createFollowup} className="grid gap-4 lg:grid-cols-2">
      <label className="grid gap-2 text-sm text-slate-600">
        选择客户
        <select name="customerId" className="rounded-2xl border border-slate-200 px-4 py-3" required>
          <option value="">请选择客户</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.companyName} / {customer.contactName}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        任务标题辅助名
        <input name="customerName" placeholder="可选，用于生成任务标题" className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        沟通时间
        <input type="datetime-local" name="occurredAt" className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        沟通渠道
        <input name="communicationVia" required placeholder="如：WhatsApp / 邮件 / 微信" className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600 lg:col-span-2">
        跟进摘要
        <textarea name="summary" rows={4} required className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600 lg:col-span-2">
        下次跟进时间
        <input type="datetime-local" name="nextFollowupAt" className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <button type="submit" className="rounded-2xl bg-sky-600 px-4 py-3 text-sm font-medium text-white lg:col-span-2">
        保存跟进并创建提醒
      </button>
    </form>
  );
}

function getFollowupTone(status: FollowupStatus) {
  if (status === FollowupStatus.WON) return "green" as const;
  if (status === FollowupStatus.LOST || status === FollowupStatus.DORMANT) return "red" as const;
  if (status === FollowupStatus.QUOTED || status === FollowupStatus.NEGOTIATING) return "blue" as const;
  return "amber" as const;
}

function getTaskTone(task: CustomerWithRelations["tasks"][number]) {
  if (task.status === TaskStatus.DONE) return "green" as const;
  if (task.dueAt && isBefore(task.dueAt, new Date()) && !isToday(task.dueAt)) return "red" as const;
  return "amber" as const;
}

export function CustomerList({ customers }: { customers: CustomerWithRelations[] }) {
  if (customers.length === 0) {
    return <EmptyState message="暂无客户数据，请先通过上方表单创建第一位客户。" />;
  }

  return (
    <div className="space-y-5">
      {customers.map((customer) => (
        <SectionCard
          key={customer.id}
          title={`${customer.companyName} · ${customer.contactName}`}
          description={`${customer.country} · ${customer.platformSource ?? "未设置来源"} · ${customer.mainProducts ?? "未填写产品方向"}`}
        >
          <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <StatusBadge label={`${customer.customerLevel} 级客户`} tone="slate" />
                <StatusBadge label={customer.followupStatus} tone={getFollowupTone(customer.followupStatus)} />
                {customer.tags.map((tag) => (
                  <StatusBadge key={tag} label={tag} tone="blue" />
                ))}
              </div>
              <div className="grid gap-3 text-sm text-slate-600 lg:grid-cols-2">
                <p>邮箱：{customer.email ?? "-"}</p>
                <p>电话：{customer.phone ?? "-"}</p>
                <p>报价记录：{customer.quotations.length}</p>
                <p>待办任务：{customer.tasks.length}</p>
              </div>
              <p className="text-sm leading-6 text-slate-600">{customer.notes ?? "暂无备注。"}</p>
              <div>
                <h4 className="text-sm font-semibold text-slate-900">最近跟进记录</h4>
                <div className="mt-3 space-y-3">
                  {customer.followups.length === 0 ? (
                    <p className="text-sm text-slate-500">暂无跟进记录。</p>
                  ) : (
                    customer.followups.map((followup) => (
                      <div key={followup.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-slate-900">{followup.communicationVia}</span>
                          <span>{formatDateTime(followup.occurredAt)}</span>
                        </div>
                        <p className="mt-2 leading-6">{followup.summary}</p>
                        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-500">
                          下次跟进：{formatDateTime(followup.nextFollowupAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h4 className="text-sm font-semibold text-slate-900">快速编辑</h4>
                <div className="mt-3">
                  <CustomerForm customer={customer} />
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h4 className="text-sm font-semibold text-slate-900">关联任务</h4>
                <div className="mt-3 space-y-3 text-sm text-slate-600">
                  {customer.tasks.length === 0 ? (
                    <p className="text-slate-500">暂无待处理任务。</p>
                  ) : (
                    customer.tasks.map((task) => (
                      <div key={task.id} className="rounded-2xl bg-white p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-slate-900">{task.title}</span>
                          <StatusBadge label={task.status} tone={getTaskTone(task)} />
                        </div>
                        <p className="mt-2">截止时间：{formatDateTime(task.dueAt)}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <form action={deleteCustomer}>
                <input type="hidden" name="id" value={customer.id} />
                <button type="submit" className="w-full rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  删除客户
                </button>
              </form>
            </div>
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
