import type { Metadata } from "next";
import { Suspense } from "react";

import { ProductCard } from "@/components/product-card";
import {
  SearchControls,
  SearchControlsFallback,
} from "@/components/search-controls";
import {
  getCategories,
  getDefaultProducts,
  searchProducts,
} from "@/lib/swag/api";
import type { Product } from "@/lib/swag/types";

const description =
  "Search the Vercel Swag catalog and filter by category. Results stay in the URL.";

export const metadata: Metadata = {
  title: "Search",
  description,
  openGraph: {
    title: "Search",
    description,
  },
};

type SearchPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    category?: string | string[];
  }>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

async function SearchControlsSection() {
  const categories = await getCategories();
  return <SearchControls categories={categories} />;
}

async function SearchResults({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = firstParam(params.q).trim();
  const category = firstParam(params.category).trim();
  const categoryFilter = category.length > 0 ? category : undefined;

  let products: Product[];
  if (query.length > 0) {
    products = await searchProducts(query, categoryFilter);
  } else {
    products = await getDefaultProducts(categoryFilter);
  }

  if (products.length === 0) {
    return (
      <p className="py-10 text-muted-foreground" role="status">
        No products match that search.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 py-8 md:grid-cols-3">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

function ResultsFallback() {
  return (
    <ul className="grid grid-cols-2 gap-4 py-8 md:grid-cols-3">
      {["a", "b", "c", "d", "e"].map((slot) => (
        <li
          className="aspect-square animate-pulse rounded-xl bg-muted"
          key={slot}
        />
      ))}
    </ul>
  );
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-semibold text-3xl tracking-tight">Search</h1>
        <p className="text-muted-foreground">
          Search starts after three characters. Press Enter to search sooner.
        </p>
      </div>
      <Suspense fallback={<SearchControlsFallback />}>
        <SearchControlsSection />
      </Suspense>
      <Suspense fallback={<ResultsFallback />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
