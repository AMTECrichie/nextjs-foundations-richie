import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";

import type {
  CartWithProducts,
  Category,
  PaginationMeta,
  Product,
  ProductListResult,
  Promotion,
  StockInfo,
} from "@/lib/swag/types";

const DEFAULT_API_BASE = "https://vercel-swag-store-api.vercel.app/api";

type ProductQuery = {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  featured?: boolean;
};

function apiBase(): string {
  const configured = process.env.SWAG_API_BASE_URL?.replace(/\/$/, "");
  return configured && configured.length > 0 ? configured : DEFAULT_API_BASE;
}

function protectionHeaders(init?: HeadersInit): Headers {
  const bypass = process.env.SWAG_API_PROTECTION_BYPASS;
  if (!bypass) {
    throw new Error("SWAG_API_PROTECTION_BYPASS is not configured");
  }

  const headers = new Headers(init);
  headers.set("x-vercel-protection-bypass", bypass);
  return headers;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function errorMessage(body: unknown, fallback: string): string {
  if (!isRecord(body) || !isRecord(body.error)) {
    return fallback;
  }

  return typeof body.error.message === "string" ? body.error.message : fallback;
}

async function swagFetch(
  path: string,
  init?: RequestInit & { cache?: RequestCache }
): Promise<{ response: Response; body: unknown }> {
  const headers = protectionHeaders(init?.headers);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${apiBase()}${path}`, {
    ...init,
    headers,
  });

  const body: unknown = await response.json().catch(() => null);
  return { response, body };
}

function readData<T>(body: unknown, fallback: string): T {
  if (!isRecord(body) || body.success !== true || !("data" in body)) {
    throw new Error(errorMessage(body, fallback));
  }

  return body.data as T;
}

function readPagination(body: unknown): PaginationMeta | null {
  if (!isRecord(body) || !isRecord(body.meta)) {
    return null;
  }

  const pagination = body.meta.pagination;
  if (!isRecord(pagination)) {
    return null;
  }

  return pagination as PaginationMeta;
}

export async function listProducts(
  query: ProductQuery = {}
): Promise<ProductListResult> {
  const params = new URLSearchParams();
  if (query.page) {
    params.set("page", String(query.page));
  }
  if (query.limit) {
    params.set("limit", String(query.limit));
  }
  if (query.category) {
    params.set("category", query.category);
  }
  if (query.search) {
    params.set("search", query.search);
  }
  if (query.featured !== undefined) {
    params.set("featured", query.featured ? "true" : "false");
  }

  const search = params.size > 0 ? `?${params.toString()}` : "";
  const { response, body } = await swagFetch(`/products${search}`);
  if (!response.ok) {
    throw new Error(errorMessage(body, "Could not load products"));
  }

  return {
    products: readData<Product[]>(body, "Could not load products"),
    pagination: readPagination(body),
  };
}

export async function getFeaturedProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "products:featured");

  const featured = await listProducts({ featured: true, limit: 12 });
  if (featured.products.length >= 6) {
    return featured.products;
  }

  const catalog = await listProducts({ limit: 12 });
  const seen = new Set(featured.products.map((product) => product.id));
  const products = [...featured.products];

  for (const product of catalog.products) {
    if (seen.has(product.id)) {
      continue;
    }
    products.push(product);
    if (products.length >= 6) {
      break;
    }
  }

  return products;
}

export async function getProduct(idOrSlug: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", `product:${idOrSlug}`);

  const { response, body } = await swagFetch(
    `/products/${encodeURIComponent(idOrSlug)}`
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(errorMessage(body, "Could not load product"));
  }

  return readData<Product>(body, "Could not load product");
}

export async function getProductStock(idOrSlug: string): Promise<StockInfo> {
  await connection();

  const { response, body } = await swagFetch(
    `/products/${encodeURIComponent(idOrSlug)}/stock`,
    { cache: "no-store" }
  );
  if (!response.ok) {
    throw new Error(errorMessage(body, "Could not load stock"));
  }

  return readData<StockInfo>(body, "Could not load stock");
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");

  const { response, body } = await swagFetch("/categories");
  if (!response.ok) {
    throw new Error(errorMessage(body, "Could not load categories"));
  }

  return readData<Category[]>(body, "Could not load categories");
}

export async function getActivePromotion(): Promise<Promotion | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("promotion");

  const { response, body } = await swagFetch("/promotions");
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(errorMessage(body, "Could not load promotion"));
  }

  const promotion = readData<Promotion>(body, "Could not load promotion");
  return promotion.active ? promotion : null;
}

export async function searchProducts(
  search: string,
  category?: string
): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", "products:search");

  const result = await listProducts({
    search,
    category,
    limit: 5,
  });
  return result.products;
}

export async function getDefaultProducts(
  category?: string
): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "products:default");

  const result = await listProducts({
    limit: 12,
    category,
  });
  return result.products;
}

export async function createCart(): Promise<CartWithProducts> {
  const { response, body } = await swagFetch("/cart/create", {
    method: "POST",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(errorMessage(body, "Could not create a cart"));
  }

  const cart = readData<CartWithProducts>(body, "Could not create a cart");
  const token = response.headers.get("x-cart-token") || cart.token;
  if (!token) {
    throw new Error("Cart token was missing from the response");
  }

  return { ...cart, token };
}

export async function getCart(token: string): Promise<CartWithProducts | null> {
  const { response, body } = await swagFetch("/cart", {
    headers: { "x-cart-token": token },
    cache: "no-store",
  });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(errorMessage(body, "Could not load cart"));
  }

  return readData<CartWithProducts>(body, "Could not load cart");
}

export async function addCartItem(
  token: string,
  productId: string,
  quantity: number
): Promise<CartWithProducts> {
  const { response, body } = await swagFetch("/cart", {
    method: "POST",
    headers: { "x-cart-token": token },
    body: JSON.stringify({ productId, quantity }),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(errorMessage(body, "Could not add that item to the cart"));
  }

  return readData<CartWithProducts>(
    body,
    "Could not add that item to the cart"
  );
}

export async function updateCartItem(
  token: string,
  itemId: string,
  quantity: number
): Promise<CartWithProducts> {
  const { response, body } = await swagFetch(
    `/cart/${encodeURIComponent(itemId)}`,
    {
      method: "PATCH",
      headers: { "x-cart-token": token },
      body: JSON.stringify({ quantity }),
      cache: "no-store",
    }
  );
  if (!response.ok) {
    throw new Error(errorMessage(body, "Could not update that item"));
  }

  return readData<CartWithProducts>(body, "Could not update that item");
}

export async function removeCartItem(
  token: string,
  itemId: string
): Promise<CartWithProducts> {
  const { response, body } = await swagFetch(
    `/cart/${encodeURIComponent(itemId)}`,
    {
      method: "DELETE",
      headers: { "x-cart-token": token },
      cache: "no-store",
    }
  );
  if (!response.ok) {
    throw new Error(errorMessage(body, "Could not remove that item"));
  }

  return readData<CartWithProducts>(body, "Could not remove that item");
}
