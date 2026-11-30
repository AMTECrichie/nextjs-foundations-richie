import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/lib/format-price";
import type { Product } from "@/lib/swag/types";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];

  return (
    <Link
      className="group flex h-full flex-col gap-3"
      href={`/products/${product.slug}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
        {image ? (
          <Image
            alt={product.name}
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
            fill
            sizes="(min-width: 768px) 33vw, 50vw"
            src={image}
          />
        ) : null}
      </div>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium leading-snug">{product.name}</h3>
        <p className="shrink-0 text-sm">
          {formatPrice(product.price, product.currency)}
        </p>
      </div>
    </Link>
  );
}
