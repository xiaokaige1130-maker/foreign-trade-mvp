import { Shell } from "@/components/shell";
import { ProductForm, ProductList, ProductSearch } from "@/components/products";
import { SectionCard } from "@/components/ui";
import { getProducts } from "@/lib/db";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = typeof params.query === "string" ? params.query : undefined;
  const products = await getProducts(query);

  return (
    <Shell
      currentPath="/products"
      title="产品中心"
      description="维护产品目录、规格、起订量、价格、包装与交期信息，为报价与业务跟进提供统一基础数据。"
    >
      <div className="space-y-6">
        <ProductSearch query={query} />
        <SectionCard title="新增产品" description="创建可直接用于报价与营销的产品主数据。">
          <ProductForm />
        </SectionCard>
        <ProductList products={products} />
      </div>
    </Shell>
  );
}
