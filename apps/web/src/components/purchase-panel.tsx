import { PurchaseControls } from "@/components/purchase-controls";
import { getProductStock } from "@/lib/swag/api";

export async function PurchasePanel({ productId }: { productId: string }) {
  const stock = await getProductStock(productId);
  return <PurchaseControls productId={productId} stock={stock} />;
}
