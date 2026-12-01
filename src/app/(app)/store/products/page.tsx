import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { ProductsManager } from "@/components/store/products-manager";
import { listProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  return (
    <div className="flex flex-col gap-6">
      <TwoToneHeading lead="Jouw" tail="producten." />
      <ProductsManager products={await listProducts()} />
    </div>
  );
}
