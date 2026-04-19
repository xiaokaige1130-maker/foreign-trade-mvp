import { Prisma } from "@prisma/client";

import { createQuotation } from "@/app/actions";
import { EmptyState, SectionCard, StatusBadge } from "@/components/ui";
import { formatDate, formatMoney, generateQuotationNo } from "@/lib/utils";

type QuotationRow = Prisma.QuotationGetPayload<{
  include: {
    customer: true;
    items: {
      include: {
        product: true;
      };
    };
    user: true;
  };
}>;

type CustomerOption = {
  id: string;
  companyName: string;
  contactName: string;
  email: string | null;
  country: string;
};

type ProductOption = {
  id: string;
  name: string;
  model: string;
  price: Prisma.Decimal;
  moq: string | null;
  specification: string | null;
};

type UserOption = {
  id: string;
  name: string;
  email: string;
};

const blankRows = [0, 1, 2];

export function QuotationForm({
  customers,
  products,
  users,
}: {
  customers: CustomerOption[];
  products: ProductOption[];
  users: UserOption[];
}) {
  return (
    <form action={createQuotation} className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <label className="grid gap-2 text-sm text-slate-600">
          报价单号
          <input name="quotationNo" defaultValue={generateQuotationNo()} className="rounded-2xl border border-slate-200 px-4 py-3" />
        </label>
        <label className="grid gap-2 text-sm text-slate-600">
          有效期至
          <input type="date" name="validUntil" className="rounded-2xl border border-slate-200 px-4 py-3" />
        </label>
        <label className="grid gap-2 text-sm text-slate-600">
          客户
          <select name="customerId" required className="rounded-2xl border border-slate-200 px-4 py-3">
            <option value="">请选择客户</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.companyName} / {customer.contactName} / {customer.country}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm text-slate-600">
          销售负责人
          <select name="userId" className="rounded-2xl border border-slate-200 px-4 py-3">
            <option value="">未分配</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm text-slate-600">
          币种
          <input name="currency" defaultValue="USD" className="rounded-2xl border border-slate-200 px-4 py-3" />
        </label>
        <label className="grid gap-2 text-sm text-slate-600">
          贸易条款
          <input name="terms" defaultValue="FOB China port. 30% deposit, 70% before shipment." className="rounded-2xl border border-slate-200 px-4 py-3" />
        </label>
      </div>
      <div className="space-y-3 rounded-3xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">报价产品明细</h4>
          <p className="mt-1 text-sm text-slate-500">MVP 默认支持 1-3 行产品，未使用的空行可留空。</p>
        </div>
        {blankRows.map((row) => (
          <div key={row} className="grid gap-3 lg:grid-cols-[2fr_100px_120px_1fr]">
            <select name="productId" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <option value="">请选择产品</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} / {product.model} / 默认价 {formatMoney(product.price.toString())}
                </option>
              ))}
            </select>
            <input name="quantity" type="number" min="1" defaultValue="1" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm" />
            <input name="unitPrice" type="number" step="0.01" placeholder="单价" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm" />
            <input name="remark" placeholder="备注" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm" />
          </div>
        ))}
      </div>
      <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white">
        生成报价单
      </button>
    </form>
  );
}

export function QuotationList({ quotations }: { quotations: QuotationRow[] }) {
  if (quotations.length === 0) {
    return <EmptyState message="暂无报价单，请先创建第一份报价。" />;
  }

  return (
    <div className="space-y-5">
      {quotations.map((quotation) => {
        const total = quotation.items.reduce(
          (sum, item) => sum + Number(item.unitPrice) * item.quantity,
          0,
        );

        return (
          <SectionCard
            key={quotation.id}
            title={`${quotation.quotationNo} · ${quotation.customer.companyName}`}
            description={`创建于 ${formatDate(quotation.createdAt)} · 有效期至 ${formatDate(quotation.validUntil)} · ${quotation.currency}`}
          >
            <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <StatusBadge label={quotation.status.toUpperCase()} tone="blue" />
                  <StatusBadge label={quotation.customer.contactName} tone="slate" />
                  <StatusBadge label={`负责人：${quotation.user?.name ?? "未分配"}`} tone="amber" />
                </div>
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-left text-slate-500">
                      <tr>
                        <th className="px-4 py-3">产品</th>
                        <th className="px-4 py-3">数量</th>
                        <th className="px-4 py-3">单价</th>
                        <th className="px-4 py-3">金额</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quotation.items.map((item) => (
                        <tr key={item.id} className="border-t border-slate-200">
                          <td className="px-4 py-3 align-top">
                            <div className="font-medium text-slate-900">{item.product.name}</div>
                            <div className="text-slate-500">{item.product.model}</div>
                            <div className="text-slate-500">{item.remark ?? item.product.specification ?? "-"}</div>
                          </td>
                          <td className="px-4 py-3">{item.quantity}</td>
                          <td className="px-4 py-3">{formatMoney(item.unitPrice.toString(), quotation.currency)}</td>
                          <td className="px-4 py-3">{formatMoney((Number(item.unitPrice) * item.quantity).toFixed(2), quotation.currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  <p className="font-medium text-slate-900">简短沟通文案</p>
                  <p className="mt-2 whitespace-pre-line leading-6">{quotation.introMessage}</p>
                  <p className="mt-4 font-medium text-slate-900">邮件正文</p>
                  <p className="mt-2 whitespace-pre-line leading-6">{quotation.emailBody}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <h4 className="text-sm font-semibold text-slate-900">正式报价页面</h4>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    可进入独立打印页面，通过浏览器直接导出 PDF。
                  </p>
                  <a
                    href={`/quotations/${quotation.id}`}
                    className="mt-4 inline-flex rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white"
                  >
                    打开打印页
                  </a>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-950 p-4 text-white">
                  <p className="text-sm text-slate-300">报价总额</p>
                  <p className="mt-3 text-3xl font-semibold">{formatMoney(total.toFixed(2), quotation.currency)}</p>
                  <p className="mt-3 text-sm text-slate-300">条款：{quotation.terms ?? "-"}</p>
                </div>
              </div>
            </div>
          </SectionCard>
        );
      })}
    </div>
  );
}
