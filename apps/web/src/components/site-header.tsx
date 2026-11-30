import Link from "next/link";
import { Suspense } from "react";

import { CartLink } from "@/components/cart-link";
import { readCart } from "@/lib/swag/session";

function Logo() {
  return (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="currentColor"
      viewBox="0 0 76 65"
    >
      <title>Vercel</title>
      <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
    </svg>
  );
}

async function CartBadge() {
  const cart = await readCart();
  return <CartLink count={cart?.totalItems ?? 0} />;
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          className="flex items-center gap-2 font-semibold tracking-tight"
          href="/"
        >
          <Logo />
          <span>Vercel Swag</span>
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-5 text-sm">
          <Link className="hover:underline" href="/">
            Home
          </Link>
          <Link className="hover:underline" href="/search">
            Search
          </Link>
          <Suspense fallback={<CartLink count={0} />}>
            <CartBadge />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
