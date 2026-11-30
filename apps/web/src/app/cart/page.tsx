import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { removeFromCart, setCartItemQuantity } from "@/app/cart/actions";
import { formatPrice } from "@/lib/format-price";
import { getProductStock } from "@/lib/swag/api";
import { readCart } from "@/lib/swag/session";
import type { CartItemWithProduct } from "@/lib/swag/types";

const description = "Review the swag in your session cart.";

export const metadata: Metadata = {
  title: "Cart",
  description,
  openGraph: {
    title: "Cart",
    description,
  },
};

function QuantityForm({
  item,
  stock,
}: {
  item: CartItemWithProduct;
  stock: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <form
        action={setCartItemQuantity.bind(
          null,
          item.productId,
          item.quantity - 1
        )}
      >
        <button
          aria-label={`Decrease quantity of ${item.product.name}`}
          className="size-9 rounded-full border border-border"
          type="submit"
        >
          −
        </button>
      </form>
      <span className="w-8 text-center text-sm">{item.quantity}</span>
      <form
        action={setCartItemQuantity.bind(
          null,
          item.productId,
          item.quantity + 1
        )}
      >
        <button
          aria-label={`Increase quantity of ${item.product.name}`}
          className="size-9 rounded-full border border-border"
          disabled={item.quantity >= stock}
          type="submit"
        >
          +
        </button>
      </form>
    </div>
  );
}

async function CartItemRow({ item }: { item: CartItemWithProduct }) {
  const stock = await getProductStock(item.productId);
  const image = item.product.images[0];

  return (
    <li className="grid grid-cols-[5rem_1fr] gap-4 border-border border-b py-5 sm:grid-cols-[6rem_1fr_auto]">
      <div className="relative size-20 overflow-hidden rounded-lg bg-muted sm:size-24">
        {image ? (
          <Image
            alt={item.product.name}
            className="object-cover"
            fill
            sizes="96px"
            src={image}
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <div>
          <Link
            className="font-medium hover:underline"
            href={`/products/${item.product.slug}`}
          >
            {item.product.name}
          </Link>
          <p className="text-muted-foreground text-sm">
            {formatPrice(item.product.price, item.product.currency)}
          </p>
        </div>
        <QuantityForm item={item} stock={stock.stock} />
        <form action={removeFromCart.bind(null, item.productId)}>
          <button className="text-sm underline" type="submit">
            Remove
          </button>
        </form>
      </div>
      <p className="col-span-2 font-medium sm:col-span-1 sm:text-right">
        {formatPrice(item.lineTotal, item.product.currency)}
      </p>
    </li>
  );
}

async function CartContents() {
  const cart = await readCart();
  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex flex-col gap-4 py-10">
        <p>Your cart is empty.</p>
        <Link className="underline" href="/search">
          Browse the catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_16rem]">
      <ul>
        {cart.items.map((item) => (
          <CartItemRow item={item} key={item.productId} />
        ))}
      </ul>
      <aside className="h-fit rounded-2xl border border-border p-5">
        <h2 className="font-medium">Subtotal</h2>
        <p className="mt-2 font-semibold text-2xl">
          {formatPrice(cart.subtotal, cart.currency)}
        </p>
        <p className="mt-2 text-muted-foreground text-sm">
          {cart.totalItems} {cart.totalItems === 1 ? "item" : "items"}
        </p>
      </aside>
    </div>
  );
}

export default function CartPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 font-semibold text-3xl tracking-tight">Cart</h1>
      <Suspense fallback={<p>Loading cart…</p>}>
        <CartContents />
      </Suspense>
    </main>
  );
}
