import type { Metadata } from "next";
import { Suspense } from "react";

import {
  FeaturedProducts,
  FeaturedProductsFallback,
} from "@/components/featured-products";
import { Hero } from "@/components/hero";
import { PromoBanner, PromoBannerFallback } from "@/components/promo-banner";

const description =
  "Featured Vercel swag, the current promotion, and a direct path into the catalog.";

export const metadata: Metadata = {
  title: {
    absolute: "Vercel Swag Store",
  },
  description,
  openGraph: {
    title: "Vercel Swag Store",
    description,
  },
};

export default function HomePage() {
  return (
    <main>
      <Hero />
      <div className="mx-auto max-w-6xl px-4">
        <Suspense fallback={<PromoBannerFallback />}>
          <PromoBanner />
        </Suspense>
        <Suspense fallback={<FeaturedProductsFallback />}>
          <FeaturedProducts />
        </Suspense>
      </div>
    </main>
  );
}
