import { SalePaymentChannel } from "./types";

export const getPaymentChannelConfig = (paymentChannel?: SalePaymentChannel) => {
  switch (paymentChannel) {
    case SalePaymentChannel.CASH:
      return { label: "Efectivo", path: "M3 6h18v12H3z M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M6 12h.01 M18 12h.01" };
    case SalePaymentChannel.BANK_TRANSFER:
      return { label: "Transferencia", path: "M3 8h17l-4-4 M21 16H4l4 4" };
    case SalePaymentChannel.QR:
      return { label: "QR", path: "M3 3h6v6H3z M15 3h6v6h-6z M3 15h6v6H3z M13 13h3v3h5v5h-3 M13 21v-3" };
    case SalePaymentChannel.CARD:
      return { label: "Tarjeta", path: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z M3 10h18 M6 15h4" };
    default:
      return { label: "Sin canal", path: "M5 12h14" };
  }
};
