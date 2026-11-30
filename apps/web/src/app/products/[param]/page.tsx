import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PurchasePanel } from "@/components/purchase-panel";
import { formatPrice } from "@/lib/format-price";
import { getProduct } from "@/lib/swag/api";

type ProductPageProps = {
  params: Promise<{ param: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { param } = await params;
  const product = await getProduct(param);
  if (!product) {
    return { title: "Product" };
  }

  const image = product.images[0];
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: image ? [{ url: image }] : undefined,
    },
  };
}

async function ProductDetails({ params }: ProductPageProps) {
  const { param } = await params;
  const product = await getProduct(param);
  if (!product) {
    notFound();
  }

  const image = product.images[0];

  return (
    <article className="grid items-start gap-10 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
        {image ? (
          <Image
            alt={product.name}
            className="object-cover"
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            src={image}
          />
        ) : null}
      </div>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <p className="text-muted-foreground text-sm uppercase tracking-[0.14em]">
            {product.category}
          </p>
          <h1 className="font-semibold text-4xl tracking-tight">
            {product.name}
          </h1>
          <p className="font-medium text-xl">
            {formatPrice(product.price, product.currency)}
          </p>
          <p className="max-w-prose text-muted-foreground leading-relaxed">
            {product.description}
          </p>
        </div>
        <Suspense fallback={<p>Checking stock…</p>}>
          <PurchasePanel productId={product.id} />
        </Suspense>
      </div>
    </article>
  );
}

function ProductFallback() {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="aspect-square animate-pulse rounded-2xl bg-muted" />
      <div className="flex flex-col gap-4">
        <div className="h-10 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-6 w-24 animate-pulse rounded bg-muted" />
        <div className="h-24 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Suspense fallback={<ProductFallback />}>
        <ProductDetails params={params} />
      </Suspense>
    </main>
  );
}
