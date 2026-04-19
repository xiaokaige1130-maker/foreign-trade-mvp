import { type Prisma } from "@prisma/client";

import { createContentPost } from "@/app/actions";
import { EmptyState, SectionCard, StatusBadge } from "@/components/ui";
import { contentStatusOptions } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";

type ContentPostRow = Prisma.ContentPostGetPayload<{
  include: {
    user: true;
  };
}>;

export function ContentPostForm({ users }: { users: Array<{ id: string; name: string }> }) {
  return (
    <form action={createContentPost} className="grid gap-4 lg:grid-cols-2">
      <label className="grid gap-2 text-sm text-slate-600">
        活动标题
        <input name="title" required className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        产品焦点
        <input name="productFocus" className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        目标受众
        <input name="audience" className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        负责人
        <select name="userId" className="rounded-2xl border border-slate-200 px-4 py-3">
          <option value="">未分配</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-slate-600 lg:col-span-2">
        内容简报
        <textarea name="brief" rows={4} required className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        状态
        <select name="status" className="rounded-2xl border border-slate-200 px-4 py-3">
          {contentStatusOptions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        计划发布时间
        <input type="datetime-local" name="scheduledAt" className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white lg:col-span-2">
        生成三平台文案
      </button>
    </form>
  );
}

export function ContentPostList({ posts }: { posts: ContentPostRow[] }) {
  if (posts.length === 0) {
    return <EmptyState message="暂无内容任务，先在上方生成第一条 AI 社媒文案。" />;
  }

  return (
    <div className="space-y-5">
      {posts.map((post) => (
        <SectionCard
          key={post.id}
          title={post.title}
          description={`${post.productFocus ?? "通用营销活动"} · 更新时间 ${formatDateTime(post.updatedAt)}`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <StatusBadge label={post.status} tone="blue" />
              {post.user ? <StatusBadge label={post.user.name} tone="slate" /> : null}
              {post.scheduledAt ? <StatusBadge label={`定时 ${formatDateTime(post.scheduledAt)}`} tone="amber" /> : null}
            </div>
            <p className="text-sm leading-6 text-slate-600">{post.brief}</p>
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">Facebook</p>
                <p className="mt-2 whitespace-pre-line leading-6">{post.facebookCopy}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">Instagram</p>
                <p className="mt-2 whitespace-pre-line leading-6">{post.instagramCopy}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">X</p>
                <p className="mt-2 whitespace-pre-line leading-6">{post.xCopy}</p>
              </div>
            </div>
            <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-xs text-slate-500">
              预留 API 载荷：{JSON.stringify(post.apiPayload)}
            </div>
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
