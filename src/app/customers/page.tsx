import { Shell } from "@/components/shell";
import { CustomerFilters, CustomerForm, CustomerList, FollowupForm } from "@/components/customers";
import { SectionCard } from "@/components/ui";
import { getCustomerOptions, getCustomers } from "@/lib/db";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = typeof params.query === "string" ? params.query : undefined;
  const level = typeof params.level === "string" ? params.level : undefined;
  const status = typeof params.status === "string" ? params.status : undefined;
  const tag = typeof params.tag === "string" ? params.tag : undefined;

  const [customers, customerOptions] = await Promise.all([
    getCustomers({ query, level, status, tag }),
    getCustomerOptions(),
  ]);

  return (
    <Shell
      currentPath="/customers"
      title="客户管理"
      description="统一维护客户档案、标签、跟进状态与沟通记录，支持按等级、跟进状态与标签进行筛选。"
    >
      <div className="space-y-6">
        <CustomerFilters query={query} level={level} status={status} tag={tag} />
        <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <SectionCard title="新增客户" description="建立新的客户档案，进入后续报价与跟进流程。">
            <CustomerForm />
          </SectionCard>
          <SectionCard title="新增跟进" description="记录沟通摘要，并自动创建提醒任务。">
            <FollowupForm customers={customerOptions} />
          </SectionCard>
        </div>
        <CustomerList customers={customers} />
      </div>
    </Shell>
  );
}
