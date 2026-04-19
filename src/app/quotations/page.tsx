import { Shell } from "@/components/shell";
import { QuotationForm, QuotationList } from "@/components/quotations";
import { SectionCard } from "@/components/ui";
import { getCustomerOptions, getProductOptions, getQuotations, getUsers } from "@/lib/db";

export default async function QuotationsPage() {
  const [quotations, customers, products, users] = await Promise.all([
    getQuotations(),
    getCustomerOptions(),
    getProductOptions(),
    getUsers(),
  ]);

  return (
    <Shell
      currentPath="/quotations"
      title="报价中心"
      description="基于客户与产品数据快速生成正式报价，包含简短沟通文案、邮件正文与可打印报价页面。"
    >
      <div className="space-y-6">
        <SectionCard title="创建报价单" description="选择客户与产品后，系统将生成报价内容并同步创建跟进任务。">
          <QuotationForm customers={customers} products={products} users={users} />
        </SectionCard>
        <QuotationList quotations={quotations} />
      </div>
    </Shell>
  );
}
