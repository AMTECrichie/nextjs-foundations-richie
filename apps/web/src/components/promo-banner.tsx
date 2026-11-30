import { getActivePromotion } from "@/lib/swag/api";

export async function PromoBanner() {
  const promotion = await getActivePromotion();
  if (!promotion) {
    return null;
  }

  return (
    <section
      aria-label="Current promotion"
      className="mt-10 rounded-2xl bg-foreground px-5 py-5 text-background md:px-8"
    >
      <p className="font-medium text-xs uppercase tracking-[0.16em] opacity-70">
        {promotion.discountPercent > 0
          ? `${promotion.discountPercent}% off`
          : "Current offer"}
      </p>
      <h2 className="mt-1 font-semibold text-2xl tracking-tight">
        {promotion.title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm opacity-80">
        {promotion.description}
      </p>
      <p className="mt-4 text-sm">
        Use code{" "}
        <span className="rounded bg-background/15 px-2 py-1 font-mono">
          {promotion.code}
        </span>
      </p>
    </section>
  );
}

export function PromoBannerFallback() {
  return (
    <div
      aria-hidden="true"
      className="mt-10 h-36 animate-pulse rounded-2xl bg-muted"
    />
  );
}
