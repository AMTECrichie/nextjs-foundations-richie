"use client";

import { useState } from "react";

import type { StockInfo } from "@/lib/swag/types";

export function PurchaseControls({
  productId,
  stock,
}: {
  productId: string;
  stock: StockInfo;
}) {
  const max = Math.max(stock.stock, 0);
  const unavailable = !stock.inStock || max < 1;
  const [quantity, setQuantity] = useState(unavailable ? 0 : 1);

  function setWithinStock(next: number) {
    if (unavailable) {
      setQuantity(0);
      return;
    }
    const clamped = Math.min(Math.max(1, next), max);
    setQuantity(clamped);
  }

  let stockLabel = `${stock.stock} in stock`;
  if (unavailable) {
    stockLabel = "Out of stock";
  } else if (stock.lowStock) {
    stockLabel = `Only ${stock.stock} left`;
  }

  return (
    <form className="flex max-w-sm flex-col gap-4">
      <p aria-live="polite">{stockLabel}</p>
      <div className="flex items-center gap-3">
        <label
          className="font-medium text-sm"
          htmlFor={`quantity-${productId}`}
        >
          Quantity
        </label>
        <div className="flex items-center rounded-full border border-border">
          <button
            aria-label="Decrease quantity"
            className="size-10"
            disabled={unavailable || quantity <= 1}
            onClick={() => setWithinStock(quantity - 1)}
            type="button"
          >
            −
          </button>
          <input
            className="w-12 bg-transparent text-center"
            disabled={unavailable}
            id={`quantity-${productId}`}
            inputMode="numeric"
            max={max}
            min={unavailable ? 0 : 1}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (Number.isNaN(next)) {
                return;
              }
              setWithinStock(next);
            }}
            type="number"
            value={quantity}
          />
          <button
            aria-label="Increase quantity"
            className="size-10"
            disabled={unavailable || quantity >= max}
            onClick={() => setWithinStock(quantity + 1)}
            type="button"
          >
            +
          </button>
        </div>
      </div>
      <button
        className="h-11 rounded-full bg-foreground font-medium text-background disabled:opacity-40"
        disabled={unavailable}
        type="button"
      >
        Add to Cart
      </button>
    </form>
  );
}
