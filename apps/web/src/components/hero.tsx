import Link from "next/link";

export function Hero() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
        <div className="flex flex-col gap-5">
          <p className="font-medium text-muted-foreground text-sm uppercase tracking-[0.16em]">
            Vercel Swag Store
          </p>
          <h1 className="font-semibold text-4xl tracking-tight md:text-6xl">
            Gear for people who ship.
          </h1>
          <p className="max-w-md text-lg text-muted-foreground">
            Tees, hoodies, and desk gear from the team that builds the platform
            you deploy on. Limited runs, live stock, no account required.
          </p>
          <div>
            <Link
              className="inline-flex h-11 items-center rounded-full bg-foreground px-5 font-medium text-background"
              href="/search"
            >
              Shop the catalog
            </Link>
          </div>
        </div>
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-foreground text-background">
          <svg
            aria-hidden="true"
            className="size-40"
            fill="currentColor"
            viewBox="0 0 76 65"
          >
            <title>Vercel triangle</title>
            <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
          </svg>
        </div>
      </div>
    </section>
  );
}
