import { Prisma } from "@prisma/client";

import { createProduct, deleteProduct, updateProduct } from "@/app/actions";
import { EmptyState, SectionCard } from "@/components/ui";
import { formatMoney } from "@/lib/utils";

type ProductRow = Prisma.ProductGetPayload<object>;

export function ProductForm({ product }: { product?: ProductRow }) {
  const action = product ? updateProduct : createProduct;

  return (
    <form action={action} className="grid gap-4 lg:grid-cols-2">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <label className="grid gap-2 text-sm text-slate-600">
        产品名称
        <input name="name" required defaultValue={product?.name} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        型号
        <input name="model" required defaultValue={product?.model} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600 lg:col-span-2">
        规格说明
        <textarea name="specification" rows={3} defaultValue={product?.specification ?? ""} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        起订量 MOQ
        <input name="moq" defaultValue={product?.moq ?? ""} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        价格
        <input type="number" step="0.01" name="price" required defaultValue={product ? Number(product.price) : undefined} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        包装方式
        <input name="packaging" defaultValue={product?.packaging ?? ""} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600">
        交期
        <input name="leadTime" defaultValue={product?.leadTime ?? ""} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <label className="grid gap-2 text-sm text-slate-600 lg:col-span-2">
        备注
        <textarea name="notes" rows={4} defaultValue={product?.notes ?? ""} className="rounded-2xl border border-slate-200 px-4 py-3" />
      </label>
      <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white lg:col-span-2">
        {product ? "更新产品" : "创建产品"}
      </button>
    </form>
  );
}

export function ProductSearch({ query }: { query?: string }) {
  return (
    <form className="flex gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4">
      <input
        type="text"
        name="query"
        defaultValue={query}
        placeholder="搜索产品 / 型号 / 规格"
        className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
      />
      <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white">
        搜索
      </button>
    </form>
  );
}

export function ProductList({ products }: { products: ProductRow[] }) {
  if (products.length === 0) {
    return <EmptyState message="暂无产品数据，请先录入第一条产品信息。" />;
  }

  return (
    <div className="space-y-4">
      {products.map((product) => (
        <SectionCard key={product.id} title={`${product.name} · ${product.model}`} description={product.specification ?? "暂无规格说明。"}>
          <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
            <div className="grid gap-3 text-sm text-slate-600 lg:grid-cols-2">
              <p>起订量：{product.moq ?? "-"}</p>
              <p>价格：{formatMoney(product.price.toString())}</p>
              <p>包装：{product.packaging ?? "-"}</p>
              <p>交期：{product.leadTime ?? "-"}</p>
              <p className="lg:col-span-2">备注：{product.notes ?? "-"}</p>
            </div>
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h4 className="text-sm font-semibold text-slate-900">快速编辑</h4>
              <ProductForm product={product} />
              <form action={deleteProduct}>
                <input type="hidden" name="id" value={product.id} />
                <button type="submit" className="w-full rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  删除产品
                </button>
              </form>
            </div>
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
