"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";

import type { Category } from "@/lib/swag/types";

const DEBOUNCE_MS = 300;

export function SearchControls({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const [value, setValue] = useState(query);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setValue(query);
  }, [query]);

  const replaceSearch = useCallback(
    (nextQuery: string, nextCategory: string, explicit: boolean) => {
      const trimmed = nextQuery.trim();
      const activeQuery =
        explicit || trimmed.length === 0 || trimmed.length >= 3
          ? trimmed
          : query;
      const next = new URLSearchParams();
      if (activeQuery) {
        next.set("q", activeQuery);
      }
      if (nextCategory) {
        next.set("category", nextCategory);
      }
      const href = next.toString()
        ? `${pathname}?${next.toString()}`
        : pathname;
      startTransition(() => {
        router.replace(href, { scroll: false });
      });
    },
    [pathname, query, router]
  );

  useEffect(() => {
    if (value === query) {
      return;
    }
    if (value.trim().length > 0 && value.trim().length < 3) {
      return;
    }

    const delay = value.trim().length === 0 ? 0 : DEBOUNCE_MS;
    const timer = window.setTimeout(() => {
      replaceSearch(value.trim(), category, false);
    }, delay);

    return () => {
      window.clearTimeout(timer);
    };
  }, [category, query, replaceSearch, value]);

  return (
    <search>
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          replaceSearch(value, category, true);
        }}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <label className="font-medium text-sm" htmlFor="product-search">
            Search
          </label>
          <input
            autoComplete="off"
            className="h-11 rounded-full border border-border bg-background px-4"
            id="product-search"
            name="q"
            onChange={(event) => {
              setValue(event.target.value);
            }}
            placeholder="Search products"
            type="search"
            value={value}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm" htmlFor="product-category">
            Category
          </label>
          <select
            className="h-11 rounded-full border border-border bg-background px-4"
            id="product-category"
            name="category"
            onChange={(event) => {
              replaceSearch(
                value,
                event.target.value,
                value.trim().length >= 3
              );
            }}
            value={category}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <button
          className="h-11 rounded-full bg-foreground px-5 font-medium text-background"
          type="submit"
        >
          Search
        </button>
        {isPending ? (
          <p className="sm:pb-3" role="status">
            Searching…
          </p>
        ) : null}
      </form>
    </search>
  );
}

export function SearchControlsFallback() {
  return <div className="h-11 animate-pulse rounded-full bg-muted" />;
}
