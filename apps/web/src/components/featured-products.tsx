import { ProductCard } from "@/components/product-card";
import { getFeaturedProducts } from "@/lib/swag/api";

export async function FeaturedProducts() {
  const products = await getFeaturedProducts();

  return (
    <section className="py-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="font-semibold text-2xl tracking-tight">Featured</h2>
        <p className="text-muted-foreground text-sm">
          {products.length} pieces
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FeaturedProductsFallback() {
  return (
    <div className="py-12">
      <div className="mb-6 h-8 w-32 animate-pulse rounded bg-muted" />
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {["a", "b", "c", "d", "e", "f"].map((slot) => (
          <li
            className="aspect-square animate-pulse rounded-xl bg-muted"
            key={slot}
          />
        ))}
      </ul>
    </div>
  );
}
