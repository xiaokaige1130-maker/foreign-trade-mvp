import { notFound } from "next/navigation";

import { PrintButton } from "@/components/print-button";
import { prisma } from "@/lib/db";
import { formatDate, formatMoney } from "@/lib/utils";

export default async function QuotationPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const quotation = await prisma.quotation.findUnique({
    where: { id },
    include: {
      customer: true,
      items: {
        include: {
          product: true,
        },
      },
      user: true,
    },
  });

  if (!quotation) {
    notFound();
  }

  const total = quotation.items.reduce((sum, item) => sum + Number(item.unitPrice) * item.quantity, 0);

  return (
    <main className="min-h-screen bg-white px-6 py-10 text-slate-900 print:p-0">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 p-8 shadow-sm print:border-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Business Quotation</p>
            <h1 className="mt-3 text-3xl font-semibold">正式报价单</h1>
            <p className="mt-2 text-sm text-slate-600">报价单号：{quotation.quotationNo}</p>
            <p className="text-sm text-slate-600">创建时间：{formatDate(quotation.createdAt)}</p>
            <p className="text-sm text-slate-600">有效期至：{formatDate(quotation.validUntil)}</p>
          </div>
          <div className="text-sm leading-6 text-slate-600">
            <p className="font-semibold text-slate-900">客户信息</p>
            <p>{quotation.customer.companyName}</p>
            <p>{quotation.customer.contactName}</p>
            <p>{quotation.customer.email ?? "-"}</p>
            <p>{quotation.customer.country}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="text-sm leading-7 text-slate-700">{quotation.introMessage}</p>
            <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-left text-slate-500">
                  <tr>
                    <th className="px-4 py-3">产品</th>
                    <th className="px-4 py-3">规格说明</th>
                    <th className="px-4 py-3">起订量</th>
                    <th className="px-4 py-3">数量</th>
                    <th className="px-4 py-3">单价</th>
                    <th className="px-4 py-3">金额</th>
                  </tr>
                </thead>
                <tbody>
                  {quotation.items.map((item) => (
                    <tr key={item.id} className="border-t border-slate-200 align-top">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{item.product.name}</p>
                        <p className="text-slate-500">{item.product.model}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{item.product.specification ?? item.remark ?? "-"}</td>
                      <td className="px-4 py-3 text-slate-600">{item.product.moq ?? "-"}</td>
                      <td className="px-4 py-3 text-slate-600">{item.quantity}</td>
                      <td className="px-4 py-3 text-slate-600">{formatMoney(item.unitPrice.toString(), quotation.currency)}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{formatMoney((Number(item.unitPrice) * item.quantity).toFixed(2), quotation.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl bg-slate-950 p-6 text-white">
              <p className="text-sm text-slate-300">报价总额</p>
              <p className="mt-3 text-4xl font-semibold">{formatMoney(total.toFixed(2), quotation.currency)}</p>
              <p className="mt-3 text-sm text-slate-300">币种：{quotation.currency}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-sm leading-7 text-slate-600">
              <p className="font-semibold text-slate-900">贸易条款</p>
              <p className="mt-2">{quotation.terms ?? "-"}</p>
              <p className="mt-4 font-semibold text-slate-900">交期与包装</p>
              <p className="mt-2">请参考各产品行项目说明，如需运输方案可联系销售继续确认。</p>
              <PrintButton />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
