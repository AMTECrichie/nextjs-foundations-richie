"use server";

import { revalidatePath } from "next/cache";

import {
  addCartItem,
  getProductStock,
  removeCartItem,
  updateCartItem,
} from "@/lib/swag/api";
import { ensureCartToken } from "@/lib/swag/session";

function refreshCart() {
  revalidatePath("/", "layout");
}

function wholeQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) {
    return 1;
  }
  return Math.floor(quantity);
}

export async function addToCart(productId: string, quantity: number) {
  const stock = await getProductStock(productId);
  if (!stock.inStock || stock.stock < 1) {
    throw new Error("That product is out of stock");
  }

  const safeQuantity = Math.min(
    Math.max(1, wholeQuantity(quantity)),
    stock.stock
  );
  const token = await ensureCartToken();
  await addCartItem(token, productId, safeQuantity);
  refreshCart();
}

export async function setCartItemQuantity(productId: string, quantity: number) {
  const token = await ensureCartToken();
  const nextQuantity = wholeQuantity(quantity);

  if (nextQuantity <= 0) {
    await removeCartItem(token, productId);
    refreshCart();
    return;
  }

  const stock = await getProductStock(productId);
  const safeQuantity = Math.min(nextQuantity, Math.max(stock.stock, 0));
  if (safeQuantity <= 0) {
    await removeCartItem(token, productId);
  } else {
    await updateCartItem(token, productId, safeQuantity);
  }
  refreshCart();
}

export async function removeFromCart(productId: string) {
  const token = await ensureCartToken();
  await removeCartItem(token, productId);
  refreshCart();
}
