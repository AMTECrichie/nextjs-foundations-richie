import { cookies } from "next/headers";

import { createCart, getCart } from "@/lib/swag/api";
import type { CartWithProducts } from "@/lib/swag/types";

const CART_COOKIE = "swag_cart_token";
const DAY_IN_SECONDS = 60 * 60 * 24;

async function storeCartToken(token: string) {
  const jar = await cookies();
  jar.set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAY_IN_SECONDS,
  });
}

export async function ensureCartToken(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(CART_COOKIE)?.value;
  if (existing) {
    const cart = await getCart(existing);
    if (cart) {
      return existing;
    }
  }

  const cart = await createCart();
  await storeCartToken(cart.token);
  return cart.token;
}

export async function readCart(): Promise<CartWithProducts | null> {
  const jar = await cookies();
  const token = jar.get(CART_COOKIE)?.value;
  if (!token) {
    return null;
  }

  return getCart(token);
}
