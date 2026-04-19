import { getAiProviderStatus } from "@/lib/ai";

import { Shell } from "@/components/shell";
import { ContentPostForm, ContentPostList } from "@/components/content-posts";
import { SectionCard, StatusBadge } from "@/components/ui";
import { getContentPosts, getUsers } from "@/lib/db";

export default async function ContentPage() {
  const [posts, users] = await Promise.all([getContentPosts(), getUsers()]);
  const providerStatus = getAiProviderStatus();

  return (
    <Shell
      currentPath="/content"
      title="内容发布中心"
      description="为 Facebook、Instagram、X 生成多平台营销文案，并预留后续真实发布接口。文案生成与 AI 助理共用同一 Provider。"
    >
      <div className="space-y-6">
        <SectionCard title="AI 生成状态" description="内容生成与 AI 助理使用同一套 Provider 配置。">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <p className="text-sm font-medium text-slate-900">{providerStatus.label}</p>
              <p className="mt-1 text-sm text-slate-600">
                模型：{providerStatus.model} ｜ 接口：{providerStatus.baseUrl}
              </p>
              {providerStatus.reason ? <p className="mt-1 text-sm text-amber-700">{providerStatus.reason}</p> : null}
            </div>
            <StatusBadge label={providerStatus.mode === "real" ? "真实模式" : "模拟模式"} tone={providerStatus.mode === "real" ? "green" : "amber"} />
          </div>
        </SectionCard>
        <SectionCard title="新建内容任务" description="输入活动简报，让 AI 自动生成平台差异化文案。">
          <ContentPostForm users={users.map((user) => ({ id: user.id, name: user.name }))} />
        </SectionCard>
        <ContentPostList posts={posts} />
      </div>
    </Shell>
  );
}
