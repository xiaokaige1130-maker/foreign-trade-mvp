import { Shell } from "@/components/shell";
import { TaskForm, TaskList } from "@/components/tasks";
import { SectionCard } from "@/components/ui";
import { getCustomerOptions, getQuotations, getTasks } from "@/lib/db";

export default async function TasksPage() {
  const [tasks, customers, quotations] = await Promise.all([
    getTasks(),
    getCustomerOptions(),
    getQuotations(),
  ]);

  return (
    <Shell
      currentPath="/tasks"
      title="任务提醒"
      description="统一追踪客户跟进、报价推进与其他待办事项，首页会自动高亮逾期任务。"
    >
      <div className="space-y-6">
        <SectionCard title="新建任务" description="创建手动提醒，可关联客户或报价记录。">
          <TaskForm
            customers={customers.map((customer) => ({ id: customer.id, companyName: customer.companyName }))}
            quotations={quotations.map((quotation) => ({ id: quotation.id, quotationNo: quotation.quotationNo }))}
          />
        </SectionCard>
        <TaskList tasks={tasks} />
      </div>
    </Shell>
  );
}
