import Link from "next/link";

export function CartLink({ count }: { count: number }) {
  const noun = count === 1 ? "item" : "items";

  return (
    <Link
      aria-label={`Cart, ${count} ${noun}`}
      className="relative inline-flex size-10 items-center justify-center rounded-full hover:bg-muted"
      href="/cart"
    >
      <svg
        aria-hidden="true"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <title>Cart</title>
        <path d="M6 6h15l-1.5 9h-12z" />
        <path d="M6 6 5 3H2" />
        <circle cx="9" cy="20" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="18" cy="20" r="1.2" fill="currentColor" stroke="none" />
      </svg>
      <span
        aria-hidden="true"
        className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] text-background leading-5"
      >
        {count}
      </span>
    </Link>
  );
}
