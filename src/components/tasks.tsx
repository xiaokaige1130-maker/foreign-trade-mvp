import { TaskStatus, type Prisma } from "@prisma/client";
import { isBefore } from "date-fns";

import { createTask, updateTaskStatus } from "@/app/actions";
import { EmptyState, SectionCard, StatusBadge } from "@/components/ui";
import { taskStatusOptions, taskTypeOptions } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";

type TaskRow = Prisma.TaskGetPayload<{
  include: {
    customer: true;
    quotation: true;
    followup: true;
  };
}>;

export function TaskForm({
  customers,
  quotations,
}: {
  customers: Array<{ id: string; companyName: string }>;
  quotations: Array<{ id: string; quotationNo: string }>;
}) {
  return (
    <form action={createTask} className="grid gap-4 lg:grid-cols-2">
      <label className="grid gap-2 text-sm text-slate-600">
        任务标题
        <input name="title" required className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        截止时间
        <input type="datetime-local" name="dueAt" className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600 lg:col-span-2">
        任务描述
        <textarea name="description" rows={3} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        任务类型
        <select name="type" className="rounded-2xl border border-slate-200 px-4 py-3">
          {taskTypeOptions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        状态
        <select name="status" className="rounded-2xl border border-slate-200 px-4 py-3">
          {taskStatusOptions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        关联客户
        <select name="customerId" className="rounded-2xl border border-slate-200 px-4 py-3">
          <option value="">不关联</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.companyName}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        关联报价单
        <select name="quotationId" className="rounded-2xl border border-slate-200 px-4 py-3">
          <option value="">不关联</option>
          {quotations.map((quotation) => (
            <option key={quotation.id} value={quotation.id}>
              {quotation.quotationNo}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white lg:col-span-2">
        创建任务
      </button>
    </form>
  );
}

function toneForTask(task: TaskRow) {
  if (task.status === TaskStatus.DONE) return "green" as const;
  if (task.dueAt && isBefore(task.dueAt, new Date())) return "red" as const;
  return "amber" as const;
}

export function TaskList({ tasks }: { tasks: TaskRow[] }) {
  if (tasks.length === 0) {
    return <EmptyState message="暂无任务，请先创建客户跟进或报价提醒。" />;
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <SectionCard
          key={task.id}
          title={task.title}
          description={`${task.type} · 截止 ${formatDateTime(task.dueAt)} · ${task.customer?.companyName ?? "未关联客户"}`}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge label={task.status} tone={toneForTask(task)} />
                {task.quotation ? <StatusBadge label={task.quotation.quotationNo} tone="blue" /> : null}
                {task.followup ? <StatusBadge label="来自跟进记录" tone="slate" /> : null}
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{task.description ?? "暂无描述。"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {task.status !== TaskStatus.DONE ? (
                <form action={updateTaskStatus}>
                  <input type="hidden" name="id" value={task.id} />
                  <input type="hidden" name="status" value={TaskStatus.DONE} />
                  <button type="submit" className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white">
                    标记完成
                  </button>
                </form>
              ) : null}
              {task.status !== TaskStatus.CANCELED ? (
                <form action={updateTaskStatus}>
                  <input type="hidden" name="id" value={task.id} />
                  <input type="hidden" name="status" value={TaskStatus.CANCELED} />
                  <button type="submit" className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700">
                    取消任务
                  </button>
                </form>
              ) : null}
            </div>
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
