import { IProductFullRelated } from "../products/types";

export function getLineSubtotal(product?: IProductFullRelated, quantity?: number, retail?: boolean) {
  const price = retail ? product?.retailsalePrice : product?.wholesalePrice;
  return Number(price ?? 0) * Number(quantity || 0);
}

export function applySaleDiscount(subtotal: number, percent = 0) {
  return subtotal - subtotal * (percent / 100);
}
