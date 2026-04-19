"use client";

import { useActionState } from "react";

import { generateAiDraft } from "@/app/actions";
import type { AiProviderStatus } from "@/lib/ai";
import { StatusBadge } from "@/components/ui";

const initialState = {
  subject: "",
  message: "",
  summary: "",
};

export function AiAssistantPanel({ providerStatus }: { providerStatus: AiProviderStatus }) {
  const [state, formAction, pending] = useActionState(generateAiDraft, initialState);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Provider 状态</p>
              <h3 className="mt-2 text-xl font-semibold text-slate-950">{providerStatus.label}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                当前模型：{providerStatus.model}；接口地址：{providerStatus.baseUrl}
              </p>
              {providerStatus.reason ? <p className="mt-2 text-sm text-amber-700">{providerStatus.reason}</p> : null}
            </div>
            <StatusBadge label={providerStatus.mode === "real" ? "真实模式" : "模拟模式"} tone={providerStatus.mode === "real" ? "green" : "amber"} />
          </div>
        </div>

        <form action={formAction} className="grid gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <label className="grid gap-2 text-sm text-slate-600">
            生成类型
            <select name="kind" className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <option value="development">开发信</option>
              <option value="followup">跟进消息</option>
              <option value="summary">客户意向总结</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm text-slate-600">
            客户姓名
            <input name="customerName" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" />
          </label>
          <label className="grid gap-2 text-sm text-slate-600">
            公司名称
            <input name="companyName" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" />
          </label>
          <label className="grid gap-2 text-sm text-slate-600">
            国家/地区
            <input name="country" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" />
          </label>
          <label className="grid gap-2 text-sm text-slate-600">
            产品名称
            <input name="productName" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" />
          </label>
          <label className="grid gap-2 text-sm text-slate-600">
            产品型号
            <input name="productModel" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" />
          </label>
          <label className="grid gap-2 text-sm text-slate-600">
            产品卖点
            <input name="highlights" placeholder="如：OEM、交期快、认证齐全" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" />
          </label>
          <label className="grid gap-2 text-sm text-slate-600">
            客户意向 / 当前背景
            <textarea name="intent" rows={3} className="rounded-2xl border border-slate-200 bg-white px-4 py-3" />
          </label>
          <label className="grid gap-2 text-sm text-slate-600">
            补充说明
            <textarea name="brief" rows={3} className="rounded-2xl border border-slate-200 bg-white px-4 py-3" />
          </label>
          <button disabled={pending} type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white disabled:opacity-60">
            {pending ? "生成中..." : "生成 AI 草稿"}
          </button>
        </form>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-500">生成结果</p>
        <h3 className="mt-2 text-xl font-semibold text-slate-950">AI 输出预览</h3>
        <div className="mt-5 space-y-4 text-sm text-slate-600">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">标题</p>
            <p className="mt-2 whitespace-pre-line leading-6">{state.subject || "请先在左侧填写信息并生成草稿。"}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">正文</p>
            <p className="mt-2 whitespace-pre-line leading-6">{state.message || "-"}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">摘要</p>
            <p className="mt-2 whitespace-pre-line leading-6">{state.summary || "-"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
